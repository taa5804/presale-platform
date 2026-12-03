"use strict";

const seoData = require("./seo-data.json");
const {
  SITE_ORIGIN,
  LASTMOD,
  INDEXNOW_KEY,
  INSURERS,
  INSURANCE_KINDS,
  TEAM_ROLES,
  CORE_STATIC_PATHS,
  escXml,
  enc,
} = require("./cd-meta");

const PAGE_SIZE = 2000;

function getAllCityInsurerUrls() {
  const out = [];
  for (const c of seoData.cities) {
    const r = enc(c[0]);
    const ct = enc(c[1]);
    for (const ins of INSURERS) {
      out.push(`${SITE_ORIGIN}/qr/${r}/${ct}/${ins.slug}`);
    }
  }
  return out;
}

function getAllCityKindUrls() {
  const out = [];
  for (const c of seoData.cities) {
    const r = enc(c[0]);
    const ct = enc(c[1]);
    for (const k of INSURANCE_KINDS) {
      out.push(`${SITE_ORIGIN}/db/${r}/${ct}/${k.slug}`);
    }
  }
  return out;
}

function getAllDongUrls() {
  return seoData.dongs.map(d => `${SITE_ORIGIN}/dong/${enc(d[0])}/${enc(d[1])}/${enc(d[2])}`);
}

function getAllTeamUrls() {
  const out = [];
  for (const ins of INSURERS) {
    for (const k of INSURANCE_KINDS) {
      for (const rl of TEAM_ROLES) {
        out.push(`${SITE_ORIGIN}/team/${ins.slug}/${k.slug}/${rl.slug}`);
      }
    }
  }
  return out;
}

function getCoreUrls() {
  return CORE_STATIC_PATHS.filter(p => p !== "/b2b").map(p => `${SITE_ORIGIN}${p}`);
}

function buildRssXml() {
  const rssItems = [
    { path: "/", title: "안심주차번호판 QR 제작 · 보험사·마트 판촉물 & 차주 DB 솔루션 | 우리아파트 안심보험", desc: "010 전화번호 노출 없는 안심주차번호판 QR 제작, 보험사·GA 지점장 판촉물(장당 500원), 20원 RCS 브랜드 문자 솔루션." },
    { path: "/qr-parking-plate", title: "안심주차번호판 QR 제작 가이드 · 010 노출 없는 스마트 주차번호판", desc: "일반 주차번호판 vs 050 안심번호 vs QR 안심주차번호판 비교 및 10초 등록 안내." },
    { path: "/insurance-promotional-gifts", title: "보험사 판촉물 추천 · 설계사 개척 판촉물 단가·ROI 비교표", desc: "물티슈·각티슈 대비 차주 010 합법 DB를 자동 수집하는 안심주차 QR 판촉물 ROI 분석." },
    { path: "/mart-qr-parking", title: "마트 안심주차 QR 판촉물 · 동네마트 단골 확보 & 20원 RCS 행사 알림", desc: "동네마트 고객 차량 안심주차 QR 배포로 단골 DB 구축 및 20원 RCS 전단지 발송." },
    { path: "/auto-insurance-db", title: "자동차보험 만기 DB 확보 방법 · 아파트 개척영업 합법 가망고객 수집", desc: "외부 유료 DB 대신 장당 500원 안심주차 QR로 단독 자차 보유 가망고객 DB를 수집하는 방법." },
    { path: "/ga-branch-erp", title: "GA 지점장·보험 영업팀장 ERP · 25명 팀원 DB 승계 & 리크루팅", desc: "지점 초도 1,000장 발주 시 25명 팀원 전용 통합 ERP 무료 제공 및 DB 자산 승계." },
    { path: "/car-privacy-guide", title: "차량 전화번호 노출 위험 & 스미싱 예방 · 주차번호판 대안 비교", desc: "차량 앞유리 010 번호 노출로 인한 스미싱·개인정보 침해 예방을 위한 QR 안심주차 가이드." },
    { path: "/webpush-vs-lms", title: "대량문자 비용 절감 · LMS/알리고(35원) vs RCS 문자(20원) 계산기", desc: "통신사 공식 20원(VAT포함) RCS 브랜드 메시지로 문자 마케팅 비용을 절감하는 비교 계산기." },
    { path: "/search", title: "전국 30대 보험사·GA 판촉물 & 안심주차 QR 번호판 솔루션 허브", desc: "삼성화재, DB손해보험, 현대해상, KB손해보험, 메리츠화재, 프라임에셋 등 30대 보험사·GA 맞춤 도입 허브." },
    { path: "/landing", title: "안심주차 QR 번호판 판촉물 · 보험사 지점 차주 DB 1,000명 도입 안내", desc: "보험사 지점장·영업팀장 전용 아파트 차주 DB 1,000명 자동 수집 패키지 안내." },
    { path: "/compare", title: "대량문자(알리고·LMS) vs 20원 RCS 문자 전송경로 비교 도식", desc: "20원(VAT포함) 브랜드 RCS 발송 구조와 일반 대량문자 비용 비교 도식." }
  ];
  for (const ins of INSURERS) {
    rssItems.push({
      path: `/insure-${ins.slug}`,
      title: `${ins.name} 판촉물 추천 · 안심주차 QR 번호판 지점 1,000장 도입 가이드`,
      desc: `${ins.name} 지점장·영업팀장을 위한 안심주차 QR 판촉물 및 합법 차주 DB 확보 솔루션.`
    });
  }
  const nowMs = Date.now();
  const fmtRfc822 = (ms) => new Date(ms).toUTCString();
  const buildDate = fmtRfc822(nowMs);
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n';
  xml += '<channel>\n';
  xml += `  <title>우리아파트 안심보험 - 안심주차번호판 QR 솔루션</title>\n`;
  xml += `  <link>${SITE_ORIGIN}/</link>\n`;
  xml += `  <atom:link href="${SITE_ORIGIN}/rss.xml" rel="self" type="application/rss+xml" />\n`;
  xml += `  <description>010 전화번호 노출 없는 안심주차번호판 QR, 보험사 GA 마트 판촉물 및 합법 차주 DB 솔루션</description>\n`;
  xml += `  <language>ko</language>\n`;
  xml += `  <pubDate>${buildDate}</pubDate>\n`;
  xml += `  <lastBuildDate>${buildDate}</lastBuildDate>\n`;
  rssItems.forEach((it, idx) => {
    const link = `${SITE_ORIGIN}${it.path}`;
    const itemDate = fmtRfc822(nowMs - idx * 3600 * 1000);
    xml += `  <item>\n`;
    xml += `    <title>${escXml(it.title)}</title>\n`;
    xml += `    <link>${escXml(link)}</link>\n`;
    xml += `    <guid isPermaLink="true">${escXml(link)}</guid>\n`;
    xml += `    <description><![CDATA[${it.desc}]]></description>\n`;
    xml += `    <pubDate>${itemDate}</pubDate>\n`;
    xml += `  </item>\n`;
  });
  xml += '</channel>\n</rss>\n';
  return xml;
}

function buildUrlset(urls, prio, freq) {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  for (const u of urls) {
    xml += `  <url><loc>${escXml(u)}</loc><lastmod>${LASTMOD}</lastmod><changefreq>${freq}</changefreq><priority>${prio}</priority></url>\n`;
  }
  xml += "</urlset>\n";
  return xml;
}

function buildSitemapIndex() {
  const ciPages = Math.ceil((seoData.cities.length * INSURERS.length) / PAGE_SIZE);
  const ckPages = Math.ceil((seoData.cities.length * INSURANCE_KINDS.length) / PAGE_SIZE);
  const dongPages = Math.ceil(seoData.dongs.length / PAGE_SIZE);

  const children = [
    `${SITE_ORIGIN}/sitemaps/cd-core.xml`,
    `${SITE_ORIGIN}/sitemaps/cd-team.xml`,
  ];
  for (let i = 1; i <= dongPages; i++) children.push(`${SITE_ORIGIN}/sitemaps/cd-dong-${i}.xml`);
  for (let i = 1; i <= ckPages; i++) children.push(`${SITE_ORIGIN}/sitemaps/cd-kind-${i}.xml`);
  for (let i = 1; i <= ciPages; i++) children.push(`${SITE_ORIGIN}/sitemaps/cd-ins-${i}.xml`);

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  for (const loc of children) {
    xml += `  <sitemap><loc>${escXml(loc)}</loc><lastmod>${LASTMOD}</lastmod></sitemap>\n`;
  }
  xml += "</sitemapindex>\n";
  return xml;
}

async function runIndexNow(batchPage) {
  const priorityUrls = [
    ...getCoreUrls(),
    ...getAllTeamUrls(),
    ...getAllCityKindUrls(),
    ...getAllDongUrls(),
    ...getAllCityInsurerUrls(),
  ];
  const offset = batchPage === 2 ? 9500 : 0;
  const slice = priorityUrls.slice(offset, offset + 9500);
  const payload = JSON.stringify({
    host: "www.wooriaptcd.com",
    key: INDEXNOW_KEY,
    keyLocation: `${SITE_ORIGIN}/${INDEXNOW_KEY}.txt`,
    urlList: slice,
  });

  const endpoints = [
    ["naver", "https://searchadvisor.naver.com/indexnow"],
    ["bing", "https://www.bing.com/indexnow"],
    ["indexnow", "https://api.indexnow.org/indexnow"],
  ];

  const results = {};
  for (const [label, ep] of endpoints) {
    try {
      const r = await fetch(ep, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: payload,
      });
      results[label] = r.status;
    } catch (e) {
      results[label] = String(e.message || e);
    }
  }
  return { ok: true, totalAvailable: priorityUrls.length, batch: batchPage, submitted: slice.length, results };
}

module.exports = async (req, res) => {
  try {
    const q = req.query || {};

    if (q.mode === "rss") {
      res.statusCode = 200;
      res.setHeader("Content-Type", "text/xml; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");
      res.end(buildRssXml());
      return;
    }

    if (q.cron === "indexnow") {
      const batch = Number(q.batch || 1) === 2 ? 2 : 1;
      const result = await runIndexNow(batch);
      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify(result));
      return;
    }

    const name = String(q.name || "").trim();
    let xml = null;

    if (!name || q.mode === "index") {
      xml = buildSitemapIndex();
    } else if (name === "core") {
      xml = buildUrlset(getCoreUrls(), "0.95", "daily");
    } else if (name === "team") {
      xml = buildUrlset(getAllTeamUrls(), "0.80", "weekly");
    } else if (/^dong-(\d+)$/.test(name)) {
      const p = Number(name.split("-")[1]);
      const all = getAllDongUrls();
      const slice = all.slice((p - 1) * PAGE_SIZE, p * PAGE_SIZE);
      if (slice.length) xml = buildUrlset(slice, "0.75", "weekly");
    } else if (/^kind-(\d+)$/.test(name)) {
      const p = Number(name.split("-")[1]);
      const all = getAllCityKindUrls();
      const slice = all.slice((p - 1) * PAGE_SIZE, p * PAGE_SIZE);
      if (slice.length) xml = buildUrlset(slice, "0.80", "weekly");
    } else if (/^ins-(\d+)$/.test(name)) {
      const p = Number(name.split("-")[1]);
      const all = getAllCityInsurerUrls();
      const slice = all.slice((p - 1) * PAGE_SIZE, p * PAGE_SIZE);
      if (slice.length) xml = buildUrlset(slice, "0.80", "weekly");
    }

    if (!xml) {
      res.statusCode = 404;
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.end("Sitemap not found");
      return;
    }

    res.statusCode = 200;
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");
    res.end(xml);
  } catch (err) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("Sitemap Error: " + (err && err.message ? err.message : String(err)));
  }
};
