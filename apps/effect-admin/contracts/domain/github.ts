import { Schema } from "effect";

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
