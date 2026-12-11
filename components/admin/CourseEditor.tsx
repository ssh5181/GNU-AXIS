"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { AixType, CourseData, DevType, LevelType, OperationStatus } from "@/types/course";
import { saveCourse } from "@/app/admin/actions";
import { unknownCollegeWarning } from "@/lib/courseUtils";
import { publishBlockers, weightSum } from "@/lib/normalize";
import { CheckGroup, ListField, NumberField, RowsTable, Section, SelectField, TextArea, TextField } from "./fields";

const DEV_TYPES: DevType[] = ["AI-X 교과목 신규 개발", "기존 AI-X 교과목 인증"];
const STATUSES: OperationStatus[] = ["운영 완료(실증형)", "설계 완료(개설 예정형)"];
const AIX: AixType[] = ["AI 이해형", "AI 활용형", "AI 분석형", "AI 창작·설계형"];
const LEVELS: LevelType[] = ["L1", "L2", "L3", "미기재"];

type Sections = Exclude<keyof CourseData, "report_id">;

export default function CourseEditor({
  id,
  initial,
  isPublished,
  updatedAt,
  pdfUrl,
}: {
  id: string;
  initial: CourseData;
  isPublished: boolean;
  updatedAt: string;
  pdfUrl: string | null;
}) {
  const router = useRouter();
  const [d, setD] = useState<CourseData>(initial);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const [showPdf, setShowPdf] = useState(Boolean(pdfUrl));

  function up<K extends Sections>(section: K, patch: Partial<CourseData[K]>) {
    setD((prev) => ({ ...prev, [section]: { ...prev[section], ...patch } }));
    setDirty(true);
  }
  const ci = (patch: Partial<CourseData["course_info"]>) => up("course_info", patch);
  const ap = (patch: Partial<CourseData["aix_profile"]>) => up("aix_profile", patch);
  const pd = (patch: Partial<CourseData["pedagogy"]>) => up("pedagogy", patch);
  const as = (patch: Partial<CourseData["assessment"]>) => up("assessment", patch);
  const cr = (patch: Partial<CourseData["curriculum_roadmap"]>) => up("curriculum_roadmap", patch);
  const qa = (patch: Partial<CourseData["admin_qa"]>) => up("admin_qa", patch);
  const lv = (patch: Partial<CourseData["aix_profile"]["student_target_level"]>) =>
    ap({ student_target_level: { ...d.aix_profile.student_target_level, ...patch } });
  const badge = (patch: Partial<CourseData["aix_profile"]["badge"]>) => ap({ badge: { ...d.aix_profile.badge, ...patch } });

  const blockers = publishBlockers(d);
  const warnings = d.admin_qa.data_warnings.filter((w) => w.trim());
  const sum = weightSum(d);

  function save(publish: boolean) {
    setMsg(null);
    start(async () => {
      const r = await saveCourse(id, d, publish);
      if (r.ok) {
        setDirty(false);
        setMsg({ ok: true, text: publish ? "승인되어 공개 웹앱에 반영되었습니다." : "임시 저장했습니다 (비공개)." });
        router.refresh();
      } else {
        setMsg({ ok: false, text: r.error });
      }
    });
  }

  const civ = d.course_info;
  const apv = d.aix_profile;
  const pdv = d.pedagogy;
  const asv = d.assessment;

  return (
    <div className={showPdf && pdfUrl ? "grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]" : ""}>
      <div className="space-y-5">
        {/* 상단 바 */}
        <div className="sticky top-0 z-10 -mx-1 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ui-line bg-ui-surface/95 px-4 py-3 backdrop-blur">
          <div className="min-w-0">
            <Link href="/admin" className="text-xs text-ui-ink-muted hover:underline">
              ← 목록
            </Link>
            <p className="truncate font-bold">{civ.course_name_ko || "(교과목명 없음)"}</p>
            <p className="text-xs text-ui-ink-muted">
              {isPublished ? (
                <span className="font-semibold text-emerald-700 dark:text-emerald-300">공개 중</span>
              ) : (
                <span className="font-semibold text-ui-ink-muted">비공개 초안</span>
              )}{" "}
              · 마지막 저장 {new Date(updatedAt).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}
              {dirty && <span className="ml-1 text-amber-700 dark:text-amber-300">· 저장하지 않은 변경 있음</span>}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {pdfUrl && (
              <button
                type="button"
                onClick={() => setShowPdf((s) => !s)}
                className="rounded-lg px-3 py-2 text-sm text-ui-ink-muted ring-1 ring-ui-line hover:bg-ui-hover"
              >
                {showPdf ? "원본 PDF 닫기" : "원본 PDF 보기"}
              </button>
            )}
            <button
              type="button"
              disabled={pending}
              onClick={() => save(false)}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-ui-ink ring-1 ring-ui-line hover:bg-ui-hover disabled:opacity-50"
              title={isPublished ? "저장하면서 비공개로 전환합니다" : undefined}
            >
              {isPublished ? "임시 저장 (비공개 전환)" : "임시 저장"}
            </button>
            <button
              type="button"
              disabled={pending || blockers.length > 0}
              onClick={() => save(true)}
              className="rounded-lg bg-gnu-blue px-3 py-2 text-sm font-semibold text-white hover:bg-gnu-blue/90 disabled:opacity-50"
              title={blockers.length ? `필수 항목: ${blockers.join(", ")}` : undefined}
            >
              {pending ? "저장 중…" : isPublished ? "저장 및 공개 유지" : "승인 및 웹앱 반영"}
            </button>
          </div>
          {msg && (
            <p className={`w-full text-sm ${msg.ok ? "text-emerald-700 dark:text-emerald-300" : "text-red-600 dark:text-red-400"}`}>{msg.text}</p>
          )}
          {blockers.length > 0 && (
            <p className="w-full text-xs text-red-600 dark:text-red-400">승인하려면 필수 항목을 채워 주세요: {blockers.join(", ")}</p>
          )}
        </div>

        {/* 노란색 경고 배너 */}
        {warnings.length > 0 && (
          <div className="rounded-2xl border border-amber-300 dark:border-amber-400/40 bg-amber-50 dark:bg-amber-400/10 p-4 text-amber-900 dark:text-amber-300">
            <p className="font-bold">⚠ 검수 필요 항목 {warnings.length}건</p>
            <ul className="mt-2 list-inside list-disc space-y-1 text-sm">
              {warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-amber-800 dark:text-amber-300">확인을 마친 경고는 맨 아래 ‘관리자 전용’ 섹션에서 지울 수 있습니다.</p>
          </div>
        )}

        <Section title="1. 기본 식별 및 학사 정보">
          <TextField label="보고서 ID" required value={d.report_id} onChange={(v) => { setD((p) => ({ ...p, report_id: v })); setDirty(true); }} placeholder="2026-AIX-SOC-001" />
          <SelectField label="개발 유형" value={civ.dev_type} options={DEV_TYPES} onChange={(v) => ci({ dev_type: v })} />
          <SelectField label="운영 상태" value={civ.operation_status} options={STATUSES} onChange={(v) => ci({ operation_status: v })} />
          <TextField label="교과 구분" value={civ.course_category} onChange={(v) => ci({ course_category: v })} placeholder="전공선택" />
          <TextField label="단과대학" required value={civ.college} onChange={(v) => ci({ college: v })} warning={unknownCollegeWarning(civ.college)} />
          <TextField label="학과/학부" required value={civ.department} onChange={(v) => ci({ department: v })} />
          <TextField label="교과목명(국문)" required value={civ.course_name_ko} onChange={(v) => ci({ course_name_ko: v })} />
          <TextField label="교과목명(영문)" value={civ.course_name_en} onChange={(v) => ci({ course_name_en: v || null })} />
          <TextField label="학수번호" value={civ.course_code} onChange={(v) => ci({ course_code: v || null })} hint="설계형은 비워 둠" />
          <NumberField label="학점" value={civ.credits} onChange={(v) => ci({ credits: v ?? 0 })} />
          <NumberField label="이론 시수" nullable value={civ.theory_hours} onChange={(v) => ci({ theory_hours: v })} />
          <NumberField label="실습 시수" nullable value={civ.practice_hours} onChange={(v) => ci({ practice_hours: v })} />
          <TextField label="대상 학년·학기" value={civ.target_grade_sem} onChange={(v) => ci({ target_grade_sem: v })} placeholder="3학년 2학기" />
          <TextField label="시범 운영 학기" value={civ.operated_sem} onChange={(v) => ci({ operated_sem: v || null })} placeholder="2026-2" hint="설계형은 비워 둠" />
          <TextField label="정규 개설 학기" required value={civ.scheduled_sem} onChange={(v) => ci({ scheduled_sem: v })} placeholder="2027-2" />
          <TextField label="담당 교원" required value={civ.professor_name} onChange={(v) => ci({ professor_name: v })} />
          <TextField label="교원 이메일" value={civ.professor_email} onChange={(v) => ci({ professor_email: v || null })} />
          <ListField label="수업 방식" value={civ.teaching_methods} onChange={(v) => ci({ teaching_methods: v })} />
        </Section>

        <Section title="2. AI-X 유형 및 역량·디지털 배지">
          <CheckGroup label="AI-X 유형" value={apv.aix_types} options={AIX} onChange={(v) => ap({ aix_types: v })} />
          <TextArea label="유형 진단 근거" value={apv.aix_type_rationale} onChange={(v) => ap({ aix_type_rationale: v })} />
          <SelectField label="목표 수준 · AI활용도" value={apv.student_target_level.ai_usage} options={LEVELS} onChange={(v) => lv({ ai_usage: v })} />
          <SelectField label="목표 수준 · 활동유형" value={apv.student_target_level.activity_type} options={LEVELS} onChange={(v) => lv({ activity_type: v })} />
          <SelectField label="목표 수준 · AI윤리" value={apv.student_target_level.ai_ethics} options={LEVELS} onChange={(v) => lv({ ai_ethics: v })} />
          <TextField label="종합 수준" value={apv.student_target_level.overall_level} onChange={(v) => lv({ overall_level: v })} placeholder="Level 2 (문제해결)" />
          <TextField label="배지명(국문)" value={apv.badge.name_ko} onChange={(v) => badge({ name_ko: v })} />
          <TextField label="배지명(영문)" value={apv.badge.name_en} onChange={(v) => badge({ name_en: v || null })} />
          <TextArea label="배지 설명" value={apv.badge.description} onChange={(v) => badge({ description: v })} rows={2} />
          <ListField label="배지 취득 조건" value={apv.badge.criteria} onChange={(v) => badge({ criteria: v })} />
          <ListField label="키워드" value={apv.keywords} onChange={(v) => ap({ keywords: v })} hint="한 줄에 하나, # 없이" />
        </Section>

        <Section title="3. 전공-AI 연계 설계 및 수업 모듈">
          <TextArea label="문제 정의" value={pdv.problem_definition} onChange={(v) => pd({ problem_definition: v })} />
          <ListField label="연계 모델" value={pdv.linkage_models} onChange={(v) => pd({ linkage_models: v })} />
          <TextField label="핵심 절차" wide value={pdv.linkage_workflow} onChange={(v) => pd({ linkage_workflow: v })} placeholder="봉인 → AI 반론 → 재검토" />
          <TextArea label="통합 학습성과" value={pdv.integrated_outcome} onChange={(v) => pd({ integrated_outcome: v })} rows={2} />
          <TextField label="모듈 구성 요약" wide value={pdv.module_summary} onChange={(v) => pd({ module_summary: v })} />
          <RowsTable
            label="주차별 주제"
            rows={pdv.weekly_topics}
            empty={{ week: "", topic: "", core_question_or_activity: "" }}
            columns={[
              { key: "week", label: "주차", width: "80px" },
              { key: "topic", label: "주제", width: "35%" },
              { key: "core_question_or_activity", label: "핵심 질문 / 활동" },
            ]}
            onChange={(rows) => pd({ weekly_topics: rows })}
          />
          <ListField label="활용 AI 도구" value={pdv.ai_tools_used} onChange={(v) => pd({ ai_tools_used: v })} />
          <ListField label="학생 산출물" value={pdv.student_artifacts} onChange={(v) => pd({ student_artifacts: v })} />
        </Section>

        <Section title="4. 평가 체계 및 AI 윤리 규칙">
          <RowsTable
            label="학기 성적 구성"
            rows={asv.semester_weights}
            empty={{ item: "", weight: 0 }}
            columns={[
              { key: "item", label: "항목" },
              { key: "weight", label: "비중(%)", type: "number", width: "110px" },
            ]}
            onChange={(rows) => as({ semester_weights: rows })}
            footer={
              <span className={`text-xs ${sum === 100 ? "text-ui-ink-muted" : "font-semibold text-amber-700 dark:text-amber-300"}`}>
                합계 {sum}%{sum !== 100 && " (100%가 아님)"}
              </span>
            }
          />
          <NumberField label="루브릭 내 AI·검증·윤리 비중(%)" nullable value={asv.rubric_aix_ratio} onChange={(v) => as({ rubric_aix_ratio: v })} />
          <NumberField label="학기 전체 환산 AI 평가 비중(%)" nullable value={asv.semester_aix_estimated_ratio} onChange={(v) => as({ semester_aix_estimated_ratio: v })} />
          <TextArea label="교수자-AI 피드백 역할 분담" value={asv.ai_feedback_policy} onChange={(v) => as({ ai_feedback_policy: v })} rows={2} />
          <ListField label="AI 사용 규칙 및 보안 수칙" value={asv.ethics_security_rules} onChange={(v) => as({ ethics_security_rules: v })} />
        </Section>

        <Section title="5. 학과 교육과정 로드맵">
          <ListField label="선수/기초 교과목" value={d.curriculum_roadmap.prereq_courses} onChange={(v) => cr({ prereq_courses: v })} />
          <ListField label="병행·연계 교과목" value={d.curriculum_roadmap.parallel_courses} onChange={(v) => cr({ parallel_courses: v })} />
          <ListField label="후수 심화·캡스톤" value={d.curriculum_roadmap.advanced_courses} onChange={(v) => cr({ advanced_courses: v })} />
        </Section>

        <Section title="6. 관리자 전용 (공개 화면·인쇄 제외)" note="이 섹션의 값은 공개 웹앱과 A4 가이드북에 절대 노출되지 않습니다.">
          <NumberField label="외부 자문 점수" hint="50점 만점, 비우면 null" nullable value={d.admin_qa.external_review_score} onChange={(v) => qa({ external_review_score: v })} />
          <NumberField label="교원 역량 자가진단 점수" nullable value={d.admin_qa.faculty_competency_score} onChange={(v) => qa({ faculty_competency_score: v })} />
          <NumberField label="워크숍·특강 이수 건수" value={d.admin_qa.faculty_training_count} onChange={(v) => qa({ faculty_training_count: v ?? 0 })} />
          <TextArea label="자문 핵심 의견" hint="자문위원 연락처 등 개인정보 금지" value={d.admin_qa.external_review_summary} onChange={(v) => qa({ external_review_summary: v || null })} />
          <ListField label="데이터 경고 (data_warnings)" hint="확인을 마친 줄은 지우세요" value={d.admin_qa.data_warnings} onChange={(v) => qa({ data_warnings: v })} />
        </Section>
      </div>

      {showPdf && pdfUrl && (
        <aside className="hidden xl:block">
          <div className="sticky top-4 h-[calc(100vh-2rem)] overflow-hidden rounded-2xl border border-ui-line bg-ui-surface">
            <iframe src={pdfUrl} title="원본 결과보고서 PDF" className="h-full w-full" />
          </div>
        </aside>
      )}
    </div>
  );
}
