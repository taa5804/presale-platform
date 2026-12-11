// 고객 10초 견적·상담 요청 접수 -> 담당 팀원 휴대폰 실시간 LMS 알림 API
const SUPABASE_URL = process.env.SUPABASE_URL || "https://dcysjuxyjqtvkihdsjvv.supabase.co";
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || "";

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ ok: false, message: "Method not allowed" });

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const roomNo = parseInt(body.roomNo, 10) || 1;
    const company = String(body.company || "우리아파트 안심보험").trim();
    const agentName = String(body.agentName || "담당자").trim();
    const agentPhone = String(body.agentPhone || "").replace(/[^0-9]/g, "");
    const topic = String(body.topic || "자동차보험 만기 견적").trim();
    const customerName = String(body.customerName || "").trim();
    const customerPhone = String(body.customerPhone || "").trim();
    const memo = String(body.memo || "").trim();
    const nowStr = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 16).replace("T", " ");

    const leadRow = {
      id: "lead_" + Date.now(),
      company,
      branch: `방 ${roomNo}번`,
      team: agentName,
      managerName: customerName,
      managerPhone: customerPhone,
      qty: `[고객견적요청] ${topic}`,
      qrRange: `방 ${roomNo}번 (${agentName})`,
      address: memo || "-",
      orderDate: nowStr,
      status: "상담요청접수"
    };

    if (SUPABASE_KEY) {
      try {
        await fetch(`${SUPABASE_URL}/rest/v1/b2b_orders`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            Prefer: "return=minimal"
          },
          body: JSON.stringify(leadRow)
        });
      } catch (e) {}
    }

    const targetPhones = new Set(["01022864150"]);
    if (/^010\d{8}$/.test(agentPhone)) targetPhones.add(agentPhone);

    const msg = [
      "[안심주차 고객 견적·상담 요청]",
      "■ 담당: " + company + " 방 " + roomNo + "번 (" + agentName + ")",
      "• 상담항목: " + topic,
      "• 고객성함: " + (customerName || "-"),
      "• 고객연락처: " + (customerPhone || "-"),
      "• 차량/메모: " + (memo || "-"),
      "• 접수시각: " + nowStr,
      "▶ 바로 연락해 맞춤 안내를 진행해 주세요."
    ].join("\n");

    let smsSent = 0;
    for (const toNum of targetPhones) {
      try {
        const r = await fetch("https://www.wooriapt.app/api/send-sms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: toNum,
            phone: toNum,
            from: "0629524150",
            subject: "[안심주차 고객 견적요청]",
            content: msg,
            message: msg,
            type: "LMS"
          })
        });
        if (r.ok) smsSent++;
      } catch (e) {}
    }

    return res.status(200).json({ ok: true, smsSent, lead: leadRow });
  } catch (err) {
    return res.status(500).json({ ok: false, error: String(err.message || err) });
  }
};
