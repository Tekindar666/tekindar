import { Stack, Tag } from "@tekindar/styles";

export default function RecipeTags() {
  return (
    <Stack direction="row" gap="sm" wrap>
      <Tag>soup</Tag>
      <Tag>quick</Tag>
      <Tag>weeknight dinner</Tag>
    </Stack>
  );
}
