// B2B 안심주차 카드 발주/샘플 신청 실시간 접수 + 대표님 LMS 알림
const SUPABASE_URL = process.env.SUPABASE_URL || "https://dcysjuxyjqtvkihdsjvv.supabase.co";
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || "";

// In-memory warm cache fallback (when DB table is not yet provisioned)
let memoryOrders = [];

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  if (req.method === "GET") {
    let dbOrders = [];
    if (SUPABASE_KEY) {
      try {
        const r = await fetch(`${SUPABASE_URL}/rest/v1/b2b_orders?select=*&order=created_at.desc&limit=100`, {
          headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }
        });
        if (r.ok) {
          const rows = await r.json();
          if (Array.isArray(rows)) dbOrders = rows;
        }
      } catch (e) {}
    }
    const merged = [...dbOrders, ...memoryOrders.filter(m => !dbOrders.some(d => d.id === m.id))];
    return res.status(200).json({ ok: true, orders: merged });
  }

  if (req.method === "POST") {
    try {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      const order = {
        id: body.id || ("b_" + Date.now()),
        company: String(body.company || "").trim(),
        branch: String(body.branch || "").trim(),
        team: String(body.team || "").trim(),
        managerName: String(body.managerName || "").trim(),
        managerPhone: String(body.managerPhone || "").trim(),
        qty: String(body.qty || "1,100장 (88만 · VAT 별도)").trim(),
        qrRange: String(body.qrRange || "").trim(),
        address: String(body.address || "").trim(),
        orderDate: body.orderDate || new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 16).replace("T", " "),
        status: body.status || "발주접수(출고대기)"
      };

      memoryOrders.unshift(order);
      if (memoryOrders.length > 100) memoryOrders = memoryOrders.slice(0, 100);

      // Try saving to Supabase b2b_orders table if available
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
            body: JSON.stringify(order)
          });
          dbSaved = r.ok;
        } catch (e) {}
      }

      // Send real-time LMS notification to CEO (010-2286-4150)
      let smsOk = false;
      try {
        const msg = [
          "[안심주차 B2B 신규 발주/상담 접수]",
          "■ 소속: " + (order.company || "-") + " " + (order.branch || "") + (order.team ? " (" + order.team + ")" : ""),
          "• 담당자: " + (order.managerName || "-") + " (" + (order.managerPhone || "-") + ")",
          "• 수량/구분: " + order.qty,
          "• 배송지: " + (order.address || "-"),
          "• 접수시각: " + order.orderDate,
          "▶ 사령탑 확인: https://presale-platform.vercel.app/admin"
        ].join("\n");

        const smsRes = await fetch("https://www.wooriapt.app/api/send-sms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: "01022864150",
            phone: "01022864150",
            from: "0629524150",
            subject: "[안심주차 B2B 신규 접수]",
            content: msg,
            message: msg,
            type: "LMS"
          })
        });
        smsOk = smsRes.ok;
      } catch (e) {}

      // If this is an 안심찾기 order, also send store code SMS/LMS to the ordering owner (010 only)
      let customerSmsOk = false;
      const cleanCustPhone = String(order.managerPhone || "").replace(/[^0-9]/g, "");
      if (String(order.company || "").startsWith("[안심찾기]") && /^010\d{8}$/.test(cleanCustPhone)) {
        try {
          const custMsg = [
            "[안심찾기 QR] 발주 및 매장코드 발급 안내",
            "■ 매장명: " + (order.branch || "-"),
            "■ 발급 매장코드: " + (order.team || "-"),
            "• 신청 수량: " + order.qty,
            "• 입금계좌: 농협은행 199-02-289684 (예금주: 송해석)",
            "▶ 매장코드 입력 및 웹푸시 발송: https://www.wooriaptcd.com/lost-found",
            "※ 무료수신거부 080-156-4359"
          ].join("\n");
          const cRes = await fetch("https://www.wooriapt.app/api/send-sms", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              to: cleanCustPhone,
              phone: cleanCustPhone,
              from: "0629524150",
              subject: "[안심찾기] 매장코드 발급 안내",
              content: custMsg,
              message: custMsg,
              type: "LMS"
            })
          });
          customerSmsOk = cRes.ok;
        } catch (e) {}
      }

      return res.status(200).json({ ok: true, dbSaved, smsOk, customerSmsOk, order });
    } catch (err) {
      return res.status(500).json({ ok: false, error: String(err.message || err) });
    }
  }

  return res.status(405).json({ ok: false, message: "Method not allowed" });
};
