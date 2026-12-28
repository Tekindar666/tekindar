import { Button, Stack, Text, Theme } from "@tekindar/styles";

export default function NestedTheme() {
  return (
    <Stack>
      <Text>This text follows the theme around it.</Text>
      <Theme palette="still" mode="dark">
        <Text>This part is always still and dark.</Text>
        <Button onPress={() => {}}>Save</Button>
      </Theme>
    </Stack>
  );
}
