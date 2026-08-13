import GithubSlugger from "github-slugger";

export interface TocEntry {
  depth: 2 | 3;
  text: string;
  id: string;
}

/** 펜스 코드 블록(``` 또는 ~~~) 내부를 공백 줄로 치환해 heading 오탐을 막는다. */
function stripFencedCode(source: string): string {
  const lines = source.split("\n");
  let fence: string | null = null;

  return lines
    .map((line) => {
      const match = /^\s*(```+|~~~+)/.exec(line);
      if (fence === null && match) {
        fence = match[1][0];
        return "";
      }
      if (fence !== null) {
        if (match && match[1][0] === fence) fence = null;
        return "";
      }
      return line;
    })
    .join("\n");
}

/** 인라인 마크다운 표기를 제거해 TOC에 표시할 평문을 만든다. */
function toPlainText(markdown: string): string {
  return markdown
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .trim();
}

/**
 * MDX 원문에서 h2·h3 를 추출한다.
 * id 는 rehype-slug 과 동일하게 github-slugger 로 생성하므로 본문 앵커와 일치한다.
 */
export function extractToc(source: string): TocEntry[] {
  const slugger = new GithubSlugger();
  const entries: TocEntry[] = [];

  for (const line of stripFencedCode(source).split("\n")) {
    const match = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;
    const text = toPlainText(match[2]);
    if (!text) continue;
    entries.push({
      depth: match[1].length as 2 | 3,
      text,
      id: slugger.slug(text),
    });
  }

  return entries;
}
