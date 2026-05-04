"use client";

import { useEffect, useRef } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { MessageBubble } from "./MessageBubble";
import { ChatInput } from "./ChatInput";

export function ChatView({ conversationId }: { conversationId: Id<"conversations"> }) {
  const conversation = useQuery(api.conversations.get, { id: conversationId });
  const messages = useQuery(api.messages.list, { conversationId });
  const sendMessage = useMutation(api.messages.send);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages?.length]);

  async function handleSubmit(text: string) {
    await sendMessage({ conversationId, content: text });
    // NOTE: assistant 応答は別実装の AI エージェント側で
    // messages.upsertAssistant を呼んで書き込む想定。
  }

  if (conversation === undefined || messages === undefined) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-[var(--color-text-subtle)]">
        読み込み中…
      </div>
    );
  }

  if (conversation === null) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-[var(--color-text-subtle)]">
        会話が見つかりません。
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center px-6 text-center text-[var(--color-text-muted)]">
            メッセージを送信して会話を始めましょう。
          </div>
        ) : (
          <div className="pb-4">
            {messages.map((m) => (
              <MessageBubble
                key={m._id}
                role={m.role}
                content={m.content}
                status={m.status}
              />
            ))}
          </div>
        )}
      </div>
      <ChatInput onSubmit={handleSubmit} />
    </div>
  );
}
