import { Data } from "effect";

export class GithubConfigError extends Data.TaggedError("GithubConfigError")<{
  readonly setting: string;
}> {}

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
