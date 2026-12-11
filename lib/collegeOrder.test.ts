import { describe, expect, it } from 'vitest'
import { COLLEGE_ORDER } from './collegeOrder'
import {
  collegeRank,
  departmentRank,
  isKnownCollege,
  sortCollegesBy,
  sortDepartmentsBy,
  sortNested,
} from './collegeOrderUtils'

describe('단과대학 공식 순서 (2027 정원표)', () => {
  it('정원표 순서를 담고 있다', () => {
    expect(COLLEGE_ORDER[0]).toBe('인문대학')
    expect(COLLEGE_ORDER.indexOf('공과대학')).toBeLessThan(COLLEGE_ORDER.indexOf('농업생명과학대학'))
    expect(COLLEGE_ORDER.at(-1)).toBe('자율전공학부')
    expect(new Set(COLLEGE_ORDER).size).toBe(COLLEGE_ORDER.length)
  })

  it('공백·전각 공백·* 는 무시하고 비교한다', () => {
    expect(isKnownCollege(' 인문 대학 ')).toBe(true)
    expect(isKnownCollege('AI대학　')).toBe(true)
    expect(isKnownCollege('공과대학*')).toBe(true)
    expect(isKnownCollege('미래대학')).toBe(false)
    expect(collegeRank('미래대학')).toBe(Infinity)
  })

  it('학과는 정원표 순서, 전공 이름은 학부(또는 전공) 자리를 따른다', () => {
    expect(departmentRank('인문대학', '영어영문학부 영어전공')).toBeLessThan(departmentRank('인문대학', '국어국문학과'))
    expect(departmentRank('인문대학', '영어영문학부 영어영문학전공')).toBeLessThan(departmentRank('인문대학', '영어영문학부 영어전공'))
    expect(departmentRank('경영대학', '경영학부 새전공')).toBe(departmentRank('경영대학', '경영학부'))
    expect(departmentRank('인문대학', '없는학과')).toBe(Infinity)
  })

  it('중첩 구조: 모르는 대학·학과는 뒤에, 모르는 학과는 입력 순서대로', () => {
    const data = [
      { name: '미래대학', departments: [{ name: 'B' }] },
      { name: '공과대학', departments: [{ name: '화학공학과' }, { name: '새학과' }, { name: '기계공학부' }] },
      { name: '인문대학', departments: [{ name: '사학과' }] },
    ]
    const sorted = sortNested(data, (c) => c.name, (c) => c.departments, (d) => d.name, (c, departments) => ({ ...c, departments }))
    expect(sorted.map((c) => c.name)).toEqual(['인문대학', '공과대학', '미래대학'])
    expect(sorted[1].departments.map((d) => d.name)).toEqual(['기계공학부', '화학공학과', '새학과'])
    expect(data[0].name).toBe('미래대학') // 원본은 바뀌지 않는다
  })

  it('평평한 목록: 대학 → 학과, 목록에 없는 대학끼리는 가나다로 묶인다', () => {
    const rows = [
      { college: '하늘대학', department: 'Y' },
      { college: '미래대학', department: 'X' },
      { college: '사범대학', department: '체육교육과' },
      { college: '하늘대학', department: 'Z' },
      { college: '인문대학', department: '철학과' },
      { college: '사범대학', department: '교육학과' },
    ]
    expect(sortDepartmentsBy(rows, (r) => r).map((r) => `${r.college}/${r.department}`)).toEqual([
      '인문대학/철학과',
      '사범대학/교육학과',
      '사범대학/체육교육과',
      '미래대학/X',
      '하늘대학/Y',
      '하늘대학/Z',
    ])
  })

  it('대학 이름만 있는 목록(드롭다운 등)', () => {
    expect(sortCollegesBy(['AI대학', '간호대학', '인문대학'], (x) => x)).toEqual(['인문대학', '간호대학', 'AI대학'])
  })
})
