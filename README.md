# Shastho Bondhu | স্বাস্থ্য বন্ধু

Shastho Bondhu is a full-stack hospital AI assistant for the Bangladeshi general public. It provides bilingual (Bangla/English) health guidance with streaming chat, safety reminders, and a modern UI.

স্বাস্থ্য বন্ধু বাংলাদেশের সাধারণ মানুষের জন্য একটি ফুল-স্ট্যাক হাসপাতাল এআই সহায়ক। এটি বাংলা ও ইংরেজি ভাষায় স্বাস্থ্য সহায়তা দেয়, লাইভ স্ট্রিমিং চ্যাট সমর্থন করে, এবং সবসময় মনে করিয়ে দেয় যে এটি প্রকৃত ডাক্তারের বিকল্প নয়।

## Features

- Bilingual chat support (Bangla + English)
- Streaming AI replies (SSE)
- Chat session persistence with secure session token
- Per-message model selection in chat UI (Google / NVIDIA)
- Automatic backend fallback to alternate model when provider returns retryable errors (including 429)
- Markdown-rendered assistant answers in chat
- Rate limiting for session creation and messaging

## Tech Stack

- Frontend: Next.js 14 (App Router), React, TailwindCSS, DaisyUI
- Backend: FastAPI, SQLAlchemy, httpx
- Database: SQLite by default (configurable via DATABASE_URL)
- LLM Gateway: OpenRouter

## Project Structure

```text
backend/
        main.py
        ai_client.py
        database.py
        routers/
        schemas/
        models/
frontend/
        app/
        components/
        lib/
start.sh
start.ps1
```

## Prerequisites

- Python 3.11+
- Node.js 18+
- npm 9+

## Setup

### 1) Backend Setup

#### Windows PowerShell

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn main:app --reload --port 8000
```

#### macOS / Linux

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload --port 8000
```

### 2) Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on port 3000 by default.

## Environment Variables (backend/.env)

```dotenv
OPENROUTER_API_KEY=
OPENROUTER_MODEL=nvidia
DATABASE_URL=sqlite:///./hospital.db
SESSION_TOKEN_SECRET=
RATE_LIMIT_CREATE_PER_MINUTE=20
RATE_LIMIT_MESSAGE_PER_MINUTE=30
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001,http://127.0.0.1:3000,http://127.0.0.1:3001
ALLOWED_ORIGIN_REGEX=https?://(localhost|127\.0\.0\.1)(:\d+)?$
```

Notes:

- Set SESSION_TOKEN_SECRET to a long random value and keep it stable.
- If SESSION_TOKEN_SECRET changes, existing local session tokens become invalid.
- In production, update ALLOWED_ORIGINS to your deployed frontend domains.

## OpenRouter Key Setup

1. Go to [openrouter.ai](https://openrouter.ai).
2. Generate an API key.
3. Put it into backend/.env as OPENROUTER_API_KEY.

## Quick Start Scripts

- macOS/Linux: `./start.sh`
- Windows PowerShell: `./start.ps1`

These scripts run backend and frontend together.

## API Overview

- POST /api/chat/session
- GET /api/chat/session/{session_id}
- POST /api/chat/message
- DELETE /api/chat/session/{session_id}
- GET /health

## Troubleshooting

### Provider rate limit or busy message

If you see a provider busy/rate-limited message:

- Use the model toggle in chat (Google / NVIDIA)
- Retry after a short delay
- Ensure OPENROUTER_API_KEY is valid

The backend already retries with the alternate model for retryable provider errors.

### Frontend style/assets issues in dev

If styles look broken or _next assets fail:

1. Stop frontend dev server
2. Delete frontend/.next
3. Run npm run dev again

## Medical Disclaimer

This system provides AI-generated general health information only. It is not a replacement for professional diagnosis or treatment by licensed medical professionals.
