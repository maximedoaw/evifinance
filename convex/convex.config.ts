import { defineApp } from "convex/server";
import betterAuth from "@convex-dev/better-auth/convex.config";
import { v } from "convex/values";

const app = defineApp({
  env: {
    CLERK_JWT_ISSUER_DOMAIN: v.string(),
    ADMIN_EMAIL: v.string(),
  },
});
app.use(betterAuth);

export default app;
