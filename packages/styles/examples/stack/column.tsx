import { Stack, Text } from "@tekindar/styles";

export default function Column() {
  return (
    <Stack gap="xs">
      <Text>Miso soup</Text>
      <Text size="sm" muted>
        10 minutes
      </Text>
    </Stack>
  );
}
