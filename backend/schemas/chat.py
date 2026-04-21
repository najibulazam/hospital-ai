from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class MessageCreate(BaseModel):
    role: str = Field(..., description="Role must be user or assistant")
    content: str


class MessageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    role: str
    content: str
    created_at: datetime


class ChatSessionCreate(BaseModel):
    language: str = Field(default="en", description="en or bn")


class ChatSessionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime
    messages: list[MessageResponse] = Field(default_factory=list)
    access_token: str | None = None


class ChatRequest(BaseModel):
    message: str = Field(..., description="User message in Bangla or English")
    session_id: UUID = Field(..., description="Conversation session identifier")
    language: str = Field(default="en", description="en or bn")
    model: Literal["nvidia", "google"] = Field(default="google", description="Model provider alias")


class ChatResponse(BaseModel):
    session_id: UUID
    reply: str
