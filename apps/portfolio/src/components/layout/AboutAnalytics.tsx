"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

function trackAboutOnly(event: BeforeSendEvent) {
  return new URL(event.url).pathname === "/" ? event : null;
}

export function AboutAnalytics() {
  return <Analytics beforeSend={trackAboutOnly} />;
}
