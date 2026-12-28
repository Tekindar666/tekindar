import { Heading, Stack } from "@tekindar/styles";

export default function HeadingLevels() {
  return (
    <Stack>
      <Heading level={1}>Miso soup</Heading>
      <Heading>Ingredients</Heading>
      <Heading level={3}>For the broth</Heading>
    </Stack>
  );
}
