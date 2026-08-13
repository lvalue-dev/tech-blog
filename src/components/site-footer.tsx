import { siteConfig } from "@/../site.config";

export function SiteFooter() {
  const { author } = siteConfig;

  const links = [
    author.github && { href: `https://github.com/${author.github}`, label: "GitHub" },
    author.linkedin && { href: author.linkedin, label: "LinkedIn" },
    author.x && { href: author.x, label: "X" },
    author.email && { href: `mailto:${author.email}`, label: "Email" },
    { href: "/rss.xml", label: "RSS" },
  ].filter((v): v is { href: string; label: string } => Boolean(v));

  return (
    <footer className="mt-20 border-t border-[var(--border)]">
      <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-8 text-sm text-[var(--fg-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          © {new Date().getFullYear()} {author.name}
        </p>
        <ul className="flex flex-wrap gap-x-4 gap-y-2">
          {links.map(({ href, label }) => (
            <li key={label}>
              <a
                href={href}
                className="hover:text-[var(--fg)] hover:underline"
                {...(href.startsWith("http")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
