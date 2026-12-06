# @meju/ui

Web-only React components using HTML, CSS, and shared design tokens.
Expo components and styling are deferred; these components cannot render in React Native.

## Use

```tsx
import { Button, Container, Text, TextField } from "@meju/ui";

export function Example() {
  return (
    <Container compactPadding={16} widePadding={40} style={{ gap: 16 }}>
      <Text as="h1" variant="heading">Dinner, figured out.</Text>
      <Text variant="muted">A short supporting description.</Text>
      <TextField label="Recipe name" name="name" />
      <Button label="Explore recipes" onClick={() => {}} />
    </Container>
  );
}
```

All components accept standard HTML props and CSS `style` objects.

- `Button` renders a button, defaults to `type="button"`, and accepts children or a
  `label`. Its `primary` and `quiet` variants currently share the same appearance.
- `Container` renders a centered flex-column div with a maximum width. Horizontal
  padding switches from `compactPadding` to `widePadding` at 720px using CSS.
- `Text` supports `body`, `heading`, `muted`, and `label` variants. Use `as` to
  select a semantic element; headings default to h2, other variants to p.
- `TextField` renders an input, or a textarea with `multiline`. Labels are linked
  to their control. Use standard `onChange` events; `style` applies to the control.
- `Form` controls field spacing and accepts `onSubmit`.
- `Fieldset` groups fields with a `legend`, padding, and spacing, without a border.
- `FluidNav` wraps links with a sliding hover/active pill. Pass `activeHref` and
  mark the corresponding child link with `aria-current="page"`. Keyboard focus
  moves the pill too; reduced-motion preferences disable its animation.
- `ReadingPage` provides a narrow, centered reading layout with heading, date,
  and link typography. `ChronologicalList` arranges title/date rows inside it.
- `FormSubmit` reuses `Button` with `type="submit"`.

## Styling

Shared colors, spacing, and radii are exported as `tokens`.
Component appearance lives in `src/primitives/`; responsive container rules and
button hover/active states live in `primitives.module.css`.
Page width, placement, and content remain the page's responsibility.

## Setup

Add `@meju/ui` to the web app and transpile it in Next.js.
React Native Web and its module aliases are not needed.
