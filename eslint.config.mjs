import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // 빌드 산출물. 넣지 않으면 번들된 벤더 코드까지 린트해 경고가 수만 건 나온다.
    ".open-next/**",
    ".wrangler/**",
    "public/pagefind/**",
    // node_modules 에서 복사해 온 CMS 번들. 우리 코드가 아니다.
    "public/admin/sveltia-cms.js",
    "cloudflare-env.d.ts",
  ]),
  {
    rules: {
      // 구조 분해로 필드를 의도적으로 떨어뜨릴 때 쓰는 _ 접두 변수를 허용한다.
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],
    },
  },
]);

export default eslintConfig;
