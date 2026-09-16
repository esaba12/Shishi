import posthog from "posthog-js";
import { isAnalyticsConfigured, posthogApiKey, posthogHost } from "@/lib/env";

let initialized = false;

export function initAnalytics(): void {
  if (!isAnalyticsConfigured || initialized) return;
  posthog.init(posthogApiKey!, {
    api_host: posthogHost,
    // Explicit track() calls everywhere in this app instead — no autocapture, no session replay.
    // capture_pageview is off because Expo Router's static export has no PostHog-recognizable page
    // loads the way a traditional multi-page site does; screen views are tracked explicitly instead.
    autocapture: false,
    capture_pageview: false,
    disable_session_recording: true,
  });
  initialized = true;
}

export function identifyUser(userId: string, props?: Record<string, unknown>): void {
  if (!initialized) return;
  posthog.identify(userId, props);
}

export function track(event: string, props?: Record<string, unknown>): void {
  if (!initialized) return;
  posthog.capture(event, props);
}

export function resetAnalytics(): void {
  if (!initialized) return;
  posthog.reset();
}
