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
  return CORE_STATIC_PATHS.map(p => `${SITE_ORIGIN}${p}`);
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
