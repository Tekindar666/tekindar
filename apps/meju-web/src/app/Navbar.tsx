"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FluidNav, tokens } from "@meju/ui";
import { AuthBar } from "./AuthBar";
import { languageNames, locales } from "@meju/i18n";
import { useLocale } from "./LocaleProvider";
import styles from "./Navbar.module.css";

const languageStyle: CSSProperties & Record<`--${string}`, string> = {
  "--language-text": tokens.color.foreground,
  "--language-muted": tokens.color.muted,
  "--language-pill": tokens.color.navigationPill,
  "--language-background": tokens.color.background,
};

function LanguageSelector() {
  const { locale, setLocale, m } = useLocale();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionsId = useId();

  useEffect(() => {
    if (!open) return undefined;

    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      if (containerRef.current?.contains(document.activeElement)) triggerRef.current?.focus();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={containerRef}
      className={styles.languages}
      style={languageStyle}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={() => {
        if (!containerRef.current?.contains(document.activeElement)) setOpen(false);
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={styles.language}
        aria-label={`${m.language}: ${languageNames[locale]}`}
        aria-expanded={open}
        aria-controls={optionsId}
        onClick={() => setOpen((previous) => !previous)}
      >
        {locale === "en" ? "en" : "cn"}
      </button>
      <ul id={optionsId} className={styles.languageOptions} hidden={!open} aria-label={m.language}>
        {locales
          .filter((value) => value !== locale)
          .map((value) => (
            <li key={value}>
              <button
                type="button"
                className={styles.languageOption}
                aria-label={languageNames[value]}
                onClick={() => {
                  setLocale(value);
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                {value === "en" ? "en" : "cn"}
              </button>
            </li>
          ))}
      </ul>
    </div>
  );
}

export function Navbar() {
  const { m } = useLocale();
  const items = [
    { href: "/recipe", label: m.recipes },
    { href: "/recipe/create", label: m.create },
    { href: "/pantry", label: m.pantry },
    { href: "/about", label: m.about },
  ];
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const menuId = useId();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!menuOpen) return undefined;

    function closeOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setMenuPath(null);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      setMenuPath(null);
      menuButtonRef.current?.focus();
    }

    const desktop = window.matchMedia("(min-width: 601px)");
    function closeOnDesktop() {
      if (desktop.matches) setMenuPath(null);
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [menuOpen]);

  const activeHref =
    pathname === "/recipe/create"
      ? "/recipe/create"
      : pathname === "/recipe" || pathname.startsWith("/recipe/")
        ? "/recipe"
        : pathname === "/pantry" || pathname === "/about"
          ? pathname
          : null;

  return (
    <header ref={headerRef} className={styles.header} style={languageStyle}>
      <Link href="/" className={styles.name} style={{ color: tokens.color.foreground }}>
        Meju
      </Link>
      <button
        ref={menuButtonRef}
        type="button"
        className={styles.menuButton}
        aria-label={menuOpen ? m.closeMenu : m.openMenu}
        aria-expanded={menuOpen}
        aria-controls={menuId}
        onClick={() => setMenuPath(menuOpen ? null : pathname)}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d={menuOpen ? "M6 6l12 12M6 18L18 6" : "M4 6h16M4 12h16M4 18h16"} />
        </svg>
      </button>
      <div id={menuId} className={styles.controls} data-open={menuOpen}>
        <div className={styles.desktopNav}>
          <FluidNav activeHref={activeHref}>
            {items.map(({ href, label }) => (
              <Link key={href} href={href} aria-current={activeHref === href ? "page" : undefined}>
                {label}
              </Link>
            ))}
          </FluidNav>
        </div>
        <nav className={styles.mobileNav} aria-label={m.navigation}>
          {items.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={activeHref === href ? "page" : undefined}
              onClick={() => setMenuPath(null)}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className={styles.accountGroup} style={languageStyle}>
          <AuthBar onNavigate={() => setMenuPath(null)} />
          <LanguageSelector />
        </div>
      </div>
    </header>
  );
}
