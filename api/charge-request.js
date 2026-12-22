// 팀원 웹푸시 충전 입금확인 요청 -> 본사 관리자 화면(/admin) 승인 API
const RAW_ENV_URL = (process.env.SUPABASE_URL || "").trim();
const USE_MAIN_FALLBACK = !RAW_ENV_URL || RAW_ENV_URL.includes("wpshlmijsscmlasqtapa");
const SUPABASE_URL = USE_MAIN_FALLBACK ? "https://dcysjuxyjqtvkihdsjvv.supabase.co" : RAW_ENV_URL;
const SUPABASE_KEY = USE_MAIN_FALLBACK
  ? "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRjeXNqdXh5anF0dmtpaGRzanZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI5NzY0ODQsImV4cCI6MjA5ODU1MjQ4NH0.zWBUFjbMFsW5VFBJHZ4EWj44WurJ9286vU7wFgiaqWs"
  : (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || "").trim();

let memoryCharges = [];

function parseChargeRow(row) {
  if (!row) return null;
  if (row._isCharge) return row;
  const addr = String(row.address || "");
  const mRoom = String(row.qrRange || "").match(/방\s*(\d+)번/);
  const mAmt = addr.match(/금액:\s*(\d+)/);
  const mCnt = String(row.qty || "").match(/\(([\d,]+)건\)/);
  return {
    id: row.id,
    company: row.company || "",
    branch: row.branch || "",
    team: row.team || "",
    roomNo: mRoom ? parseInt(mRoom[1], 10) : 1,
    agentName: String(row.qrRange || "").replace(/^방\s*\d+번\s*\(?/, "").replace(/\)$/, ""),
    depositor: row.managerName || "",
    managerPhone: row.managerPhone || "",
    amount: mAmt ? parseInt(mAmt[1], 10) : 0,
    count: mCnt ? parseInt(mCnt[1].replace(/,/g, ""), 10) : 0,
    createdAt: row.orderDate || "",
    status: row.status || "충전대기(입금확인중)",
    _isCharge: true
  };
}

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  if (req.method === "GET") {
    let dbList = [];
    if (SUPABASE_KEY) {
      try {
        const r = await fetch(`${SUPABASE_URL}/rest/v1/b2b_orders?id=like.chg_*&select=*&order=created_at.desc&limit=100`, {
          headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }
        });
        if (r.ok) {
          const rows = await r.json();
          if (Array.isArray(rows)) {
            dbList = rows.map(parseChargeRow).filter(Boolean);
          }
        }
      } catch (e) {}
    }
    const merged = [...dbList, ...memoryCharges.filter(m => !dbList.some(d => d.id === m.id))];
    return res.status(200).json({ ok: true, requests: merged });
  }

  if (req.method === "POST") {
    try {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      const action = String(body.action || "request");

      if (action === "approve" || action === "reject") {
        const id = String(body.id || "").trim();
        if (!id) return res.status(400).json({ ok: false, message: "id required" });
        const newStatus = action === "approve" ? "충전승인완료" : "충전반려(미입금)";

        const mem = memoryCharges.find(c => c.id === id);
        if (mem) mem.status = newStatus;

        let dbUpdated = false;
        if (SUPABASE_KEY) {
          try {
            const r = await fetch(`${SUPABASE_URL}/rest/v1/b2b_orders?id=eq.${encodeURIComponent(id)}`, {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
                apikey: SUPABASE_KEY,
                Authorization: `Bearer ${SUPABASE_KEY}`,
                Prefer: "return=minimal"
              },
              body: JSON.stringify({ status: newStatus })
            });
            dbUpdated = r.ok;
          } catch (e) {}
        }
        return res.status(200).json({ ok: true, id, status: newStatus, dbUpdated });
      }

      // action === "request"
      const amount = parseInt(body.amount, 10) || 0;
      const count = parseInt(body.count, 10) || Math.round(amount / 20);
      const roomNo = parseInt(body.roomNo, 10) || 0;
      const depositor = String(body.depositor || "").trim();
      const company = String(body.company || "").trim();
      const branch = String(body.branch || "").trim();
      const team = String(body.team || "").trim();
      const agentName = String(body.agentName || "미배정").trim();
      const managerPhone = String(body.managerPhone || "").trim();
      const nowStr = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 16).replace("T", " ");
      const id = body.id || ("chg_" + Date.now());

      if (amount <= 0 || !depositor) {
        return res.status(400).json({ ok: false, message: "입금자명과 충전 금액을 정확히 입력해 주세요." });
      }

      const chargeItem = {
        id,
        company,
        branch,
        team,
        roomNo,
        agentName,
        depositor,
        managerPhone,
        amount,
        count,
        createdAt: nowStr,
        status: "충전대기(입금확인중)",
        _isCharge: true
      };

      memoryCharges.unshift(chargeItem);
      if (memoryCharges.length > 100) memoryCharges = memoryCharges.slice(0, 100);

      const dbRow = {
        id,
        company,
        branch,
        team,
        managerName: depositor,
        managerPhone,
        qty: `[SMS충전요청] ${amount.toLocaleString()}원 (${count.toLocaleString()}건)`,
        qrRange: roomNo > 0 ? `방 ${roomNo}번 (${agentName})` : `지점 일괄 25개방 (${agentName})`,
        address: `입금자: ${depositor} | 금액: ${amount}원`,
        orderDate: nowStr,
        status: "충전대기(입금확인중)"
      };

      let dbSaved = false;
      if (SUPABASE_KEY) {
        try {
          const r = await fetch(`${SUPABASE_URL}/rest/v1/b2b_orders`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: SUPABASE_KEY,
              Authorization: `Bearer ${SUPABASE_KEY}`,
              Prefer: "return=minimal"
            },
            body: JSON.stringify(dbRow)
          });
          dbSaved = r.ok;
        } catch (e) {}
      }

      return res.status(200).json({ ok: true, dbSaved, request: chargeItem });
    } catch (err) {
      return res.status(500).json({ ok: false, error: String(err.message || err) });
    }
  }

  return res.status(405).json({ ok: false, message: "Method not allowed" });
};
