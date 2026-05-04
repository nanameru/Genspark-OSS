import Link from "next/link";
import { redirect } from "next/navigation";
import { getSignInUrl, withAuth } from "@workos-inc/authkit-nextjs";
import { Sparkles } from "lucide-react";

export default async function Home() {
  const { user } = await withAuth();

  if (user) {
    redirect("/chat");
  }

  const signInUrl = await getSignInUrl();

  return (
    <main className="flex h-full flex-col items-center justify-center bg-[var(--color-bg)] px-6">
      <div className="flex flex-col items-center text-center">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-bg-elev)]">
          <Sparkles className="h-7 w-7 text-[var(--color-accent)]" />
        </div>
        <h1 className="text-4xl font-semibold tracking-tight text-white">Genspark OSS</h1>
        <p className="mt-3 max-w-md text-base text-[var(--color-text-muted)]">
          オープンソースの AI エージェント。チャットしながら検索・要約・調査を実行します。
        </p>
        <Link
          href={signInUrl}
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-zinc-200"
        >
          ログイン / サインアップ
        </Link>
        <p className="mt-4 text-xs text-[var(--color-text-subtle)]">
          WorkOS AuthKit で安全に認証します
        </p>
      </div>
    </main>
  );
}
