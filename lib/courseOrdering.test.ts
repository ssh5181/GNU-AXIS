import { describe, expect, it } from "vitest";
import { collegeOptions, compareCourseKeys, sortForGuidebook, unknownCollegeWarning } from "./courseUtils";
import { FORMAT_GUIDE } from "./parsePrompt";
import { COLLEGE_ORDER } from "./collegeOrder";

const course = (college: string, department: string, course_name_ko = "과목") => ({
  id: `${college}/${department}/${course_name_ko}`,
  course_info: { college, department, course_name_ko },
});

describe("적용 지점: 입력 순서와 관계없이 공식 순서", () => {
  it("메인 목록·인쇄 목차·상세 시트 (sortForGuidebook)", () => {
    const input = [
      course("미래대학", "X"),
      course("공과대학", "화학공학과"),
      course("공과대학", "건축학과"),
      course("인문대학", "사학과"),
    ];
    const result = sortForGuidebook(input);
    expect([...new Set(result.map((c) => c.course_info.college))]).toEqual(["인문대학", "공과대학", "미래대학"]);
    expect(result.filter((c) => c.course_info.college === "공과대학").map((c) => c.course_info.department)).toEqual([
      "건축학과",
      "화학공학과",
    ]);
    expect(input[0].course_info.college).toBe("미래대학"); // 원본 불변
  });

  it("같은 학과 안에서는 교과목명 가나다순", () => {
    const result = sortForGuidebook([course("인문대학", "사학과", "한국사"), course("인문대학", "사학과", "고고학")]);
    expect(result.map((c) => c.course_info.course_name_ko)).toEqual(["고고학", "한국사"]);
  });

  it("단과대학 필터 드롭다운 (collegeOptions): 중복·빈 값 제거 + 공식 순서", () => {
    expect(collegeOptions(["미래대학", "AI대학", "", "인문대학", "AI대학", "간호대학"])).toEqual([
      "인문대학",
      "간호대학",
      "AI대학",
      "미래대학",
    ]);
  });

  it("/admin 목록 (compareCourseKeys)", () => {
    const rows = [
      { college: "미래대학", department: "X", course_name_ko: "a" },
      { college: "공과대학", department: "화학공학과", course_name_ko: "b" },
      { college: "공과대학", department: "건축학과", course_name_ko: "c" },
      { college: "인문대학", department: "사학과", course_name_ko: "d" },
    ];
    expect(rows.sort(compareCourseKeys).map((r) => `${r.college}/${r.department}`)).toEqual([
      "인문대학/사학과",
      "공과대학/건축학과",
      "공과대학/화학공학과",
      "미래대학/X",
    ]);
  });
});

describe("파싱·승인 흐름: 목록에 없는 단과대학은 경고만", () => {
  it("공식 이름(공백 변형 포함)과 빈 값은 경고 없음", () => {
    expect(unknownCollegeWarning("사회과학대학")).toBeNull();
    expect(unknownCollegeWarning("사회과학 대학 ")).toBeNull();
    expect(unknownCollegeWarning("")).toBeNull();
  });
  it("모르는 이름·약칭이면 경고 문구", () => {
    expect(unknownCollegeWarning("미래대학")).toContain("2027학년도 대학 정원표");
    expect(unknownCollegeWarning("공대")).not.toBeNull();
  });
  it("Gemini 형식 안내에 공식 단과대학 목록이 들어간다", () => {
    for (const c of COLLEGE_ORDER) expect(FORMAT_GUIDE).toContain(c);
  });
});
