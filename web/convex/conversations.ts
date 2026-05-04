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
  if (!user) throw new Error("User not provisioned. Call users.getOrCreateMe first.");
  return user;
}

export const list = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    const user = await ctx.db
      .query("users")
      .withIndex("by_workos_id", (q) => q.eq("workosId", identity.subject))
      .unique();
    if (!user) return [];
    return await ctx.db
      .query("conversations")
      .withIndex("by_user_recent", (q) => q.eq("userId", user._id))
      .order("desc")
      .collect();
  },
});

export const get = query({
  args: { id: v.id("conversations") },
  handler: async (ctx, { id }) => {
    const user = await requireUser(ctx);
    const conversation = await ctx.db.get(id);
    if (!conversation || conversation.userId !== user._id) return null;
    return conversation;
  },
});

export const create = mutation({
  args: { title: v.optional(v.string()) },
  handler: async (ctx, { title }): Promise<Id<"conversations">> => {
    const user = await requireUser(ctx);
    return await ctx.db.insert("conversations", {
      userId: user._id,
      title: title ?? "New chat",
      lastMessageAt: Date.now(),
    });
  },
});

export const rename = mutation({
  args: { id: v.id("conversations"), title: v.string() },
  handler: async (ctx, { id, title }) => {
    const user = await requireUser(ctx);
    const conversation = await ctx.db.get(id);
    if (!conversation || conversation.userId !== user._id) {
      throw new Error("Not found");
    }
    await ctx.db.patch(id, { title });
  },
});

export const remove = mutation({
  args: { id: v.id("conversations") },
  handler: async (ctx, { id }) => {
    const user = await requireUser(ctx);
    const conversation = await ctx.db.get(id);
    if (!conversation || conversation.userId !== user._id) {
      throw new Error("Not found");
    }
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) => q.eq("conversationId", id))
      .collect();
    for (const m of messages) {
      await ctx.db.delete(m._id);
    }
    await ctx.db.delete(id);
  },
});
