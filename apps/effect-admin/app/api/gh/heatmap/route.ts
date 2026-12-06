import { Effect, Schema } from "effect";
import { ContributionCalendar } from "./schema";
import {
  GithubConfigError,
  GithubGraphqlError,
  GithubHttpError,
  GithubJsonError,
  GithubNetworkError,
} from "./errors";
import { NextRequest, NextResponse } from "next/server";

const GH_TOKEN = process.env.GITHUB_TOKEN;

export async function GET(request: NextRequest) {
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

  const fetchGithubGraphQl = (token: string, query: string) =>
    Effect.tryPromise({
      try: () =>
        fetch("https://api.github.com/graphql", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ query }),
          cache: "no-store",
          signal: AbortSignal.timeout(10_000),
        }),
      catch: (cause) => new GithubNetworkError({ cause }),
    });

  const fetchHeatmap = Effect.gen(function* () {
    if (!GH_TOKEN) {
      return yield* Effect.fail(new GithubConfigError({ setting: "GITHUB_TOKEN" }));
    }

    const response = yield* fetchGithubGraphQl(GH_TOKEN, query);

    if (!response.ok) {
      return yield* Effect.fail(new GithubHttpError({ status: response.status }));
    }
    const result = yield* Effect.tryPromise({
      try: () => response.json(),
      catch: (cause) => new GithubJsonError({ cause }),
    });
    if (result.errors?.length) {
      return yield* Effect.fail(new GithubGraphqlError({ errors: result.errors }));
    }
    const calendar = result.data?.viewer?.contributionsCollection?.contributionCalendar;

    return yield* Schema.decodeUnknownEffect(ContributionCalendar)(calendar);
  });

  return NextResponse.json(
    {
      message: await Effect.runPromise(fetchHeatmap),
    },
    { status: 201 },
  );
}
