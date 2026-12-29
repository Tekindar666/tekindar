"use client";

import { useLayoutEffect, useRef, type ElementType } from "react";
import styles from "./Nav.module.css";
import type { NavProps } from "./Nav.types";

function placePill(pill: HTMLElement | null, anchor: HTMLElement | null | undefined) {
  if (!pill) return;
  pill.style.visibility = anchor ? "visible" : "hidden";
  if (!anchor) return;
  pill.style.width = `${anchor.offsetWidth}px`;
  pill.style.height = `${anchor.offsetHeight}px`;
  pill.style.transform = `translate(${anchor.offsetLeft}px, ${anchor.offsetTop}px)`;
}

export function Nav({ items, current, label = "Main", link, style }: NavProps) {
  const Anchor: ElementType = link ?? "a";
  const navRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const currentIndex = items.findIndex((item) => item.href === current);

  function returnPill() {
    placePill(pillRef.current, navRef.current?.querySelectorAll("a")[currentIndex]);
  }

  function followWith(target: Element) {
    const anchor = target.closest("a");
    if (anchor) placePill(pillRef.current, anchor);
  }

  /** Off until the first interaction, so the pill doesn't slide in when the page loads. */
  function enableSliding() {
    pillRef.current?.setAttribute("data-sliding", "");
  }

  useLayoutEffect(() => {
    const nav = navRef.current;
    const update = () => placePill(pillRef.current, nav?.querySelectorAll("a")[currentIndex]);
    update();
    const observer = new ResizeObserver(update);
    if (nav) observer.observe(nav);
    return () => observer.disconnect();
  }, [currentIndex]);

  return (
    <nav
      ref={navRef}
      aria-label={label}
      className={styles.nav}
      style={style}
      onPointerOver={(event) => {
        enableSliding();
        if (event.pointerType !== "touch" && event.target instanceof Element) {
          followWith(event.target);
        }
      }}
      onPointerLeave={returnPill}
      onFocusCapture={(event) => {
        enableSliding();
        followWith(event.target);
      }}
      onBlurCapture={returnPill}
    >
      <span ref={pillRef} className={styles.pill} aria-hidden="true" />
      {items.map((item) => (
        <Anchor
          key={item.href}
          href={item.href}
          className={styles.item}
          aria-current={item.href === current ? "page" : undefined}
        >
          {item.label}
        </Anchor>
      ))}
    </nav>
  );
}
