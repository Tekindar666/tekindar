import type { MutationCtx, QueryCtx } from "./_generated/server";

export async function getCurrentUser(ctx: QueryCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;

  return await ctx.db
    .query("users")
    .withIndex("by_tokenIdentifier", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
    .unique();
}

export async function requireUserId(ctx: QueryCtx) {
  const user = await getCurrentUser(ctx);
  if (!user) throw new Error("Authentication required");
  return user._id;
}

export async function getOrCreateUserId(ctx: MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Authentication required");

  const user = await getCurrentUser(ctx);
  if (user) return user._id;

  return await ctx.db.insert("users", {
    tokenIdentifier: identity.tokenIdentifier,
    ...(identity.name ? { name: identity.name, displayName: identity.name } : {}),
    ...(identity.email ? { email: identity.email } : {}),
    ...(identity.pictureUrl ? { image: identity.pictureUrl } : {}),
  });
}
