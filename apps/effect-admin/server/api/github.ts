import { AdminApi } from "@/contracts/schema";
import { HttpApiBuilder } from "effect/http-api";
import { getHeatmap } from "../github/heatmap";
import { Effect } from "effect";

export const GithubApiHandlers = HttpApiBuilder.group(AdminApi, "github", (handlers) =>
  handlers.handle("getGhHeatmap", () => getHeatmap.pipe(Effect.orDie)),
);
