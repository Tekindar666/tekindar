import type { CallToolResult, McpServer, ServerContext } from "@modelcontextprotocol/server";
import { ConvexHttpClient } from "convex/browser";
import { z } from "zod";
import { api } from "@convex/_generated/api";

const nutrition = z.number().finite().nonnegative();
const name = z.string().refine((value) => value.trim().length > 0, "Recipe name cannot be empty");
const ingredients = z.array(
  z
    .object({
      name: z.string().describe("What you have at home, e.g. eggs"),
      amount: z.string().optional().describe("Quantity and preparation, e.g. 2 large, beaten"),
    })
    .strict(),
);

function clientFor(ctx: ServerContext) {
  const token = ctx.http?.authInfo?.token;
  if (!token) throw new Error("Authentication required");
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) throw new Error("Convex is not configured");
  const client = new ConvexHttpClient(url);
  client.setAuth(token);
  return client;
}

function safeString(value: unknown) {
  return typeof value === "string" ? value.slice(0, 512) : undefined;
}

function authDiagnostics(ctx: ServerContext) {
  const token = ctx.http?.authInfo?.token;
  let convexHostname: string | undefined;
  try {
    convexHostname = new URL(process.env.NEXT_PUBLIC_CONVEX_URL ?? "").hostname;
  } catch {}

  const base = {
    convexHostname,
    hasToken: Boolean(token),
    currentTimeSeconds: Math.floor(Date.now() / 1000),
  };
  if (!token || token.split(".").length !== 3) return { ...base, tokenFormat: "not-jwt" };

  try {
    const [headerPart, payloadPart] = token.split(".");
    const header: unknown = JSON.parse(Buffer.from(headerPart, "base64url").toString("utf8"));
    const payload: unknown = JSON.parse(Buffer.from(payloadPart, "base64url").toString("utf8"));
    if (!header || typeof header !== "object" || !payload || typeof payload !== "object") {
      return { ...base, tokenFormat: "invalid-jwt" };
    }
    const audience = "aud" in payload ? payload.aud : undefined;
    return {
      ...base,
      tokenFormat: "jwt",
      metadataVerified: false,
      issuer: "iss" in payload ? safeString(payload.iss) : undefined,
      audience: Array.isArray(audience)
        ? audience.slice(0, 10).map(safeString)
        : safeString(audience),
      expiresAtSeconds:
        "exp" in payload && typeof payload.exp === "number" ? payload.exp : undefined,
      algorithm: "alg" in header ? safeString(header.alg) : undefined,
      keyId: "kid" in header ? safeString(header.kid) : undefined,
    };
  } catch {
    return { ...base, tokenFormat: "invalid-jwt" };
  }
}

async function toolResult(
  ctx: ServerContext,
  operation: () => Promise<{ recipeId: string }>,
): Promise<CallToolResult> {
  try {
    const result = await operation();
    return {
      content: [{ type: "text", text: JSON.stringify(result) }],
      structuredContent: result,
    };
  } catch (error) {
    console.error("MCP recipe operation failed", error);
    console.error("MCP authentication diagnostics", authDiagnostics(ctx));
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: "Recipe operation failed. Check authentication, recipe ID, ownership, and input, then try again.",
        },
      ],
    };
  }
}

export function registerRecipeTools(server: McpServer) {
  server.registerTool(
    "create_recipe",
    {
      description:
        "Create a recipe in the signed-in user's account. Each ingredient is an object: name is the plain ingredient you would have at home (e.g. eggs), used for search; amount is optional free text for quantity and preparation (e.g. 2 large, beaten). Nutrition is optional and must use the same basis as the recipe. Tags are optional, case-sensitive labels used to filter recipes; they can only be set when creating a recipe.",
      inputSchema: z
        .object({
          name,
          instructions: z.string(),
          ingredients,
          proteinGrams: nutrition.optional(),
          fatGrams: nutrition.optional(),
          caloriesKcal: nutrition.optional(),
          tags: z.array(z.string()).optional(),
        })
        .strict(),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    (args, ctx) =>
      toolResult(ctx, async () => {
        const recipeId = await clientFor(ctx).mutation(api.recipes.create, args);
        return { recipeId };
      }),
  );

  server.registerTool(
    "edit_recipe",
    {
      description:
        "Edit a recipe owned by the signed-in user using its recipeId. Only supplied fields change. Ingredients use the same { name, amount? } objects as create_recipe and replace the entire list; instructions replace the entire text. Set a nutrition field to null to clear it. Omitted fields are preserved.",
      inputSchema: z
        .object({
          recipeId: z.string().min(1),
          name: name.optional(),
          instructions: z.string().optional(),
          ingredients: ingredients.optional(),
          proteinGrams: nutrition.nullable().optional(),
          fatGrams: nutrition.nullable().optional(),
          caloriesKcal: nutrition.nullable().optional(),
        })
        .strict()
        .refine(
          (args) =>
            Object.entries(args).some(([key, value]) => key !== "recipeId" && value !== undefined),
          "Provide at least one field to edit",
        ),
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    (args, ctx) =>
      toolResult(ctx, async () => {
        await clientFor(ctx).mutation(api.recipes.edit, args);
        return { recipeId: args.recipeId };
      }),
  );
}
