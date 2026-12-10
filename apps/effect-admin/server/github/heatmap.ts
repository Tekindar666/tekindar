import { Effect, Schema } from "effect";
import { ContributionCalendar } from "@/contracts/domain/github";
import { GithubClient } from "./client";
import type { GithubClientError } from "./errors";

const query = `
  query {
    viewer {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              color
            }
          }
        }
      }
    }
  }
`;

const HeatmapData = Schema.Struct({
  viewer: Schema.Struct({
    contributionsCollection: Schema.Struct({
      contributionCalendar: ContributionCalendar,
    }),
  }),
});

export const getHeatmap: Effect.Effect<
  ContributionCalendar,
  GithubClientError | Schema.SchemaError,
  GithubClient
> = Effect.gen(function* () {
  const github = yield* GithubClient;
  const data = yield* github.graphql(query, HeatmapData);
  return data.viewer.contributionsCollection.contributionCalendar;
}).pipe(Effect.withSpan("getHeatmap"));
