# 배포 가이드 (Cloudflare, 운영비 0원)

이 문서 하나만 따라 하면 배포까지 끝납니다. 유료 서비스는 한 개도 쓰지 않습니다.

---

## 0. 먼저 알아둘 것: 정적 익스포트로 배포합니다

처음에는 요청하신 대로 `@opennextjs/cloudflare` 어댑터로 구성했지만, **무료 플랜에서는
배포가 불가능해서 방식을 바꿨습니다.**

어댑터는 Next 서버 런타임과 `@vercel/og` 의 wasm 을 통째로 워커 번들에 넣습니다.
실측 결과 워커 스크립트가 18 MB 가 되어 **무료 플랜의 3 MiB 제한**에 걸렸습니다
(10 MiB 로 올리려면 유료 플랜). 그런데 이 사이트는 SSR·ISR 이 하나도 없고 모든
라우트가 빌드 타임에 만들어집니다. **쓰지도 않는 서버 때문에 돈을 낼 이유가 없습니다.**

그래서 `output: "export"` 로 정적 파일만 만들고, 워커 스크립트 없이 정적 자산만
업로드합니다.

| | 정적 익스포트 (현재) | OpenNext 어댑터 |
| --- | --- | --- |
| 워커 스크립트 | 없음 | 18 MB (3 MiB 제한 초과) |
| 무료 플랜 배포 | 가능 | **불가능** |
| 정적 자산 요청 | 무과금·무제한 | 동일 |
| 기능 차이 | 없음 (전부 정적이라) | — |

기능은 하나도 줄지 않았습니다. 글 목록·검색·태그·RSS·OG 이미지·댓글 전부 그대로
동작하는 것을 로컬에서 확인했습니다.

> 참고: `wrangler.jsonc` 에 `main`(워커 스크립트) 항목이 없습니다. 의도된 구성입니다.
> Cloudflare 는 이런 프로젝트를 정적 자산 전용 Worker 로 취급하며, 스크립트 크기
> 제한이 적용되지 않습니다.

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

1. `next build` — MDX 를 HTML 로, OG 이미지·RSS·사이트맵 생성 (`out/` 에 출력)
2. `pagefind` — `out/` 의 HTML 을 훑어 검색 인덱스를 `out/pagefind` 에 생성
3. `wrangler deploy` — `out/` 을 정적 자산으로 업로드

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
   | Root directory | `/` |

4. **Save and Deploy**

이후 지정 브랜치에 push 할 때마다 자동으로 빌드·배포됩니다.

> **주의:** 빌드 단계는 반드시 `npm run build:cf` 여야 합니다. `next build` 만 돌리면
> Pagefind 인덱스가 생성되지 않아 검색이 동작하지 않습니다.

> **Windows 사용자:** 예전 OpenNext 구성에서는 심볼릭 링크 권한 때문에 로컬 빌드가
> 실패했지만, 정적 익스포트로 바꾼 뒤로는 해당 문제가 없습니다.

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

방법은 두 가지입니다. 브라우저에서 쓰는 관리 화면은 **6-1** 을 보세요. 아래는
편집기로 파일을 직접 다루는 방법입니다.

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

한글을 URL 에 그대로 쓰면 percent-encoding 되는데, 어댑터 구성에서 이 경로가 404 로
깨지는 것을 실제로 확인했습니다. 정적 익스포트로 바꾼 지금은 동작할 가능성이 있지만
검증하지 않았고, ASCII 슬러그 쪽이 주소를 공유하기에도 낫기 때문에 그대로 두었습니다.
배포 후 깨지는 대신 빌드 단계에서 막습니다.

### 이미지

`public/` 에 넣고 `/파일명` 으로 참조합니다. **저장소에 넣기 전에 적당한 크기로 줄여
두세요.** Cloudflare 무료 티어에는 이미지 리사이징이 없어 `next.config.ts` 에서
`images.unoptimized: true` 로 두었습니다. `next/image` 는 지연 로딩과 레이아웃 시프트
방지 용도로만 쓰이며, MDX 에서는 `width` / `height` 를 지정해야 합니다.

---

## 6-1. 글 관리 화면 (/admin)

`content/posts/` 를 손으로 만지지 않고, **배포된 사이트에서 브라우저로** 글을 쓰고
고치고 지울 수 있습니다. 휴대폰에서도 됩니다.

동작 방식은 이렇습니다. 서버도 DB 도 없습니다.

```
브라우저(/admin) --GitHub API--> 저장소에 커밋 --자동 빌드--> 배포
```

### 먼저 확인할 것

**4-B(GitHub 연동 자동 배포)로 설정되어 있어야 합니다.** CMS 는 GitHub 에 커밋만
하기 때문에, 커밋을 감지해 다시 빌드해 주는 쪽이 없으면 글이 사이트에 반영되지
않습니다. 로컬에서 `npm run deploy` 로만 배포하고 계신다면, CMS 로 글을 쓴 뒤
`git pull` 하고 직접 배포해야 합니다.

`public/admin/config.yml` 의 `repo` 와 `branch` 를 실제 값으로 바꿔주세요.

```yaml
backend:
  name: github
  repo: lvalue-dev/tech-blog # 본인 저장소
  branch: main # 실제 배포 브랜치
```

### 토큰 발급 (한 번만)

1. GitHub → Settings → Developer settings →
   **Personal access tokens → Fine-grained tokens** → **Generate new token**
2. 아래대로 설정합니다.

   | 항목 | 값 |
   | --- | --- |
   | Repository access | **Only select repositories** → 이 블로그 저장소만 |
   | Permissions → Contents | **Read and write** |
   | Expiration | 원하는 기간 (만료되면 재발급) |

3. 생성된 토큰을 복사합니다. **이 화면을 벗어나면 다시 볼 수 없습니다.**
4. 배포된 사이트의 `/admin` 에 접속 → **Sign In Using Access Token** → 붙여넣기

토큰은 브라우저에만 저장되고 서버로 가지 않습니다.

> **권한을 저장소 하나로 좁히는 이유:** 토큰이 브라우저 저장소에 남기 때문에,
> 만에 하나 새어 나가더라도 피해 범위가 이 블로그 저장소로 제한됩니다. 계정 전체
> 권한을 가진 classic token 은 쓰지 마세요.

### 쓰는 법

- **새 글**: 글 → New 글 → 제목·슬러그·요약·태그·본문 입력 → Publish
- **수정/삭제**: 목록에서 글을 고른 뒤 편집하거나 Delete
- **이미지**: 본문 편집기에 드래그앤드롭하면 `public/images/` 에 올라가고 마크다운이
  삽입됩니다
- **초안**: `초안` 스위치를 켜두면 커밋은 되지만 사이트에는 나타나지 않습니다.
  발행할 때 끄세요.

한글 태그를 그대로 써도 됩니다. `site.config.ts` 의 `tagSlugs` 는 주소를 영문으로
예쁘게 만들고 싶을 때만 쓰는 선택 사항입니다.

Publish 를 누르면 GitHub 에 커밋이 올라가고, Cloudflare 빌드가 끝나면
(보통 1~2분) 사이트에 반영됩니다.

### 로컬에서 쓰기

`/admin` 첫 화면의 **Work with Local Repository** 를 누르면 토큰 없이 로컬 폴더를
직접 편집할 수 있습니다. `npm run dev` 로 띄운 뒤 <http://localhost:3000/admin/> 에서
쓰고, 저장하면 `content/posts/` 의 파일이 바뀝니다. 발행은 `git push` 로 합니다.
(파일 시스템 접근을 지원하는 브라우저 — Chrome, Edge 등 — 에서만 보입니다.)


---

## 7. 로컬에서 배포본 그대로 확인하기

`npm run dev` 는 Next 개발 서버라 검색 인덱스가 없습니다(검색창에 안내 문구가 뜹니다).
실제 배포 결과를 그대로 보려면 Workers 런타임으로 띄우세요.

```bash
npm run preview      # 빌드 + 인덱싱 + Cloudflare 와 동일한 규칙으로 로컬 서빙
```

배포 전에 이걸로 한 번 확인하는 걸 권장합니다. 특히 **검색과 태그 페이지는
`npm run dev` 에서 실제 배포와 동작이 다릅니다.**

---

## 8. 자주 부딪히는 문제

| 증상 | 원인과 해결 |
| --- | --- |
| `Worker exceeded the size limit of 3 MiB` | OpenNext 어댑터를 쓸 때 발생합니다. 현재 구성(정적 익스포트)에서는 워커 스크립트가 없어 이 오류가 나지 않습니다. |
| 소셜 공유 시 미리보기 이미지가 안 뜸 | `public/_headers` 가 빠졌는지 확인하세요. OG 이미지는 확장자 없는 파일로 떨어져서 Content-Type 을 명시해 주지 않으면 빈 값으로 서빙됩니다. |
| 검색이 "인덱스가 없습니다" | `next build` 만 돌린 경우입니다. `npm run build:cf` 를 쓰세요. |
| OG 이미지에 글자가 네모(□)로 | `src/assets/fonts/` 의 Pretendard 파일이 누락된 경우입니다. satori 는 woff2 를 지원하지 않아 OTF 를 레포에 포함해 두었습니다. |
| 소셜 공유 시 이전 주소가 나감 | `site.config.ts` 의 `url` 이 실제 도메인과 다릅니다. |
| /admin 에 "편집기를 불러오는 중" 만 계속 보임 | `npm run sync:cms` 가 안 돌아 `public/admin/sveltia-cms.js` 가 없습니다. `npm run dev` / `npm run build` 는 자동으로 실행합니다. |
| CMS 에서 Publish 했는데 사이트에 안 보임 | (1) `초안` 스위치가 켜져 있거나 (2) GitHub 연동 자동 배포(4-B)가 설정되지 않았습니다. |
| CMS 로그인이 안 됨 | 토큰 만료 또는 권한 부족입니다. Contents 가 **Read and write** 인지, 해당 저장소가 선택되어 있는지 확인하세요. |

---

## 부록: Cloudflare Pages 로 올리고 싶다면

현재 구성은 `out/` 이라는 평범한 정적 사이트를 만들 뿐이라, Pages 로도 그대로 올라갑니다.
대시보드에서 **Workers & Pages → Create → Pages → Connect to Git** 을 고르고 아래처럼
설정하세요.

| 항목 | 값 |
| --- | --- |
| Build command | `npm run build:cf` |
| Build output directory | `out` |

`wrangler.jsonc` 는 Pages 에서 쓰이지 않으므로 `_headers` 파일이 그대로 역할을 합니다
(Pages 도 같은 형식을 지원합니다). Workers 든 Pages 든 무료 티어이고 결과물은 동일합니다.
