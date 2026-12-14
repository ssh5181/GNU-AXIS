import { existsSync, readFileSync, writeFileSync } from "node:fs";

const FILE = new URL("./results.json", import.meta.url);

/** 결과를 eval/results.json에 합쳐 쓴다 (평가 파일은 차례로 실행) */
export function record(key: string, value: unknown) {
  const all = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : {};
  all[key] = value;
  writeFileSync(FILE, JSON.stringify(all, null, 2) + "\n");
}
