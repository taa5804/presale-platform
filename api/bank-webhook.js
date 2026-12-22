// 농협 입금 알림(푸시/SMS) 자동 매칭 -> 웹푸시 충전 자동 승인 API
const RAW_ENV_URL = (process.env.SUPABASE_URL || "").trim();
const USE_MAIN_FALLBACK = !RAW_ENV_URL || RAW_ENV_URL.includes("wpshlmijsscmlasqtapa");
const SUPABASE_URL = USE_MAIN_FALLBACK ? "https://dcysjuxyjqtvkihdsjvv.supabase.co" : RAW_ENV_URL;
const SUPABASE_KEY = USE_MAIN_FALLBACK
  ? "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRjeXNqdXh5anF0dmtpaGRzanZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI5NzY0ODQsImV4cCI6MjA5ODU1MjQ4NH0.zWBUFjbMFsW5VFBJHZ4EWj44WurJ9286vU7wFgiaqWs"
  : (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || "").trim();
const WEBHOOK_SECRET = (process.env.BANK_WEBHOOK_SECRET || "wooriapt_nh_2026").trim();

function extractAmount(rawText) {
  // Remove "잔액 1,234,567원" so we don't confuse balance with deposit amount
  const cleaned = String(rawText || "").replace(/잔액\s*[:：]?\s*[\d,]+\s*원?/g, " ");
  const matches = cleaned.match(/([\d,]{3,12})\s*원/g);
  if (!matches || matches.length === 0) return 0;
  for (const m of matches) {
    const num = parseInt(m.replace(/[^\d]/g, ""), 10);
    if (num >= 1000 && num <= 50000000) return num;
  }
  return 0;
}

function normalizeName(s) {
  return String(s || "").replace(/\s+/g, "").trim();
}

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Webhook-Secret");
  if (req.method === "OPTIONS") return res.status(200).end();

  if (req.method === "GET") {
    return res.status(200).json({ ok: true, ready: true, endpoint: "/api/bank-webhook" });
  }

  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, message: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string"
      ? (() => { try { return JSON.parse(req.body || "{}"); } catch (e) { return { text: req.body }; } })()
      : (req.body || {});

    const secret = req.headers["x-webhook-secret"] || body.secret || req.query?.secret || "";
    if (WEBHOOK_SECRET && secret !== WEBHOOK_SECRET) {
      return res.status(401).json({ ok: false, message: "Unauthorized webhook secret" });
    }

    const rawText = String(body.text || body.message || body.notification || body.body || body.title || "").trim();
    if (!rawText) {
      return res.status(400).json({ ok: false, message: "text required" });
    }

    // Must look like a deposit (not withdrawal/card payment)
    if ((rawText.includes("출금") || rawText.includes("승인")) && !rawText.includes("입금")) {
      return res.status(200).json({ ok: true, skipped: "not_deposit" });
    }

    const amount = parseInt(body.amount, 10) || extractAmount(rawText);
    if (!amount || amount <= 0) {
      return res.status(200).json({ ok: true, skipped: "no_amount_found", rawText: rawText.slice(0, 120) });
    }

    if (!SUPABASE_KEY) {
      return res.status(500).json({ ok: false, message: "Supabase key not configured" });
    }

    // Fetch pending charge requests from b2b_orders
    const listRes = await fetch(
      `${SUPABASE_URL}/rest/v1/b2b_orders?id=like.chg_*&status=eq.${encodeURIComponent("충전대기(입금확인중)")}&select=*&order=created_at.desc&limit=100`,
      { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } }
    );
    if (!listRes.ok) {
      return res.status(500).json({ ok: false, message: "Failed to query pending charges" });
    }
    const rows = await listRes.json();
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(200).json({ ok: true, matched: 0, reason: "no_pending_requests", amount });
    }

    const compactText = normalizeName(rawText);
    const explicitDepositor = normalizeName(body.depositor || "");

    const matched = rows.filter(row => {
      const mAmt = String(row.address || "").match(/금액:\s*(\d+)/);
      const rowAmt = mAmt ? parseInt(mAmt[1], 10) : 0;
      if (rowAmt !== amount) return false;

      const dep = normalizeName(row.managerName || "");
      if (!dep) return false;
      if (explicitDepositor) return dep === explicitDepositor;
      return compactText.includes(dep);
    });

    if (matched.length === 0) {
      return res.status(200).json({ ok: true, matched: 0, reason: "no_depositor_and_amount_match", amount });
    }
    if (matched.length > 1) {
      return res.status(200).json({
        ok: true,
        matched: matched.length,
        skipped: "ambiguous_multiple_matches",
        amount
      });
    }

    const target = matched[0];
    const patchRes = await fetch(`${SUPABASE_URL}/rest/v1/b2b_orders?id=eq.${encodeURIComponent(target.id)}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        Prefer: "return=minimal"
      },
      body: JSON.stringify({ status: "충전승인완료" })
    });

    if (!patchRes.ok) {
      return res.status(500).json({ ok: false, message: "Failed to update charge status" });
    }

    return res.status(200).json({
      ok: true,
      matched: 1,
      approvedId: target.id,
      depositor: target.managerName,
      branch: target.branch,
      amount
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: String(err.message || err), cause: String(err.cause?.message || err.cause || "") });
  }
};
