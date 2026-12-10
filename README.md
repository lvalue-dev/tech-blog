# tech-blog

마크다운으로 글을 관리하는 개인 기술 블로그 겸 소개 사이트. 운영비 0원으로 굴러갑니다.

## 구성

| 영역 | 선택 | 이유 |
| --- | --- | --- |
| 프레임워크 | Next.js 16 (App Router) + TypeScript | 모든 페이지를 빌드 타임에 프리렌더 |
| 스타일 | Tailwind CSS 4 | `@theme` 기반 토큰, 별도 설정 파일 없음 |
| 콘텐츠 | `content/posts/*.mdx` + 프론트매터 | DB 없이 git 이 버전 관리·리뷰·롤백을 대신함 |
| MDX | `next-mdx-remote/rsc` | 콘텐츠가 라우팅 트리 밖에 있고 프론트매터 기반 목록·태그·RSS 가 필요 |
| 코드 하이라이팅 | `rehype-pretty-code` + `shiki` | 빌드 타임 처리라 런타임 JS 0 |
| 검색 | Pagefind | 빌드 산출 HTML 로 정적 인덱스 생성, 서버 불필요 |
| 댓글 | giscus | GitHub Discussions 를 저장소로 사용, DB 불필요 |
| 글 관리 | Sveltia CMS (`/admin`) | 브라우저에서 GitHub 에 직접 커밋. 서버·DB·OAuth 중계기 모두 불필요 |
| 배포 | Cloudflare 정적 자산 (`output: "export"`) | 워커 스크립트가 없어 크기 제한·서버 비용이 모두 없음 |

의존성은 위 표에 있는 것과 `gray-matter`(프론트매터 파싱), `remark-gfm`(표·체크리스트),
`rehype-slug`(헤딩 id), `github-slugger`(TOC 앵커를 본문 id 와 정확히 일치시키기 위해
rehype-slug 과 동일한 알고리즘 사용)가 전부입니다.

다크모드는 `next-themes` 대신 인라인 스크립트로, OG 이미지는 Next 내장 `ImageResponse`
로 처리해 의존성을 늘리지 않았습니다.

## 기능

- 시스템 설정 연동 다크모드 + 3단 토글(시스템/라이트/다크), FOUC 없음
- 모바일 우선 반응형, 시맨틱 마크업, 키보드 접근성(스킵 링크·포커스 링·aria)
- 페이지별 SEO 메타데이터와 JSON-LD(WebSite / Person / BlogPosting / BreadcrumbList)
- 글마다 OG 이미지 빌드 타임 자동 생성(한글 렌더링 포함)
- 목차(현재 위치 강조), 코드 블록 복사 버튼과 언어 라벨
- RSS · sitemap.xml · robots.txt 자동 생성
- 태그 필터(다중 선택 AND)와 본문 전체 검색

## 시작하기

```bash
npm install
npm run dev        # http://localhost:3000
```

배포 전에 `site.config.ts` 의 `// TODO` 항목(이름·경력·GitHub·giscus·도메인)을
채우세요. 개인 정보와 배포 설정은 전부 이 파일 한 곳에 모여 있습니다.

## 스크립트

| 명령 | 하는 일 |
| --- | --- |
| `npm run dev` | Next 개발 서버 (검색 인덱스 없음) |
| `npm run sync:cms` | CMS 번들을 public/admin 으로 복사 (dev·build 시 자동 실행) |
| `npm run build` | Next 빌드만 |
| `npm run build:cf` | Next 빌드 + Pagefind 인덱싱 (`out/` 생성) |
| `npm run preview` | 위 빌드 후 Cloudflare 와 동일한 규칙으로 로컬 서빙 |
| `npm run deploy` | 빌드 후 Cloudflare 에 배포 |

검색과 태그 페이지는 `npm run dev` 와 실제 배포의 동작이 다릅니다. 배포 전에는
`npm run preview` 로 확인하세요.

## 글 쓰기

배포된 사이트의 `/admin` 에서 브라우저로 쓰거나(GitHub 토큰으로 로그인, 이미지
업로드 지원), `content/posts/` 에 `.mdx` 파일을 직접 추가합니다. 파일명이 URL
슬러그가 됩니다.

```mdx
---
title: "글 제목"
date: "2026-08-13"
description: "목록·검색 결과·OG 태그에 함께 쓰이는 한 줄 요약"
tags: ["Next.js", "백엔드"]
draft: false
---
```

`draft: true` 인 글은 개발 서버에서만 보입니다. 한글 태그도 그대로 쓸 수 있고,
`site.config.ts` 의 `tagSlugs` 는 주소를 영문으로 바꾸고 싶을 때만 쓰는 선택 사항입니다.

본문 이미지는 `public/images/posts/<슬러그>/` 에 두고, 마크다운 이미지 문법의 주소
끝에 실제 크기를 `#가로x세로` 로 붙입니다. 레이아웃 시프트 없이 자리를 잡아 두기
위한 값이라 생략하면 16:9 로 예약됩니다.

```mdx
![적용 전 네트워크 탭](/images/posts/my-post/before.png#940x287)
```

## 배포

[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) 에 계정 생성부터 커스텀 도메인까지 정리해
두었습니다.
