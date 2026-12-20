"use strict";

const SITE_ORIGIN = "https://www.wooriaptcd.com";
const BRAND_NAME = "우리아파트 안심보험";
const LASTMOD = "2026-12-12";
const INDEXNOW_KEY = "wooriaptcd2026indexnow884150key";

const REGIONS = [
  "서울특별시",
  "경기도",
  "인천광역시",
  "부산광역시",
  "대구광역시",
  "대전광역시",
  "광주광역시",
  "울산광역시",
  "강원특별자치도",
  "충청북도",
  "충청남도",
  "전북특별자치도",
  "전라남도",
  "경상북도",
  "경상남도",
  "제주특별자치도",
];

const INSURERS = [
  { slug: "samsung", name: "삼성화재", group: "대형 손해보험사", accent: "#0052A4", flagship: "애니카 자동차보험·착한드라이브·운전자·가정화재", hook: "1위 손보사 브랜드 신뢰도로 아파트 앞유리 부착률과 자발적 QR 등록률이 최상위권입니다." },
  { slug: "db", name: "DB손해보험", group: "대형 손해보험사", accent: "#00854A", flagship: "프로미카 자동차보험·참좋은 운전자보험·건강보험", hook: "프로미 안전운전 이미지와 과실비율 무료 자문을 결합해 운전자·자동차 전환율을 극대화합니다." },
  { slug: "hyundai", name: "현대해상", group: "대형 손해보험사", accent: "#EA5514", flagship: "하이카 자동차보험·굿앤굿 어린이보험·주택화재", hook: "3040 학부모·여성 운전자 비중이 높아 전화번호 노출 없는 안심주차 QR 만족도가 매우 높습니다." },
  { slug: "kb", name: "KB손해보험", group: "대형 손해보험사", accent: "#D97706", flagship: "KB매직카 자동차보험·금쪽같은 자녀보험·운전자", hook: "KB금융 신뢰도와 45×60mm 방수 UV 카드로 버려지지 않는 장기 차주 접점을 구축합니다." },
  { slug: "meritz", name: "메리츠화재", group: "대형 손해보험사", accent: "#DC2626", flagship: "장기 인보험·운전자상해·펫퍼민트·주택화재", hook: "안심주차 QR로 진입장벽 낮은 차주 DB를 먼저 확보한 뒤 고수익 장기 인보험으로 확장합니다." },
  { slug: "hanwha", name: "한화손해보험", group: "손해보험사", accent: "#EA580C", flagship: "시그니처 여성건강보험·차도리 운전자보험", hook: "여성 운전자 특화 상품군과 010 비노출 안심주차 니즈가 정확히 맞물립니다." },
  { slug: "lotte", name: "롯데손해보험", group: "손해보험사", accent: "#B91C1C", flagship: "let:way 자동차·let:drive 운전자·원더 장기보험", hook: "오프라인 QR 카드 한 장으로 2040 차주를 비대면 모바일 상담 퍼널로 바로 연결합니다." },
  { slug: "heungkuk", name: "흥국화재", group: "손해보험사", accent: "#BE185D", flagship: "이유 자동차보험·맘편한 운전자·간편건강보험", hook: "지역 밀착 아파트 단지 집중 배포로 합리적 가성비 중시 실거주 차주 DB를 독점합니다." },
  { slug: "hana", name: "하나손해보험", group: "손해보험사", accent: "#047857", flagship: "에듀카 자동차보험·원데이·운전자·건강보험", hook: "개인정보 보호 의식이 강한 교직원·직장인 차주에게 가장 환영받는 실용 판촉물입니다." },
  { slug: "carrot", name: "캐롯손해보험", group: "디지털 손보사", accent: "#EA580C", flagship: "퍼마일 자동차보험·투게더 운전자·생활밀착보험", hook: "주중 아파트 주차 비율이 높은 주말 운전자·세컨드카 차주를 정확히 공략합니다." },
  { slug: "nh", name: "NH농협손해보험", group: "손해보험사", accent: "#0369A1", flagship: "헤아림 운전자·가성비굿 건강·주택화재보험", hook: "지역 생활권 신뢰도를 바탕으로 중장년·가족 세대주의 단골 차주 DB를 자산화합니다." },
  { slug: "samsunglife", name: "삼성생명", group: "대형 생명보험사", accent: "#1D4ED8", flagship: "다모은 건강·행복종신·연금·손보 교차판매", hook: "자가 아파트·자차 보유 실거주 세대주 접점을 열어 종신·건강·교차판매로 확장합니다." },
  { slug: "hanwhalife", name: "한화생명", group: "대형 생명보험사", accent: "#C2410C", flagship: "시그니처 암건강·제휴 전 손보 자동차 비교설계", hook: "생·손보 통합 비교설계 강점을 아파트 차주 DB 1,000명 파이프라인과 직결합니다." },
  { slug: "kyobo", name: "교보생명", group: "대형 생명보험사", accent: "#15803D", flagship: "평생건강·가족사랑 종신·상속노후·교차손보", hook: "기존 고객 평생든든 방문 선물로 가족 차량 부착과 지인 소개 DB를 동시에 늘립니다." },
  { slug: "shinhan", name: "신한라이프", group: "대형 생명보험사", accent: "#1D4ED8", flagship: "통합건강보장·종신·간병·제휴 자동차운전자", hook: "3050 직장인 아파트 단지에서 세련된 스마트 QR 카드로 합법 가망고객을 모읍니다." },
  { slug: "prime", name: "프라임에셋", group: "초대형 GA", accent: "#1E40AF", flagship: "전 손보·생보 30여 개사 최저가 비교설계", hook: "지사장 리크루팅 무기와 팀원 100명 DB 지원을 초도 50만 원으로 해결합니다." },
  { slug: "inca", name: "인카금융서비스", group: "초대형 GA", accent: "#0369A1", flagship: "코스닥 상장 GA 전 보험사 비교추천 시스템", hook: "사업단·지점 25명 팀원의 배포 대비 차주 DB 등록 실적을 ERP로 투명 관리합니다." },
  { slug: "gakorea", name: "지에이코리아", group: "초대형 GA", accent: "#1E3A8A", flagship: "전 제휴사 자동차·운전자·화재·장기건강 비교", hook: "독립 지사장 단독 예산 50만 원으로 지역 아파트 차주 1,000명 영업망을 구축합니다." },
  { slug: "global", name: "글로벌금융판매", group: "초대형 GA", accent: "#0F4C81", flagship: "전 보험사 자동차·운전자·종합·법인 비교설계", hook: "강력한 현장 개척 조직에 배포 즉시 숫자로 찍히는 QR DB 수집 표준을 보급합니다." },
  { slug: "aplus", name: "에이플러스에셋", group: "초대형 GA", accent: "#1E293B", flagship: "코스피 상장 TFA 보장분석·자동차·자산컨설팅", hook: "수입차·고급 아파트 VIP 차주의 개인정보 보호 니즈에 맞춘 프리미엄 QR 카드입니다." },
  { slug: "rich", name: "리치앤코", group: "대형 GA", accent: "#EA580C", flagship: "전 보험사 보장리모델링·DB 영업·자동차운전자", hook: "외부 유료 DB 단가 부담을 줄이고 장당 500원 자체 차주 DB 투트랙을 구축합니다." },
  { slug: "people", name: "피플라이프", group: "대형 GA", accent: "#1D4ED8", flagship: "보험클리닉 내방연동·법인/개인 자동차·건강", hook: "지점 반경 생활권 아파트·마트 주차장 배포로 내방 및 리모델링 상담을 늘립니다." },
  { slug: "goodrich", name: "굿리치", group: "대형 GA", accent: "#D97706", flagship: "2040 스마트 비교분석·자동차·실손·종합건강", hook: "모바일 친화 2040 아파트 차주에게 노앱 QR + 15원 웹푸시로 비대면 상담을 유도합니다." },
  { slug: "mfin", name: "엠금융서비스", group: "대형 GA", accent: "#1E3A5F", flagship: "전 손보·생보 통합 비교설계·지사 자율영업", hook: "지사 운영비 50만 원(세금계산서 100%)으로 팀원 25명 개척 무기를 한 번에 세팅합니다." },
  { slug: "kif", name: "한국보험금융", group: "대형 GA", accent: "#0B5394", flagship: "장기 고객관리·전 보험사 자동차·화재·건강", hook: "기존 문자 대비 발송비를 85% 절감하면서 신규 아파트 차주 DB까지 자동 수집합니다." },
  { slug: "toss", name: "토스인슈어런스", group: "디지털 GA", accent: "#0064FF", flagship: "데이터 기반 전 보험사 비대면 비교컨설팅", hook: "2040 디지털 차주를 오프라인 QR 카드에서 비대면 15원 푸시 상담으로 직결합니다." },
  { slug: "valuemark", name: "밸류마크", group: "대형 GA", accent: "#2B4C7E", flagship: "고능률 재무·종합보장·자동차/운전자 연계", hook: "정예 팀 10명×100장 집중 배정으로 자가·자차 보유 실수요 가망고객을 선점합니다." },
  { slug: "az", name: "에즈금융서비스", group: "대형 GA", accent: "#111827", flagship: "2040 신혼부부·사회초년생 종합·운전자·자동차", hook: "신입 FC에게 거절 스트레스 없는 무료 QR 카드 100장을 지급해 초기 정착률을 높입니다." },
  { slug: "honors", name: "아너스금융서비스", group: "대형 GA", accent: "#1E3A5F", flagship: "전 보험사 비교견적·신도시 거점 지사 영업", hook: "성장형 지사가 인근 대단지 아파트 차주 DB를 독점 선점하고 리크루팅에 활용합니다." },
  { slug: "metarich", name: "메타리치", group: "대형 GA", accent: "#4F46E5", flagship: "고속 성장 DB 영업·전 보험사 종합건강·자동차", hook: "유료 DB 5~8건 비용으로 실물 QR 1,000장과 평생 무료 25명 팀 ERP를 도입합니다." },
];

const INSURER_BY_SLUG = Object.fromEntries(INSURERS.map(x => [x.slug, x]));

const INSURANCE_KINDS = [
  { slug: "auto", name: "자동차보험", short: "자동차보험 만기 DB", angle: "매년 반드시 갱신되는 의무보험으로, 아파트 차주 등록 DB의 차량번호·만기월을 활용해 만기 30일 전 15원 웹푸시 비교견적으로 직결됩니다.", avgFee: 18, keywords: "자동차보험 만기 DB, 자동차보험 개척, 자동차보험 판촉물" },
  { slug: "driver", name: "운전자보험", short: "운전자보험 개척영업", angle: "주차장 접촉사고·문콕·12대 중과실 사고 발생 시 출차 화면의 [과실비율 무료 자문] 배너로 가장 먼저 연락이 와서 운전자보험 전환율이 최상입니다.", avgFee: 32, keywords: "운전자보험 DB, 운전자보험 개척, 과실비율 자문 영업" },
  { slug: "fire", name: "주택화재보험", short: "아파트 주택화재보험", angle: "안심주차 QR 등록자는 100% 아파트 실거주 세대주이므로 누수·일상생활배상책임·화재 배상 특약 상담 수요가 매우 높습니다.", avgFee: 28, keywords: "주택화재보험 영업, 아파트 화재보험 DB, 일상생활배상책임" },
  { slug: "ev", name: "전기차보험", short: "전기차 전용 보험", angle: "아파트 지하주차장 전기차 충전구역 차주는 고액 수리비·배터리 특약·화재 책임 니즈가 커서 맞춤형 안심주차 QR 배포 반응이 뛰어납니다.", avgFee: 35, keywords: "전기차보험 DB, 전기차 주차번호판, 전기차 화재보험" },
  { slug: "child", name: "어린이·자녀보험", short: "어린이·자녀보험 영업", angle: "학세권·신축 아파트의 3040 학부모·여성 운전자는 010 번호 노출을 가장 꺼려 QR 부착률이 높고 자녀·가족 통합설계로 이어집니다.", avgFee: 45, keywords: "어린이보험 개척, 자녀보험 DB, 학부모 판촉물" },
  { slug: "cancer", name: "암·종합건강보험", short: "암·종합건강보험 DB", angle: "처음부터 건강보험을 권유하면 거절률이 높지만, 무료 안심주차 QR로 신뢰를 쌓은 뒤 15원 웹푸시 보장분석으로 고수익 본계약을 성사시킵니다.", avgFee: 65, keywords: "암보험 DB 확보, 종합건강보험 개척, 보장분석 고객모집" },
  { slug: "silson", name: "실손·간편건강보험", short: "실손·유병자 간편보험", angle: "4060 실거주 자차 보유 세대주에게 실손 전환 및 325/355 간편건강보험 비교 안내를 스팸 차단 없는 OS 직통 푸시로 전달합니다.", avgFee: 50, keywords: "실손보험 리모델링 DB, 간편건강보험 영업, 유병자보험 개척" },
  { slug: "care", name: "간병·종신·연금보험", short: "간병·종신·노후 설계", angle: "중대형 자가 아파트 세대주는 구매력과 자산 보전 니즈가 높아 안심주차 QR을 매개로 간병·치매·종신·연금 컨설팅으로 연결됩니다.", avgFee: 80, keywords: "간병보험 DB, 종신보험 개척, 연금보험 가망고객" },
  { slug: "pet", name: "펫보험", short: "반려동물 펫보험", angle: "신축 아파트·오피스텔 2040 자차 보유 반려가구에게 실용적인 QR 주차판을 선물하고 펫보험 진료비 보장 안내로 자연스럽게 확장합니다.", avgFee: 25, keywords: "펫보험 영업, 반려동물보험 DB, 아파트 펫보험 개척" },
  { slug: "corp", name: "법인·사업자보험", short: "법인차량·사업자 보험", angle: "아파트·오피스텔 주차장의 법인 리스·업무용 차량 및 자영업자 차주는 자동차·화재·CEO플랜까지 객단가가 가장 높은 핵심 DB입니다.", avgFee: 90, keywords: "법인차량 보험 DB, 사업자 화재보험 영업, 법인영업 개척" },
];

const KIND_BY_SLUG = Object.fromEntries(INSURANCE_KINDS.map(x => [x.slug, x]));

const TEAM_ROLES = [
  { slug: "branch-manager", name: "지점장", badge: "지점 총괄", focus: "팀원 25명 DB 영구 보존·퇴사 시 1초 담당자 승계·신입 증원 리크루팅(1인 100장 지원)·지점 통합 세금계산서 정산" },
  { slug: "team-leader", name: "영업팀장", badge: "팀장 관리", focus: "팀원 10~25명별 카드 일련번호 구간 배정·실시간 배포 대비 등록률 모니터링·팀 단위 20원 RCS 합산 자동 관리" },
  { slug: "agent", name: "보험설계사(FC)", badge: "현장 개척", focus: "거절 스트레스 없는 무료 안심주차 QR 개척·본인 전용 방 자동 DB 축적·접촉사고 과실비율 자문으로 첫 상담 성사" },
];

const ROLE_BY_SLUG = Object.fromEntries(TEAM_ROLES.map(x => [x.slug, x]));

const LOST_BIZ_KINDS = [
  { slug: "delivery", name: "배달·포장 음식점", short: "배달앱 수수료 절감 단골 DB", angle: "배달 박스 안에 버려지는 종이 쿠폰 대신 손님 휴대폰에 붙는 25×32mm 분실방지 QR을 동봉해 자체 포장·전화 단골 DB를 모으고 비 오는 날 건당 20원 웹푸시로 직접 주문을 끌어옵니다.", keywords: "배달음식점 단골 DB, 배달앱 수수료 절감, 포장 할인 웹푸시" },
  { slug: "online", name: "온라인 쇼핑몰·셀러", short: "택배 동봉 사은품·재구매 푸시", angle: "폰케이스·지갑·가방·반려용품 택배 상자에 명함형 반칼 QR 스티커를 1장 동봉하면 폐기율 없이 자발적 [알림 허용]을 유도해 신상품·재입고 알림을 건당 20원에 발송합니다.", keywords: "쇼핑몰 동봉 사은품, 스마트스토어 단골 관리, 택배 사은품 추천" },
  { slug: "cafe", name: "대형 카페·베이커리", short: "평일 타임세일·단골 확보", angle: "카운터 비치만으로 손님이 무료 분실방지 QR을 스스로 가져가 등록하며, 평일 비수기 타임세일·마감 할인·신메뉴 소식을 건당 20원 웹푸시로 즉시 발송해 재고 폐기를 줄입니다.", keywords: "카페 단골 모으는 법, 베이커리 타임세일 알림, 카페 판촉물" },
  { slug: "kids", name: "키즈카페·테마파크", short: "아이 소지품 분실 예방·재방문", angle: "아이 가방·물병·지갑·휴대폰 분실이 잦은 키즈카페에서 무료 분실방지 QR을 증정해 프런트 분실 민원을 줄이고, 방학·주말 할인 이벤트를 건당 20원 웹푸시로 알립니다.", keywords: "키즈카페 분실물 예방, 키즈카페 판촉물, 학부모 단골 DB" },
  { slug: "golf", name: "골프연습장·스크린골프", short: "거리측정기·파우치 분실 예방", angle: "거리측정기·파우치·골프백 분실이 잦은 골프연습장 회원에게 분실방지 QR을 제공해 프런트 업무를 줄이고, 이용권 만료·야간 할인 알림을 건당 20원 웹푸시로 보냅니다.", keywords: "골프연습장 판촉물, 스크린골프 회원 관리, 거리측정기 분실방지" },
  { slug: "phone", name: "휴대폰 대리점·판매점", short: "개통 사은품·MMS 문자비 절감", angle: "개통·케이스 장착 시 1초 만에 붙여 등록률이 가장 높으며, 신폰 사전예약과 약정 만료 안내를 건당 100~200원 MMS 대신 건당 20원 이미지 웹푸시로 대체합니다.", keywords: "휴대폰 대리점 사은품, 대리점 MMS 문자비 절감, 기기변경 단골 DB" },
  { slug: "restaurant", name: "식당·호프·외식매장", short: "물티슈 대체 단골 DB 확보", angle: "손님이 휴대폰·지갑을 가장 많이 두고 가는 식당·주점에서 버려지는 물티슈 대신 분실방지 QR을 제공해 자발적 단골 DB를 모으고 건당 20원 웹푸시로 재방문을 유도합니다.", keywords: "식당 판촉물 추천, 물티슈 대체 홍보물, 음식점 단골 관리" },
];

const LOST_BIZ_BY_SLUG = Object.fromEntries(LOST_BIZ_KINDS.map(x => [x.slug, x]));

const CORE_STATIC_PATHS = [
  "/",
  "/lost-found",
  "/lost-qr",
  "/directory",
  "/qr-parking-plate",
  "/insurance-promotional-gifts",
  "/mart-qr-parking",
  "/auto-insurance-db",
  "/ga-branch-erp",
  "/car-privacy-guide",
  "/webpush-vs-lms",
  "/b2b",
  "/search",
  "/landing",
  "/compare",
  ...INSURERS.map(i => `/insure-${i.slug}`),
  ...REGIONS.map(r => `/region/${encodeURIComponent(r)}`),
];

function escHtml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escXml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function enc(s) {
  return encodeURIComponent(String(s || "").trim());
}

function shortRegion(reg) {
  return String(reg || "")
    .replace(/특별자치시|특별자치도|특별시|광역시/g, "")
    .replace(/충청북도/g, "충북")
    .replace(/충청남도/g, "충남")
    .replace(/전라북도|전북/g, "전북")
    .replace(/전라남도/g, "전남")
    .replace(/경상북도/g, "경북")
    .replace(/경상남도/g, "경남")
    .replace(/경기도/g, "경기")
    .replace(/강원도|강원/g, "강원")
    .replace(/제주도|제주/g, "제주");
}

function numFmt(n) {
  return Number(n || 0).toLocaleString("ko-KR");
}

function fitText(str, maxLen) {
  const s = String(str || "").replace(/\s+/g, " ").trim();
  if (s.length <= maxLen) return s;
  return s.slice(0, maxLen).replace(/[\s·|,\-]+$/g, "").trim();
}

function fitTitle(main, brand = BRAND_NAME, maxLen = 40) {
  const suffix = ` | ${brand}`;
  if ((main + suffix).length <= maxLen) return main + suffix;
  const prefix = `${brand} · `;
  if ((prefix + main).length <= maxLen) return prefix + main;
  const avail = maxLen - prefix.length;
  if (avail >= 8) {
    return prefix + fitText(main, avail);
  }
  return fitText(main, maxLen);
}

module.exports = {
  SITE_ORIGIN,
  BRAND_NAME,
  LASTMOD,
  INDEXNOW_KEY,
  REGIONS,
  INSURERS,
  INSURER_BY_SLUG,
  INSURANCE_KINDS,
  KIND_BY_SLUG,
  TEAM_ROLES,
  ROLE_BY_SLUG,
  LOST_BIZ_KINDS,
  LOST_BIZ_BY_SLUG,
  CORE_STATIC_PATHS,
  escHtml,
  escXml,
  enc,
  shortRegion,
  numFmt,
  fitText,
  fitTitle,
};
