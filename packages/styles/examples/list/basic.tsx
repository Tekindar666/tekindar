import { useState } from "react";
import { Button, EmptyState, List, ListItem, Tag } from "@tekindar/styles";

const pantry = [
  { name: "eggs", place: "fridge" },
  { name: "butter", place: "fridge" },
  { name: "rice", place: "shelf" },
];

export default function PantryList() {
  const [items, setItems] = useState(pantry);

  if (items.length === 0) return <EmptyState title="Nothing here yet" />;

  return (
    <List>
      {items.map(({ name, place }) => (
        <ListItem key={name} title={name}>
          <Tag>{place}</Tag>
          <Button
            variant="quiet"
            label={`Remove ${name}`}
            onPress={() => setItems(items.filter((item) => item.name !== name))}
          >
            remove
          </Button>
        </ListItem>
      ))}
    </List>
  );
}
