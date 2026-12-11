// 방별 배정 QR 범위(CAR-시작~끝) 내 실제 등록 고객 수 집계 API
const SUPABASE_URL = process.env.SUPABASE_URL || "https://dcysjuxyjqtvkihdsjvv.supabase.co";
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const ANON_KEY = process.env.SUPABASE_ANON_KEY || "sb_publishable_RZBX7u1v8MLBCfEJT0-eRg_jPcIulG2";
const EDGE_URL = `${SUPABASE_URL}/functions/v1/send-vehicle-push`;

function formatCarCode(n) {
  const num = parseInt(n, 10);
  if (!num || num < 0) return "";
  return "CAR-" + String(num).padStart(4, "0");
}

function extractCarNum(code) {
  const m = String(code || "").toUpperCase().match(/^CAR-(\d+)$/);
  return m ? parseInt(m[1], 10) : null;
}

async function countViaServiceRole(ranges) {
  if (!SERVICE_KEY) return null;
  try {
    const minStart = Math.min(...ranges.map(r => parseInt(r.start, 10)));
    const maxEnd = Math.max(...ranges.map(r => parseInt(r.end, 10)));
    const minCode = formatCarCode(minStart);
    const maxCode = formatCarCode(maxEnd);
    const url = `${SUPABASE_URL}/rest/v1/vehicle_qr?select=qr_code&qr_code=gte.${encodeURIComponent(minCode)}&qr_code=lte.${encodeURIComponent(maxCode)}&limit=5000`;
    const r = await fetch(url, {
      headers: {
        apikey: SERVICE_KEY,
        Authorization: `Bearer ${SERVICE_KEY}`
      }
    });
    if (!r.ok) return null;
    const rows = await r.json();
    if (!Array.isArray(rows)) return null;

    const registeredSet = new Set();
    for (const row of rows) {
      const n = extractCarNum(row.qr_code);
      if (n !== null) {
        for (const rg of ranges) {
          if (n >= parseInt(rg.start, 10) && n <= parseInt(rg.end, 10)) {
            registeredSet.add(n);
            break;
          }
        }
      }
    }
    return registeredSet.size;
  } catch (e) {
    return null;
  }
}

async function countViaEdgeStatus(ranges) {
  const nums = [];
  const seen = new Set();
  for (const rg of ranges) {
    const s = parseInt(rg.start, 10);
    const e = parseInt(rg.end, 10);
    if (!s || !e || e < s) continue;
    for (let n = s; n <= e; n++) {
      if (!seen.has(n)) {
        seen.add(n);
        nums.push(n);
      }
      if (nums.length >= 1000) break;
    }
    if (nums.length >= 1000) break;
  }

  let total = 0;
  const BATCH = 25;
  for (let i = 0; i < nums.length; i += BATCH) {
    const slice = nums.slice(i, i + BATCH);
    const results = await Promise.all(slice.map(async (n) => {
      try {
        const res = await fetch(EDGE_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${ANON_KEY}`,
            apikey: ANON_KEY
          },
          body: JSON.stringify({ action: "status", qr_code: formatCarCode(n) })
        });
        if (!res.ok) return 0;
        const d = await res.json().catch(() => ({}));
        return d && d.registered === true ? 1 : 0;
      } catch (_) {
        return 0;
      }
    }));
    for (const v of results) total += v;
  }
  return total;
}

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ ok: false, message: "Method not allowed" });

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const ranges = Array.isArray(body.ranges) ? body.ranges : [];
    if (ranges.length === 0) {
      return res.status(200).json({ ok: true, count: 0 });
    }

    let count = await countViaServiceRole(ranges);
    let source = "db";
    if (count === null) {
      count = await countViaEdgeStatus(ranges);
      source = "status";
    }
    return res.status(200).json({ ok: true, count, source });
  } catch (err) {
    return res.status(500).json({ ok: false, error: String(err.message || err), count: 0 });
  }
};
