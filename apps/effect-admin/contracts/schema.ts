import { Schema } from "effect";
import { HttpApi, HttpApiEndpoint, HttpApiError, HttpApiGroup } from "effect/http-api";

// the shape for github api
export const ContributionDay = Schema.Struct({
  date: Schema.String,
  contributionCount: Schema.Number,
  color: Schema.String,
});

export const ContributionCalendar = Schema.Struct({
  totalContributions: Schema.Number,
  weeks: Schema.Array(
    Schema.Struct({
      contributionDays: Schema.Array(ContributionDay),
    }),
  ),
});

export type ContributionCalendar = typeof ContributionCalendar.Type;

export const AdminApi = HttpApi.make("api").add(
  HttpApiGroup.make("github").add(
    // GET /gh/heatmap/
    HttpApiEndpoint.get("getGhHeatmap", "/api/gh/heatmap", {
      success: ContributionCalendar,
      error: HttpApiError.NotFound, // todo: replace with real errors
    }),
  ),
);
