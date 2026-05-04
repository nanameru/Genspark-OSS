"use client";

import { cn } from "@/lib/cn";
import { Sparkles, User as UserIcon } from "lucide-react";

type Props = {
  role: "user" | "assistant" | "system";
  content: string;
  status?: "pending" | "streaming" | "complete" | "error";
};

export function MessageBubble({ role, content, status }: Props) {
  if (role === "system") return null;
  const isUser = role === "user";

  return (
    <div className="w-full px-4 py-5">
      <div className="mx-auto flex max-w-3xl gap-4">
        <div
          className={cn(
            "mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
            isUser ? "bg-[var(--color-bubble-user)]" : "bg-[var(--color-accent)]",
          )}
        >
          {isUser ? (
            <UserIcon className="h-4 w-4 text-white" />
          ) : (
            <Sparkles className="h-4 w-4 text-white" />
          )}
        </div>
        <div className="min-w-0 flex-1 text-[15px] leading-7 text-[var(--color-text)]">
          <div className="mb-1 text-xs font-medium text-[var(--color-text-subtle)]">
            {isUser ? "あなた" : "Genspark"}
          </div>
          {status === "pending" || (status === "streaming" && !content) ? (
            <div className="flex items-center text-[var(--color-text-muted)]">
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="typing-dot" />
            </div>
          ) : (
            <div className="whitespace-pre-wrap break-words">{content}</div>
          )}
          {status === "error" && (
            <div className="mt-2 text-xs text-red-400">エラーが発生しました。</div>
          )}
        </div>
      </div>
    </div>
  );
}
