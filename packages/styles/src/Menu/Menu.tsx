"use client";

import { useId, useRef, type KeyboardEvent } from "react";
import buttonStyles from "../Button/Button.module.css";
import styles from "./Menu.module.css";
import type { MenuProps } from "./Menu.types";

function openWithArrow(event: KeyboardEvent<HTMLButtonElement>) {
  if (event.key !== "ArrowDown") return;
  event.preventDefault();
  event.currentTarget.click();
}

function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  // Closing gives focus back to the button, and Tab goes on from there.
  if (event.key === "Tab") return event.currentTarget.hidePopover();

  const items = [...event.currentTarget.querySelectorAll("button")];
  const current = items.findIndex((item) => item === document.activeElement);
  const targets: Record<string, number | undefined> = {
    ArrowDown: (current + 1) % items.length,
    ArrowUp: current - 1,
    Home: 0,
    End: -1,
  };
  const target = targets[event.key];
  if (target === undefined) return;
  event.preventDefault();
  items.at(target)?.focus();
}

export function Menu({ label, items, style }: MenuProps) {
  const id = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const anchor = `--menu-${id}`;

  return (
    <>
      <button
        type="button"
        id={`${id}-button`}
        className={buttonStyles.button}
        data-variant="quiet"
        aria-haspopup="menu"
        popoverTarget={id}
        onKeyDown={openWithArrow}
        style={{ ...style, anchorName: anchor }}
      >
        {label}
      </button>
      <div
        ref={listRef}
        id={id}
        popover="auto"
        role="menu"
        aria-labelledby={`${id}-button`}
        tabIndex={-1}
        className={styles.list}
        style={{ positionAnchor: anchor }}
        onKeyDown={moveFocus}
        onToggle={(event) => {
          if (event.newState === "open") event.currentTarget.querySelector("button")?.focus();
        }}
      >
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            role="menuitem"
            tabIndex={-1}
            className={styles.item}
            data-danger={item.danger}
            onClick={() => {
              // First, so that a Dialog opened by onPress gives focus back to the menu's button.
              listRef.current?.hidePopover();
              item.onPress();
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
    </>
  );
}
