import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/** 환각 차단 평가 전용 설정: npm run eval:hallucination */
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
      // 서버 전용 모듈도 평가에서 불러올 수 있게 한다 (런타임 동작은 같음)
      "server-only": fileURLToPath(new URL("./eval/server-only-stub.ts", import.meta.url)),
    },
  },
  test: { include: ["eval/**/*.eval.ts"], testTimeout: 120_000, fileParallelism: false },
});
