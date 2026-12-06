import { tokens } from "@meju/ui/src/tokens";
import { StyleSheet } from "react-native";

export { tokens };

export const textStyles = StyleSheet.create({
  body: { color: tokens.color.foreground, fontSize: 16, fontWeight: "600", lineHeight: 24 },
  heading: { color: tokens.color.foreground, fontSize: 24, fontWeight: "700", lineHeight: 30 },
  muted: { color: tokens.color.muted, fontSize: 14, lineHeight: 22 },
  label: { color: tokens.color.foreground, fontSize: 14, fontWeight: "600", lineHeight: 20 },
});

export const layoutStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.background },
  content: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    padding: tokens.spacing[6],
    paddingBottom: tokens.spacing[8],
    gap: tokens.spacing[6],
  },
  group: { gap: tokens.spacing[4] },
  field: { gap: tokens.spacing[2] },
  input: {
    backgroundColor: tokens.color.surface,
    color: tokens.color.foreground,
    fontSize: 16,
    minHeight: 44,
    paddingHorizontal: tokens.spacing[3],
    paddingVertical: tokens.spacing[2],
    borderRadius: tokens.radius.md,
  },
  loading: {
    flex: 1,
    backgroundColor: tokens.color.background,
    alignItems: "center",
    justifyContent: "center",
  },
});
