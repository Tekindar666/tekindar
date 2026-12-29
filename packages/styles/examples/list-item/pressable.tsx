import { useState } from "react";
import { List, ListItem, Tag, Text, Toggle } from "@tekindar/styles";

const recipes = [
  { name: "Miso soup", time: "10 minutes", tag: "soup" },
  { name: "Mapo tofu", time: "25 minutes", tag: "dinner" },
];

export default function RecipeRows() {
  const [opened, setOpened] = useState("nothing");
  const [saved, setSaved] = useState<string[]>([]);

  return (
    <>
      <List>
        {recipes.map(({ name, time, tag }) => (
          <ListItem key={name} title={name} detail={time} onPress={() => setOpened(name)}>
            <Tag>{tag}</Tag>
            <Toggle
              on={saved.includes(name)}
              onChange={(on) =>
                setSaved(on ? [...saved, name] : saved.filter((other) => other !== name))
              }
            >
              saved
            </Toggle>
          </ListItem>
        ))}
      </List>
      <Text size="sm" muted>
        Opened: {opened}
      </Text>
    </>
  );
}
