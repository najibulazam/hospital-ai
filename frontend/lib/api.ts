export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type SessionMessageResponse = {
  id: string;
  role: string;
  content: string;
  created_at: string;
};

type SessionResponse = {
  id: string;
  access_token: string;
};

type SessionDetailResponse = {
  id: string;
  created_at: string;
  messages: SessionMessageResponse[];
};

export async function createSession(language: string): Promise<SessionResponse> {
  const response = await fetch(`${API_BASE}/api/chat/session`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ language }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || "Failed to create chat session");
  }

  const payload = (await response.json()) as SessionResponse;
  if (!payload.id || !payload.access_token) {
    throw new Error("Session token was not returned by backend");
  }

  return payload;
}

export async function getSession(sessionId: string, sessionToken: string): Promise<SessionDetailResponse> {
  const response = await fetch(`${API_BASE}/api/chat/session/${sessionId}`, {
    method: "GET",
    headers: {
      "X-Session-Token": sessionToken,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || "Failed to fetch chat session");
  }

  return (await response.json()) as SessionDetailResponse;
}

export async function* sendMessage(
  sessionId: string,
  message: string,
  language: string,
  sessionToken: string,
  model: "nvidia" | "google",
): AsyncGenerator<string, void, unknown> {
  const response = await fetch(`${API_BASE}/api/chat/message`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Session-Token": sessionToken,
    },
    body: JSON.stringify({
      session_id: sessionId,
      message,
      language,
      model,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || "Failed to send message");
  }

  if (!response.body) {
    throw new Error("Streaming is not supported in this browser.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) {
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split("\n\n");
      buffer = events.pop() ?? "";

      for (const event of events) {
        const lines = event.split("\n").filter((line) => line.startsWith("data:"));
        if (!lines.length) {
          continue;
        }

        const data = lines.map((line) => line.replace(/^data:\s?/, "")).join("\n").replace(/\r$/, "");

        if (data === "[DONE]") {
          return;
        }

        if (data) {
          yield data;
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export async function deleteSession(sessionId: string, sessionToken: string): Promise<void> {
  const response = await fetch(`${API_BASE}/api/chat/session/${sessionId}`, {
    method: "DELETE",
    headers: {
      "X-Session-Token": sessionToken,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || "Failed to delete session");
  }
}
