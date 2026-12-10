import { Config, Context, Effect, Layer, Redacted, Schema } from "effect";
import {
  type GithubClientError,
  GithubGraphqlError,
  GithubHttpError,
  GithubJsonError,
  GithubNetworkError,
} from "./errors";

const GraphqlResponse = Schema.Struct({
  data: Schema.optional(Schema.Unknown),
  errors: Schema.optional(Schema.Array(Schema.Unknown)),
});

export class GithubClient extends Context.Service<
  GithubClient,
  {
    graphql<A>(
      query: string,
      schema: Schema.Decoder<A>,
    ): Effect.Effect<A, GithubClientError | Schema.SchemaError>;
  }
>()("effect-admin/github/GithubClient") {
  static readonly layer = Layer.effect(
    GithubClient,
    Effect.gen(function* () {
      const token = yield* Config.Redacted("GITHUB_TOKEN");

      const graphql = <A>(query: string, schema: Schema.Decoder<A>) =>
        Effect.gen(function* () {
          const response = yield* Effect.tryPromise({
            try: () =>
              fetch("https://api.github.com/graphql", {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${Redacted.value(token)}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ query }),
                cache: "no-store",
                signal: AbortSignal.timeout(10_000),
              }),
            catch: (cause) => new GithubNetworkError({ cause }),
          });

          if (!response.ok) {
            return yield* new GithubHttpError({ status: response.status });
          }

          const json = yield* Effect.tryPromise({
            try: () => response.json(),
            catch: (cause) => new GithubJsonError({ cause }),
          });

          const result = yield* Schema.decodeUnknownEffect(GraphqlResponse)(json);
          if (result.errors?.length) {
            return yield* new GithubGraphqlError({ errors: result.errors });
          }

          return yield* Schema.decodeUnknownEffect(schema)(result.data);
        }).pipe(Effect.withSpan("GithubClient.graphql"));

      return GithubClient.of({ graphql });
    }),
  );
}
