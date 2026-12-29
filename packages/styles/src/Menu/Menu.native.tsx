import { Button } from "../Button/Button";
import { useSheet } from "../Sheet/Sheet";
import type { MenuProps } from "./Menu.types";

export function Menu({ label, items, cancelLabel, style }: MenuProps) {
  const { open, list } = useSheet({ title: label, items, cancelLabel });
  return (
    <>
      <Button variant="quiet" onPress={open} style={style}>
        {label}
      </Button>
      {list}
    </>
  );
}
