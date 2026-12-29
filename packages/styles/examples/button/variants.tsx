import { Button, Stack } from "@tekindar/styles";

export default function ButtonVariants() {
  return (
    <Stack direction="row" gap="lg" wrap>
      <Button onPress={() => {}}>Save recipe</Button>
      <Button variant="quiet" onPress={() => {}}>
        cancel
      </Button>
      <Button variant="danger" onPress={() => {}}>
        Delete
      </Button>
      <Button disabled onPress={() => {}}>
        Publish
      </Button>
    </Stack>
  );
}
