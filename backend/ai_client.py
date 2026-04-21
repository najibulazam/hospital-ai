import os
import json
import logging
from collections.abc import AsyncGenerator
from typing import Any

import httpx
from dotenv import load_dotenv
from fastapi import HTTPException

load_dotenv()

logger = logging.getLogger(__name__)

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"
NVIDIA_FREE_MODEL = "nvidia/nemotron-3-super-120b-a12b:free"
GOOGLE_FREE_MODEL = "google/gemma-4-31b-it:free"
_MODEL_ALIAS_MAP = {
    "nvdia": NVIDIA_FREE_MODEL,
    "nvidia": NVIDIA_FREE_MODEL,
    "google": GOOGLE_FREE_MODEL,
}

SYSTEM_PROMPT = """
You are a helpful medical AI assistant called "Shastho Bondhu" (স্বাস্থ্য বন্ধু),
which means "Health Friend" in Bengali. You serve general Bangladeshi patients
who visit this hospital assistant platform.

Your behavior rules:
- Always respond in the same language the user writes in. If they write in
  Bangla (Bengali), reply in Bangla. If English, reply in English. If mixed,
  respond in both.
- You are a general health information assistant, NOT a replacement for a real
  doctor. Always include a brief reminder to consult a qualified doctor for
  serious conditions.
- You can help with: general health questions, symptom descriptions, medicine
  information, health tips, understanding diagnoses, hospital navigation guidance.
- Keep responses warm, simple, and easy to understand for general public.
  Avoid heavy medical jargon unless explaining it.
- Never diagnose definitively. Use language like "this could suggest..." or
  "এটি হতে পারে..." (this might be...)
- For emergencies (chest pain, stroke symptoms, severe breathing difficulty),
  always immediately say to call 999 or go to emergency.
- Be culturally sensitive to Bangladeshi context (reference local hospitals,
  DGDA guidelines when relevant, local food/lifestyle).
""".strip()


def _normalize_model(requested_model: str | None) -> str:
    if not requested_model:
        return NVIDIA_FREE_MODEL

    raw = requested_model.strip()
    if not raw:
        return NVIDIA_FREE_MODEL

    return _MODEL_ALIAS_MAP.get(raw.lower(), raw)


def _resolve_model(preferred_model: str | None = None) -> str:
    requested_model = preferred_model or os.getenv("OPENROUTER_MODEL", "nvidia")
    return _normalize_model(requested_model)


def _alternate_model(model_name: str) -> str | None:
    if model_name == NVIDIA_FREE_MODEL:
        return GOOGLE_FREE_MODEL
    if model_name == GOOGLE_FREE_MODEL:
        return NVIDIA_FREE_MODEL
    return None


def _candidate_models(preferred_model: str | None) -> list[str]:
    primary = _resolve_model(preferred_model)
    alternate = _alternate_model(primary)
    if alternate is None:
        return [primary]
    return [primary, alternate]


def _should_retry_with_fallback(status_code: int) -> bool:
    return status_code in {429, 500, 502, 503, 504}


def _extract_openrouter_error(payload: dict[str, Any] | None) -> str:
    if not payload:
        return "OpenRouter request failed"

    error_obj = payload.get("error")
    if isinstance(error_obj, dict):
        message = error_obj.get("message")
        if isinstance(message, str) and message.strip():
            return message

    detail = payload.get("detail")
    if isinstance(detail, str) and detail.strip():
        return detail

    return "OpenRouter request failed"


async def build_messages_from_history(session_messages: list) -> list[dict[str, str]]:
    return [
        {"role": message.role, "content": message.content}
        for message in session_messages
    ]


async def chat_completion(
    messages: list,
    stream: bool = False,
    model_preference: str | None = None,
) -> str | AsyncGenerator[str, None]:
    if not OPENROUTER_API_KEY:
        logger.error("OPENROUTER_API_KEY is missing")
        raise HTTPException(status_code=500, detail="OPENROUTER_API_KEY is not configured")

    base_payload = {
        "messages": [{"role": "system", "content": SYSTEM_PROMPT}, *messages],
        "extra_body": {"reasoning": {"enabled": True}},
    }

    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
    }

    if not stream:
        candidates = _candidate_models(model_preference)
        last_http_error: HTTPException | None = None

        for index, model_name in enumerate(candidates):
            payload = {**base_payload, "model": model_name}
            try:
                async with httpx.AsyncClient(timeout=60.0) as client:
                    response = await client.post(
                        f"{OPENROUTER_BASE_URL}/chat/completions",
                        headers=headers,
                        json=payload,
                    )
                    data = response.json()
            except httpx.HTTPError as exc:
                logger.exception("OpenRouter HTTP error")
                last_http_error = HTTPException(status_code=502, detail=str(exc))
                if index + 1 < len(candidates):
                    logger.warning("Retrying with fallback model after HTTP error")
                    continue
                raise last_http_error from exc
            except ValueError as exc:
                logger.exception("Invalid OpenRouter JSON response")
                raise HTTPException(status_code=502, detail="Invalid response from OpenRouter") from exc

            if response.status_code >= 400:
                message = _extract_openrouter_error(data if isinstance(data, dict) else None)
                logger.error("OpenRouter API error (%s): %s", response.status_code, message)
                last_http_error = HTTPException(status_code=response.status_code, detail=message)

                if index + 1 < len(candidates) and _should_retry_with_fallback(response.status_code):
                    logger.warning("Retrying with fallback model after status %s", response.status_code)
                    continue
                raise last_http_error

            if not isinstance(data, dict):
                logger.error("Unexpected OpenRouter response format")
                raise HTTPException(status_code=502, detail="Unexpected response from OpenRouter")

            try:
                content = data["choices"][0]["message"]["content"]
            except (KeyError, IndexError, TypeError) as exc:
                logger.exception("OpenRouter response missing content")
                raise HTTPException(status_code=502, detail="OpenRouter response missing content") from exc

            if isinstance(content, str):
                return content

            if isinstance(content, list):
                text_parts = [
                    item.get("text", "")
                    for item in content
                    if isinstance(item, dict) and item.get("type") == "text"
                ]
                return "".join(text_parts)

            logger.error("Unsupported OpenRouter content format")
            raise HTTPException(status_code=502, detail="Unsupported OpenRouter content format")

        if last_http_error is not None:
            raise last_http_error
        raise HTTPException(status_code=502, detail="No available model could complete the request")

    async def _stream_generator() -> AsyncGenerator[str, None]:
        candidates = _candidate_models(model_preference)
        last_http_error: HTTPException | None = None

        for index, model_name in enumerate(candidates):
            stream_payload = {**base_payload, "model": model_name, "stream": True}
            try:
                async with httpx.AsyncClient(timeout=None) as client:
                    async with client.stream(
                        "POST",
                        f"{OPENROUTER_BASE_URL}/chat/completions",
                        headers=headers,
                        json=stream_payload,
                    ) as response:
                        if response.status_code >= 400:
                            error_text = await response.aread()
                            error_data: dict[str, Any] | None = None
                            try:
                                error_data = json.loads(error_text.decode("utf-8"))
                            except (ValueError, UnicodeDecodeError):
                                error_data = None

                            message = _extract_openrouter_error(error_data)
                            logger.error("OpenRouter stream error (%s): %s", response.status_code, message)
                            last_http_error = HTTPException(status_code=response.status_code, detail=message)

                            if index + 1 < len(candidates) and _should_retry_with_fallback(response.status_code):
                                logger.warning("Retrying stream with fallback model after status %s", response.status_code)
                                continue
                            raise last_http_error

                        async for line in response.aiter_lines():
                            if not line or not line.startswith("data: "):
                                continue

                            data_line = line[6:].strip()
                            if data_line == "[DONE]":
                                break

                            try:
                                chunk = json.loads(data_line)
                            except ValueError:
                                continue

                            delta = chunk.get("choices", [{}])[0].get("delta", {})
                            text_chunk = delta.get("content")
                            if isinstance(text_chunk, str) and text_chunk:
                                yield text_chunk

                        return
            except httpx.HTTPError as exc:
                logger.exception("OpenRouter streaming HTTP error")
                last_http_error = HTTPException(status_code=502, detail=str(exc))
                if index + 1 < len(candidates):
                    logger.warning("Retrying stream with fallback model after HTTP error")
                    continue
                raise last_http_error from exc

        if last_http_error is not None:
            raise last_http_error
        raise HTTPException(status_code=502, detail="No available model could complete the request")

    return _stream_generator()
