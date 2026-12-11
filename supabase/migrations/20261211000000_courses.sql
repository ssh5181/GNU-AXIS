-- GNU-AXIS Sprint 2: courses 테이블 (PRD §3 CourseRecord, JSONB/컬럼 하이브리드)
-- Supabase 대시보드 SQL Editor에 그대로 붙여 넣거나 `supabase db push`로 적용합니다.

create extension if not exists pgcrypto;

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  report_id text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_published boolean not null default false,

  course_info jsonb not null,
  aix_profile jsonb not null,
  pedagogy jsonb not null,
  assessment jsonb not null,
  curriculum_roadmap jsonb not null,
  -- 관리자 전용. anon 역할에는 컬럼 권한을 주지 않는다(아래 GRANT 참고).
  admin_qa jsonb not null,

  -- 원본 PDF (Storage `reports` 버킷 경로). 관리자 전용.
  source_pdf_path text,

  -- 정렬·필터용 파생 컬럼 (course_info에서 자동 생성)
  college text generated always as (course_info->>'college') stored,
  department text generated always as (course_info->>'department') stored,
  course_name_ko text generated always as (course_info->>'course_name_ko') stored,
  operation_status text generated always as (course_info->>'operation_status') stored,
  scheduled_sem text generated always as (course_info->>'scheduled_sem') stored
);

create index if not exists courses_published_idx on public.courses (is_published);
create index if not exists courses_college_idx on public.courses (college, department, course_name_ko);

create or replace function public.courses_touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists courses_touch_updated_at on public.courses;
create trigger courses_touch_updated_at
  before update on public.courses
  for each row execute function public.courses_touch_updated_at();

-- ── 보안 ──────────────────────────────────────────────────────────────
-- 공개 키(anon)는 승인된 행만, admin_qa·source_pdf_path를 제외한 컬럼만 읽을 수 있다.
-- 쓰기는 서버의 service_role 키(RLS 우회)로만 수행한다.
alter table public.courses enable row level security;

revoke all on public.courses from anon, authenticated;
grant select (
  id, report_id, created_at, updated_at, is_published,
  course_info, aix_profile, pedagogy, assessment, curriculum_roadmap,
  college, department, course_name_ko, operation_status, scheduled_sem
) on public.courses to anon, authenticated;

drop policy if exists "published courses are public" on public.courses;
create policy "published courses are public"
  on public.courses for select
  to anon, authenticated
  using (is_published = true);

-- ── 원본 PDF 보관용 비공개 Storage 버킷 ─────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('reports', 'reports', false, 52428800, array['application/pdf'])
on conflict (id) do nothing;
