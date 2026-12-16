"use strict";

const seoData = require("./seo-data.json");
const {
  SITE_ORIGIN,
  REGIONS,
  escHtml,
  enc,
  shortRegion,
  numFmt,
} = require("./cd-meta");

const HOSPITAL_KINDS = [
  { slug: "general-hospital", name: "종합병원", desc: "외래·검진 내원 차주 DB 수집 및 진료과별 30초 시설 영상 리콜" },
  { slug: "dental", name: "치과", desc: "스케일링·임플란트·교정 정기 리콜 30원 & 원장님 30초 영상 100원" },
  { slug: "dermatology", name: "피부과", desc: "시술 주기 리콜 알림 및 최신 레이저 장비 30초 영상 예약" },
  { slug: "plastic-surgery", name: "성형외과", desc: "상담·수술 전후 안내 및 원장님·진료실 30초 영상 신환 예약" },
  { slug: "orthopedics", name: "정형외과", desc: "도수·물리치료·교통사고 통원 환자 재방문 리콜 및 주차 안내" },
  { slug: "ophthalmology", name: "안과", desc: "정기 시력검진·백내장·라식 검사 리콜 및 최신 장비 영상 안내" },
  { slug: "oriental-hospital", name: "한방병원", desc: "교통사고(자보)·통증 치료 내원 차주 DB 확보 및 재내원 알림" },
  { slug: "health-checkup", name: "건강진단센터", desc: "연간 건강검진 시기 리콜 30원 & 검진센터 시설 30초 투어 100원" },
];

const CITIES_BY_REGION = new Map();
const DONGS_BY_REGION = new Map();
for (const r of REGIONS) {
  CITIES_BY_REGION.set(r, []);
  DONGS_BY_REGION.set(r, []);
}
for (const c of seoData.cities) {
  if (!CITIES_BY_REGION.has(c[0])) CITIES_BY_REGION.set(c[0], []);
  CITIES_BY_REGION.get(c[0]).push(c);
}
for (const d of seoData.dongs) {
  if (!DONGS_BY_REGION.has(d[0])) DONGS_BY_REGION.set(d[0], []);
  DONGS_BY_REGION.get(d[0]).push(d);
}

function decParam(v) {
  try {
    return decodeURIComponent(String(v || "").trim());
  } catch (_) {
    return String(v || "").trim();
  }
}

function renderHtml({ title, desc, canonical, h1, lead, bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escHtml(title)}</title>
  <meta name="description" content="${escHtml(desc)}">
  <link rel="canonical" href="${escHtml(canonical)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escHtml(title)}">
  <meta property="og:description" content="${escHtml(desc)}">
  <meta property="og:url" content="${escHtml(canonical)}">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, 'Malgun Gothic', sans-serif; }
    body { background: #f8fafc; color: #0f172a; line-height: 1.6; }
    .wrap { max-width: 1080px; margin: 0 auto; padding: 18px 16px 48px; }
    .nav { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; background: #fff; border: 1px solid #cbd5e1; border-radius: 14px; padding: 12px 16px; margin-bottom: 18px; }
    .nav a { text-decoration: none; font-weight: 800; font-size: 13.5px; color: #0f172a; }
    .btn-cta { background: #059669; color: #fff !important; padding: 9px 15px; border-radius: 10px; font-weight: 900; display: inline-block; text-decoration: none; }
    .hero { background: #fff; border: 1.5px solid #34d399; border-radius: 18px; padding: 24px 20px; margin-bottom: 18px; }
    .hero h1 { font-size: 24px; font-weight: 900; color: #065f46; margin-bottom: 8px; }
    .hero p { font-size: 14.5px; color: #475569; margin-bottom: 14px; }
    .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 16px; padding: 18px; margin-bottom: 16px; }
    .card h2 { font-size: 17px; font-weight: 900; margin-bottom: 10px; color: #0f172a; }
    .grid { display: flex; flex-wrap: wrap; gap: 8px; }
    .chip { display: inline-block; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 9px; padding: 7px 12px; font-size: 13px; font-weight: 700; color: #1e293b; text-decoration: none; }
    .chip:hover { background: #ecfdf5; border-color: #059669; color: #065f46; }
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="nav">
      <a href="/hospital">🏥 우리아파트 안심병원 홈</a>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a href="/hospital-directory" class="chip">🗺️ 전국 병원 허브</a>
        <a href="/hospital#orderSection" class="btn-cta">병원 도입 신청 (1,000장~)</a>
      </div>
    </nav>
    <section class="hero">
      <h1>${escHtml(h1)}</h1>
      <p>${escHtml(lead)}</p>
      <a href="/hospital#orderSection" class="btn-cta">🏥 병원 전용 QR·동영상 웹푸시 도입하기</a>
    </section>
    ${bodyHtml}
  </div>
</body>
</html>`;
}

module.exports = (req, res) => {
  const regionParam = decParam((req.query && req.query.region) || "");

  if (regionParam && CITIES_BY_REGION.has(regionParam)) {
    const cities = CITIES_BY_REGION.get(regionParam) || [];
    const dongs = DONGS_BY_REGION.get(regionParam) || [];
    const sr = shortRegion(regionParam);

    const cityHtml = cities.map((c) => {
      const city = c[1];
      const links = HOSPITAL_KINDS.map((k) =>
        `<a class="chip" href="/hospital-seo/${enc(regionParam)}/${enc(city)}/${k.slug}">${escHtml(city)} ${escHtml(k.name)}</a>`
      ).join("");
      return `<div style="margin-bottom:12px;"><div style="font-weight:900;margin-bottom:6px;">📍 ${escHtml(city)} (${numFmt(c[2])}대)</div><div class="grid">${links}</div></div>`;
    }).join("");

    const dongHtml = dongs.slice(0, 200).map((d) =>
      `<a class="chip" href="/hospital-dong/${enc(regionParam)}/${enc(d[1])}/${enc(d[2])}">${escHtml(d[1])} ${escHtml(d[2])} 병원</a>`
    ).join("");

    const html = renderHtml({
      title: `${sr} 병원 안심주차 QR · 30초 동영상 웹푸시 허브 | 우리아파트 안심병원`,
      desc: `${regionParam} ${cities.length}개 시·군·구 및 ${dongs.length}개 동 치과·피부과·한방병원·검진센터 안심주차 QR 및 30초 영상 마케팅 안내.`,
      canonical: `${SITE_ORIGIN}/hospital-region/${enc(regionParam)}`,
      h1: `${regionParam} 병원 안심주차 QR · 웹푸시 디렉토리`,
      lead: `${regionParam} 내 ${cities.length}개 시·군·구(8대 진료과목) 및 ${numFmt(dongs.length)}개 동 병원 매출 상승 솔루션을 지역별로 확인하세요.`,
      bodyHtml: `
        <div class="card"><h2>🏥 시·군·구 × 8대 병원 분류 (${cities.length * 8}개 페이지)</h2>${cityHtml}</div>
        <div class="card"><h2>📍 ${sr} 동네별 병원 안내 (${numFmt(dongs.length)}개 동)</h2><div class="grid">${dongHtml}</div></div>
      `,
    });
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");
    res.end(html);
    return;
  }

  const regionChips = REGIONS.map((r) =>
    `<a class="chip" href="/hospital-region/${enc(r)}">🗺️ ${escHtml(shortRegion(r))} 병원 (${(CITIES_BY_REGION.get(r) || []).length}개 시구 · ${(DONGS_BY_REGION.get(r) || []).length}개 동)</a>`
  ).join("");

  const kindChips = HOSPITAL_KINDS.map((k) =>
    `<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:12px;flex:1 1 220px;"><b>🏥 ${escHtml(k.name)}</b><div style="font-size:12.5px;color:#475569;margin-top:4px;">${escHtml(k.desc)}</div></div>`
  ).join("");

  const html = renderHtml({
    title: "전국 병원 안심주차 QR · 30초 동영상 웹푸시 디렉토리 | 우리아파트 안심병원",
    desc: `전국 16개 시·도 ${seoData.cities.length}개 시·군·구 및 ${numFmt(seoData.dongs.length)}개 동 8대 병원 맞춤 재방문·신환 예약 솔루션 허브.`,
    canonical: `${SITE_ORIGIN}/hospital-directory`,
    h1: "전국 16개 시·도 · 250개 시·군·구 · 2,940개 동 병원 자동검색 허브",
    lead: "종합병원·치과·피부과·성형외과·정형외과·안과·한방병원·건강진단센터를 위한 전국 지역별 안심주차 QR & 30초 동영상 웹푸시 안내입니다.",
    bodyHtml: `
      <div class="card"><h2>🗺️ 전국 16개 시·도별 병원 허브</h2><div class="grid">${regionChips}</div></div>
      <div class="card"><h2>🏥 지원 8대 병원 분류</h2><div class="grid">${kindChips}</div></div>
    `,
  });
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");
  res.end(html);
};

module.exports.HOSPITAL_KINDS = HOSPITAL_KINDS;
