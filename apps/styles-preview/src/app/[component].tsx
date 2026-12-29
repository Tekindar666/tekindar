import { Choice, Heading, Link, Screen, Stack, Text } from "@tekindar/styles";
import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";
import { Code } from "../code";
import { docsUrl } from "../docs";
import { components, examples } from "../examples";
import { LookChoices, useLook } from "../look";
import WebExample from "../web-example";

export default function ComponentScreen() {
  const { component: slug } = useLocalSearchParams<{ component: string }>();
  const { look, change } = useLook();
  const component = components.find((other) => other.slug === slug);

  return (
    <Screen title={component?.title ?? "Not found"}>
      <LookChoices />
      <Choice
        label="Version"
        options={[
          { value: "native", label: "native" },
          { value: "web", label: "web" },
        ]}
        value={look.version}
        onChange={(version) => change({ version })}
      />
      {component?.examples.map((example) => (
        <Stack key={example.name}>
          <Heading>{example.title}</Heading>
          {look.version === "web" ? (
            <WebExample
              name={example.name}
              palette={look.palette}
              mode={look.mode}
              // The webview is as high as its content. It has 8 pixels of padding inside.
              dom={{
                matchContents: true,
                scrollEnabled: false,
                containerStyle: { width: "auto", marginHorizontal: -8 },
              }}
            />
          ) : example.isWebOnly ? (
            <Text muted>Web only.</Text>
          ) : (
            <NativeExample name={example.name} />
          )}
          <Code>{example.source}</Code>
        </Stack>
      ))}
      <Link href={docsUrl(slug)}>Props and notes in the docs</Link>
    </Screen>
  );
}

function NativeExample({ name }: { name: string }) {
  const Example = examples[name]?.default;
  // A Screen fills what's around it, so give it something to fill.
  const isScreen = name.startsWith("screen/");
  return <View style={isScreen && { height: 360 }}>{Example && <Example />}</View>;
}
