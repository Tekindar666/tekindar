import { EmptyState, Link, List, ListItem, Screen, Text, TextField } from "@tekindar/styles";
import { Link as RouterLink } from "expo-router";
import { useState } from "react";
import { docsUrl } from "../docs";
import { components } from "../examples";
import { LookChoices } from "../look";

export default function ComponentList() {
  const [search, setSearch] = useState("");
  const query = search.replaceAll(/\s/g, "").toLowerCase();
  const found = components.filter(({ title }) => title.toLowerCase().includes(query));

  return (
    <Screen title="styles">
      <LookChoices />
      <TextField
        label="Find a component"
        placeholder="button"
        value={search}
        onChange={setSearch}
      />
      <List>
        {found.map(({ slug, title }) => (
          <ListItem key={slug} title={title} href={`/${slug}`} link={RouterLink} />
        ))}
      </List>
      {found.length === 0 && <EmptyState title="Nothing found" />}
      <Text size="sm" muted>
        Props are in the <Link href={docsUrl()}>docs</Link>.
      </Text>
    </Screen>
  );
}
