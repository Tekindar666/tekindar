import { createMcpHandler, withMcpAuth } from "mcp-handler";
import { verifyMcpToken, MCP_RESOURCE_URL } from "@/lib/mcp/auth";
import { registerRecipeTools } from "@/lib/mcp/tool";

const handler = createMcpHandler((server) => {
  registerRecipeTools(server);
  server.registerTool("ping", { description: "quick check for wiring up things" }, async () => ({
    content: [{ type: "text", text: "pong" }],
  }));
});

const authHandler = withMcpAuth(handler, (request) => verifyMcpToken(request), {
  required: true,
  resourceUrl: new URL(MCP_RESOURCE_URL).origin,
  resourceMetadataPath: "/.well-known/oauth-protected-resource/mcp",
});

export { authHandler as GET, authHandler as POST };
