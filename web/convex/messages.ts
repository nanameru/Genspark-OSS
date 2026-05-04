import { v } from "convex/values";
import { mutation, query, type QueryCtx, type MutationCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";

async function requireUser(ctx: QueryCtx | MutationCtx): Promise<Doc<"users">> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Not authenticated");
  const user = await ctx.db
    .query("users")
    .withIndex("by_workos_id", (q) => q.eq("workosId", identity.subject))
    .unique();
  if (!user) throw new Error("User not provisioned");
  return user;
}

async function assertOwnsConversation(
  ctx: QueryCtx | MutationCtx,
  conversationId: Id<"conversations">,
): Promise<Doc<"conversations">> {
  const user = await requireUser(ctx);
  const conversation = await ctx.db.get(conversationId);
  if (!conversation || conversation.userId !== user._id) {
    throw new Error("Conversation not found");
  }
  return conversation;
}

export const list = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, { conversationId }) => {
    const user = await requireUser(ctx);
    const conversation = await ctx.db.get(conversationId);
    if (!conversation || conversation.userId !== user._id) return [];
    return await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) => q.eq("conversationId", conversationId))
      .order("asc")
      .collect();
  },
});

export const send = mutation({
  args: {
    conversationId: v.id("conversations"),
    content: v.string(),
  },
  handler: async (ctx, { conversationId, content }): Promise<Id<"messages">> => {
    const conversation = await assertOwnsConversation(ctx, conversationId);

    const id = await ctx.db.insert("messages", {
      conversationId,
      role: "user",
      content,
      status: "complete",
    });

    const patch: Partial<Doc<"conversations">> = { lastMessageAt: Date.now() };
    if (conversation.title === "New chat") {
      patch.title = content.slice(0, 60);
    }
    await ctx.db.patch(conversationId, patch);

    return id;
  },
});

// AIエージェント側から書き込む用 (assistant メッセージ).
// content は最終テキスト、status は streaming/complete/error。
export const upsertAssistant = mutation({
  args: {
    conversationId: v.id("conversations"),
    messageId: v.optional(v.id("messages")),
    content: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("streaming"),
      v.literal("complete"),
      v.literal("error"),
    ),
  },
  handler: async (ctx, args): Promise<Id<"messages">> => {
    await assertOwnsConversation(ctx, args.conversationId);

    if (args.messageId) {
      const existing = await ctx.db.get(args.messageId);
      if (!existing || existing.conversationId !== args.conversationId) {
        throw new Error("Message not found");
      }
      await ctx.db.patch(args.messageId, {
        content: args.content,
        status: args.status,
      });
      await ctx.db.patch(args.conversationId, { lastMessageAt: Date.now() });
      return args.messageId;
    }

    const id = await ctx.db.insert("messages", {
      conversationId: args.conversationId,
      role: "assistant",
      content: args.content,
      status: args.status,
    });
    await ctx.db.patch(args.conversationId, { lastMessageAt: Date.now() });
    return id;
  },
});
