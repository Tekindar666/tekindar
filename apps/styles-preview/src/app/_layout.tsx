import { Stack } from "expo-router";
import { LookProvider, useColors } from "../look";

export default function RootLayout() {
  return (
    <LookProvider>
      <Screens />
    </LookProvider>
  );
}

function Screens() {
  const colors = useColors();
  return (
    <Stack
      screenOptions={{
        title: "",
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.foreground,
        headerShadowVisible: false,
        headerBackButtonDisplayMode: "minimal",
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  );
}
