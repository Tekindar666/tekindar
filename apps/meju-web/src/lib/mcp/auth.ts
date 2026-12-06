import { createClerkClient } from "@clerk/backend";
import { verifyClerkToken } from "@clerk/mcp-tools/server";

export const MCP_RESOURCE_URL = process.env.MCP_RESOURCE_URL ?? "https://www.meju.app/mcp";

export const RESOURCE_METADATA_URL = new URL(
  "/.well-known/oauth-protected-resource/mcp",
  MCP_RESOURCE_URL,
).href;

const clerkClient = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY,
  publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
});

export async function verifyMcpToken(request: Request) {
  try {
    const authResult = await clerkClient.authenticateRequest(request, {
      acceptsToken: "oauth_token",
      audience: MCP_RESOURCE_URL,
    });

    if (!authResult.isAuthenticated) {
      console.warn("MCP authentication rejected", {
        hasBearerToken: request.headers.get("authorization")?.startsWith("Bearer ") ?? false,
        reason: authResult.reason,
        expectedAudience: MCP_RESOURCE_URL,
      });
      return undefined;
    }

    const authInfo = verifyClerkToken(authResult.toAuth(), authResult.token);
    return authInfo ? { ...authInfo, resourceMetadataUrl: RESOURCE_METADATA_URL } : undefined;
  } catch {
    return undefined;
  }
}
