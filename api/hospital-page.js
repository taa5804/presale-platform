"use strict";

const seoData = require("./seo-data.json");
const { HOSPITAL_KINDS } = require("./hospital-directory");
const { SITE_ORIGIN, escHtml, enc, shortRegion, numFmt } = require("./cd-meta");

function decParam(v) {
  try {
    return decodeURIComponent(String(v || "").trim());
  } catch (_) {
    return String(v || "").trim();
  }
}

module.exports = (req, res) => {
  const q = req.query || {};
  const mode = String(q.mode || "city-kind");
  const region = decParam(q.region || "서울특별시");
  const city = decParam(q.city || "강남구");
  const sr = shortRegion(region);

  if (mode === "dong") {
    const place = decParam(q.place || "역삼동");
    const canonical = `${SITE_ORIGIN}/hospital-dong/${enc(region)}/${enc(city)}/${enc(place)}`;
    const title = `${sr} ${city} ${place} 병원 마케팅 · 안심주차 QR & 30초 영상 | 우리아파트 안심병원`;
    const desc = `${region} ${city} ${place} 치과·피부과·한방병원·정형외과·안과·검진센터 자차 내원 환자 DB 수집 및 재방문 리콜 솔루션.`;

    const kindLinks = HOSPITAL_KINDS.map((k) =>
      `<a class="chip" href="/hospital-seo/${enc(region)}/${enc(city)}/${k.slug}">${escHtml(city)} ${escHtml(k.name)} 안내 ›</a>`
    ).join("");

    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": `${place} 병원에서 안심주차 QR을 쓰면 왜 매출이 오르나요?`,
          "acceptedAnswer": { "@type": "Answer", "text": `자차로 내원하는 ${place} 주민에게 개인번호 비노출 안심주차 QR을 제공해 차주 DB를 모으고, 정기검진·시술 주기마다 30원 리콜 알림과 100원 30초 시설 영상을 보내 재방문과 신환 예약을 동시에 높입니다.` }
        },
        {
          "@type": "Question",
          "name": "자동차 QR과 웹푸시 발송 단가는 얼마인가요?",
          "acceptedAnswer": { "@type": "Answer", "text": "자동차 QR은 일반형 400원(최소 1,000장) / 고급형 300장 30만·600장 54만·1,100장 88만(VAT 별도)이며, 웹푸시+수신함 방식은 건당 30원, 웹푸시 동영상 방식은 건당 100원(VAT 별도)입니다." }
        }
      ]
    };

    const html = `<!DOCTYPE html>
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
  <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, 'Malgun Gothic', sans-serif; }
    body { background: #f8fafc; color: #0f172a; line-height: 1.65; }
    .wrap { max-width: 960px; margin: 0 auto; padding: 18px 16px 48px; }
    .nav { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; background: #fff; border: 1px solid #cbd5e1; border-radius: 14px; padding: 12px 16px; margin-bottom: 16px; }
    .nav a { text-decoration: none; font-weight: 800; font-size: 13px; color: #0f172a; }
    .btn { background: #059669; color: #fff !important; padding: 10px 16px; border-radius: 10px; font-weight: 900; text-decoration: none; display: inline-block; }
    .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 16px; padding: 20px; margin-bottom: 16px; }
    h1 { font-size: 24px; font-weight: 900; color: #065f46; margin-bottom: 8px; }
    h2 { font-size: 18px; font-weight: 900; margin-bottom: 10px; }
    .grid { display: flex; flex-wrap: wrap; gap: 8px; }
    .chip { background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 8px; padding: 7px 12px; font-size: 13px; font-weight: 700; color: #1e293b; text-decoration: none; }
    .chip:hover { border-color: #059669; color: #065f46; background: #ecfdf5; }
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="nav">
      <a href="/hospital">🏥 우리아파트 안심병원</a>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a href="/hospital-region/${enc(region)}" class="chip">${escHtml(sr)} 허브</a>
        <a href="/hospital#orderSection" class="btn">병원 도입 신청</a>
      </div>
    </nav>
    <div class="card" style="border-color:#34d399;">
      <h1>${escHtml(city)} ${escHtml(place)} 병원 안심주차 QR · 30초 영상 마케팅</h1>
      <p style="color:#475569;margin-bottom:14px;">${escHtml(region)} ${escHtml(city)} ${escHtml(place)} 내원 차주 DB를 자동으로 모으고, 정기검진·시술 리콜(30원)과 원장님·최신 장비 30초 영상(100원)으로 재방문과 신환 예약을 동시에 늘리세요.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <a href="/hospital#orderSection" class="btn">🏥 ${escHtml(place)} 병원 도입 신청하기</a>
        <a href="/hospital-manager" class="chip" style="padding:10px 16px;">📢 병원 ERP 체험</a>
      </div>
    </div>
    <div class="card">
      <h2>🏥 ${escHtml(city)} 진료과목별 상세 안내</h2>
      <div class="grid">${kindLinks}</div>
    </div>
  </div>
</body>
</html>`;
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");
    res.end(html);
    return;
  }

  // mode === "city-kind"
  const kindSlug = String(q.kind || "dental");
  const kindObj = HOSPITAL_KINDS.find((k) => k.slug === kindSlug) || HOSPITAL_KINDS[0];
  const cityRow = seoData.cities.find((c) => c[0] === region && c[1] === city);
  const regCars = cityRow ? numFmt(cityRow[2]) : "다수";
  const canonical = `${SITE_ORIGIN}/hospital-seo/${enc(region)}/${enc(city)}/${kindObj.slug}`;
  const title = `${sr} ${city} ${kindObj.name} 재방문·신환 예약 솔루션 | 우리아파트 안심병원`;
  const desc = `${region} ${city} ${kindObj.name} 전용 안심주차 QR(일반형 400원 / 고급형 300장 30만·600장 54만·1,100장 88만(VAT 별도)) 및 웹푸시(수신함 30원·동영상 100원) 매출 상승 가이드.`;

  const otherKinds = HOSPITAL_KINDS.map((k) =>
    `<a class="chip" href="/hospital-seo/${enc(region)}/${enc(city)}/${k.slug}">${escHtml(city)} ${escHtml(k.name)}</a>`
  ).join("");

  const html = `<!DOCTYPE html>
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
    body { background: #f8fafc; color: #0f172a; line-height: 1.65; }
    .wrap { max-width: 960px; margin: 0 auto; padding: 18px 16px 48px; }
    .nav { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; background: #fff; border: 1px solid #cbd5e1; border-radius: 14px; padding: 12px 16px; margin-bottom: 16px; }
    .nav a { text-decoration: none; font-weight: 800; font-size: 13px; color: #0f172a; }
    .btn { background: #059669; color: #fff !important; padding: 11px 18px; border-radius: 10px; font-weight: 900; text-decoration: none; display: inline-block; }
    .card { background: #fff; border: 1px solid #cbd5e1; border-radius: 16px; padding: 22px; margin-bottom: 16px; }
    h1 { font-size: 24px; font-weight: 900; color: #065f46; margin-bottom: 8px; }
    h2 { font-size: 18px; font-weight: 900; margin-bottom: 10px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; margin: 14px 0; }
    .box { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; padding: 14px; }
    .chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .chip { background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 8px; padding: 7px 12px; font-size: 13px; font-weight: 700; color: #1e293b; text-decoration: none; }
    .chip:hover { border-color: #059669; color: #065f46; background: #ecfdf5; }
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="nav">
      <a href="/hospital">🏥 우리아파트 안심병원</a>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a href="/hospital-region/${enc(region)}" class="chip">${escHtml(sr)} 전체</a>
        <a href="/hospital#orderSection" class="btn">도입 신청하기</a>
      </div>
    </nav>
    <div class="card" style="border-color:#34d399;">
      <h1>${escHtml(region)} ${escHtml(city)} ${escHtml(kindObj.name)} 매출 상승 솔루션</h1>
      <p style="color:#475569;margin-bottom:14px;">${escHtml(city)} 등록 차량 ${escHtml(regCars)}대 상권의 ${escHtml(kindObj.name)}을 위한 맞춤 구조! ${escHtml(kindObj.desc)}</p>
      <div class="grid">
        <div class="box"><b>🔄 재방문(리콜) 매출 상승</b><div style="font-size:13px;color:#475569;margin-top:4px;">정기검진·시술 주기마다 차주 잠금화면으로 리콜 알림(건당 30원) 발송</div></div>
        <div class="box"><b>🎬 30초 시설·장비 영상</b><div style="font-size:13px;color:#475569;margin-top:4px;">원장님 인사·최신 장비 30초 영상(건당 100원)으로 초진 예약 직통 연결</div></div>
        <div class="box"><b>🚗 안심주차 QR DB 수집</b><div style="font-size:13px;color:#475569;margin-top:4px;">일반형 400원(1,000장~) / 고급형 300장 30만·600장 54만·1,100장 88만 (VAT 별도 · 개인번호 비노출)</div></div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">
        <a href="/hospital#orderSection" class="btn">🏥 ${escHtml(city)} ${escHtml(kindObj.name)} 도입 신청</a>
        <a href="/hospital-manager" class="chip" style="padding:11px 16px;">📢 병원 ERP 체험하기</a>
      </div>
    </div>
    <div class="card">
      <h2>📍 ${escHtml(city)} 다른 진료과목 보기</h2>
      <div class="chips">${otherKinds}</div>
    </div>
  </div>
</body>
</html>`;

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");
  res.end(html);
};
