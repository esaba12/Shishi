import React from "react";
import { ActivityIndicator, View } from "react-native";
import { Redirect, useLocalSearchParams } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { colors } from "@/constants/theme";

export default function Index() {
  const { isLoading, isAuthenticated, hasOnboarded } = useAuth();
  // Set by verify.tsx when sign-in was reached via the "sign in to see this dinner" prompt — only
  // honored for a returning user; a brand-new profile still needs onboarding first.
  const { redirectTo } = useLocalSearchParams<{ redirectTo?: string }>();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.brand} size="large" />
      </View>
    );
  }
  if (!isAuthenticated) return <Redirect href="/(auth)/welcome" />;
  if (!hasOnboarded) return <Redirect href="/(onboarding)/role-select" />;
  if (redirectTo) return <Redirect href={redirectTo} />;
  return <Redirect href="/(tabs)" />;
}
