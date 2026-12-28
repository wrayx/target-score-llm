"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Nav() {
  const path = usePathname();
  return (
    <header className="bar">
      <div className="shell top">
        <Link href="/" className="brand" aria-label="target/score home">
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="16" cy="16" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="16" cy="16" r="4.1" fill="var(--accent)" />
          </svg>
          <span>target<em>/score</em></span>
        </Link>
        <nav aria-label="Main">
          <Link href="/" aria-current={path === "/" ? "page" : undefined}>Experiment</Link>
          <Link href="/demo/live/" aria-current={path.startsWith("/demo/live") ? "page" : undefined}>Method</Link>
          <Link href="/about/" aria-current={path.startsWith("/about") ? "page" : undefined}>Story</Link>
          <a className="byline" href="https://wrayx.uk/">Wray
            <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true" stroke="currentColor" strokeWidth="1.55" fill="none">
              <path d="M3 13 13 3M4 3h9v9"/>
            </svg>
          </a>
        </nav>
      </div>
    </header>
  );
}
