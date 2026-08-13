import type { Metadata } from "next";
import { siteConfig } from "@/../site.config";
import { JsonLd, breadcrumbSchema, personSchema } from "@/components/json-ld";

export const metadata: Metadata = {
  title: "소개",
  description: `${siteConfig.author.name} — ${siteConfig.author.tagline}. 기술 스택과 경력을 정리했습니다.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const { author, skills, career } = siteConfig;

  const links = [
    author.github && {
      href: `https://github.com/${author.github}`,
      label: "GitHub",
      value: `@${author.github}`,
    },
    author.linkedin && {
      href: author.linkedin,
      label: "LinkedIn",
      value: "프로필",
    },
    author.x && { href: author.x, label: "X", value: "프로필" },
    author.email && {
      href: `mailto:${author.email}`,
      label: "Email",
      value: author.email,
    },
  ].filter((v): v is { href: string; label: string; value: string } =>
    Boolean(v),
  );

  return (
    <>
      <div className="mx-auto max-w-3xl">
        <JsonLd
          schema={[
            personSchema(),
            breadcrumbSchema([
              { name: "홈", path: "/" },
              { name: "소개", path: "/about" },
            ]),
          ]}
        />

        <header>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {author.name}
          </h1>
          <p className="mt-2 text-[var(--fg-muted)]">{author.tagline}</p>
          <p className="mt-4 leading-relaxed">{author.bio}</p>

          <ul className="mt-6 flex flex-wrap gap-2">
            {links.map(({ href, label, value }) => (
              <li key={label}>
                <a
                  href={href}
                  {...(href.startsWith("http")
                    ? { target: "_blank", rel: "noopener noreferrer me" }
                    : {})}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <span className="font-medium">{label}</span>
                  <span className="text-[var(--fg-muted)]">{value}</span>
                </a>
              </li>
            ))}
          </ul>
        </header>

        <section aria-labelledby="skills-heading" className="mt-14">
          <h2
            id="skills-heading"
            className="border-b border-[var(--border)] pb-3 text-lg font-semibold tracking-tight"
          >
            기술 스택
          </h2>
          <dl className="mt-5 space-y-4">
            {skills.map(({ category, items }) => (
              <div
                key={category}
                className="sm:grid sm:grid-cols-[8rem_1fr] sm:gap-4"
              >
                <dt className="text-sm font-medium text-[var(--fg-muted)]">
                  {category}
                </dt>
                <dd className="mt-2 sm:mt-0">
                  <ul className="flex flex-wrap gap-2">
                    {items.map((item) => (
                      <li
                        key={item}
                        className="rounded-md bg-[var(--bg-subtle)] px-2 py-1 text-xs"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="career-heading" className="mt-14">
          <h2
            id="career-heading"
            className="border-b border-[var(--border)] pb-3 text-lg font-semibold tracking-tight"
          >
            경력
          </h2>

          <ol className="mt-6 space-y-10">
            {career.map((job) => (
              <li
                key={`${job.company}-${job.period}`}
                // 왼쪽 세로선 + 점으로 타임라인을 만든다
                className="relative border-l border-[var(--border)] pl-6"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[5px] top-1.5 size-[9px] rounded-full bg-[var(--accent)]"
                />
                <p className="font-mono text-xs text-[var(--fg-muted)]">
                  {job.period}
                </p>
                <h3 className="mt-1.5 font-semibold tracking-tight">
                  {job.company}
                  <span className="ml-2 font-normal text-[var(--fg-muted)]">
                    {job.role}
                  </span>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
                  {job.summary}
                </p>

                {job.highlights.length > 0 && (
                  <ul className="mt-3 space-y-1.5 text-sm leading-relaxed">
                    {job.highlights.map((highlight) => (
                      <li key={highlight} className="flex gap-2">
                        <span
                          aria-hidden="true"
                          className="text-[var(--accent)]"
                        >
                          ·
                        </span>
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {job.stack.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {job.stack.map((tech) => (
                      <li
                        key={tech}
                        className="rounded border border-[var(--border)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--fg-muted)]"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
