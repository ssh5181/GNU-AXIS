export const SITE = {
  university: "경상국립대학교",
  name: "GNU-AXIS",
  title: "AI-X 교과목 가이드북",
  /** 가이드북 표지에 찍히는 발행 학기. 학기마다 갱신. */
  edition: "2026학년도 2학기",
};

/**
 * 공개 화면·인쇄에 보일 기능 스위치.
 * 디지털 배지는 아직 실제로 운영되지 않아 숨긴다 (데이터와 관리자 편집 화면에는 그대로 남는다).
 * 운영을 시작하면 true로 바꾸면 카드·상세·인쇄·AXIS 소개에 다시 나타난다.
 */
export const FEATURES = {
  digitalBadge: false,
};
