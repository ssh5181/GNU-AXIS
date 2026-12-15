/**
 * 경상국립대학교 캐릭터 '지누' 이미지 목록.
 *
 * 출처: 대학 캐릭터 디자인 매뉴얼(지누캐릭터테마.zip, Illustrator 원본)에서 포즈별로 잘라 WebP로 옮긴 것 (public/jinu/).
 * 매뉴얼 규정: 형태·색상을 바꾸지 않고, 수록된 데이터를 축소·확대만 해서 쓴다.
 *   → 여기 이미지에 CSS filter(색 반전·채도 등)·비율 변형·잘라내기를 하지 않는다. 다크 모드에서도 원본 그대로 보인다.
 *
 * 쓰는 곳은 학생이 멈칫하는 순간으로만 한정한다 (안내자 역할): 홈 상단, AI 추천 패널, 추천 중(로딩),
 * 결과 없음, 인쇄 표지·목차의 단과대학 머리말, 마지막 쪽.
 */

export interface JinuPose {
  src: string;
  /** 원본 픽셀 크기 (레이아웃 흔들림 방지용 width/height) */
  width: number;
  height: number;
}

const pose = (name: string, width: number, height: number): JinuPose => ({
  src: `/jinu/jinu-${name}.webp`,
  width,
  height,
});

/** 상황별 포즈 */
export const JINU = {
  /** 메인+서브 캐릭터 조합형 (BS01) — 표지·홈 상단 */
  duo: pose("duo", 841, 1000),
  /** 응용동작 '교육' (노트북 앞) — AI가 교과목을 찾는 중 */
  study: pose("study", 480, 404),
  /** 응용동작 '감사' — 가이드북 마지막 쪽 */
  thanks: pose("thanks", 655, 720),
  /** 돋보기 든 지누 — 결과 없음 */
  search: pose("search", 477, 480),
  /** VR 고글 쓴 지누 (IT공과대학 응용동작) — AI 추천 패널 */
  ai: pose("college-it", 360, 204),
} as const;

/** 단과대학별 응용동작 (매뉴얼 AS-I 05~10). 키는 lib/collegeOrder.ts의 단과대학 이름과 같다. */
const COLLEGE_POSES: Record<string, JinuPose> = {
  인문대학: pose("college-humanities", 360, 273),
  사회과학대학: pose("college-social", 287, 360),
  자연과학대학: pose("college-science", 315, 360),
  경영대학: pose("college-business", 360, 284),
  공과대학: pose("college-engineering", 360, 238),
  농업생명과학대학: pose("college-agri", 357, 360),
  법과대학: pose("college-law", 269, 360),
  사범대학: pose("college-education", 360, 292),
  수의과대학: pose("college-vet", 360, 313),
  의과대학: pose("college-medicine", 360, 291),
  간호대학: pose("college-nursing", 360, 345),
  해양과학대학: pose("college-marine", 360, 274),
  약학대학: pose("college-pharmacy", 360, 345),
  건설환경공과대학: pose("college-civil", 360, 335),
  융합기술공과대학: pose("college-convergence", 360, 252),
  IT공과대학: pose("college-it", 360, 204),
  우주항공방산대학: pose("college-aerospace", 360, 221),
  우주항공대학: pose("college-aerospace", 360, 221),
  본부대학: pose("college-hq", 360, 318),
};

/**
 * 단과대학 이름에 맞는 지누 응용동작. 매뉴얼에 해당 대학 포즈가 없으면(예: AI대학) null.
 * 없는 대학에 다른 대학 포즈를 빌려 쓰지 않는다 (대학 상징이 섞이지 않도록).
 */
export function collegeJinu(college: string): JinuPose | null {
  return COLLEGE_POSES[college.trim()] ?? null;
}
