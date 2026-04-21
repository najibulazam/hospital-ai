"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import MessageBubble from "@/components/MessageBubble";
import { buttonVariants } from "@/components/ui/button";
import { createSession, deleteSession, getSession, sendMessage } from "@/lib/api";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  isStreaming: boolean;
  createdAt: string;
};

const STORAGE_KEY = "shastho_session_id";
const TOKEN_STORAGE_KEY = "shastho_session_token";
const MODEL_STORAGE_KEY = "shastho_model_choice";

const quickSuggestions = [
  "মাথা ব্যথার কারণ কী?",
  "জ্বর হলে কী করব?",
  "ডায়াবেটিস কী?",
  "শিশুর টিকার তালিকা",
];

export default function ChatWidget() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState<"en" | "bn">("en");
  const [selectedModel, setSelectedModel] = useState<"nvidia" | "google">("google");

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const hasHydratedSession = useRef(false);

  const canSend = useMemo(() => inputText.trim().length > 0 && !isLoading, [inputText, isLoading]);

  useEffect(() => {
    const detected = navigator.language.toLowerCase().startsWith("bn") ? "bn" : "en";
    setLanguage(detected);

    const persistedModel = localStorage.getItem(MODEL_STORAGE_KEY);
    if (persistedModel === "google" || persistedModel === "nvidia") {
      setSelectedModel(persistedModel);
    }

    const existingSession = localStorage.getItem(STORAGE_KEY);
    const existingToken = localStorage.getItem(TOKEN_STORAGE_KEY);

    let active = true;
    const bootstrapSession = async () => {
      const createFreshSession = async () => {
        const session = await createSession(detected);
        if (!active) {
          return;
        }

        setSessionId(session.id);
        setSessionToken(session.access_token);
        setMessages([]);
        localStorage.setItem(STORAGE_KEY, session.id);
        localStorage.setItem(TOKEN_STORAGE_KEY, session.access_token);
      };

      try {
        if (existingSession && existingToken) {
          try {
            const session = await getSession(existingSession, existingToken);
            if (!active) {
              return;
            }

            const hydratedMessages: ChatMessage[] = session.messages
              .filter((message) => message.role === "user" || message.role === "assistant")
              .map((message) => ({
                id: message.id,
                role: message.role as "user" | "assistant",
                content: message.content,
                isStreaming: false,
                createdAt: message.created_at,
              }));

            setSessionId(existingSession);
            setSessionToken(existingToken);
            setMessages(hydratedMessages);
            hasHydratedSession.current = true;
            return;
          } catch {
            localStorage.removeItem(STORAGE_KEY);
            localStorage.removeItem(TOKEN_STORAGE_KEY);
            await createFreshSession();
            return;
          }
        }

        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        await createFreshSession();
      } catch {
        if (active) {
          localStorage.removeItem(STORAGE_KEY);
          localStorage.removeItem(TOKEN_STORAGE_KEY);
        }
      } finally {
        if (active) {
          hasHydratedSession.current = true;
        }
      }
    };

    void bootstrapSession();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading]);

  const ensureSession = async (): Promise<{ id: string; token: string }> => {
    if (sessionId && sessionToken) {
      return { id: sessionId, token: sessionToken };
    }

    const session = await createSession(language);
    setSessionId(session.id);
    setSessionToken(session.access_token);
    localStorage.setItem(STORAGE_KEY, session.id);
    localStorage.setItem(TOKEN_STORAGE_KEY, session.access_token);
    return { id: session.id, token: session.access_token };
  };

  const selectModel = (model: "nvidia" | "google") => {
    setSelectedModel(model);
    localStorage.setItem(MODEL_STORAGE_KEY, model);
  };

  const handleNewChat = async () => {
    const oldSessionId = sessionId;
    const oldSessionToken = sessionToken;
    setMessages([]);
    setInputText("");
    setIsLoading(false);
    setSessionId(null);
    setSessionToken(null);

    try {
      if (oldSessionId && oldSessionToken) {
        await deleteSession(oldSessionId, oldSessionToken);
      }
    } catch {
      // Keep UX responsive even if cleanup fails.
    }

    const session = await createSession(language);
    setSessionId(session.id);
    setSessionToken(session.access_token);
    localStorage.setItem(STORAGE_KEY, session.id);
    localStorage.setItem(TOKEN_STORAGE_KEY, session.access_token);
  };

  const handleSend = async (presetText?: string) => {
    const outgoingText = (presetText ?? inputText).trim();
    if (!outgoingText || isLoading) {
      return;
    }

    if (!hasHydratedSession.current) {
      return;
    }

    const { id: currentSessionId, token: currentSessionToken } = await ensureSession();
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: outgoingText,
      isStreaming: false,
      createdAt: new Date().toISOString(),
    };

    const assistantId = `assistant-${Date.now()}`;
    const assistantMessage: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      isStreaming: true,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setInputText("");
    setIsLoading(true);

    try {
      let hasFirstChunk = false;
      for await (const chunk of sendMessage(currentSessionId, outgoingText, language, currentSessionToken, selectedModel)) {
        if (!hasFirstChunk) {
          setIsLoading(false);
          hasFirstChunk = true;
        }

        setMessages((prev) =>
          prev.map((message) =>
            message.id === assistantId
              ? {
                  ...message,
                  content: `${message.content}${chunk}`,
                }
              : message,
          ),
        );
      }

      setMessages((prev) =>
        prev.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                isStreaming: false,
              }
            : message,
        ),
      );
    } catch {
      setMessages((prev) =>
        prev.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                content:
                  "দুঃখিত, এই মুহূর্তে উত্তর দিতে সমস্যা হচ্ছে। পরে আবার চেষ্টা করুন।\nSorry, something went wrong. Please try again.",
                isStreaming: false,
              }
            : message,
        ),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const onInputKeyDown = async (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      await handleSend();
    }
  };

  return (
    <section className="flex h-full min-h-[80vh] flex-col overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-base-300 bg-base-200 px-4 py-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Shastho Bondhu 🩺</h1>
          <p className="font-bangla text-xs text-slate-600">এআই স্বাস্থ্য সহায়ক</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-full border border-base-300 bg-base-100 p-1">
            <button
              type="button"
              className={buttonVariants({
                size: "sm",
                variant: selectedModel === "google" ? "default" : "ghost",
                className: "h-8 rounded-full px-3 text-xs",
              })}
              onClick={() => selectModel("google")}
            >
              Google
            </button>
            <button
              type="button"
              className={buttonVariants({
                size: "sm",
                variant: selectedModel === "nvidia" ? "default" : "ghost",
                className: "h-8 rounded-full px-3 text-xs",
              })}
              onClick={() => selectModel("nvidia")}
            >
              NVIDIA
            </button>
          </div>
          <button
            type="button"
            className={buttonVariants({ variant: "outline", size: "sm", className: "rounded-full" })}
            onClick={() => setLanguage((prev) => (prev === "en" ? "bn" : "en"))}
          >
            {language === "en" ? "EN" : "বাং"}
          </button>
          <button type="button" className={buttonVariants({ size: "sm" })} onClick={handleNewChat}>
            New Chat
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto bg-gradient-to-b from-base-200/70 to-base-100 p-4">
        {messages.length === 0 ? (
          <div className="mx-auto mt-8 max-w-2xl space-y-5 text-center">
            <p className="font-bangla text-slate-700">স্বাস্থ্য নিয়ে দ্রুত শুরু করতে নিচের একটি বেছে নিন</p>
            <div className="flex flex-wrap justify-center gap-2">
              {quickSuggestions.map((suggestion) => (
                <button
                  type="button"
                  key={suggestion}
                  className="rounded-full border border-slate-300 bg-white px-4 py-2 font-bangla text-sm text-slate-700 transition hover:border-primary hover:text-primary"
                  onClick={() => handleSend(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                role={message.role}
                content={message.content}
                isStreaming={message.isStreaming}
                timestamp={message.createdAt}
              />
            ))}

            {isLoading ? (
              <div className="flex items-center gap-1 pl-2 text-slate-500">
                <span className="typing-dot" />
                <span className="typing-dot animation-delay-150" />
                <span className="typing-dot animation-delay-300" />
              </div>
            ) : null}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-base-300 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-700">
        AI পরামর্শ — জরুরি অবস্থায় ৯৯৯
      </div>

      <div className="sticky bottom-0 border-t border-base-300 bg-base-100 p-3">
        <div className="flex items-end gap-2">
          <textarea
            value={inputText}
            onChange={(event) => setInputText(event.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder={language === "bn" ? "আপনার প্রশ্ন লিখুন..." : "Type your health question..."}
            className="medical-script-font textarea textarea-bordered min-h-[60px] w-full resize-none bg-white text-slate-800 focus:border-primary focus:outline-none"
            rows={2}
          />
          <button type="button" className={buttonVariants({ className: "mb-0.5" })} disabled={!canSend} onClick={() => handleSend()}>
            Send
          </button>
        </div>
      </div>
    </section>
  );
}
