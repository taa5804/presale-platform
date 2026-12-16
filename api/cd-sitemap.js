"use strict";

const seoData = require("./seo-data.json");
const {
  SITE_ORIGIN,
  BRAND_NAME,
  LASTMOD,
  INDEXNOW_KEY,
  INSURERS,
  INSURANCE_KINDS,
  TEAM_ROLES,
  CORE_STATIC_PATHS,
  escXml,
  enc,
} = require("./cd-meta");

const { HOSPITAL_KINDS } = require("./hospital-directory");

const PAGE_SIZE = 2000;

function getHospitalCoreUrls() {
  const urls = [
    `${SITE_ORIGIN}/hospital`,
    `${SITE_ORIGIN}/hospital-directory`,
  ];
  for (const r of ["서울특별시", "경기도", "인천광역시", "부산광역시", "대구광역시", "광주광역시", "대전광역시", "울산광역시", "세종특별자치시", "강원특별자치도", "충청북도", "충청남도", "전북특별자치도", "전라남도", "경상북도", "경상남도", "제주특별자치도"]) {
    urls.push(`${SITE_ORIGIN}/hospital-region/${enc(r)}`);
  }
  return urls;
}

function getHospitalCityUrls() {
  const out = [];
  for (const c of seoData.cities) {
    const r = enc(c[0]);
    const ct = enc(c[1]);
    for (const k of HOSPITAL_KINDS) {
      out.push(`${SITE_ORIGIN}/hospital-seo/${r}/${ct}/${k.slug}`);
    }
  }
  return out;
}

function getHospitalDongUrls() {
  return seoData.dongs.map(d => `${SITE_ORIGIN}/hospital-dong/${enc(d[0])}/${enc(d[1])}/${enc(d[2])}`);
}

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
    { path: "/", title: "우리아파트 안심보험 · 안심주차 QR & 보험 차주 DB", desc: "010 노출 없는 안심주차 QR 판촉물. 보험사·GA 200·500·1,000장 정찰제, 차주 DB ERP, 20원 모바일 웹푸시." },
    { path: "/directory", title: "우리아파트 안심보험 · 전국 지역·보험사 디렉토리", desc: "전국 16개 시·도 250개 시군구, 2,940개 동과 30대 보험사·GA 안심주차 QR 전체 안내." },
    { path: "/qr-parking-plate", title: "안심주차번호판 QR 제작 가이드 | 우리아파트 안심보험", desc: "일반 주차번호판 vs 050 안심번호 vs QR 안심주차번호판 비교 및 10초 등록 안내." },
    { path: "/insurance-promotional-gifts", title: "보험사 판촉물 추천 · 단가·ROI 비교 | 우리아파트 안심보험", desc: "물티슈·각티슈 대비 차주 010 합법 DB를 자동 수집하는 안심주차 QR 판촉물 ROI 분석." },
    { path: "/mart-qr-parking", title: "마트 안심주차 QR 판촉물 · 단골 확보 | 우리아파트 안심보험", desc: "동네마트 고객 차량 안심주차 QR 배포로 단골 DB 구축 및 20원 모바일 웹푸시 발송." },
    { path: "/auto-insurance-db", title: "자동차보험 만기 DB 확보 전략 | 우리아파트 안심보험", desc: "외부 유료 DB 대신 장당 800~1,000원 안심주차 QR로 단독 자차 보유 가망고객 DB 수집." },
    { path: "/ga-branch-erp", title: "GA 지점장·팀장 25명 통합 ERP | 우리아파트 안심보험", desc: "지점 1,000장 발주 시 25명 팀원 전용 통합 ERP 무료 제공 및 DB 자산 승계." },
    { path: "/car-privacy-guide", title: "차량 전화번호 노출·스미싱 예방 | 우리아파트 안심보험", desc: "차량 앞유리 010 번호 노출로 인한 스미싱·개인정보 침해 예방을 위한 QR 안심주차 가이드." },
    { path: "/webpush-vs-lms", title: "대량문자(35원) vs 20원 웹푸시 비교 | 우리아파트 안심보험", desc: "건당 20원(VAT포함) 모바일 웹푸시로 마케팅 비용을 절감하는 비교 계산기." },
    { path: "/search", title: "전국 30대 보험사·GA 솔루션 허브 | 우리아파트 안심보험", desc: "삼성화재, DB손해보험, 현대해상, KB손해보험, 메리츠화재, 프라임에셋 등 30대 보험사·GA 맞춤 허브." },
    { path: "/landing", title: "보험사 지점 차주 DB 1,000명 안내 | 우리아파트 안심보험", desc: "보험사 지점장·영업팀장 전용 아파트 차주 DB 1,000명 자동 수집 패키지 안내." },
    { path: "/compare", title: "대량문자 vs 20원 웹푸시 전송 비교 | 우리아파트 안심보험", desc: "20원(VAT포함) 모바일 웹푸시 발송 구조와 일반 대량문자 비용 비교 도식." }
  ];
  for (const ins of INSURERS) {
    rssItems.push({
      path: `/insure-${ins.slug}`,
      title: `${ins.name} 판촉물 · 안심주차 QR 가이드 | 우리아파트 안심보험`,
      desc: `${ins.name} 지점장·영업팀장을 위한 안심주차 QR 판촉물 및 합법 차주 DB 확보 솔루션.`
    });
  }
  const baseMs = Date.UTC(2026, 11, 12, 0, 0, 0);
  const fmtRfc822 = (ms) => new Date(ms).toUTCString();
  const buildDate = fmtRfc822(baseMs);
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n';
  xml += '<channel>\n';
  xml += `  <title>${BRAND_NAME} - 안심주차번호판 QR 솔루션</title>\n`;
  xml += `  <link>${SITE_ORIGIN}/</link>\n`;
  xml += `  <atom:link href="${SITE_ORIGIN}/rss.xml" rel="self" type="application/rss+xml" />\n`;
  xml += `  <description>010 전화번호 노출 없는 안심주차번호판 QR, 보험사 GA 마트 판촉물 및 합법 차주 DB 솔루션</description>\n`;
  xml += `  <language>ko</language>\n`;
  xml += `  <pubDate>${buildDate}</pubDate>\n`;
  xml += `  <lastBuildDate>${buildDate}</lastBuildDate>\n`;
  rssItems.forEach((it, idx) => {
    const link = `${SITE_ORIGIN}${it.path}`;
    const itemDate = fmtRfc822(baseMs - idx * 3600 * 1000);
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
    `${SITE_ORIGIN}/sitemaps/cd-hospital-core.xml`,
    `${SITE_ORIGIN}/sitemaps/cd-hospital-city-1.xml`,
    `${SITE_ORIGIN}/sitemaps/cd-hospital-dong-1.xml`,
    `${SITE_ORIGIN}/sitemaps/cd-hospital-dong-2.xml`,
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

async function runIndexNow(batchMode) {
  const priorityUrls = [
    ...getHospitalCoreUrls(),
    ...getHospitalCityUrls(),
    ...getHospitalDongUrls(),
    ...getCoreUrls(),
    ...getAllTeamUrls(),
    ...getAllCityKindUrls(),
    ...getAllDongUrls(),
    ...getAllCityInsurerUrls(),
  ];

  const batches = [];
  if (batchMode === 1 || batchMode === 2) {
    const offset = batchMode === 2 ? 9500 : 0;
    batches.push({ batch: batchMode, urls: priorityUrls.slice(offset, offset + 9500) });
  } else {
    for (let i = 0; i < priorityUrls.length; i += 9500) {
      batches.push({ batch: Math.floor(i / 9500) + 1, urls: priorityUrls.slice(i, i + 9500) });
    }
  }

  const endpoints = [
    ["naver", "https://searchadvisor.naver.com/indexnow"],
    ["bing", "https://www.bing.com/indexnow"],
    ["indexnow", "https://api.indexnow.org/indexnow"],
  ];

  const batchResults = [];
  let totalSubmitted = 0;
  for (const b of batches) {
    if (!b.urls.length) continue;
    totalSubmitted += b.urls.length;
    const payload = JSON.stringify({
      host: "www.wooriaptcd.com",
      key: INDEXNOW_KEY,
      keyLocation: `${SITE_ORIGIN}/${INDEXNOW_KEY}.txt`,
      urlList: b.urls,
    });
    const resMap = {};
    for (const [label, ep] of endpoints) {
      try {
        const r = await fetch(ep, {
          method: "POST",
          headers: { "Content-Type": "application/json; charset=utf-8" },
          body: payload,
        });
        resMap[label] = r.status;
      } catch (e) {
        resMap[label] = String(e.message || e);
      }
    }
    batchResults.push({ batch: b.batch, count: b.urls.length, results: resMap });
  }
  return { ok: true, totalAvailable: priorityUrls.length, submitted: totalSubmitted, batches: batchResults };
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
      const b = q.batch === "1" ? 1 : q.batch === "2" ? 2 : "all";
      const result = await runIndexNow(b);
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
    } else if (name === "hospital-core") {
      xml = buildUrlset(getHospitalCoreUrls(), "0.95", "daily");
    } else if (/^hospital-city-(\d+)$/.test(name)) {
      const p = Number(name.split("-")[2]);
      const all = getHospitalCityUrls();
      const slice = all.slice((p - 1) * PAGE_SIZE, p * PAGE_SIZE);
      if (slice.length) xml = buildUrlset(slice, "0.85", "weekly");
    } else if (/^hospital-dong-(\d+)$/.test(name)) {
      const p = Number(name.split("-")[2]);
      const all = getHospitalDongUrls();
      const slice = all.slice((p - 1) * PAGE_SIZE, p * PAGE_SIZE);
      if (slice.length) xml = buildUrlset(slice, "0.80", "weekly");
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
