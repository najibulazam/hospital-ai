import type { HTMLAttributes, ReactNode } from "react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type MessageBubbleProps = {
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
  timestamp?: string;
};

type MarkdownCodeProps = HTMLAttributes<HTMLElement> & {
  inline?: boolean;
  children?: ReactNode;
};

function formatDhakaTime(timestamp?: string): string {
  const date = timestamp ? new Date(timestamp) : new Date();
  return new Intl.DateTimeFormat("en-BD", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Dhaka",
  }).format(date);
}

export default function MessageBubble({ role, content, isStreaming = false, timestamp }: MessageBubbleProps) {
  const isUser = role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[85%] ${isUser ? "items-end" : "items-start"} flex flex-col gap-1`}>
        {!isUser ? <span className="text-xs font-semibold text-slate-600">🩺 Shastho Bondhu</span> : null}

        <div
          className={`medical-script-font rounded-2xl px-4 py-3 text-sm leading-[1.5] md:text-base ${
            isUser ? "bg-primary text-white" : "border border-slate-200 bg-white text-slate-800"
          }`}
        >
          {isUser ? (
            <span className="whitespace-pre-wrap">{content}</span>
          ) : (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                p: ({ children }) => <p className="my-[0.3rem] leading-[1.44] first:mt-0 last:mb-0">{children}</p>,
                ul: ({ children }) => <ul className="my-[0.3rem] list-disc space-y-[0.2rem] pl-5 first:mt-0 last:mb-0">{children}</ul>,
                ol: ({ children }) => <ol className="my-[0.3rem] list-decimal space-y-[0.2rem] pl-5 first:mt-0 last:mb-0">{children}</ol>,
                li: ({ children }) => <li className="leading-[1.38]">{children}</li>,
                strong: ({ children }) => <strong className="font-bold text-slate-900">{children}</strong>,
                em: ({ children }) => <em className="italic">{children}</em>,
                a: ({ href, children }) => (
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-primary underline underline-offset-2"
                  >
                    {children}
                  </a>
                ),
                code: ({ inline, className, children, ...props }: MarkdownCodeProps) => {
                  const text = String(children ?? "").replace(/\n$/, "");
                  if (inline) {
                    return (
                      <code className="rounded bg-slate-100 px-1 py-0.5 text-[0.92em] text-slate-900" {...props}>
                        {children}
                      </code>
                    );
                  }

                  return (
                    <pre className="my-[0.3rem] overflow-x-auto rounded-lg bg-slate-900 p-3 text-slate-100 first:mt-0 last:mb-0">
                      <code className={className} {...props}>
                        {text}
                      </code>
                    </pre>
                  );
                },
              }}
            >
              {content}
            </ReactMarkdown>
          )}
          {isStreaming ? <span className="blink-cursor ml-1 inline-block text-primary">|</span> : null}
        </div>

        <span className="text-xs text-slate-500">{formatDhakaTime(timestamp)}</span>
      </div>
    </div>
  );
}
