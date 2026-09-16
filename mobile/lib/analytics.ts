import PostHog from "posthog-react-native";
import { isAnalyticsConfigured, posthogApiKey, posthogHost } from "@/lib/env";

// Module-level singleton, same approach lib/supabase.ts uses for its client.
let client: PostHog | null = null;

export function initAnalytics(): void {
  if (!isAnalyticsConfigured || client) return;
  client = new PostHog(posthogApiKey!, {
    host: posthogHost,
    // Explicit track() calls everywhere in this app instead — no autocapture.
    captureAppLifecycleEvents: false,
  });
}

// Record<string, unknown> keeps this interface identical to the web implementation; every value we
// actually pass at call sites is a plain string/number/boolean/array, which is JSON-safe. Cast as
// Parameters<...> rather than naming PostHog's internal properties type, which isn't publicly exported.
export function identifyUser(userId: string, props?: Record<string, unknown>): void {
  client?.identify(userId, props as Parameters<PostHog["identify"]>[1]);
}

export function track(event: string, props?: Record<string, unknown>): void {
  client?.capture(event, props as Parameters<PostHog["capture"]>[1]);
}

export function resetAnalytics(): void {
  client?.reset();
}
