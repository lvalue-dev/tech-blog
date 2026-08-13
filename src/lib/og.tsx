import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { siteConfig } from "@/../site.config";

/**
 * OG 이미지 공통 템플릿.
 *
 * 빌드 타임에 프리렌더되어 정적 PNG 로 떨어진다(런타임 생성 없음 = 비용 0).
 * satori 는 woff2 를 지원하지 않아 OTF 를 직접 읽어 넘긴다. 폰트를 레포에
 * 넣어두었기 때문에 빌드가 외부 네트워크에 의존하지 않는다.
 */

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const FONT_DIR = path.join(process.cwd(), "src", "assets", "fonts");

const readFont = (file: string) => fs.readFileSync(path.join(FONT_DIR, file));

export async function renderOgImage({
  title,
  subtitle,
  badge,
}: {
  title: string;
  subtitle?: string;
  badge?: string;
}) {
  // 제목이 너무 길면 카드 밖으로 넘치므로 잘라준다.
  const safeTitle = title.length > 60 ? `${title.slice(0, 59)}…` : title;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          backgroundColor: "#0b0d11",
          // 좌상단에서 은은하게 번지는 강조색
          backgroundImage:
            "radial-gradient(circle at 12% 8%, rgba(122,162,247,0.28), transparent 55%)",
          color: "#e9ecf1",
          fontFamily: "Pretendard",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              backgroundColor: "#7aa2f7",
            }}
          />
          <div style={{ fontSize: 26, color: "#98a2b3", fontWeight: 400 }}>
            {siteConfig.title}
          </div>
          {badge && (
            <div
              style={{
                marginLeft: "auto",
                fontSize: 22,
                color: "#98a2b3",
                border: "1px solid #262b33",
                borderRadius: 999,
                padding: "6px 18px",
              }}
            >
              {badge}
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              fontSize: safeTitle.length > 32 ? 60 : 72,
              fontWeight: 700,
              lineHeight: 1.25,
              letterSpacing: "-0.02em",
              // satori 에는 줄 수 제한이 없어 길이 기반으로 폰트 크기를 조절한다
              display: "flex",
            }}
          >
            {safeTitle}
          </div>
          {subtitle && (
            <div
              style={{
                fontSize: 28,
                color: "#98a2b3",
                lineHeight: 1.5,
                fontWeight: 400,
                display: "flex",
              }}
            >
              {subtitle.length > 90 ? `${subtitle.slice(0, 89)}…` : subtitle}
            </div>
          )}
        </div>

        <div style={{ display: "flex", fontSize: 24, color: "#98a2b3" }}>
          {siteConfig.author.github ? `github.com/${siteConfig.author.github}` : siteConfig.url}
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Pretendard", data: readFont("Pretendard-Regular.otf"), weight: 400, style: "normal" },
        { name: "Pretendard", data: readFont("Pretendard-Bold.otf"), weight: 700, style: "normal" },
      ],
    },
  );
}
