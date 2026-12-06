import type { ComponentProps } from "react";
import { Button } from "./Button";
import { tokens } from "../tokens";

export function Form({ style, ...props }: ComponentProps<"form">) {
  return (
    <form
      {...props}
      style={{
        display: "grid",
        gap: tokens.spacing[6],
        color: tokens.color.foreground,
        ...style,
      }}
    />
  );
}

export function FormSubmit(props: ComponentProps<typeof Button>) {
  return <Button {...props} type="submit" />;
}
