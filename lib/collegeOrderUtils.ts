/**
 * 단과대학·학과 공식 순서 정렬 유틸 (데이터 구조에 의존하지 않는 버전)
 * 순서 목록은 collegeOrder.ts 한 곳에서만 관리한다.
 */
import { COLLEGE_ORDER, DEPARTMENT_ORDER } from './collegeOrder'

/** 이름 비교용: 공백(전각 포함)과 각주 표시(*)를 무시한다 */
export const normalizeName = (s: string) => String(s ?? '').replace(/[\s　*]/g, '')

const collegeRanks = new Map(COLLEGE_ORDER.map((name, i) => [normalizeName(name), i]))
const deptRanks = new Map(
  Object.entries(DEPARTMENT_ORDER).map(([college, names]) => {
    const ranks = new Map<string, number>()
    names.forEach((n, i) => {
      if (!ranks.has(normalizeName(n))) ranks.set(normalizeName(n), i) // 같은 이름이 두 번 있으면 앞 자리
    })
    return [normalizeName(college), ranks] as const
  }),
)

/** 공식 목록에 있는 단과대학인가 */
export const isKnownCollege = (name: string) => collegeRanks.has(normalizeName(name))

/** 단과대학 순위 (목록에 없으면 Infinity → 맨 뒤) */
export const collegeRank = (name: string) => collegeRanks.get(normalizeName(name)) ?? Infinity

/**
 * 대학 안에서의 학과 순위.
 * 1) 이름이 목록과 정확히 같으면 그 자리
 * 2) 아니면 목록 이름으로 "시작하는" 것 중 가장 긴 것의 자리 (예: '경영학부 ○○전공' → '경영학부' 자리)
 * 3) 둘 다 없으면 Infinity (그 대학의 아는 학과들 뒤)
 */
export function departmentRank(college: string, name: string): number {
  const ranks = deptRanks.get(normalizeName(college))
  if (!ranks) return Infinity
  const n = normalizeName(name)
  const exact = ranks.get(n)
  if (exact !== undefined) return exact
  let best = Infinity
  let bestLen = 0
  for (const [key, rank] of ranks) {
    if (key.length > bestLen && n.startsWith(key)) {
      best = rank
      bestLen = key.length
    }
  }
  return best
}

const byRank = (a: number, b: number) => (a === b ? 0 : a < b ? -1 : 1)

// 둘 다 목록에 없는 서로 다른 대학은 순위가 같으므로, 같은 대학 학과가 흩어지지 않게 이름순(가나다)으로 묶는다
const unknownCollegeOrder = (a: string, b: string) =>
  normalizeName(a) === normalizeName(b) || isKnownCollege(a) ? 0 : a.localeCompare(b, 'ko')

/** 단과대학 이름 비교 */
export const compareColleges = (a: string, b: string) => byRank(collegeRank(a), collegeRank(b)) || unknownCollegeOrder(a, b)

/** (단과대학, 학과) 비교: 대학 순서 → 대학 안 학과 순서. 같으면 0 (안정 정렬이라 원래 순서 유지) */
export const compareDepartments = (
  a: { college: string; department: string },
  b: { college: string; department: string },
) =>
  compareColleges(a.college, b.college) ||
  byRank(departmentRank(a.college, a.department), departmentRank(b.college, b.department))

/** 대학 이름 목록 또는 대학 객체 목록 정렬 (원본은 그대로) */
export const sortCollegesBy = <T>(list: readonly T[], getCollege: (x: T) => string): T[] =>
  [...list].sort((a, b) => compareColleges(getCollege(a), getCollege(b)))

/** 평평한 학과(또는 과목·모듈 행) 목록 정렬: 대학 → 학과 순 (원본은 그대로) */
export const sortDepartmentsBy = <T>(
  list: readonly T[],
  key: (x: T) => { college: string; department: string },
): T[] => [...list].sort((a, b) => compareDepartments(key(a), key(b)))

/**
 * 중첩 구조 { 대학, 학과[] }[] 정렬: 대학 순서 + 각 대학 안 학과 순서.
 * 예) sortNested(colleges, c => c.name, c => c.departments, d => d.name, (c, ds) => ({ ...c, departments: ds }))
 */
export function sortNested<C, D>(
  colleges: readonly C[],
  collegeName: (c: C) => string,
  departmentsOf: (c: C) => readonly D[],
  departmentName: (d: D) => string,
  withDepartments: (c: C, sorted: D[]) => C,
): C[] {
  return sortCollegesBy(colleges, collegeName).map((c) => {
    const name = collegeName(c)
    const depts = [...departmentsOf(c)].sort((a, b) =>
      byRank(departmentRank(name, departmentName(a)), departmentRank(name, departmentName(b))),
    )
    return withDepartments(c, depts)
  })
}
