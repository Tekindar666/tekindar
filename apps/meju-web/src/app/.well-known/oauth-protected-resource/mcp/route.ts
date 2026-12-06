import {
  metadataCorsOptionsRequestHandler,
  protectedResourceHandlerClerk,
} from "@clerk/mcp-tools/next";
import { MCP_RESOURCE_URL } from "@/lib/mcp/auth";

const handler = protectedResourceHandlerClerk({
  resource: MCP_RESOURCE_URL,
});

const corsHandler = metadataCorsOptionsRequestHandler();

export { handler as GET, corsHandler as OPTIONS };
