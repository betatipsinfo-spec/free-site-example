import { mutation, query } from "./_generated/server";

export const store = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Called storeUser without being authenticated");
    }

    // Check if we've already stored this identity.
    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier)
      )
      .unique();

    if (user !== null) {
      // If we've seen this identity before but the details have changed, patch them.
      const name = identity.name ?? user.name;
      const email = identity.email ?? user.email;
      const pictureUrl = identity.pictureUrl ?? user.pictureUrl;

      if (
        user.name !== name ||
        user.email !== email ||
        user.pictureUrl !== pictureUrl
      ) {
        await ctx.db.patch(user._id, {
          name,
          email,
          pictureUrl,
        });
      }
      return user._id;
    }

    // If it's a new identity, create a new `users` table entry.
    return await ctx.db.insert("users", {
      name: identity.name ?? "Anonymous",
      email: identity.email,
      pictureUrl: identity.pictureUrl,
      tokenIdentifier: identity.tokenIdentifier,
    });
  },
});

export const getMe = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }
    return await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier)
      )
      .unique();
  },
});
