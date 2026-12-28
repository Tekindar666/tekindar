import { Stack, Text } from "@tekindar/styles";

export default function TextStyles() {
  return (
    <Stack gap="sm">
      <Text>Cook the rice first.</Text>
      <Text muted>It takes the longest.</Text>
      <Text size="sm" muted>
        Added yesterday
      </Text>
    </Stack>
  );
}
