import type { AuthConfig } from "convex/server";
import { env } from "./_generated/server";

export default {
  providers: [
    {
      domain: env.CLERK_JWT_ISSUER_DOMAIN,
      applicationID: "convex",
    },
    {
      type: "customJwt",
      issuer: env.CLERK_JWT_ISSUER_DOMAIN,
      jwks: `${env.CLERK_JWT_ISSUER_DOMAIN}/.well-known/jwks.json`,
      algorithm: "RS256",
      applicationID: "https://www.meju.app/mcp",
    },
  ],
} satisfies AuthConfig;
