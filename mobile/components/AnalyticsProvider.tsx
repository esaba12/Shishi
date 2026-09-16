import React, { useEffect } from "react";
import { initAnalytics, identifyUser, resetAnalytics } from "@/lib/analytics";
import { isSupabaseConfigured, isDemoSessionActive } from "@/lib/env";
import { useAuth } from "@/context/AuthContext";

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  const { profile, isAuthenticated } = useAuth();

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    if (isAuthenticated && profile) {
      identifyUser(profile.id, {
        roles: profile.roles,
        is_demo: isDemoSessionActive() || !isSupabaseConfigured,
      });
    } else {
      resetAnalytics();
    }
  }, [isAuthenticated, profile]);

  return <>{children}</>;
}
