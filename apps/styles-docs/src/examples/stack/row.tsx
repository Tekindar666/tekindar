import { Button, Stack, Text } from "@tekindar/styles";

export default function Row() {
  return (
    <Stack direction="row" justify="between">
      <Text>eggs</Text>
      <Button variant="quiet" label="Remove eggs" onPress={() => {}}>
        remove
      </Button>
    </Stack>
  );
}
