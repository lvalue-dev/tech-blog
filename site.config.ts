/**
 * 사이트 전역 설정.
 * 개인 정보 / 배포 도메인 / giscus 값은 전부 여기 한 곳에서만 바꾸면 됩니다.
 * 아직 값이 없는 항목은 비워 두면 해당 영역이 렌더링되지 않습니다.
 */
export const siteConfig = {
  /** 배포 후 실제 도메인. RSS·sitemap·OG·JSON-LD의 절대 URL 기준이 됩니다. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://tech-blog.pages.dev", // TODO: 실제 배포 도메인
  title: "lvalue.dev",
  description: "화면부터 API·DB·배포까지 만들며 배운 것들을 기록합니다.",
  locale: "ko-KR",

  author: {
    name: "안성재",
    /** /about 상단 한 줄 소개 */
    tagline: "웹 프론트엔드 · 풀스택 · AI Product Engineer",
    bio: "프론트엔드에서 출발해 B2C 커머스와 B2B 문서 플랫폼에서 화면·API·DB·배포까지 맡아 왔습니다. 지금은 제조사 전사 운영 업무 플랫폼과 사내 AI Agent를 만들고, LangGraph로 여러 에이전트를 엮는 쪽을 공부합니다. 증상이 아니라 원인을 고치는 일을 좋아합니다.",
    email: "asj421@gmail.com",
    github: "lvalue-dev",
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
      period: "2025.10 – 재직 중",
      company: "애커튼테크놀로지서비스",
      role: "Frontend · Full-Stack Engineer",
      summary:
        "SK 계열 제조사의 전사 운영 업무 플랫폼(인사·조직, IT 자산, 과제, 권한)을 만드는 5명 팀에서 도메인을 맡아 화면부터 API, DB까지 개발합니다.",
      highlights: [
        "해외 법인 인력 관리 도메인을 테이블 설계부터 API, 엑셀 업로드 검증, Python 배치, 다국어(한·영·중)까지 한 흐름으로 완성했습니다.",
        "6개 테이블을 조인해 약 3만 건을 조회하던 화면을 QueryDSL exists() 오용과 공통코드 N+1, 중복 조건식 정리로 20초에서 1~2초로 줄였습니다.",
        "사내 그룹웨어 AI Agent의 문의 접수 API(FastAPI)와 담당자 문의함 화면(React)을 설계·구현하고, 접수자별 멱등 키와 UNIQUE 제약으로 중복 접수를 막았습니다.",
      ],
      stack: ["Java", "Spring Boot", "QueryDSL", "Oracle", "FastAPI", "React"],
    },
    {
      period: "2024.11 – 2025.09",
      company: "스냅서치",
      role: "1인 개발 · 기획부터 운영까지",
      summary:
        "해외 축구 리그의 일정·결과·팀 정보를 찾아보는 웹 서비스를 혼자 만들고 약 1년 운영했습니다(기여도 100%). 무료 크레딧 만료로 서비스는 종료했고 코드는 공개 저장소에 남아 있습니다.",
      highlights: [
        "Next.js 13 App Router·React 18 프론트와 Spring Boot 3.4·MySQL 백엔드를 직접 설계하고, GitHub Actions·Docker로 Azure VM에 자동 배포했습니다.",
        "이미지 서버(Azure Blob Storage)를 두고 배치로 리사이징해, 로고 한 장을 91.2KB·321ms에서 13.4KB·33ms로 줄였습니다.",
        "외부 API 호출 한도에 맞춰 스케줄링 배치로 하루 1회 데이터를 갱신하도록 구성했습니다.",
      ],
      stack: ["Next.js", "React", "TypeScript", "Spring Boot", "MySQL", "Azure"],
    },
    {
      period: "2023.09 – 2024.10",
      company: "티맥스가이아",
      role: "Frontend Engineer · 문서 뷰어",
      summary:
        "B2B 통합 전자문서관리 플랫폼(공공기관·대기업)을 만드는 8명 팀에서 문서 뷰어 모듈을 담당했습니다.",
      highlights: [
        "iOS에서 대용량 문서가 강제 종료되던 원인을 WebKit의 canvas 메모리 미회수로 규명해, 10MB 문서에서도 종료되던 뷰어를 300MB 이상에서도 핀치·줌·스크롤이 안정적으로 동작하게 고쳤습니다.",
        "PDF·이미지·텍스트·ZIP 4종 뷰어를 공통 상태(ViewerStore)로 통합하고, Webpack 4에서 5로 마이그레이션했습니다.",
      ],
      stack: ["React", "TypeScript", "react-pdf", "Webpack"],
    },
    {
      period: "2021.10 – 2023.09",
      company: "(주)교원",
      role: "웹 개발 · K멤버스 개발팀",
      summary:
        "회원 20만 명 규모의 B2C 이커머스(통합 멤버십 K멤버스, 마켓85, 라이브 커머스)에서 웹·모바일 백엔드와 프론트엔드를 개발하고 운영했습니다.",
      highlights: [
        "외부 쇼핑몰 통합관리 솔루션과의 REST API 18개 이상을 요구사항 분석부터 명세, 구현, 대외 협의까지 맡아 수작업이던 주문·배송 처리를 일괄 처리로 바꿨습니다.",
        "브라우저에서 값을 바꿔 결제 금액을 조작할 수 있는 취약점을 내부 점검에서 발견해, 서버에서 DB 상품가와 결제 요청 금액을 비교하는 이중 검증으로 막았습니다.",
        "약 100만 건 배송 데이터 조회의 Full Scan 원인을 확인하고 인덱스 추가와 PK 기반 재설계로 10초 이상에서 1~2초로 줄였습니다.",
      ],
      stack: ["Java", "Spring Framework", "Oracle", "JavaScript"],
    },
  ],

  /** /about 기술 스택. 카테고리별로 묶어서 표시됩니다. */
  skills: [
    { category: "Languages", items: ["TypeScript", "JavaScript", "Java", "Python", "SQL"] },
    { category: "Frontend", items: ["React", "Next.js", "React Query", "MobX", "Tailwind CSS", "AG Grid"] },
    { category: "Backend", items: ["Spring Boot", "JPA", "QueryDSL", "FastAPI", "LangGraph"] },
    { category: "Data", items: ["Oracle", "MySQL", "Redis", "SQLite"] },
    { category: "Infra", items: ["Docker", "GitHub Actions", "Azure", "Linux"] },
  ],

  /**
   * 태그 → URL 슬러그 별칭 (선택 사항).
   *
   * 등록하지 않아도 한글 태그가 그대로 동작한다. 주소를 영문으로 더 읽기 좋게
   * 만들고 싶을 때만 추가하면 된다. 여기 없는 태그는 소문자화 + 공백을
   * 하이픈으로 바꾼 값이 그대로 쓰인다.
   */
  tagSlugs: {
    "트러블슈팅": "troubleshooting",
    "성능 최적화": "performance",
    "상태 관리": "state-management",
    "빌드": "build",
    "배치": "batch",
  } as Record<string, string>,

  /** 홈에 노출할 최근 글 개수 */
  recentPostCount: 5,
} as const;

export type SiteConfig = typeof siteConfig;
