/**
 * 사이트 전역 설정.
 * 개인 정보 / 배포 도메인 / giscus 값은 전부 여기 한 곳에서만 바꾸면 됩니다.
 * TODO 로 표시된 값은 실제 값으로 교체하세요.
 */
export const siteConfig = {
  /** 배포 후 실제 도메인. RSS·sitemap·OG·JSON-LD의 절대 URL 기준이 됩니다. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://tech-blog.pages.dev", // TODO
  title: "lvalue.dev",
  description: "백엔드와 인프라를 오가며 배운 것들을 기록합니다.",
  locale: "ko-KR",

  author: {
    name: "홍길동", // TODO: 실명 또는 닉네임
    /** /about 상단 한 줄 소개 */
    tagline: "서버 사이드 개발자",
    bio: "분산 시스템과 개발자 경험(DX)에 관심이 많습니다. 잘 만든 추상화 하나가 팀 전체의 속도를 바꾼다고 믿습니다.",
    email: "asj421@gmail.com", // TODO
    github: "lvalue-dev", // TODO: GitHub 유저명
    /** 비워두면 헤더/about 에서 렌더링되지 않습니다. */
    linkedin: "",
    x: "",
  },

  /**
   * giscus 댓글 설정.
   * https://giscus.app 에서 레포를 선택하면 아래 4개 값을 발급받습니다.
   * 사전 조건: 해당 레포가 public + Discussions 기능 활성화 + giscus 앱 설치.
   * repoId 가 비어 있으면 댓글 위젯이 통째로 렌더링되지 않습니다(빌드는 정상).
   */
  giscus: {
    repo: "lvalue-dev/tech-blog" as `${string}/${string}`,
    repoId: "", // TODO
    category: "Announcements",
    categoryId: "", // TODO
  },

  /** /about 경력 타임라인. 최신순으로 작성. */
  career: [
    {
      period: "2023.03 – 재직 중",
      company: "TODO 회사명",
      role: "Backend Engineer",
      summary:
        "결제 도메인의 핵심 API를 담당하며 일 평균 300만 건의 트랜잭션을 처리하는 서비스를 운영했습니다.",
      highlights: [
        "레거시 모놀리식 정산 모듈을 이벤트 기반 구조로 분리해 마감 배치 시간을 6시간에서 40분으로 단축",
        "OpenTelemetry 기반 분산 추적을 도입해 장애 원인 파악 시간(MTTI)을 평균 70% 감소",
      ],
      stack: ["Kotlin", "Spring Boot", "PostgreSQL", "Kafka"],
    },
    {
      period: "2021.01 – 2023.02",
      company: "TODO 이전 회사명",
      role: "Software Engineer",
      summary:
        "사내 어드민 플랫폼을 처음부터 설계·구축하고, 다섯 개 팀의 운영 도구를 하나로 통합했습니다.",
      highlights: [
        "권한 모델을 RBAC 으로 재설계해 수작업 권한 요청 티켓을 월 120건에서 10건 이하로 축소",
        "CI 파이프라인 캐시 전략을 개선해 배포 리드타임을 25분에서 8분으로 단축",
      ],
      stack: ["TypeScript", "Node.js", "React", "AWS"],
    },
  ],

  /** /about 기술 스택. 카테고리별로 묶어서 표시됩니다. */
  skills: [
    { category: "Languages", items: ["TypeScript", "Kotlin", "Java", "Go", "SQL"] },
    { category: "Backend", items: ["Spring Boot", "Node.js", "gRPC", "Kafka"] },
    { category: "Frontend", items: ["React", "Next.js", "Tailwind CSS"] },
    { category: "Infra", items: ["AWS", "Cloudflare", "Docker", "Kubernetes", "Terraform"] },
    { category: "Observability", items: ["OpenTelemetry", "Grafana", "Prometheus"] },
  ],

  /**
   * 태그 → URL 슬러그.
   *
   * 한글처럼 ASCII 가 아닌 태그는 URL 에서 percent-encoding 되는데, 프리렌더
   * 경로와 워커의 조회 키 인코딩이 어긋나 404 가 난다. 그래서 비-ASCII 태그는
   * 여기에 ASCII 슬러그를 반드시 등록해야 하고, 누락되면 빌드가 실패한다.
   * ASCII 태그(Next.js, Cloudflare 등)는 등록하지 않아도 자동 처리된다.
   */
  tagSlugs: {
    "백엔드": "backend",
    "분산 시스템": "distributed-systems",
    "장애 대응": "incident-response",
    "블로그": "blog",
  } as Record<string, string>,

  /** 홈에 노출할 최근 글 개수 */
  recentPostCount: 5,
} as const;

export type SiteConfig = typeof siteConfig;
