import { MAX_CHAT_MESSAGES, type AgentRequest, type ChatMessage } from "../agent/contract";
import type { PageMode } from "../mayhem/intent";

export function createChatRequest(
  messages: ChatMessage[],
  options: Omit<AgentRequest, "messages" | "mode"> & { mode: PageMode },
): AgentRequest {
  return {
    ...options,
    messages: messages.slice(-MAX_CHAT_MESSAGES).map(({ role, content }) => ({ role, content })),
  };
}
