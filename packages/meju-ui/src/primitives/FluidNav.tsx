"use client";

import {
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";
import { tokens } from "../tokens";
import styles from "./FluidNav.module.css";

type Props = {
  children: ReactNode;
  activeHref: string | null;
};

function movePill(
  pill: HTMLSpanElement | null,
  link: HTMLElement | null,
) {
  if (!pill) return;
  pill.style.visibility = link ? "visible" : "hidden";
  if (!link) return;
  pill.style.transform = `translateX(${link.offsetLeft}px)`;
  pill.style.width = `${link.offsetWidth}px`;
}

export function FluidNav({ children, activeHref }: Props) {
  const navRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);

  function positionPill(link: HTMLElement | null) {
    movePill(pillRef.current, link);
  }

  function restoreActiveLink() {
    positionPill(
      navRef.current?.querySelector<HTMLAnchorElement>(
        'a[aria-current="page"]',
      ) ?? null,
    );
  }

  function handlePointerOver(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch") return;
    if (!(event.target instanceof Element)) return;
    const item = event.target.closest("a, [data-fluid-nav-item]");
    if (item instanceof HTMLElement && event.currentTarget.contains(item)) positionPill(item);
  }

  useLayoutEffect(() => {
    const nav = navRef.current;
    function update() {
      const links = nav?.querySelectorAll<HTMLAnchorElement>("a") ?? [];
      const activeLink = Array.from(links).find(
        (link) => link.getAttribute("href") === activeHref,
      );
      movePill(pillRef.current, activeLink ?? null);
    }
    update();
    const observer = new ResizeObserver(update);
    if (nav) observer.observe(nav);
    return () => observer.disconnect();
  }, [activeHref]);

  const navStyle: CSSProperties & Record<`--${string}`, string> = {
    "--nav-text": tokens.color.foreground,
    "--nav-muted": tokens.color.muted,
    "--nav-pill": tokens.color.navigationPill,
  };

  return (
    <nav
      ref={navRef}
      aria-label="Main navigation"
      className={styles.nav}
      style={navStyle}
      onPointerOver={handlePointerOver}
      onPointerLeave={restoreActiveLink}
      onFocusCapture={(event) => {
        const item = event.target.closest("a, [data-fluid-nav-item]");
        if (item instanceof HTMLElement && event.currentTarget.contains(item)) positionPill(item);
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          restoreActiveLink();
      }}
    >
      <span ref={pillRef} className={styles.pill} aria-hidden="true" />
      {children}
    </nav>
  );
}
