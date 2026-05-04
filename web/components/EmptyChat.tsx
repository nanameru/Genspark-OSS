"use client";

import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { Sparkles } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { ChatInput } from "./ChatInput";

const SUGGESTIONS = [
  "AI エージェントの最新動向を教えて",
  "Next.js App Router の使い方を要約して",
  "Convex と Firestore の違いは？",
  "今週のテック系ニュースを 5 つ紹介して",
];

export function EmptyChat() {
  const router = useRouter();
  const createConversation = useMutation(api.conversations.create);
  const sendMessage = useMutation(api.messages.send);

  async function startWith(text: string) {
    const id = await createConversation({});
    await sendMessage({ conversationId: id, content: text });
    router.push(`/chat/${id}`);
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 flex-col items-center justify-center px-6">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-bg-elev)]">
          <Sparkles className="h-6 w-6 text-[var(--color-accent)]" />
        </div>
        <h1 className="text-2xl font-semibold text-white">何をお手伝いしましょうか？</h1>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
          質問を入力するか、下の例から選んでください。
        </p>

        <div className="mt-10 grid w-full max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => startWith(s)}
              className="rounded-2xl border border-[var(--color-border)] bg-transparent px-4 py-3 text-left text-sm text-[var(--color-text)] transition hover:bg-[var(--color-bg-elev)]"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <ChatInput onSubmit={startWith} placeholder="メッセージを送ると新しい会話が始まります…" />
    </div>
  );
}
