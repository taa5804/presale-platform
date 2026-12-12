"use strict";

const seoData = require("./seo-data.json");
const {
  SITE_ORIGIN,
  BRAND_NAME,
  LASTMOD,
  REGIONS,
  INSURERS,
  INSURANCE_KINDS,
  TEAM_ROLES,
  escHtml,
  enc,
  shortRegion,
  numFmt,
  fitText,
  fitTitle,
} = require("./cd-meta");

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

function renderShell({ title, desc, canonical, h1, lead, breadcrumbs, bodyHtml }) {
  const safeTitle = fitTitle(title, BRAND_NAME, 40);
  const safeDesc = fitText(desc, 80);
  const bcHtml = breadcrumbs
    .map((b, i) =>
      i === breadcrumbs.length - 1
        ? `<span>${escHtml(b.name)}</span>`
        : `<a href="${escHtml(b.url.replace(SITE_ORIGIN, "") || "/")}">${escHtml(b.name)}</a> &rsaquo; `
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${escHtml(safeTitle)}</title>
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
  <meta name="description" content="${escHtml(safeDesc)}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
  <link rel="canonical" href="${escHtml(canonical)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escHtml(safeTitle)}">
  <meta property="og:description" content="${escHtml(safeDesc)}">
  <meta property="og:url" content="${escHtml(canonical)}">
  <meta property="og:site_name" content="${BRAND_NAME}">
  <meta property="og:image" content="${SITE_ORIGIN}/og-thumbnail.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${SITE_ORIGIN}/og-thumbnail.png">
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 0 0 80px; background: #f8fafc; color: #0f172a; font-family: -apple-system, BlinkMacSystemFont, 'Pretendard', 'Malgun Gothic', sans-serif; line-height: 1.65; }
    a { color: inherit; text-decoration: none; }
    .nav { background: #091e42; color: #fff; padding: 14px 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; position: sticky; top: 0; z-index: 50; }
    .brand { font-size: 17px; font-weight: 900; }
    .nav-links { display: flex; gap: 8px; flex-wrap: wrap; }
    .nav-btn { padding: 7px 12px; border-radius: 8px; font-size: 12.5px; font-weight: 800; background: #1e293b; color: #e2e8f0; border: 1px solid #334155; }
    .nav-btn.gold { background: #f59e0b; color: #000; border: none; }
    .hero { background: linear-gradient(135deg, #0052A4 0%, #091e42 100%); color: #fff; padding: 40px 20px; text-align: center; border-bottom: 4px solid #f59e0b; }
    h1 { font-size: clamp(22px, 3.6vw, 34px); font-weight: 900; margin: 0 0 10px; word-break: keep-all; }
    .lead { max-width: 780px; margin: 0 auto; font-size: 15px; color: #e2e8f0; word-break: keep-all; }
    .bc { max-width: 1100px; margin: 0 auto; padding: 12px 18px 0; font-size: 12.5px; color: #64748b; }
    .main { max-width: 1100px; margin: 0 auto; padding: 24px 18px; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 24px 20px; margin-bottom: 20px; box-shadow: 0 4px 16px rgba(15,23,42,0.04); }
    h2 { font-size: 19px; font-weight: 900; color: #091e42; margin: 0 0 12px; }
    h3 { font-size: 15.5px; font-weight: 800; color: #1e293b; margin: 16px 0 8px; }
    .grid { display: flex; flex-wrap: wrap; gap: 8px; }
    .chip { background: #f1f5f9; border: 1px solid #cbd5e1; padding: 6px 11px; border-radius: 8px; font-size: 12.5px; font-weight: 700; color: #1e293b; }
    .chip:hover { background: #e0f2fe; border-color: #0284c7; color: #0369a1; }
    .chip.region { background: #eff6ff; border-color: #93c5fd; color: #1e3a8a; font-weight: 800; padding: 9px 14px; font-size: 13.5px; }
    .chip.dong { background: #f0fdf4; border-color: #bbf7d0; color: #166534; }
    .footer { background: #091e42; color: #cbd5e1; padding: 28px 20px; text-align: center; font-size: 12.5px; line-height: 1.8; }
    .footer a { color: #93c5fd; font-weight: 700; margin: 0 4px; }
  </style>
</head>
<body>
  <nav class="nav">
    <a href="/" class="brand">🛡️ ${BRAND_NAME}</a>
    <div class="nav-links">
      <a href="/directory" class="nav-btn">🗺️ 전국 지역 허브</a>
      <a href="/search" class="nav-btn">🔍 30대 보험사·GA</a>
      <a href="/qr-parking-plate" class="nav-btn">🚗 안심주차 QR</a>
      <a href="/" class="nav-btn gold">🏠 메인 정찰제</a>
    </div>
  </nav>
  <header class="hero">
    <h1>${escHtml(h1)}</h1>
    <p class="lead">${escHtml(lead)}</p>
  </header>
  <div class="bc">${bcHtml}</div>
  <main class="main">${bodyHtml}</main>
  <footer class="footer">
    <div><a href="/">홈</a> · <a href="/directory">전국 지역·보험사 디렉토리</a> · <a href="/search">30대 보험사·GA</a> · <a href="/sitemap.xml">Sitemap</a></div>
    <div style="margin-top:8px;"><strong>${BRAND_NAME} 본사</strong> | 대표전화 062-952-4150 | 직통 010-2286-4150 | 기준일: ${LASTMOD}</div>
  </footer>
</body>
</html>`;
}

function handleDirectory() {
  const regionCards = REGIONS.map(r => {
    const cities = CITIES_BY_REGION.get(r) || [];
    const dongs = DONGS_BY_REGION.get(r) || [];
    return `<a href="/region/${enc(r)}" class="chip region">📍 ${escHtml(shortRegion(r))} (${cities.length}개 시군구 · ${dongs.length}개 동)</a>`;
  }).join("\n");

  const insurerBlocks = INSURERS.map(ins => {
    const links = [];
    for (const k of INSURANCE_KINDS) {
      for (const rl of TEAM_ROLES) {
        links.push(`<a href="/team/${ins.slug}/${k.slug}/${rl.slug}" class="chip">${escHtml(ins.name)} ${escHtml(k.name)} ${escHtml(rl.name)}</a>`);
      }
    }
    return `<h3>🏢 <a href="/insure-${ins.slug}" style="color:#0052A4;text-decoration:underline;">${escHtml(ins.name)}</a> (${escHtml(ins.group)}) 보종·직책별 차주 DB</h3>
      <div class="grid">${links.join("\n")}</div>`;
  }).join("\n");

  const bodyHtml = `
    <section class="card">
      <h2>1. 전국 16개 시·도 안심주차 QR · 보험 차주 DB 디렉토리</h2>
      <p style="font-size:14px;color:#475569;margin-bottom:14px;">원하시는 시·도를 선택하면 해당 지역의 모든 시군구·동별 아파트 단지 안심주차 QR 및 보험사 판촉물 페이지를 바로 확인하실 수 있습니다.</p>
      <div class="grid">${regionCards}</div>
    </section>
    <section class="card">
      <h2>2. 전국 30대 보험사·GA × 10대 보종 × 3대 직책별 전용 솔루션 (900개)</h2>
      ${insurerBlocks}
    </section>`;

  return renderShell({
    title: "전국 지역·보험사 안심주차 QR 디렉토리",
    desc: "전국 16개 시·도 250개 시군구, 2,940개 동과 30대 보험사·GA별 안심주차 QR 및 차주 DB 솔루션을 한눈에 확인하세요.",
    canonical: `${SITE_ORIGIN}/directory`,
    h1: "우리아파트 안심보험 · 전국 지역 및 보험사 전체 디렉토리",
    lead: "전국 250개 시군구 · 2,940개 읍면동 · 30대 보험사 및 GA별 안심주차번호판 QR 판촉물과 합법 차주 DB 솔루션 전체 안내입니다.",
    breadcrumbs: [
      { name: "홈", url: `${SITE_ORIGIN}/` },
      { name: "전국 디렉토리", url: `${SITE_ORIGIN}/directory` },
    ],
    bodyHtml,
  });
}

function handleRegion(regionName) {
  const cities = CITIES_BY_REGION.get(regionName) || [];
  if (!cities.length) return null;
  const dongs = DONGS_BY_REGION.get(regionName) || [];
  const sReg = shortRegion(regionName);

  const cityBlocks = cities.map(c => {
    const [reg, cty, aptCnt, hh] = c;
    const insLinks = INSURERS.map(ins => `<a href="/qr/${enc(reg)}/${enc(cty)}/${ins.slug}" class="chip">${escHtml(cty)} ${escHtml(ins.name)}</a>`).join("\n");
    const kindLinks = INSURANCE_KINDS.map(k => `<a href="/db/${enc(reg)}/${enc(cty)}/${k.slug}" class="chip">${escHtml(cty)} ${escHtml(k.name)} DB</a>`).join("\n");
    return `<section class="card">
      <h2>📍 ${escHtml(sReg)} ${escHtml(cty)} (${numFmt(aptCnt)}개 단지 · ${numFmt(hh)}세대)</h2>
      <h3>보험사·GA별 안심주차 QR 판촉물 (30개사)</h3>
      <div class="grid">${insLinks}</div>
      <h3>보험 종류별 가망고객 차주 DB 전략 (10종)</h3>
      <div class="grid">${kindLinks}</div>
    </section>`;
  }).join("\n");

  const dongLinks = dongs.map(d => `<a href="/dong/${enc(d[0])}/${enc(d[1])}/${enc(d[2])}" class="chip dong">${escHtml(d[1])} ${escHtml(d[2])} (${numFmt(d[3])}단지)</a>`).join("\n");
  const otherRegions = REGIONS.filter(r => r !== regionName).map(r => `<a href="/region/${enc(r)}" class="chip region">${escHtml(shortRegion(r))}</a>`).join("\n");

  const bodyHtml = `
    <section class="card">
      <h2>다른 시·도 바로가기</h2>
      <div class="grid">${otherRegions}</div>
    </section>
    ${cityBlocks}
    <section class="card">
      <h2>🏘️ ${escHtml(sReg)} 전체 읍·면·동 아파트 안심주차 QR (${dongs.length}개 지역)</h2>
      <div class="grid">${dongLinks}</div>
    </section>`;

  return renderShell({
    title: `${sReg} 안심주차 QR · 보험 판촉물 전체 안내`,
    desc: `${regionName} ${cities.length}개 시군구, ${dongs.length}개 동 아파트 단지 안심주차 QR 및 보험사·보종별 차주 DB 안내.`,
    canonical: `${SITE_ORIGIN}/region/${enc(regionName)}`,
    h1: `${regionName} 안심주차번호판 QR · 보험 판촉물 전체 안내`,
    lead: `${regionName} 내 ${cities.length}개 시군구 및 ${dongs.length}개 읍면동 아파트 단지를 대상으로 한 안심주차 QR 판촉물·차주 DB 솔루션 목록입니다.`,
    breadcrumbs: [
      { name: "홈", url: `${SITE_ORIGIN}/` },
      { name: "전국 디렉토리", url: `${SITE_ORIGIN}/directory` },
      { name: sReg, url: `${SITE_ORIGIN}/region/${enc(regionName)}` },
    ],
    bodyHtml,
  });
}

module.exports = (req, res) => {
  try {
    const q = req.query || {};
    const region = decParam(q.region);
    const html = region ? handleRegion(region) : handleDirectory();
    if (!html) {
      res.statusCode = 404;
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.end('<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>페이지를 찾을 수 없습니다</title></head><body><h1>지역을 찾을 수 없습니다.</h1><a href="/directory">전국 디렉토리로 이동</a></body></html>');
      return;
    }
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800");
    res.end(html);
  } catch (err) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("Directory Error: " + (err && err.message ? err.message : String(err)));
  }
};
