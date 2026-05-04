"use client";

import { useEffect, useRef, useState } from "react";
import { LogOut } from "lucide-react";

type Props = {
  user: {
    email: string;
    firstName?: string | null;
    lastName?: string | null;
    profilePictureUrl?: string | null;
  };
};

function initialsOf(user: Props["user"]): string {
  const f = user.firstName?.[0] ?? "";
  const l = user.lastName?.[0] ?? "";
  const initials = `${f}${l}`.trim();
  if (initials) return initials.toUpperCase();
  return user.email.slice(0, 1).toUpperCase();
}

function displayName(user: Props["user"]): string {
  const name = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
  return name || user.email;
}

export function UserMenu({ user }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition hover:bg-[var(--color-sidebar-hover)]"
      >
        {user.profilePictureUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.profilePictureUrl}
            alt=""
            className="h-7 w-7 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-accent)] text-xs font-semibold text-white">
            {initialsOf(user)}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm text-white">{displayName(user)}</div>
          <div className="truncate text-xs text-[var(--color-text-subtle)]">{user.email}</div>
        </div>
      </button>

      {open && (
        <div className="absolute bottom-full left-0 right-0 mb-2 overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elev)] shadow-xl">
          <a
            href="/sign-out"
            className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-text)] hover:bg-[var(--color-sidebar-hover)]"
          >
            <LogOut className="h-4 w-4" />
            ログアウト
          </a>
        </div>
      )}
    </div>
  );
}
