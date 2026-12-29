import { ClerkProvider, useAuth } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { Theme } from "@tekindar/styles";
import { radius, space } from "@tekindar/styles/src/tokens";
import { ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { Tabs } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colors } from "../colors";
import { LocaleProvider, useAppLocale } from "../locale-context";

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;
const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL;

if (!publishableKey) {
  throw new Error("Set EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in apps/mobile/.env.local");
}
if (!convexUrl) {
  throw new Error("Set EXPO_PUBLIC_CONVEX_URL in apps/mobile/.env.local");
}

const clerkPublishableKey: string = publishableKey;
const convex = new ConvexReactClient(convexUrl);

export default function RootLayout() {
  return (
    <Theme palette="still" mode="dark">
      <LocaleProvider>
        <AppLayout />
      </LocaleProvider>
    </Theme>
  );
}

function AppLayout() {
  const { m } = useAppLocale();
  return (
    <ClerkProvider publishableKey={clerkPublishableKey} tokenCache={tokenCache}>
      {/* oxlint-disable-next-line react/hooks -- ConvexProviderWithClerk takes the hook and calls it itself */}
      <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
        <StatusBar style="light" />
        <Tabs
          screenOptions={{
            sceneStyle: { backgroundColor: colors.background },
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.foreground,
            headerTitleStyle: { fontSize: 18, fontWeight: "600" },
            headerShadowVisible: false,
            tabBarStyle: {
              backgroundColor: colors.background,
              borderTopColor: colors.line,
            },
            tabBarActiveTintColor: colors.foreground,
            tabBarInactiveTintColor: colors.muted,
            tabBarLabelStyle: { fontSize: 14, fontWeight: "600" },
            tabBarIconStyle: { display: "none" },
            tabBarItemStyle: {
              borderRadius: radius.full,
              marginHorizontal: space.xs,
              marginVertical: space.xs,
              paddingVertical: space.sm,
            },
          }}
        >
          <Tabs.Screen name="(recipes)" options={{ title: m.recipes, headerShown: false }} />
          <Tabs.Screen
            name="create"
            options={{
              title: m.create,
              headerTitle: "",
            }}
          />
          <Tabs.Screen name="pantry" options={{ title: m.pantry }} />
          <Tabs.Screen name="settings" options={{ title: m.settings }} />
        </Tabs>
      </ConvexProviderWithClerk>
    </ClerkProvider>
  );
}
