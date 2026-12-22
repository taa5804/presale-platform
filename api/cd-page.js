"use strict";

const seoData = require("./seo-data.json");
const {
  SITE_ORIGIN,
  BRAND_NAME,
  LASTMOD,
  INSURERS,
  INSURER_BY_SLUG,
  INSURANCE_KINDS,
  KIND_BY_SLUG,
  TEAM_ROLES,
  ROLE_BY_SLUG,
  LOST_BIZ_KINDS,
  LOST_BIZ_BY_SLUG,
  escHtml,
  enc,
  shortRegion,
  numFmt,
  fitText,
  fitTitle,
} = require("./cd-meta");

const CITY_MAP = new Map();
const DONG_MAP = new Map();
const CITY_DONGS = new Map();
const REGION_CITIES = new Map();

for (const c of seoData.cities) {
  CITY_MAP.set(`${c[0]}|${c[1]}`, c);
  if (!REGION_CITIES.has(c[0])) REGION_CITIES.set(c[0], []);
  REGION_CITIES.get(c[0]).push(c);
}
for (const d of seoData.dongs) {
  DONG_MAP.set(`${d[0]}|${d[1]}|${d[2]}`, d);
  const ck = `${d[0]}|${d[1]}`;
  if (!CITY_DONGS.has(ck)) CITY_DONGS.set(ck, []);
  CITY_DONGS.get(ck).push(d);
}

function decParam(v) {
  try {
    return decodeURIComponent(String(v || "").trim());
  } catch (_) {
    return String(v || "").trim();
  }
}

function regionZoneTip(reg) {
  if (/서울|경기|인천/.test(reg)) {
    return "수도권 대단지 밀집 상권으로 이중주차 빈도와 010 번호 노출 우려가 높아 QR 부착률과 웹푸시 반응률이 전국 최고 수준입니다.";
  }
  if (/부산|대구|대전|광주|울산/.test(reg)) {
    return "광역시 중심 생활권으로 지점 단위 집중 배포와 동네 상권·아파트 연계 영업 시 재접촉 효율이 뛰어납니다.";
  }
  return "지역 거점 아파트 단지를 중심으로 설계사 1인당 100장씩 집중 배포하면 지역 내 탄탄한 자차 고객 풀을 선점할 수 있습니다.";
}

function renderShell({ titleMain, desc, keywords, canonical, accent, badge, pill, h1, lead, breadcrumbs, bodyHtml, faqs, linksHtml }) {
  const safeTitle = fitTitle(titleMain, BRAND_NAME, 40);
  const safeDesc = fitText(desc, 80);

  const ldItems = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((b, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: b.name,
        item: b.url,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "Product",
      image: `${SITE_ORIGIN}/og-thumbnail.png`,
      name: safeTitle,
      description: safeDesc,
      brand: { "@type": "Brand", name: BRAND_NAME },
      offers: {
        "@type": "Offer",
        url: `${SITE_ORIGIN}/b2b`,
        priceCurrency: "KRW",
        price: "880000",
        availability: "https://schema.org/InStock",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
  ];

  const bcHtml = breadcrumbs
    .map((b, idx) =>
      idx === breadcrumbs.length - 1
        ? `<span>${escHtml(b.name)}</span>`
        : `<a href="${escHtml(b.url.replace(SITE_ORIGIN, "") || "/")}">${escHtml(b.name)}</a> &rsaquo; `
    )
    .join("");

  const faqHtml = faqs
    .map(
      ([q, a], i) =>
        `<div class="faq-item"><div class="faq-q">Q${i + 1}. ${escHtml(q)}</div><p class="faq-a">${escHtml(a)}</p></div>`
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${escHtml(safeTitle)}</title>
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
  <link rel="apple-touch-icon" href="/icon-192.png">
  <meta name="description" content="${escHtml(safeDesc)}">
  <meta name="keywords" content="${escHtml(keywords)}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
  <link rel="canonical" href="${escHtml(canonical)}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escHtml(safeTitle)}">
  <meta property="og:description" content="${escHtml(safeDesc)}">
  <meta property="og:url" content="${escHtml(canonical)}">
  <meta property="og:site_name" content="${BRAND_NAME}">
  <script type="application/ld+json">${JSON.stringify(ldItems)}</script>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 0; background: #f8fafc; color: #0f172a; font-family: -apple-system, BlinkMacSystemFont, 'Pretendard', 'Malgun Gothic', sans-serif; line-height: 1.68; }
    a { color: inherit; text-decoration: none; }
    .nav-left { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .nav-back { background: rgba(255,255,255,0.14); color: #fff; border: 1px solid rgba(255,255,255,0.35); padding: 6px 12px; border-radius: 8px; font-size: 12.5px; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; transition: background 0.15s; font-family: inherit; white-space: nowrap; }
    .nav-back:hover { background: rgba(255,255,255,0.24); }
    .nav-bar { background: #091e42; color: #fff; padding: 13px 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; border-bottom: 2px solid #1e3a8a; position: sticky; top: 0; z-index: 100; }
    .nav-brand { font-size: 17.5px; font-weight: 900; display: flex; align-items: center; gap: 8px; }
    .nav-badge { background: #f59e0b; color: #000; font-size: 11px; font-weight: 900; padding: 3px 8px; border-radius: 6px; }
    .nav-links { display: flex; gap: 7px; flex-wrap: wrap; }
    .nav-btn { padding: 7px 12px; border-radius: 8px; font-size: 12.5px; font-weight: 800; background: #1e293b; color: #e2e8f0; border: 1px solid #334155; }
    .nav-btn.gold { background: linear-gradient(135deg, #f59e0b, #d97706); color: #000; border: none; }
    .bc { max-width: 1040px; margin: 0 auto; padding: 12px 18px 0; font-size: 12.5px; color: #64748b; }
    .bc a:hover { text-decoration: underline; color: #0284c7; }
    .hero { background: linear-gradient(135deg, ${escHtml(accent || "#091e42")} 0%, #091e42 100%); color: #fff; padding: 46px 20px 40px; text-align: center; border-bottom: 4px solid #f59e0b; }
    .hero-wrap { max-width: 980px; margin: 0 auto; }
    .pill { display: inline-block; background: rgba(255,255,255,0.14); border: 1px solid rgba(255,255,255,0.35); color: #fde68a; padding: 6px 15px; border-radius: 999px; font-size: 13px; font-weight: 800; margin-bottom: 14px; }
    h1 { font-size: clamp(24px, 3.8vw, 36px); font-weight: 900; line-height: 1.32; margin: 0 0 14px; word-break: keep-all; }
    .lead { font-size: 15.5px; color: #e2e8f0; max-width: 820px; margin: 0 auto 24px; word-break: keep-all; }
    .btn-row { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
    .btn-big { padding: 14px 24px; border-radius: 12px; font-size: 15px; font-weight: 900; display: inline-flex; align-items: center; gap: 6px; border: none; cursor: pointer; }
    .btn-gold { background: linear-gradient(135deg, #f59e0b, #d97706); color: #000; }
    .btn-outline { background: rgba(255,255,255,0.12); color: #fff; border: 1.5px solid rgba(255,255,255,0.4); }
    .main { max-width: 1040px; margin: 0 auto; padding: 28px 18px 60px; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 22px; }
    .stat-card { background: #fff; border: 1.5px solid #e2e8f0; border-radius: 14px; padding: 18px 16px; text-align: center; box-shadow: 0 4px 14px rgba(15,23,42,0.05); }
    .stat-label { font-size: 12.5px; color: #64748b; font-weight: 700; }
    .stat-val { font-size: 22px; font-weight: 900; color: #091e42; margin-top: 4px; }
    .stat-sub { font-size: 12px; color: #059669; font-weight: 700; margin-top: 3px; }
    .card { background: #fff; border-radius: 18px; padding: 28px 24px; box-shadow: 0 6px 22px rgba(15,23,42,0.06); border: 1px solid #e2e8f0; margin-bottom: 22px; }
    h2 { font-size: 21px; font-weight: 900; margin: 0 0 12px; color: #091e42; }
    h3 { font-size: 16.5px; font-weight: 800; margin: 0 0 8px; color: #0f172a; }
    .grid3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; margin-top: 14px; }
    .box { background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 14px; padding: 18px 16px; }
    .box p { margin: 0; font-size: 14px; color: #334155; }
    .apt-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .apt-tag { background: #eff6ff; border: 1px solid #bfdbfe; color: #1e3a8a; font-size: 13px; font-weight: 800; padding: 6px 12px; border-radius: 8px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 14px; }
    th { background: #091e42; color: #fff; padding: 11px 13px; text-align: left; font-weight: 800; }
    td { padding: 11px 13px; border-bottom: 1px solid #e2e8f0; }
    .good { background: #f0fdf4; color: #166534; font-weight: 800; }
    .bad { color: #b91c1c; font-weight: 700; }
    .cta-banner { background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); color: #fff; border-radius: 16px; padding: 26px 22px; text-align: center; margin-top: 18px; }
    .faq-item { border-bottom: 1px solid #e2e8f0; padding: 12px 0; }
    .faq-item:last-child { border-bottom: none; padding-bottom: 0; }
    .faq-q { font-size: 15.5px; font-weight: 800; color: #0369a1; margin-bottom: 5px; }
    .faq-a { font-size: 14px; color: #334155; margin: 0; }
    .links-grid { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 10px; }
    .link-chip { background: #f1f5f9; border: 1px solid #cbd5e1; padding: 7px 12px; border-radius: 8px; font-size: 12.5px; font-weight: 700; color: #1e293b; }
    .link-chip:hover { border-color: #0284c7; color: #0284c7; background: #e0f2fe; }
    .site-footer { background: #091e42; color: #cbd5e1; padding: 30px 20px; font-size: 12.5px; line-height: 1.8; text-align: center; }
    .site-footer a { color: #93c5fd; font-weight: 700; margin: 0 5px; }
  </style>
<!-- Vercel Web Analytics -->
<script defer src="/_vercel/insights/script.js"></script>

  <meta property="og:image" content="${SITE_ORIGIN}/og-thumbnail.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${SITE_ORIGIN}/og-thumbnail.png">
</head>
<body>
  <nav class="nav-bar">
    <div class="nav-left">
      <button type="button" class="nav-back" onclick="(function(){if(document.referrer&&document.referrer.indexOf(location.host)!==-1&&history.length>1){history.back();}else if(location.pathname!=='/'&&location.pathname!=='/index.html'){location.href='/';}else if(history.length>1){history.back();}})()" aria-label="이전 화면으로 뒤로가기">← 뒤로</button>
      <a href="/" class="nav-brand">
        <span>🛡️ ${BRAND_NAME}</span>
        <span class="nav-badge">${escHtml(badge)}</span>
      </a>
    </div>
    <div class="nav-links">
      <a href="/qr-parking-plate" class="nav-btn">🚗 안심주차번호판</a>
      <a href="/insurance-promotional-gifts" class="nav-btn">🎁 판촉물 ROI</a>
      <a href="/directory" class="nav-btn">🗺️ 전국 지역 허브</a>
      <a href="/search" class="nav-btn">🔍 30대 보험사·GA</a>
      <a href="/" class="nav-btn gold">🏠 메인 · 정찰제 안내</a>
    </div>
  </nav>

  <header class="hero">
    <div class="hero-wrap">
      <div class="pill">${escHtml(pill)}</div>
      <h1>${h1}</h1>
      <p class="lead">${escHtml(lead)}</p>
      <div class="btn-row">
        <a href="/" class="btn-big btn-gold">🏠 ${BRAND_NAME} 300·600·1,100장 정찰제 확인 →</a>
        <a href="tel:010-2286-4150" class="btn-big btn-outline">📞 도입 직통 상담 010-2286-4150</a>
      </div>
    </div>
  </header>

  <div class="bc">${bcHtml}</div>

  <main class="main">
${bodyHtml}
    <article class="card">
      <h2>자주 묻는 질문 (FAQ)</h2>
${faqHtml}
    </article>

    <section class="card" style="background:#f8fafc;">
      <h2>관련 지역 · 업종 · 보험사 바로가기</h2>
      <div class="links-grid">
${linksHtml}
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div>
      <a href="/">홈</a> · <a href="/directory">전국 지역·보험사 디렉토리</a> · <a href="/qr-parking-plate">안심주차번호판 QR</a> · <a href="/insurance-promotional-gifts">보험사 판촉물 추천</a> ·
      <a href="/mart-qr-parking">마트 안심주차 QR</a> · <a href="/auto-insurance-db">자동차보험 DB</a> ·
      <a href="/ga-branch-erp">GA 지점장 ERP</a> · <a href="/webpush-vs-lms">20원 모바일 웹푸시</a>
    </div>
    <div style="margin-top:10px; color:#94a3b8;">
      <strong>${BRAND_NAME} 본사</strong> | 광주광역시 광산구 하남산단8번로 176 | 대표전화 <strong>062-952-4150</strong> | 총괄 직통 <strong>010-2286-4150</strong> | <a href="/sitemap.xml">Sitemap</a><br>
      데이터 기준일: ${LASTMOD} · © 2026 wooriaptcd.com All rights reserved.
    </div>
  </footer>
<div style="position:fixed;left:0;right:0;bottom:0;z-index:9999;background:rgba(15,23,42,0.96);padding:10px 14px;border-top:2px solid #0052A4;display:flex;justify-content:center;"><a href="/" style="display:block;width:100%;max-width:540px;text-align:center;background:#0052A4;color:#fff;font-weight:900;font-size:15px;padding:12px 16px;border-radius:10px;text-decoration:none;box-shadow:0 4px 12px rgba(0,82,164,0.35);">🏠 ${BRAND_NAME} 메인 바로가기 (300·600·1,100장 정찰제) ▶</a></div></body>
</html>`;
}

function handleCityInsurer(region, city, insurerSlug) {
  const c = CITY_MAP.get(`${region}|${city}`);
  const ins = INSURER_BY_SLUG[insurerSlug];
  if (!c || !ins) return null;

  const [reg, cty, aptCnt, hh, park, topApts] = c;
  const sReg = shortRegion(reg);
  const loc = `${sReg} ${cty}`;
  const canonical = `${SITE_ORIGIN}/qr/${enc(reg)}/${enc(cty)}/${ins.slug}`;
  const avgAptHh = Math.max(1, Math.round(hh / Math.max(1, aptCnt)));
  const carPerHh = (park / Math.max(1, hh)).toFixed(2);
  const estDb = Math.round(1000 * 0.35);
  const estCpa = Math.round(880000 / estDb);
  const aptChips = (topApts || []).map(a => `<span class="apt-tag">🏢 ${escHtml(a)}</span>`).join("");
  const firstApt = (topApts && topApts[0]) || `${cty} 주요 단지`;
  const localDongs = CITY_DONGS.get(`${reg}|${cty}`) || [];
  const siblingCities = (REGION_CITIES.get(reg) || []).filter(x => x[1] !== cty).slice(0, 6);

  const titleMain = `${loc} ${ins.name} 안심주차 QR 판촉물`;
  const desc = `${loc} ${numFmt(aptCnt)}개 단지(${numFmt(hh)}세대) ${ins.name} 판촉물. 010 비노출 안심주차 QR·차주 DB ERP 정찰제.`;
  const keywords = `${BRAND_NAME}, ${loc} ${ins.name}, ${cty} ${ins.name} 판촉물, ${cty} 보험 개척영업, ${loc} 안심주차번호판 QR`;

  const bodyHtml = `
    <section class="stats-grid">
      <div class="stat-card"><div class="stat-label">${escHtml(cty)} 아파트 단지</div><div class="stat-val">${numFmt(aptCnt)}개</div><div class="stat-sub">단지당 평균 ${numFmt(avgAptHh)}세대</div></div>
      <div class="stat-card"><div class="stat-label">${escHtml(cty)} 총 아파트 세대</div><div class="stat-val">${numFmt(hh)}세대</div><div class="stat-sub">세대당 추정 ${carPerHh}대</div></div>
      <div class="stat-card"><div class="stat-label">추정 등록 차량</div><div class="stat-val">${numFmt(park)}대</div><div class="stat-sub">안심주차 QR 배포 타깃</div></div>
      <div class="stat-card"><div class="stat-label">1,100장 지점 정찰가</div><div class="stat-val" style="color:#0284c7;">88만 원</div><div class="stat-sub">장당 800원 · 25명 ERP 무료</div></div>
    </section>

    <article class="card">
      <h2>1. ${escHtml(loc)} ${escHtml(ins.name)} 지점 공략 단지 분석 (${escHtml(firstApt)} 외)</h2>
      <p>${escHtml(loc)} 지역은 <strong>${numFmt(aptCnt)}개 아파트 단지(총 ${numFmt(hh)}세대, 단지당 평균 ${numFmt(avgAptHh)}세대)</strong>에 약 <strong>${numFmt(park)}대</strong>의 차량이 상시 주차되는 상권입니다. ${escHtml(regionZoneTip(reg))} ${escHtml(ins.name)}(${escHtml(ins.group)}) 지점이 ${escHtml(firstApt)} 등 주요 단지에 010 노출 없는 안심주차 QR 카드를 배포하면 1,000장 기준 약 ${numFmt(estDb)}명(1명당 약 ${numFmt(estCpa)}원)의 단독 차주 DB가 지점 ERP에 축적됩니다.</p>
      <div class="apt-tags">${aptChips || `<span class="apt-tag">${escHtml(loc)} 주요 대단지</span>`}</div>
      <div class="grid3" style="margin-top:18px;">
        <div class="box"><h3>① ${escHtml(ins.name)} 연계 상품</h3><p><strong>${escHtml(ins.flagship)}</strong> 상담으로 직결되는 자차 보유 실거주 세대주를 정확하게 확보합니다.</p></div>
        <div class="box"><h3>② ${escHtml(cty)} 25명 팀원 방 배정</h3><p>1,100장(CAR-0001~1100)을 팀원 25명(40장씩) 또는 10명(100장씩)에게 배정해 ${escHtml(cty)} 단지를 분담 개척합니다.</p></div>
        <div class="box" style="background:#f0fdf4; border-color:#22c55e;"><h3>③ 20원 모바일 웹푸시 클로징</h3><p>등록 차주에게 스팸 차단 없는 20원(VAT포함) 웹푸시로 만기 비교·사고 자문 견적요청을 연결합니다.</p></div>
      </div>
    </article>

    <article class="card">
      <h2>2. ${escHtml(loc)} ${escHtml(ins.name)} 지점 판촉비·DB 비용 비교표</h2>
      <div style="overflow-x:auto;">
        <table>
          <thead><tr><th>영업 방식</th><th>투입 예산</th><th>${escHtml(cty)} 차주 DB 확보</th><th>재접촉 비용</th></tr></thead>
          <tbody>
            <tr><td><strong>외부 유료 DB 구매</strong></td><td class="bad">10건 약 70~100만 원</td><td class="bad">중복 판매·거부감 높음</td><td class="bad">통화 거절 시 폐기</td></tr>
            <tr><td><strong>물티슈·각티슈 판촉물</strong></td><td>1,000개 약 40~100만 원</td><td class="bad">0명 (연락처 수집 불가)</td><td class="bad">연락 수단 없음</td></tr>
            <tr><td><strong>${BRAND_NAME} QR 1,000장</strong></td><td class="good">300장 30만 · 600장 54만 · 1,100장 88만</td><td class="good">지점 단독 소유 · 엑셀 100% 제공</td><td class="good">터치 직통 20원 모바일 웹푸시</td></tr>
          </tbody>
        </table>
      </div>
      <div class="cta-banner">
        <div style="font-size:19px; font-weight:900; margin-bottom:8px;">${escHtml(loc)} ${escHtml(ins.name)} 지점 1,100장 패키지 · 오늘 즉시 ERP 개설</div>
        <div style="font-size:14px; color:#cbd5e1; margin-bottom:16px;">45×60mm 방수 UV 카드 + 25명 팀원 ERP 평생 무료 + 전자세금계산서 100% 발행</div>
        <a href="/" class="btn-big btn-gold">📦 ${escHtml(loc)} ${escHtml(ins.name)} 지점 도입 신청 →</a>
      </div>
    </article>`;

  const faqs = [
    [`${loc} ${ins.name} 지점에서 300·600·1,100장 도입 시 몇 명이 쓸 수 있나요?`, `300장은 개인 1인, 600장은 팀 5인, 1,100장은 최대 25명 팀원 방 ERP가 무료 개설되며 ${cty} 지점 인원에 맞게 일련번호 구간을 배정할 수 있습니다.`],
    [`${firstApt} 등 ${cty} 차주가 등록한 010 DB는 엑셀로 내려받을 수 있나요?`, `네. ${ins.name} 지점 ERP에서 100% 엑셀 다운로드 및 퇴사 팀원 DB 1초 승계를 지원합니다.`],
    [`지점 판촉비 정산용 세금계산서 발행이 가능한가요?`, `네. 지점 ERP 관리실(/manager)에 사업자등록증 사진만 업로드하시면 본사에서 전자세금계산서를 100% 발행해 드립니다.`],
  ];

  const peerInsurers = INSURERS.filter(x => x.slug !== ins.slug).slice(0, 6);
  const links = [
    `<a href="/region/${enc(reg)}" class="link-chip">🗺️ ${escHtml(sReg)} 전체 시군구·동 보기</a>`,
    `<a href="/directory" class="link-chip">📚 전국 지역·보험사 디렉토리</a>`,
    `<a href="/insure-${ins.slug}" class="link-chip">🏢 ${escHtml(ins.name)} 전국 도입 가이드</a>`,
    ...localDongs.slice(0, 12).map(d => `<a href="/dong/${enc(d[0])}/${enc(d[1])}/${enc(d[2])}" class="link-chip">📍 ${escHtml(cty)} ${escHtml(d[2])} 안심주차</a>`),
    ...siblingCities.map(sc => `<a href="/qr/${enc(sc[0])}/${enc(sc[1])}/${ins.slug}" class="link-chip">📍 ${escHtml(sc[1])} ${escHtml(ins.name)}</a>`),
    ...INSURANCE_KINDS.slice(0, 5).map(k => `<a href="/db/${enc(reg)}/${enc(cty)}/${k.slug}" class="link-chip">🛡️ ${escHtml(cty)} ${escHtml(k.name)} DB</a>`),
    ...peerInsurers.map(p => `<a href="/qr/${enc(reg)}/${enc(cty)}/${p.slug}" class="link-chip">🏢 ${escHtml(cty)} ${escHtml(p.name)} 판촉물</a>`),
  ].join("\n");

  return renderShell({
    titleMain, desc, keywords, canonical,
    accent: ins.accent,
    badge: `${cty} ${ins.name}`,
    pill: `🎯 ${loc} 아파트 ${numFmt(aptCnt)}개 단지(${numFmt(hh)}세대) · ${ins.name} 지점 전용`,
    h1: `${escHtml(loc)} ${escHtml(ins.name)} 지점 판촉물:<br>차주 DB가 쌓이는 안심주차 QR 1,100장`,
    lead: `${ins.hook} ${loc} ${numFmt(park)}대 아파트 차량을 대상으로 300·600·1,100장 수량별 정찰제 패키지를 즉시 가동해 보세요.`,
    breadcrumbs: [
      { name: "홈", url: `${SITE_ORIGIN}/` },
      { name: sReg, url: `${SITE_ORIGIN}/region/${enc(reg)}` },
      { name: `${ins.name} 솔루션`, url: `${SITE_ORIGIN}/insure-${ins.slug}` },
      { name: `${cty} ${ins.name}`, url: canonical },
    ],
    bodyHtml, faqs, linksHtml: links,
  });
}

function handleCityKind(region, city, kindSlug) {
  const c = CITY_MAP.get(`${region}|${city}`);
  const kind = KIND_BY_SLUG[kindSlug];
  if (!c || !kind) return null;

  const [reg, cty, aptCnt, hh, park, topApts] = c;
  const sReg = shortRegion(reg);
  const loc = `${sReg} ${cty}`;
  const canonical = `${SITE_ORIGIN}/db/${enc(reg)}/${enc(cty)}/${kind.slug}`;
  const avgAptHh = Math.max(1, Math.round(hh / Math.max(1, aptCnt)));
  const aptChips = (topApts || []).map(a => `<span class="apt-tag">🏢 ${escHtml(a)}</span>`).join("");
  const firstApt = (topApts && topApts[0]) || `${cty} 핵심 단지`;
  const localDongs = CITY_DONGS.get(`${reg}|${cty}`) || [];
  const estDeals = 8;
  const estRev = estDeals * kind.avgFee;

  const titleMain = `${loc} ${kind.name} DB · 안심주차 QR`;
  const desc = `${loc} ${numFmt(aptCnt)}개 단지 ${kind.name} 가망고객 DB 확보. 300·600·1,100장 정찰제 안심주차 QR 판촉물.`;
  const keywords = `${BRAND_NAME}, ${loc} ${kind.name}, ${cty} ${kind.name} DB, ${cty} 보험 개척영업, ${kind.keywords}`;

  const bodyHtml = `
    <section class="stats-grid">
      <div class="stat-card"><div class="stat-label">${escHtml(cty)} 아파트 단지</div><div class="stat-val">${numFmt(aptCnt)}개</div><div class="stat-sub">단지당 평균 ${numFmt(avgAptHh)}세대</div></div>
      <div class="stat-card"><div class="stat-label">${escHtml(cty)} 총 세대수</div><div class="stat-val">${numFmt(hh)}세대</div><div class="stat-sub">${escHtml(kind.name)} 잠재 가구</div></div>
      <div class="stat-card"><div class="stat-label">추정 보유 차량</div><div class="stat-val">${numFmt(park)}대</div><div class="stat-sub">안심주차 QR 부착 대상</div></div>
      <div class="stat-card"><div class="stat-label">1,100장 투자 시 예상</div><div class="stat-val" style="color:#059669;">${numFmt(estRev)}만 원+</div><div class="stat-sub">평균 ${kind.avgFee}만 원×${estDeals}건 기준</div></div>
    </section>

    <article class="card">
      <h2>1. ${escHtml(loc)}에서 ${escHtml(kind.name)} 가망고객 DB를 모으는 전략</h2>
      <p>${escHtml(kind.angle)} ${escHtml(regionZoneTip(reg))}</p>
      <p style="margin-top:10px;">${escHtml(loc)}의 <strong>${escHtml(firstApt)}</strong> 등 핵심 대단지(${escHtml((topApts || []).slice(0, 4).join(", ") || loc)}) 차주에게 <strong>010 전화번호를 가려주는 안심주차 QR 카드</strong>를 배포하면, 차주가 스스로 등록하는 순간 담당 설계사 ERP 방에 차량번호와 010 연락처가 자동 저장됩니다.</p>
      <div class="apt-tags">${aptChips}</div>
    </article>

    <article class="card">
      <h2>2. ${escHtml(loc)} ${escHtml(kind.name)} 3단계 영업 전환 퍼널</h2>
      <div class="grid3">
        <div class="box"><h3>STEP 1. ${escHtml(cty)} 단지 QR 배포</h3><p>지점 1,100장 패키지(88만 원 · VAT 별도, 장당 800원 · 300장 30만 원부터)를 배정해 ${escHtml(cty)} 주요 아파트에 배포합니다.</p></div>
        <div class="box"><h3>STEP 2. 차주 10초 자발 등록</h3><p>앱 설치 없이 QR 스캔만으로 등록 완료 → 지점 전속 010 차주 DB 엑셀 100% 소유.</p></div>
        <div class="box" style="background:#f0fdf4; border-color:#22c55e;"><h3>STEP 3. 20원 웹푸시로 ${escHtml(kind.name)} 클로징</h3><p>스팸 차단 없는 20원(VAT포함) 모바일 웹푸시로 ${escHtml(kind.name)} 비교견적·보장점검 상담을 연결합니다.</p></div>
      </div>
      <div class="cta-banner">
        <div style="font-size:19px; font-weight:900; margin-bottom:8px;">${escHtml(loc)} ${escHtml(kind.name)} 자체 DB 공장 — 300·600·1,100장 정찰제</div>
        <div style="font-size:14px; color:#cbd5e1; margin-bottom:16px;">실물 방수 카드 + 25명 팀원 ERP 평생 무료 + 세금계산서 100%</div>
        <a href="/" class="btn-big btn-gold">📦 ${escHtml(cty)} 지점 도입 신청 →</a>
      </div>
    </article>`;

  const faqs = [
    [`${loc} ${kind.name} 외부 DB 구매와 ${BRAND_NAME} QR은 얼마나 차이나나요?`, `외부 유료 DB는 1건당 5~12만 원이며 중복 판매가 잦습니다. 안심주차 QR은 1,100장(88만 원, 300장 30만 원부터) 배포 시 평균 300~400명의 단독 차주 DB를 확보합니다.`],
    [`${kind.name} 안내 메시지를 보낼 때 스팸 문자로 차단되지 않나요?`, `차주가 직접 알림 허용한 OS 모바일 웹푸시(FCM/APNs)라 스팸함 차단 없이 건당 20원(VAT포함)에 즉시 도달하며 터치 시 견적요청으로 직통 연결됩니다.`],
    [`${cty} 지역 원수사 지점과 GA 대리점 모두 도입할 수 있나요?`, `네. 삼성화재·DB손보·현대해상 등 원수사 지점과 프라임에셋·인카금융 등 모든 GA 지사에서 동일 정찰제로 도입하실 수 있습니다.`],
  ];

  const links = [
    `<a href="/region/${enc(reg)}" class="link-chip">🗺️ ${escHtml(sReg)} 전체 시군구·동 보기</a>`,
    `<a href="/directory" class="link-chip">📚 전국 지역·보험사 디렉토리</a>`,
    `<a href="/auto-insurance-db" class="link-chip">📥 자동차보험 DB 전략 가이드</a>`,
    ...INSURANCE_KINDS.filter(k => k.slug !== kind.slug).slice(0, 6).map(k => `<a href="/db/${enc(reg)}/${enc(cty)}/${k.slug}" class="link-chip">🛡️ ${escHtml(cty)} ${escHtml(k.name)}</a>`),
    ...INSURERS.slice(0, 6).map(i => `<a href="/qr/${enc(reg)}/${enc(cty)}/${i.slug}" class="link-chip">🏢 ${escHtml(cty)} ${escHtml(i.name)}</a>`),
    ...localDongs.slice(0, 8).map(d => `<a href="/dong/${enc(d[0])}/${enc(d[1])}/${enc(d[2])}" class="link-chip">📍 ${escHtml(d[2])} 안심주차 QR</a>`),
  ].join("\n");

  return renderShell({
    titleMain, desc, keywords, canonical,
    accent: "#0f172a",
    badge: `${cty} ${kind.name}`,
    pill: `📥 ${loc} ${numFmt(aptCnt)}개 단지 · ${kind.name} 합법 차주 DB 솔루션`,
    h1: `${escHtml(loc)} ${escHtml(kind.name)} DB 확보:<br>아파트 차주가 직접 등록하는 안심주차 QR`,
    lead: `${loc} ${numFmt(hh)}세대 자차 보유 세대주를 대상으로 비싼 외부 DB 대신 장당 800~1,000원 안심주차 QR로 단독 가망고객 풀을 만드십시오.`,
    breadcrumbs: [
      { name: "홈", url: `${SITE_ORIGIN}/` },
      { name: sReg, url: `${SITE_ORIGIN}/region/${enc(reg)}` },
      { name: "보험 DB 확보 전략", url: `${SITE_ORIGIN}/auto-insurance-db` },
      { name: `${cty} ${kind.name}`, url: canonical },
    ],
    bodyHtml, faqs, linksHtml: links,
  });
}

function handleCityFind(region, city, bizSlug) {
  const c = CITY_MAP.get(`${region}|${city}`);
  const biz = LOST_BIZ_BY_SLUG[bizSlug];
  if (!c || !biz) return null;

  const [reg, cty, aptCnt, hh] = c;
  const sReg = shortRegion(reg);
  const loc = `${sReg} ${cty}`;
  const canonical = `${SITE_ORIGIN}/find/${enc(reg)}/${enc(cty)}/${biz.slug}`;
  const localDongs = CITY_DONGS.get(`${reg}|${cty}`) || [];

  const titleMain = `${loc} ${biz.name} 분실방지 QR · 20원 단골 웹푸시`;
  const desc = `${loc} ${biz.name} 전용 25×32mm 명함형 반칼 분실방지 QR 스티커. 전원 꺼져도 스캔 1초 알림 + 건당 20원(VAT포함) 단골 웹푸시.`;
  const keywords = `안심찾기, 분실물 찾아주기 QR, ${loc} ${biz.name}, ${cty} 단골 DB, ${biz.keywords}`;

  const bodyHtml = `
    <section class="stats-grid">
      <div class="stat-card"><div class="stat-label">${escHtml(cty)} 대상 세대</div><div class="stat-val">${numFmt(hh)}세대</div><div class="stat-sub">${escHtml(numFmt(aptCnt))}개 단지 생활권</div></div>
      <div class="stat-card"><div class="stat-label">스티커 규격</div><div class="stat-val">25×32mm</div><div class="stat-sub">명함형 반칼 방수 유포지</div></div>
      <div class="stat-card"><div class="stat-label">웹푸시 단가</div><div class="stat-val" style="color:#059669;">건당 20원</div><div class="stat-sub">VAT 포함 · 문자+전단 이미지</div></div>
      <div class="stat-card"><div class="stat-label">선결제 패키지</div><div class="stat-val">15만 원~</div><div class="stat-sub">1,000장 15만 · 2,000장 28만 · 3,000장 39만</div></div>
    </section>

    <article class="card">
      <h2>1. 왜 기존 ‘내 폰 찾기’로는 끝내 못 찾을까요?</h2>
      <p>기존 찾는 방법은 지도 위치밖에 안 나오고, 습득자가 분실물 센터 가기 싫어 전원을 꺼버리면 추적이 끝납니다. <strong>안심찾기 QR</strong>은 <strong>전원이 꺼져도, 지갑·가방처럼 배터리가 없어도</strong> 카메라 스캔 1초면 위치와 습득자 연락처까지 연결해 바로 되찾습니다.</p>
    </article>

    <article class="card">
      <h2>2. ${escHtml(loc)} ${escHtml(biz.name)} 단골 DB &amp; 매출 활용</h2>
      <p>${escHtml(biz.angle)}</p>
      <div class="grid3" style="margin-top:14px;">
        <div class="box"><h3>STEP 1. 명함형 반칼 발주</h3><p>1,000장 15만 / 2,000장 28만 / 3,000장 39만 원(VAT별도) 선결제 후 매장코드(LF-XXXX) 즉시 발급.</p></div>
        <div class="box"><h3>STEP 2. 손님 자발적 등록</h3><p>카운터 비치 또는 배달·택배 상자 동봉만으로 손님이 스스로 떼어 붙이고 [알림 허용] 완료.</p></div>
        <div class="box" style="background:#f0fdf4; border-color:#22c55e;"><h3>STEP 3. 건당 20원 웹푸시</h3><p>모아 둔 ${escHtml(cty)} 단골에게 원하는 인원만큼 건당 20원(VAT포함)으로 문자·전단을 즉시 발송합니다.</p></div>
      </div>
      <div class="cta-banner">
        <div style="font-size:19px; font-weight:900; margin-bottom:8px;">${escHtml(loc)} ${escHtml(biz.name)} 전용 안심찾기 QR 패키지</div>
        <div style="font-size:14px; color:#cbd5e1; margin-bottom:16px;">초기 가입비·월 고정비 0원 · 발주 즉시 매장코드 문자 발송</div>
        <a href="/lost-found" class="btn-big btn-gold">🔍 ${escHtml(cty)} 선결제 발주 및 샘플 보기 →</a>
      </div>
    </article>`;

  const faqs = [
    [`${loc} ${biz.name} 직원이 손님께 일일이 설명해야 하나요?`, `아닙니다. 90×50mm 명함 대지에 25×32mm 반칼 스티커와 등록·사용 방법이 모두 인쇄되어 있어 카운터 비치나 상자 동봉만으로 끝납니다.`],
    [`웹푸시 단가는 얼마이며 고정비가 있나요?`, `초기 가입비와 월 회비는 0원이며, 실제로 단골 고객에게 문자·전단 이미지를 보낼 때만 건당 20원(VAT 포함)이 차감됩니다.`],
    [`기존 문자(LMS/MMS)와 비교하면 어떤 점이 좋나요?`, `기존 장문·이미지 문자(40~200원) 대비 최대 80% 이상 저렴하며, 고객이 직접 [알림 허용]을 누른 기기 상단에 즉시 도달합니다.`],
  ];

  const links = [
    `<a href="/lost-found" class="link-chip">🔍 안심찾기 메인 · 선결제 발주</a>`,
    `<a href="/lost-qr?qr=DEMO-0001&amp;store=${enc(cty + ' ' + biz.name)}" class="link-chip">📱 QR 등록 체험</a>`,
    `<a href="/region/${enc(reg)}" class="link-chip">🗺️ ${escHtml(sReg)} 전체 시군구 보기</a>`,
    ...LOST_BIZ_KINDS.filter(b => b.slug !== biz.slug).map(b => `<a href="/find/${enc(reg)}/${enc(cty)}/${b.slug}" class="link-chip">🔍 ${escHtml(cty)} ${escHtml(b.name)}</a>`),
    ...localDongs.slice(0, 6).map(d => `<a href="/dong/${enc(d[0])}/${enc(d[1])}/${enc(d[2])}" class="link-chip">📍 ${escHtml(d[2])}</a>`),
  ].join("\n");

  return renderShell({
    titleMain, desc, keywords, canonical,
    accent: "#0052A4",
    badge: `${cty} ${biz.name}`,
    pill: `🔍 ${loc} ${biz.name} · 분실방지 QR & 20원 단골 웹푸시`,
    h1: `${escHtml(loc)} ${escHtml(biz.name)}:<br>손님 폰에 붙는 분실방지 QR &amp; 20원 단골 DB`,
    lead: `버려지는 물티슈·전단지 대신 ${loc} 고객 휴대폰에 평생 남는 분실방지 QR 스티커로 자발적 단골 DB를 모으세요.`,
    breadcrumbs: [
      { name: "홈", url: `${SITE_ORIGIN}/` },
      { name: "안심찾기", url: `${SITE_ORIGIN}/lost-found` },
      { name: sReg, url: `${SITE_ORIGIN}/region/${enc(reg)}` },
      { name: `${cty} ${biz.name}`, url: canonical },
    ],
    bodyHtml, faqs, linksHtml: links,
  });
}

function handleDong(region, city, place) {
  const d = DONG_MAP.get(`${region}|${city}|${place}`);
  if (!d) return null;

  const [reg, cty, plc, aptCnt, hh, park, topApts] = d;
  const sReg = shortRegion(reg);
  const loc = `${sReg} ${cty} ${plc}`;
  const canonical = `${SITE_ORIGIN}/dong/${enc(reg)}/${enc(cty)}/${enc(plc)}`;
  const avgAptHh = Math.max(1, Math.round(hh / Math.max(1, aptCnt)));
  const aptChips = (topApts || []).map(a => `<span class="apt-tag">🏢 ${escHtml(a)}</span>`).join("");
  const firstApt = (topApts && topApts[0]) || `${plc} 아파트`;
  const siblingDongs = (CITY_DONGS.get(`${reg}|${cty}`) || []).filter(x => x[2] !== plc).slice(0, 10);

  const titleMain = `${cty} ${plc} 안심주차 QR · 마트·보험 판촉물`;
  const desc = `${loc} ${numFmt(aptCnt)}개 단지(${numFmt(hh)}세대) 010 비노출 안심주차 QR. 마트·보험 정찰제 제작 및 20원 알림 지원.`;
  const keywords = `${BRAND_NAME}, ${plc} 안심주차번호판, ${cty} ${plc} QR 주차번호판, ${plc} 마트 판촉물, ${plc} 보험 판촉물`;

  const bodyHtml = `
    <section class="stats-grid">
      <div class="stat-card"><div class="stat-label">${escHtml(plc)} 아파트 단지</div><div class="stat-val">${numFmt(aptCnt)}개</div><div class="stat-sub">단지당 평균 ${numFmt(avgAptHh)}세대</div></div>
      <div class="stat-card"><div class="stat-label">${escHtml(plc)} 아파트 세대</div><div class="stat-val">${numFmt(hh)}세대</div><div class="stat-sub">지역 실거주 가구</div></div>
      <div class="stat-card"><div class="stat-label">추정 등록 차량</div><div class="stat-val">${numFmt(park)}대</div><div class="stat-sub">앞유리 안심주차 수요</div></div>
      <div class="stat-card"><div class="stat-label">수량별 정찰제</div><div class="stat-val" style="color:#026430;">장당 800~1,000원</div><div class="stat-sub">300장 30만 · 600장 54만 · 1,100장 88만</div></div>
    </section>

    <article class="card">
      <h2>1. ${escHtml(loc)} 주요 단지(${escHtml(firstApt)} 등) 안심주차 QR 활용</h2>
      <p>${escHtml(loc)} 지역은 <strong>${numFmt(aptCnt)}개 아파트 단지(${numFmt(hh)}세대, 추정 차량 ${numFmt(park)}대)</strong>가 밀집해 있어 이중주차 출차 연락과 앞유리 010 개인정보 보호 수요가 큽니다. ${escHtml(regionZoneTip(reg))} ${escHtml(firstApt)} 등 주요 단지를 중심으로 <strong>보험사 지점</strong>(청색 #0052A4)과 <strong>동네마트</strong>(초록색 #026430)가 안심주차 QR을 도입해 고객 DB를 확보하고 있습니다.</p>
      <div class="apt-tags">${aptChips}</div>
      <div class="grid3" style="margin-top:18px;">
        <div class="box"><h3>🚗 ${escHtml(plc)} 차주 개인정보 보호</h3><p>앞유리 010 번호 노출 없이 기본 카메라로 QR만 찍으면 차주 스마트폰 상단에 1초 만에 출차 알림이 울립니다.</p></div>
        <div class="box" style="background:#f0fdf4; border-color:#026430;"><h3>🛒 ${escHtml(plc)} 동네마트 단골 홍보</h3><p>계산대 증정으로 ${escHtml(plc)} 자차 단골 DB를 모으고, 주말 특가 전단을 건당 20원(VAT포함)에 발송합니다.</p></div>
        <div class="box" style="background:#eff6ff; border-color:#0052A4;"><h3>🏢 ${escHtml(plc)} 보험 지점 개척</h3><p>${escHtml(plc)} 아파트 단지 배포로 합법 010 차주 DB를 수집하고 자동차·운전자·주택화재보험 상담으로 연결합니다.</p></div>
      </div>
    </article>`;

  const faqs = [
    [`${plc} 지역 마트나 보험 지점 상호를 넣어 맞춤 제작할 수 있나요?`, `네. 마트용 정품 초록색(#026430) "OO마트 안심주차" 양식과 보험사용 정품 청색(#0052A4) "OO화재 안심주차" 양식 모두 45×60mm UV 방수 카드로 제작해 드립니다.`],
    [`${firstApt} 등 ${plc} 아파트 차주가 등록하려면 앱을 설치해야 하나요?`, `앱 설치가 전혀 필요 없습니다. 스마트폰 기본 카메라로 QR 스캔 → 차량번호·휴대폰번호 입력 → [알림 허용] 3단계로 10초 만에 끝납니다.`],
    [`20원 모바일 웹푸시 발송 단가와 정찰제는 어떻게 되나요?`, `카드 제작은 300장 30만 / 600장 54만 / 1,100장 88만 원(VAT 별도)이며, 등록 차주 알림은 건당 20원(VAT포함) 단일가로 이용할 수 있습니다.`],
  ];

  const links = [
    `<a href="/region/${enc(reg)}" class="link-chip">🗺️ ${escHtml(sReg)} 전체 시군구·동 보기</a>`,
    `<a href="/directory" class="link-chip">📚 전국 지역·보험사 디렉토리</a>`,
    `<a href="/qr-parking-plate" class="link-chip">🚗 안심주차번호판 QR 가이드</a>`,
    `<a href="/mart-qr-parking" class="link-chip">🛒 마트 안심주차 QR 판촉물</a>`,
    ...INSURERS.slice(0, 6).map(i => `<a href="/qr/${enc(reg)}/${enc(cty)}/${i.slug}" class="link-chip">🏢 ${escHtml(cty)} ${escHtml(i.name)}</a>`),
    ...siblingDongs.map(sd => `<a href="/dong/${enc(sd[0])}/${enc(sd[1])}/${enc(sd[2])}" class="link-chip">📍 ${escHtml(cty)} ${escHtml(sd[2])} 안심주차</a>`),
  ].join("\n");

  return renderShell({
    titleMain, desc, keywords, canonical,
    accent: "#026430",
    badge: `${plc} 안심주차`,
    pill: `📍 ${loc} 아파트 ${numFmt(aptCnt)}개 단지 · 010 노출 없는 스마트 QR`,
    h1: `${escHtml(cty)} ${escHtml(plc)} 안심주차번호판 QR:<br>아파트·마트·보험 지점 맞춤 제작`,
    lead: `${loc} ${numFmt(hh)}세대 아파트 차주를 위한 45×60mm 방수 UV 안심주차 QR 카드. 마트 단골 홍보와 보험 개척 DB 확보를 장당 800~1,000원으로 시작하세요.`,
    breadcrumbs: [
      { name: "홈", url: `${SITE_ORIGIN}/` },
      { name: sReg, url: `${SITE_ORIGIN}/region/${enc(reg)}` },
      { name: "안심주차번호판 QR", url: `${SITE_ORIGIN}/qr-parking-plate` },
      { name: `${cty} ${plc}`, url: canonical },
    ],
    bodyHtml, faqs, linksHtml: links,
  });
}

function handleTeam(insurerSlug, kindSlug, roleSlug) {
  const ins = INSURER_BY_SLUG[insurerSlug];
  const kind = KIND_BY_SLUG[kindSlug];
  const role = ROLE_BY_SLUG[roleSlug];
  if (!ins || !kind || !role) return null;

  const canonical = `${SITE_ORIGIN}/team/${ins.slug}/${kind.slug}/${role.slug}`;
  const topCities = seoData.cities.slice(0, 8);
  const titleMain = `${ins.name} ${role.name} ${kind.name} QR DB`;
  const desc = `${ins.name} ${role.name} 전용 ${kind.name} 차주 DB 확보. 300·600·1,100장 정찰제 및 25명 팀 ERP 무료 제공.`;
  const keywords = `${BRAND_NAME}, ${ins.name} ${role.name}, ${ins.name} ${kind.name}, ${role.name} 판촉물, ${kind.keywords}`;

  const bodyHtml = `
    <article class="card">
      <h2>1. ${escHtml(ins.name)} ${escHtml(role.name)}을 위한 ${escHtml(kind.name)} 영업 핵심 포인트</h2>
      <p><strong>${escHtml(ins.name)}(${escHtml(ins.group)}) ${escHtml(role.name)}</strong> 입장에서 가장 중요한 것은 <em>${escHtml(role.focus)}</em>입니다.</p>
      <p style="margin-top:10px;">${escHtml(kind.angle)}</p>
      <div class="grid3">
        <div class="box"><h3>🎯 ${escHtml(role.name)} 맞춤 ERP 기능</h3><p>${escHtml(role.focus)}</p></div>
        <div class="box"><h3>💳 투명한 수량별 정찰제</h3><p>300장 30만 / 600장 54만 / 1,100장 88만 정찰제(장당 800~1,000원) · 25명 팀원 방 평생 무료 · 전자세금계산서 100% 발행.</p></div>
        <div class="box" style="background:#f0fdf4; border-color:#22c55e;"><h3>📢 20원 모바일 웹푸시(VAT포함)</h3><p>스팸 차단 없이 ${escHtml(kind.name)} 비교견적·상담 링크를 건당 20원(VAT포함)에 즉시 발송합니다.</p></div>
      </div>
      <div class="cta-banner">
        <div style="font-size:19px; font-weight:900; margin-bottom:8px;">${escHtml(ins.name)} ${escHtml(role.name)} 전용 25개 방 ERP 즉시 개설</div>
        <div style="font-size:14px; color:#cbd5e1; margin-bottom:16px;">${escHtml(kind.name)} 자체 차주 DB 확보 · 오늘 신청하면 즉시 ERP 입장 가능</div>
        <a href="/" class="btn-big btn-gold">📦 300·600·1,100장 도입 신청 및 ERP 발급 →</a>
      </div>
    </article>`;

  const faqs = [
    [`${ins.name} ${role.name}이 1,100장 도입 시 ${kind.name} 계약 몇 건이면 본전을 뽑나요?`, `${kind.name} 평균 건당 수수료(약 ${kind.avgFee}만 원) 기준으로 단 2~3건만 성사되어도 1,100장 도입비(88만 원 · VAT 별도)를 회수하며, 남은 수백 명의 차주 DB는 영구 자산이 됩니다.`],
    [`팀원이 중도에 퇴사하면 그동안 확보한 ${kind.name} 가망고객 DB는 어떻게 되나요?`, `모든 DB는 지점장/팀장 ERP에 영구 보존되며 [담당자 변경] 클릭 한 번으로 신규 팀원에게 1초 만에 승계됩니다.`],
    [`${ins.name} ${role.name}이 직접 ERP 화면을 먼저 체험해 볼 수 있나요?`, `네. 상단 또는 /manager 체험 페이지에서 25개 팀원 방 관리 화면을 바로 확인하실 수 있습니다.`],
  ];

  const links = [
    `<a href="/directory" class="link-chip">📚 전국 지역·보험사 디렉토리</a>`,
    `<a href="/insure-${ins.slug}" class="link-chip">🏢 ${escHtml(ins.name)} 전체 가이드</a>`,
    ...TEAM_ROLES.filter(r => r.slug !== role.slug).map(r => `<a href="/team/${ins.slug}/${kind.slug}/${r.slug}" class="link-chip">👤 ${escHtml(ins.name)} ${escHtml(r.name)} ${escHtml(kind.name)}</a>`),
    ...INSURANCE_KINDS.filter(k => k.slug !== kind.slug).slice(0, 5).map(k => `<a href="/team/${ins.slug}/${k.slug}/${role.slug}" class="link-chip">🛡️ ${escHtml(ins.name)} ${escHtml(k.name)}</a>`),
    ...topCities.slice(0, 8).map(c => `<a href="/qr/${enc(c[0])}/${enc(c[1])}/${ins.slug}" class="link-chip">📍 ${escHtml(shortRegion(c[0]))} ${escHtml(c[1])} ${escHtml(ins.name)}</a>`),
  ].join("\n");

  return renderShell({
    titleMain, desc, keywords, canonical,
    accent: ins.accent,
    badge: `${ins.name} ${role.badge}`,
    pill: `🎯 ${ins.name} ${role.name} 전용 · ${kind.short} 솔루션`,
    h1: `${escHtml(ins.name)} ${escHtml(role.name)}을 위한<br>${escHtml(kind.name)} 안심주차 QR DB 전략`,
    lead: `${ins.hook} ${kind.name} 특화 개척과 25명 팀원 ERP 관리를 300·600·1,100장 정찰제로 지금 바로 시작하세요.`,
    breadcrumbs: [
      { name: "홈", url: `${SITE_ORIGIN}/` },
      { name: "전국 디렉토리", url: `${SITE_ORIGIN}/directory` },
      { name: `${ins.name}`, url: `${SITE_ORIGIN}/insure-${ins.slug}` },
      { name: `${role.name} · ${kind.name}`, url: canonical },
    ],
    bodyHtml, faqs, linksHtml: links,
  });
}

module.exports = (req, res) => {
  try {
    const q = req.query || {};
    const mode = decParam(q.mode);
    let htmlOut = null;

    if (mode === "city-insurer") {
      htmlOut = handleCityInsurer(decParam(q.region), decParam(q.city), decParam(q.insurer));
    } else if (mode === "city-kind") {
      htmlOut = handleCityKind(decParam(q.region), decParam(q.city), decParam(q.kind));
    } else if (mode === "city-find") {
      htmlOut = handleCityFind(decParam(q.region), decParam(q.city), decParam(q.biz));
    } else if (mode === "dong") {
      htmlOut = handleDong(decParam(q.region), decParam(q.city), decParam(q.place));
    } else if (mode === "team") {
      htmlOut = handleTeam(decParam(q.insurer), decParam(q.kind), decParam(q.role));
    }

    if (!htmlOut) {
      res.statusCode = 404;
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.end(`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>페이지를 찾을 수 없습니다 | ${BRAND_NAME}</title></head><body style="font-family:sans-serif;text-align:center;padding:60px;"><h1>요청하신 페이지를 찾을 수 없습니다.</h1><p><a href="/">${BRAND_NAME} 홈으로 이동</a> · <a href="/directory">전국 지역·보험사 디렉토리</a></p></body></html>`);
      return;
    }

    res.statusCode = 200;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=604800, stale-while-revalidate=2592000");
    res.end(htmlOut);
  } catch (err) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("Internal Error: " + (err && err.message ? err.message : String(err)));
  }
};
