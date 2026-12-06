"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./RootLayout.module.css";
import { useLayoutEffect, useRef, type PointerEvent } from "react";

function measureActiveLink(
  nav: HTMLElement | null,
): { left: number; width: number } | null {
  const link = nav?.querySelector<HTMLAnchorElement>('a[data-status="active"]');
  if (!link) return null;
  return {
    left: link.offsetLeft,
    width: link.offsetWidth,
  };
}

function positionPill(
  pill: HTMLSpanElement | null,
  position: { left: number; width: number } | null,
) {
  if (!pill) return;

  pill.style.visibility = position ? "visible" : "hidden";
  if (!position) return;

  pill.style.transform = `translateX(${position.left}px)`;
  pill.style.width = `${position.width}px`;
}

export function Header() {
  const navRef = useRef<HTMLElement | null>(null);
  const pillRef = useRef<HTMLSpanElement | null>(null);
  const pathname = usePathname();

  function linkState(href: string) {
    const active =
      pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
    return {
      "data-status": active ? "active" : undefined,
      "aria-current": active ? ("page" as const) : undefined,
    };
  }

  function handleLinkPointerEnter(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType === "touch") return;

    const link = event.currentTarget;
    positionPill(pillRef.current, {
      left: link.offsetLeft,
      width: link.offsetWidth,
    });
  }

  useLayoutEffect(() => {
    positionPill(pillRef.current, measureActiveLink(navRef.current));
  }, [pathname]);

  return (
    <header className={styles.header}>
      <Link className={styles.name} href="/">
        Edward Tan
      </Link>
      <nav
        ref={navRef}
        aria-label="Main Nav"
        onPointerLeave={() => {
          positionPill(pillRef.current, measureActiveLink(navRef.current));
        }}
      >
        <span ref={pillRef} className={styles.pill} aria-hidden="true" />
        <Link
          href="/"
          {...linkState("/")}
          onPointerEnter={handleLinkPointerEnter}
        >
          About
        </Link>
        <Link
          href="/work"
          {...linkState("/work")}
          onPointerEnter={handleLinkPointerEnter}
        >
          Work
        </Link>
        <Link
          href="/projects"
          {...linkState("/projects")}
          onPointerEnter={handleLinkPointerEnter}
        >
          Projects
        </Link>
        <Link
          href="/blog"
          {...linkState("/blog")}
          onPointerEnter={handleLinkPointerEnter}
        >
          Blog
        </Link>
      </nav>
    </header>
  );
}
