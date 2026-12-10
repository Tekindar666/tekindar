import { Data } from "effect";

export class GithubNetworkError extends Data.TaggedError("GithubNetworkError")<{
  readonly cause: unknown;
}> {}

export class GithubHttpError extends Data.TaggedError("GithubHttpError")<{
  readonly status: number;
}> {}

export class GithubJsonError extends Data.TaggedError("GithubJsonError")<{
  readonly cause: unknown;
}> {}

export class GithubGraphqlError extends Data.TaggedError("GithubGraphqlError")<{
  readonly errors: unknown;
}> {}

export type GithubClientError =
  | GithubNetworkError
  | GithubHttpError
  | GithubJsonError
  | GithubGraphqlError;
