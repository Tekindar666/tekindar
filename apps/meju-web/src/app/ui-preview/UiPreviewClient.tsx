"use client";

import { useState } from "react";
import { Button, Container, Text, tokens } from "@meju/ui";

export default function UiPreviewClient() {
  const [pressed, setPressed] = useState(false);

  return (
    <Container style={{ paddingTop: 40, paddingBottom: 64 }}>
      <div style={{ display: "grid", gap: 32 }}>
        <div style={{ display: "grid", gap: 8 }}>
          <Text variant="label">MEJU · COMPONENT PREVIEW</Text>
          <Text variant="heading">Shared components</Text>
          <Text variant="muted">
            Resize the window to see the container spacing adapt.
          </Text>
        </div>

        <div style={{ display: "grid", gap: 14 }}>
          <Text variant="label">TEXT</Text>
          <Text variant="heading">Heading text</Text>
          <Text>Body text for regular content.</Text>
          <Text variant="muted">Muted text for secondary information.</Text>
          <Text variant="label">Small label text</Text>
        </div>

        <div style={{ display: "grid", gap: 14 }}>
          <Text variant="label">BUTTONS</Text>
          <div style={{ display: "flex", flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
            <Button
              label={pressed ? "Pressed" : "Primary button"}
              onClick={() => setPressed(!pressed)}
            />
            <Button label="Quiet button" variant="quiet" onClick={() => {}} />
          </div>
        </div>

        <div
          style={{ display: "grid", gap: 8, padding: 16, backgroundColor: tokens.color.surface }}
        >
          <Text variant="label">DESIGN TOKENS</Text>
          <Text variant="muted">
            Background {tokens.color.background} · Text {tokens.color.foreground} · Muted {tokens.color.muted}
          </Text>
        </div>
      </div>
    </Container>
  );
}
