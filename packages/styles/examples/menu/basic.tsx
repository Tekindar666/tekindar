import { useState } from "react";
import { Menu, Stack, Text } from "@tekindar/styles";

export default function RecipeMenu() {
  const [servings, setServings] = useState(2);

  return (
    <Stack direction="row" justify="between">
      <Text>Miso soup for {servings}</Text>
      <Menu
        label="more"
        items={[
          { label: "Double it", onPress: () => setServings(servings * 2) },
          { label: "Start over", onPress: () => setServings(2), danger: true },
        ]}
      />
    </Stack>
  );
}
