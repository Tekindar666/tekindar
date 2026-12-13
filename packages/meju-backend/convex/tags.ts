import { getCurrentUser } from "./auth";
import { paginationResultValidator, paginationOptsValidator } from "convex/server";
import schema from "./schema";
import { query } from "./_generated/server";

const tagsDoc = schema.doc("recipeTags");

export const listTagsByOwner = query({
  args: { paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(tagsDoc),
  handler: async (ctx, args) => {
    if (!(await ctx.auth.getUserIdentity())) throw new Error("Authentication required");
    const user = await getCurrentUser(ctx);
    if (!user) return { page: [], isDone: true, continueCursor: "" };

    return await ctx.db
      .query("recipeTags")
      .withIndex("by_owner_tag", (q) => q.eq("ownerId", user._id))
      .order("desc")
      .paginate(args.paginationOpts);
  },
});
