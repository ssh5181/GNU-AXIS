import "server-only";
import { GoogleGenAI, createPartFromUri, createUserContent, FileState } from "@google/genai";
import type { CourseData } from "@/types/course";
import { COURSE_JSON_SCHEMA } from "./courseSchema";
import { env } from "./env";
import { normalizeCourseData } from "./normalize";
import { FORMAT_GUIDE, SYSTEM_PROMPT } from "./parsePrompt";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * 결과보고서 PDF를 Gemini Files API로 올린 뒤 Structured Output으로 CourseData를 추출한다.
 * 업로드한 파일은 처리 후 삭제한다(Gemini 측 보관 최소화).
 */
export async function parseReportPdf(pdf: Blob, displayName: string): Promise<CourseData> {
  const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });

  let file = await ai.files.upload({ file: pdf, config: { mimeType: "application/pdf", displayName } });
  try {
    for (let i = 0; i < 60 && file.state === FileState.PROCESSING; i++) {
      await sleep(2000);
      file = await ai.files.get({ name: file.name! });
    }
    if (file.state === FileState.FAILED || !file.uri) {
      throw new Error("Gemini가 PDF를 처리하지 못했습니다.");
    }

    const res = await ai.models.generateContent({
      model: env.geminiModel,
      contents: createUserContent([createPartFromUri(file.uri, "application/pdf"), FORMAT_GUIDE]),
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseJsonSchema: COURSE_JSON_SCHEMA,
        temperature: 0.1,
      },
    });

    const text = res.text;
    if (!text) {
      const reason = res.candidates?.[0]?.finishReason ?? res.promptFeedback?.blockReason ?? "알 수 없음";
      throw new Error(`Gemini 응답이 비어 있습니다 (사유: ${reason}).`);
    }
    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error("Gemini 응답을 JSON으로 해석하지 못했습니다.");
    }
    return normalizeCourseData(json);
  } finally {
    if (file.name) await ai.files.delete({ name: file.name }).catch(() => {});
  }
}
