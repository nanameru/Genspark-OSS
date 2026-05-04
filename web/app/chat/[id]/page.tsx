import { ChatView } from "@/components/ChatView";
import type { Id } from "@/convex/_generated/dataModel";

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ChatView conversationId={id as Id<"conversations">} />;
}
