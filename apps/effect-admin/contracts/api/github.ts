import { HttpApiEndpoint, HttpApiError, HttpApiGroup } from "effect/http-api";
import { ContributionCalendar } from "../domain/github";

export class GithubApiGroup extends HttpApiGroup.make("github")
  .add(
    HttpApiEndpoint.get("getGhHeatmap", "/heatmap", {
      success: ContributionCalendar,
      error: HttpApiError.NotFound, // todo: replace with real errors
    }),
  )
  .prefix("/gh") {}
