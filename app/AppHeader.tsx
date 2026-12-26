"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { resetTrail } from "./nav";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Hit = { title: string; key: string };

function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        fill="currentColor"
        d="M5 4h6a3 3 0 0 1 3 3v13a3 3 0 0 0-3-2H5V4zm8 3a3 3 0 0 1 3-3h3v12h-3a3 3 0 0 0-3 2V7z"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path
        fill="currentColor"
        d="M7 10V8a5 5 0 0 1 10 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1zm2 0h6V8a3 3 0 0 0-6 0v2z"
      />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        fill="currentColor"
        d="M10 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12zm0 2a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.3 9.9 4.4 4.4-1.4 1.4-4.4-4.4 1.4-1.4z"
      />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg viewBox="0 0 12 20" width="12" height="20" aria-hidden="true">
      <path
        fill="currentColor"
        d="M10.2 1.2 2.1 10l8.1 8.8-1.5 1.4L0 10 8.7-.2z"
      />
    </svg>
  );
}

function ReaderSearch({ native = false }: { native?: boolean }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [active, setActive] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setHits([]);
      return;
    }
    const timer = window.setTimeout(() => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, { signal: controller.signal })
        .then((response) => response.json())
        .then((body: { titles?: Hit[] }) => {
          setHits(body.titles ?? []);
          setActive(0);
        })
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") return;
          setHits([]);
        });
    }, 500);
    return () => window.clearTimeout(timer);
  }, [query]);

  function openHit(hit: Hit | undefined) {
    if (!hit) return;
    setHits([]);
    resetTrail();
    router.push(`/read?title=${encodeURIComponent(hit.key)}`);
  }

  return (
    <div className={native ? "reader-search ios-search" : "reader-search"}>
      <SearchIcon />
      <input
        className={native ? undefined : "reader-search-input"}
        value={query}
        placeholder="Search"
        aria-label="Search"
        autoComplete="off"
        enterKeyHint="search"
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && hits.length) {
            event.preventDefault();
            setActive((current) => (current + 1) % hits.length);
          } else if (event.key === "ArrowUp" && hits.length) {
            event.preventDefault();
            setActive((current) => (current - 1 + hits.length) % hits.length);
          } else if (event.key === "Enter") {
            event.preventDefault();
            openHit(hits[active]);
          } else if (event.key === "Escape") {
            setHits([]);
          }
        }}
      />
      {hits.length ? (
        <ul className="reader-search-results">
          {hits.map((hit, index) => (
            <li key={hit.key}>
              <button
                type="button"
                className={index === active ? "active" : undefined}
                onMouseEnter={() => setActive(index)}
                onClick={() => openHit(hit)}
              >
                {hit.title}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function useIosApp() {
  return typeof document !== "undefined" && document.documentElement.classList.contains("ios-app");
}

export function AppHeader({
  mode,
  readerSearch = false,
  breadcrumbs,
  title,
  onBack,
}: {
  mode: "reader" | "parent";
  readerSearch?: boolean;
  breadcrumbs?: ReactNode;
  title?: string;
  onBack?: () => void;
}) {
  const iosApp = useIosApp();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 0);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  async function leaveParent() {
    await fetch("/api/parent/leave", { method: "POST", keepalive: true });
  }

  function openReaderHome() {
    sessionStorage.removeItem("nestpedia_query");
    resetTrail();
    window.dispatchEvent(new Event("nestpedia-clear-search"));
    if (mode === "parent") void leaveParent();
  }

  if (iosApp) {
    const largeTitle = mode === "reader" && !readerSearch;
    const barTitle = mode === "parent" ? "Parent" : readerSearch ? title || "Julupedia" : scrolled ? "Julupedia" : "";
    return (
      <header
        className={`ios-nav${scrolled ? " is-scrolled" : ""}${barTitle ? " has-bar-title" : ""}`}
      >
        <div className="ios-nav-bar">
          <div className="ios-nav-leading">
            {mode === "parent" ? (
              <Link className="ios-back" href="/" onClick={() => void leaveParent()}>
                <ChevronIcon />
                Reader
              </Link>
            ) : onBack ? (
              <button type="button" className="ios-back" onClick={onBack}>
                <ChevronIcon />
                Search
              </button>
            ) : null}
          </div>
          <div className="ios-nav-title">{barTitle}</div>
          <div className="ios-nav-trailing">
            {mode === "reader" ? (
              <Link className="ios-bar-button" href="/parent" aria-label="Parent">
                Parent
              </Link>
            ) : null}
          </div>
        </div>
        {largeTitle ? <h1 className="ios-large-title">Julupedia</h1> : null}
        {mode === "reader" && readerSearch ? (
          <div className="ios-search-row">
            <ReaderSearch native />
          </div>
        ) : null}
      </header>
    );
  }

  const showHeaderCrumbs = Boolean(scrolled && breadcrumbs);

  return (
    <header
      className={`${mode === "parent" ? "site-header parent-header" : "site-header"}${scrolled ? " is-scrolled" : ""}${showHeaderCrumbs ? " has-header-crumbs" : ""}`}
    >
      <div className="site-header-inner">
        <div className="brand-row">
          <Link className="brand" href="/" onClick={openReaderHome}>
            Julupedia
          </Link>
          {mode === "parent" ? <span className="mode-label">Parent view</span> : null}
        </div>
        {mode === "reader" && readerSearch ? (
          <div className={`header-main${showHeaderCrumbs ? " has-crumbs" : ""}`}>
            <ReaderSearch />
            {showHeaderCrumbs ? <div className="header-breadcrumbs">{breadcrumbs}</div> : null}
          </div>
        ) : showHeaderCrumbs ? (
          <div className="header-breadcrumbs">{breadcrumbs}</div>
        ) : null}
        {mode === "parent" ? (
          <Link className="reader-return" href="/" onClick={() => void leaveParent()}>
            <BookIcon />
            Go to reader view &gt;
          </Link>
        ) : (
          <Link className="parent-entry" href="/parent" aria-label="Parent">
            <LockIcon />
            Parent
          </Link>
        )}
      </div>
    </header>
  );
}
