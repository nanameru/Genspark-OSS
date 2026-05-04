"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/cn";

type Props = {
  onSubmit: (text: string) => Promise<void> | void;
  disabled?: boolean;
  placeholder?: string;
};

export function ChatInput({ onSubmit, disabled, placeholder }: Props) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    const next = Math.min(el.scrollHeight, 200);
    el.style.height = `${next}px`;
  }, [value]);

  async function handleSubmit() {
    const text = value.trim();
    if (!text || busy || disabled) return;
    setBusy(true);
    setValue("");
    try {
      await onSubmit(text);
    } finally {
      setBusy(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSubmit();
    }
  }

  const canSend = value.trim().length > 0 && !busy && !disabled;

  return (
    <div className="w-full px-4 pb-6 pt-2">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-end gap-2 rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg-elev)] px-4 py-3 shadow-md focus-within:border-[var(--color-text-subtle)]">
          <textarea
            ref={ref}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            rows={1}
            placeholder={placeholder ?? "メッセージを Genspark に送る…"}
            className="max-h-[200px] flex-1 resize-none bg-transparent text-[15px] leading-6 text-[var(--color-text)] placeholder:text-[var(--color-text-subtle)] focus:outline-none"
            disabled={disabled}
          />
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSend}
            aria-label="送信"
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition",
              canSend
                ? "bg-white text-black hover:bg-zinc-200"
                : "bg-[var(--color-border)] text-[var(--color-text-subtle)]",
            )}
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 text-center text-xs text-[var(--color-text-subtle)]">
          Shift + Enter で改行 / Enter で送信
        </p>
      </div>
    </div>
  );
}
