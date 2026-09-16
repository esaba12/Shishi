import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { SuccessBurst } from "@/components/ui/SuccessBurst";
import { LogoMark } from "@/components/brand/Logo";
import { colors, spacing, typography } from "@/constants/theme";
import { useOnboarding } from "@/context/OnboardingContext";
import { useAuth } from "@/context/AuthContext";
import { track } from "@/lib/analytics";
import { AnalyticsEvent } from "@/lib/analyticsEvents";

export default function OnboardingDone() {
  const { draft } = useOnboarding();
  const { completeOnboarding } = useAuth();
  const [status, setStatus] = useState<"saving" | "error" | "done">("saving");

  useEffect(() => {
    completeOnboarding({
      profile: { name: draft.profile.name ?? "You", ...draft.profile },
      roles: draft.roles,
      hostDetails: draft.hostDetails,
      sponsorDetails: draft.sponsorDetails,
    })
      .then(() => {
        track(AnalyticsEvent.OnboardingCompleted, { roles: draft.roles });
        setStatus("done");
      })
      .catch(() => {
        track(AnalyticsEvent.OnboardingFailed, { roles: draft.roles });
        setStatus("error");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Screen scroll={false}>
      <View style={styles.center}>
        {status === "saving" && (
          <>
            <LogoMark size={56} />
            <ActivityIndicator color={colors.brand} />
            <Text style={styles.text}>Setting your table…</Text>
          </>
        )}
        {status === "error" && (
          <>
            <Ionicons name="alert-circle-outline" size={40} color={colors.danger} />
            <Text style={styles.text}>Something went wrong saving your profile.</Text>
            <Button label="Try again" onPress={() => router.replace("/(onboarding)/role-select")} />
          </>
        )}
        {status === "done" && (
          <>
            <SuccessBurst>
              <LogoMark size={72} />
            </SuccessBurst>
            <Text style={styles.title}>You're in.</Text>
            <Text style={styles.text}>Shabbat shalom — let's find your table.</Text>
            <Button label="Enter Shishi" onPress={() => router.replace("/(tabs)")} size="lg" />
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.md },
  title: { ...typography.h1, color: colors.textPrimary },
  text: { ...typography.body, color: colors.textSecondary, textAlign: "center" },
});
