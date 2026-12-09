# Welcome to your Convex functions directory!

Write your Convex functions here.
See https://docs.convex.dev/functions for more.

A query function that takes two arguments looks like:

```ts
// convex/myFunctions.ts
import { query } from "./_generated/server";
import { v } from "convex/values";

export const myQueryFunction = query({
  // Validators for arguments.
  args: {
    first: v.number(),
    second: v.string(),
  },

  // Function implementation.
  handler: async (ctx, args) => {
    // Read the database as many times as you need here.
    // See https://docs.convex.dev/database/reading-data.
    const documents = await ctx.db.query("tablename").collect();

    // Arguments passed from the client are properties of the args object.
    console.log(args.first, args.second);

    // Write arbitrary JavaScript here: filter, aggregate, build derived data,
    // remove non-public properties, or create new objects.
    return documents;
  },
});
```

Using this query function in a React component looks like:

```ts
const data = useQuery(api.myFunctions.myQueryFunction, {
  first: 10,
  second: "hello",
});
```

A mutation function looks like:

```ts
// convex/myFunctions.ts
import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const myMutationFunction = mutation({
  // Validators for arguments.
  args: {
    first: v.string(),
    second: v.string(),
  },

  // Function implementation.
  handler: async (ctx, args) => {
    // Insert or modify documents in the database here.
    // Mutations can also read from the database like queries.
    // See https://docs.convex.dev/database/writing-data.
    const message = { body: args.first, author: args.second };
    const id = await ctx.db.insert("messages", message);

    // Optionally, return a value from your mutation.
    return await ctx.db.get("messages", id);
  },
});
```

Using this mutation function in a React component looks like:

```ts
const mutation = useMutation(api.myFunctions.myMutationFunction);
function handleButtonPress() {
  // fire and forget, the most common way to use mutations
  mutation({ first: "Hello!", second: "me" });
  // OR
  // use the result once the mutation has completed
  mutation({ first: "Hello!", second: "me" }).then((result) =>
    console.log(result),
  );
}
```

Use the Convex CLI to push your functions to a deployment. See everything
the Convex CLI can do by running `npx convex -h` in your project root
directory. To learn more, launch the docs with `npx convex docs`.

## Authentication data and administration

Clerk issues the user sessions and JWTs. The app passes those JWTs to Convex
through `ConvexProviderWithClerk`; `convex/auth.config.ts` validates them using
the deployment's `CLERK_JWT_ISSUER_DOMAIN`.

The global `components/auth/profile-sync.tsx` component synchronizes the signed-in
Clerk user with Convex after authentication is ready; this does not use a
webhook. `profiles.ensureCurrentUser` is idempotent and creates or updates the
profile and `authIdentities` mapping directly from the authenticated Clerk
identity. Existing `authIdentities` mappings are preserved, but new users do not
depend on a Better Auth lookup to create their profile.
If Clerk is signed in but Convex cannot authenticate the session, enable the
Clerk Convex integration or configure a JWT template named `convex` with the
`convex` audience; the issuer must match `CLERK_JWT_ISSUER_DOMAIN`.

The public `newsletter.subscribe` mutation normalizes and validates submitted
email addresses, prevents duplicate active subscriptions, and reactivates an
existing unsubscribed address when its owner subscribes again.

The admin page is a protected dashboard shell. Its admin status is checked by
Convex against the server-side `ADMIN_EMAIL` setting and requires a verified
Clerk email. Every admin query and mutation must enforce the same server-side
check; client-side navigation is not an authorization boundary.

Configure `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` in the
Next.js environment, and `CLERK_JWT_ISSUER_DOMAIN` in each Convex deployment.
Enable email/password and Google sign-in in Clerk Dashboard. Existing Better
Auth passwords and sessions are not migrated; users sign in or register with
Clerk using their existing verified email to recover their application data.
