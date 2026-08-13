/**
 * Sveltia CMS 번들을 public/admin/ 으로 복사한다.
 *
 * CDN 에서 불러오지 않고 자체 호스팅하는 이유:
 * - 관리 화면이 외부 CDN 의 가용성과 무결성에 의존하지 않는다(이 화면은 저장소에
 *   쓰기 권한을 가진 토큰을 다룬다).
 * - 버전이 package.json 에 고정되어 어느 날 갑자기 동작이 바뀌지 않는다.
 *
 * 복사본은 빌드 산출물이므로 .gitignore 에 넣는다.
 */
import { copyFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const src = resolve(root, "node_modules/@sveltia/cms/dist/sveltia-cms.js");
const dest = resolve(root, "public/admin/sveltia-cms.js");

await mkdir(dirname(dest), { recursive: true });
await copyFile(src, dest);
console.log(`[sync-cms] ${src} → ${dest}`);
