# 배포 가이드 (Cloudflare, 운영비 0원)

이 문서 하나만 따라 하면 배포까지 끝납니다. 유료 서비스는 한 개도 쓰지 않습니다.

---

## 0. 먼저 알아둘 것: Pages 가 아니라 Workers 입니다

요청하신 스택은 "Cloudflare Pages + `@opennextjs/cloudflare`" 였지만, **이 조합은
실제로는 Pages 가 아니라 Workers 로 배포됩니다.**

| | Workers + `@opennextjs/cloudflare` | Pages + `@cloudflare/next-on-pages` |
| --- | --- | --- |
| 상태 | 현재 Cloudflare 권장 경로 | 유지보수 모드 (신규 프로젝트 비권장) |
| 이 레포 | **이 방식으로 구성됨** | 미구성 |
| 비용 | 무료 티어 | 무료 티어 |

둘 다 무료 티어라 **비용 0원 조건은 동일하게 충족**됩니다. 이 문서는 Workers 기준으로
쓰였고, 굳이 Pages 를 써야 한다면 마지막 부록을 보세요.

무료 티어 한도(2026-08 기준): 요청 100,000건/일, Static Assets 요청은 **무제한·무과금**.
이 사이트는 모든 페이지가 정적 자산이라 사실상 트래픽 걱정이 없습니다.

---

## 1. 사전 준비

필요한 계정은 두 개뿐이고 둘 다 무료입니다.

- **GitHub 계정** — 글과 코드 저장소, 그리고 댓글(giscus) 저장소 역할
- **Cloudflare 계정** — https://dash.cloudflare.com/sign-up (신용카드 불필요)

로컬 요구사항: Node.js 20 이상 (개발 환경 검증은 22.x 로 진행)

```bash
npm install
npm run dev          # http://localhost:3000
```

---

## 2. site.config.ts 채우기

배포 전에 **반드시** 실제 값으로 바꿔야 하는 항목입니다. `// TODO` 로 표시해 두었습니다.

| 항목 | 설명 |
| --- | --- |
| `url` | 배포 후 확정되는 실제 주소. RSS·사이트맵·OG·JSON-LD 의 절대 URL 기준 |
| `author.name` / `tagline` / `bio` | 이름과 소개 문구 |
| `author.email` / `github` | 연락처와 GitHub 유저명 |
| `career[]` | 경력 타임라인 (회사명이 `TODO` 로 들어가 있습니다) |
| `skills[]` | 기술 스택 |
| `giscus.repoId` / `categoryId` | 3번 항목 참고 |

`url` 은 처음엔 모르므로, 일단 두고 4번에서 배포 주소가 나온 뒤 채워 넣고 재배포하면
됩니다.

---

## 3. 댓글(giscus) 설정

giscus 는 GitHub Discussions 를 댓글 저장소로 쓰기 때문에 DB 도 서버도 필요 없습니다.

1. 블로그 저장소를 **public** 으로 만듭니다 (giscus 는 public 저장소만 지원).
2. 저장소 **Settings → General → Features → Discussions** 체크.
3. https://github.com/apps/giscus 에서 해당 저장소에 giscus 앱을 설치합니다.
4. https://giscus.app 에 접속해 저장소 이름을 입력하면 `data-repo-id` 와
   `data-category-id` 를 발급해 줍니다.
5. 발급받은 값을 `site.config.ts` 에 넣습니다.

```ts
giscus: {
  repo: "lvalue-dev/tech-blog",
  repoId: "R_kgDOxxxxxxx",        // ← giscus.app 에서 복사
  category: "Announcements",
  categoryId: "DIC_kwDOxxxxxxx",  // ← giscus.app 에서 복사
},
```

`repoId` 가 비어 있으면 댓글 위젯 대신 안내 문구가 표시됩니다. **빌드는 정상적으로
성공**하므로 나중에 설정해도 됩니다.

---

## 4. 배포

두 가지 방법이 있습니다. **B(Git 연동)를 권장**합니다. `git push` 만으로 배포가 끝납니다.

### A. 로컬에서 직접 배포 (가장 빠르게 확인)

```bash
npx wrangler login     # 브라우저가 열리고 Cloudflare 계정 인증
npm run deploy
```

`npm run deploy` 가 하는 일:

1. `next build` — MDX 를 HTML 로, OG 이미지·RSS·사이트맵 생성
2. `opennextjs-cloudflare build` — Workers 번들 생성
3. `pagefind` — 빌드된 HTML 을 훑어 검색 인덱스 생성
4. `opennextjs-cloudflare deploy` — 프리렌더 캐시 + 정적 자산 업로드 후 배포

끝나면 `https://tech-blog.<your-subdomain>.workers.dev` 주소가 출력됩니다.
이 주소를 `site.config.ts` 의 `url` 에 넣고 다시 `npm run deploy` 하세요.

### B. GitHub 연동 (권장 — push 하면 자동 배포)

1. Cloudflare 대시보드 → **Workers & Pages** → **Create** → **Workers** 탭 →
   **Import a repository**
2. GitHub 계정을 연결하고 이 저장소를 선택
3. 빌드 설정을 아래와 같이 입력

   | 항목 | 값 |
   | --- | --- |
   | Build command | `npm run build:cf` |
   | Deploy command | `npx wrangler deploy` |
   | Version command *(비워도 됨)* | — |
   | Root directory | `/` |

4. **Save and Deploy**

이후 지정 브랜치에 push 할 때마다 자동으로 빌드·배포됩니다.

> **주의:** Deploy command 는 `wrangler deploy` 를 쓰되, 빌드 단계에서 반드시
> `npm run build:cf` 가 먼저 돌아야 합니다. 이 스크립트가 Workers 번들과 Pagefind
> 인덱스를 함께 만듭니다. `next build` 만 돌리면 검색이 동작하지 않습니다.

---

## 5. 커스텀 도메인 연결 (선택, 도메인 비용은 별도)

Cloudflare 대시보드 → 해당 Worker → **Settings → Domains & Routes → Add custom
domain**. 도메인이 Cloudflare 네임서버를 쓰고 있어야 하며, DNS 레코드는 자동 생성됩니다.

연결 후 `site.config.ts` 의 `url` 을 새 도메인으로 바꾸고 재배포하세요. 이 값이
RSS·사이트맵·OG 태그의 절대 URL 기준이라, 바꾸지 않으면 소셜 공유 시 이전 주소가
나갑니다.

`NEXT_PUBLIC_SITE_URL` 환경 변수로 덮어쓸 수도 있습니다 (`site.config.ts` 가 이 값을
우선합니다).

---

## 6. 글 쓰기

`content/posts/` 에 `.mdx` 파일을 만들면 끝입니다. 파일명이 그대로 URL 슬러그가 됩니다.

```mdx
---
title: "글 제목"
date: "2026-08-13"
description: "목록·검색 결과·OG 태그에 함께 쓰이는 한 줄 요약"
tags: ["Next.js", "백엔드"]
draft: false
---

여기서부터 본문입니다.
```

- `draft: true` → 개발 서버에서만 보이고, 프로덕션 빌드에서는 목록·RSS·사이트맵
  어디에도 나타나지 않습니다.
- 프론트매터의 `title` / `date` / `description` 이 비어 있으면 **빌드가 실패**합니다.
  잘못된 글이 조용히 배포되는 것보다 낫다고 판단했습니다.

### 한글 태그를 쓸 때

한글 태그는 `site.config.ts` 의 `tagSlugs` 에 ASCII 슬러그를 등록해야 합니다.

```ts
tagSlugs: {
  "백엔드": "backend",
  "분산 시스템": "distributed-systems",
},
```

등록하지 않으면 빌드가 다음 메시지와 함께 실패합니다.

```
[content] 태그 "머신러닝" 는 URL 에 쓸 수 없는 문자를 포함합니다.
site.config.ts 의 tagSlugs 에 ASCII 슬러그를 추가하세요.
```

percent-encoding 된 경로는 프리렌더 경로와 워커의 캐시 조회 키가 어긋나 404 가 나기
때문에, 배포 후 깨지는 대신 빌드 단계에서 막습니다.

### 이미지

`public/` 에 넣고 `/파일명` 으로 참조합니다. **저장소에 넣기 전에 적당한 크기로 줄여
두세요.** Cloudflare 무료 티어에는 이미지 리사이징이 없어 `next.config.ts` 에서
`images.unoptimized: true` 로 두었습니다. `next/image` 는 지연 로딩과 레이아웃 시프트
방지 용도로만 쓰이며, MDX 에서는 `width` / `height` 를 지정해야 합니다.

---

## 7. 로컬에서 배포본 그대로 확인하기

`npm run dev` 는 Next 개발 서버라 검색 인덱스가 없습니다(검색창에 안내 문구가 뜹니다).
실제 배포 결과를 그대로 보려면 Workers 런타임으로 띄우세요.

```bash
npm run preview      # 빌드 + 인덱싱 + workerd 로 로컬 실행
```

배포 전에 이걸로 한 번 확인하는 걸 권장합니다. 특히 **검색과 태그 페이지는
`npm run dev` 에서 실제 배포와 동작이 다릅니다.**

---

## 8. 자주 부딪히는 문제

| 증상 | 원인과 해결 |
| --- | --- |
| 글 목록이 비고 상세 페이지가 404 | `open-next.config.ts` 의 `incrementalCache` 가 빠졌을 때 발생합니다. 워커에는 파일 시스템이 없어 프리렌더 결과를 못 찾으면 런타임에 다시 실행하고, 그러면 글이 0개가 됩니다. |
| 검색이 "인덱스가 없습니다" | `next build` 만 돌린 경우입니다. `npm run build:cf` 를 쓰세요. |
| OG 이미지에 글자가 네모(□)로 | `src/assets/fonts/` 의 Pretendard 파일이 누락된 경우입니다. satori 는 woff2 를 지원하지 않아 OTF 를 레포에 포함해 두었습니다. |
| 소셜 공유 시 이전 주소가 나감 | `site.config.ts` 의 `url` 이 실제 도메인과 다릅니다. |
| 빌드 로그에 `Failed to copy ...` | `@opennextjs/cloudflare` 의 선택적 peer 인 `rclone.js` 가 없을 때 나옵니다. 모든 페이지가 프리렌더되므로 동작에는 영향이 없습니다(로컬 workerd 실행으로 전 라우트 200 확인). 로그를 없애려면 `npm i -D rclone.js`. |

---

## 부록: 굳이 Cloudflare Pages 로 배포해야 한다면

`@opennextjs/cloudflare` 는 Pages 를 대상으로 하지 않습니다. Pages 를 써야 한다면 선택지는
두 가지입니다.

1. **정적 익스포트 (추천).** 이 사이트는 SSR 이 전혀 없으므로 `next.config.ts` 에
   `output: "export"` 를 추가하면 `out/` 디렉터리가 그대로 정적 사이트가 됩니다.
   Pages 에 업로드하면 끝이고 어댑터도 워커도 필요 없습니다.
   - 빌드: `next build && pagefind --site out --output-path out/pagefind`
   - Pages 빌드 설정: Build command 위 명령, Build output directory `out`
2. **`@cloudflare/next-on-pages` 로 교체.** 유지보수 모드라 신규 구성에는 권장하지
   않습니다.

1번은 이 레포에서 실제로 검증하지 않았으므로, 전환한다면 `npm run preview` 대신
`npx serve out` 등으로 결과를 한 번 확인하세요.
