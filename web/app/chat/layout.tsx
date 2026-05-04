import { withAuth } from "@workos-inc/authkit-nextjs";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { UserBootstrap } from "@/components/UserBootstrap";

export default async function ChatLayout({ children }: { children: React.ReactNode }) {
  const { user } = await withAuth();
  if (!user) redirect("/");

  const safeUser = {
    email: user.email,
    firstName: user.firstName ?? undefined,
    lastName: user.lastName ?? undefined,
    profilePictureUrl: user.profilePictureUrl ?? undefined,
  };

  return (
    <div className="flex h-full bg-[var(--color-bg)]">
      <Sidebar user={safeUser} />
      <main className="relative flex h-full min-w-0 flex-1 flex-col">
        <UserBootstrap />
        {children}
      </main>
    </div>
  );
}
