"use client";

import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import {
  MessageSquarePlus,
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { cn } from "@/lib/cn";
import { UserMenu } from "./UserMenu";

type Props = {
  user: {
    email: string;
    firstName?: string | null;
    lastName?: string | null;
    profilePictureUrl?: string | null;
  };
};

export function Sidebar({ user }: Props) {
  const router = useRouter();
  const params = useParams<{ id?: string }>();
  const activeId = params?.id;
  const [collapsed, setCollapsed] = useState(false);

  const conversations = useQuery(api.conversations.list);
  const createConversation = useMutation(api.conversations.create);
  const removeConversation = useMutation(api.conversations.remove);

  async function handleNew() {
    const id = await createConversation({});
    router.push(`/chat/${id}`);
  }

  async function handleDelete(e: React.MouseEvent, id: Id<"conversations">) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("この会話を削除しますか？")) return;
    await removeConversation({ id });
    if (activeId === id) router.push("/chat");
  }

  if (collapsed) {
    return (
      <aside className="flex h-full w-[60px] shrink-0 flex-col items-center gap-2 border-r border-[var(--color-border)] bg-[var(--color-sidebar)] py-3">
        <button
          aria-label="サイドバーを開く"
          onClick={() => setCollapsed(false)}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-sidebar-hover)] hover:text-white"
        >
          <PanelLeftOpen className="h-5 w-5" />
        </button>
        <button
          aria-label="新しい会話"
          onClick={handleNew}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-sidebar-hover)] hover:text-white"
        >
          <MessageSquarePlus className="h-5 w-5" />
        </button>
      </aside>
    );
  }

  return (
    <aside className="flex h-full w-[260px] shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-sidebar)]">
      <div className="flex items-center justify-between px-3 pt-3">
        <div className="flex items-center gap-2 px-2 py-1.5">
          <Sparkles className="h-4 w-4 text-[var(--color-accent)]" />
          <span className="text-sm font-semibold text-white">Genspark OSS</span>
        </div>
        <button
          aria-label="サイドバーを閉じる"
          onClick={() => setCollapsed(true)}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-sidebar-hover)] hover:text-white"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      <div className="px-3 pt-2">
        <button
          onClick={handleNew}
          className="flex w-full items-center gap-2 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm font-medium text-white transition hover:bg-[var(--color-sidebar-hover)]"
        >
          <MessageSquarePlus className="h-4 w-4" />
          新しい会話
        </button>
      </div>

      <div className="mt-4 flex-1 overflow-y-auto px-2">
        <div className="px-2 pb-1 pt-2 text-xs font-medium uppercase tracking-wide text-[var(--color-text-subtle)]">
          履歴
        </div>
        {conversations === undefined ? (
          <div className="px-3 py-2 text-xs text-[var(--color-text-subtle)]">読み込み中…</div>
        ) : conversations.length === 0 ? (
          <div className="px-3 py-2 text-xs text-[var(--color-text-subtle)]">
            まだ会話がありません
          </div>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {conversations.map((c) => {
              const isActive = c._id === activeId;
              return (
                <li key={c._id}>
                  <Link
                    href={`/chat/${c._id}`}
                    className={cn(
                      "group flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm text-[var(--color-text)]",
                      isActive
                        ? "bg-[var(--color-sidebar-hover)]"
                        : "hover:bg-[var(--color-sidebar-hover)]",
                    )}
                  >
                    <span className="truncate">{c.title || "New chat"}</span>
                    <button
                      aria-label="削除"
                      onClick={(e) => handleDelete(e, c._id)}
                      className="invisible flex h-6 w-6 items-center justify-center rounded text-[var(--color-text-subtle)] hover:text-white group-hover:visible"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="border-t border-[var(--color-border)] p-2">
        <UserMenu user={user} />
      </div>
    </aside>
  );
}
