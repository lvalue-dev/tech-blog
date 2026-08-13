import Link from "next/link";
import { siteConfig } from "@/../site.config";
import { ThemeToggle } from "./theme-toggle";

const NAV = [
  { href: "/posts", label: "글" },
  { href: "/about", label: "소개" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-5xl items-center gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="font-semibold tracking-tight hover:text-[var(--accent)]"
          aria-label={`${siteConfig.title} 홈으로`}
        >
          {siteConfig.title}
        </Link>

        <nav aria-label="주요 메뉴" className="ml-auto">
          <ul className="flex items-center gap-1">
            {NAV.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="rounded-md px-3 py-2 text-sm text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <ThemeToggle />
      </div>
    </header>
  );
}
