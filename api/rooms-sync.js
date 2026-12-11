// PC(팀장) <-> 휴대폰(팀원) 25개 방 실시간 동기화 및 휴대폰 번호 기반 권한(팀장 전체 vs 팀원 1개방) 판별 API
const SUPABASE_URL = process.env.SUPABASE_URL || "https://dcysjuxyjqtvkihdsjvv.supabase.co";
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || "";

let memoryRoomsState = null;

function normPhone(p) {
  return String(p || "").replace(/[^0-9]/g, "");
}

async function loadStateFromDb() {
  if (SUPABASE_KEY) {
    try {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/b2b_orders?id=eq.rooms_main&select=*&limit=1`, {
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }
      });
      if (r.ok) {
        const rows = await r.json();
        if (Array.isArray(rows) && rows[0] && rows[0].address) {
          const parsed = JSON.parse(rows[0].address);
          if (parsed && Array.isArray(parsed.rooms)) {
            memoryRoomsState = parsed;
            return parsed;
          }
        }
      }
    } catch (e) {}
  }
  return memoryRoomsState;
}

async function saveStateToDb(state) {
  memoryRoomsState = state;
  if (!SUPABASE_KEY) return false;
  const row = {
    id: "rooms_main",
    company: (state.settings && state.settings.company) || "우리아파트 안심보험",
    branch: (state.settings && state.settings.branch) || "지점",
    team: (state.settings && state.settings.team) || "팀",
    managerName: (state.settings && state.settings.managerName) || "지점장",
    managerPhone: (state.settings && state.settings.managerPhone) || "",
    qty: "ERP_SYNC",
    qrRange: "25_ROOMS",
    address: JSON.stringify(state),
    orderDate: new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 16).replace("T", " "),
    status: "SYNC_ACTIVE"
  };
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/b2b_orders?on_conflict=id`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        Prefer: "resolution=merge-duplicates,return=minimal"
      },
      body: JSON.stringify(row)
    });
    return r.ok;
  } catch (e) {
    return false;
  }
}

async function isRegisteredManagerPhone(rawPhone) {
  if (!rawPhone) return false;
  if (SUPABASE_KEY) {
    try {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/b2b_orders?select=managerPhone,status&limit=200`, {
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }
      });
      if (r.ok) {
        const rows = await r.json();
        if (Array.isArray(rows)) {
          for (const row of rows) {
            if (normPhone(row.managerPhone) === rawPhone && String(row.status || "").indexOf("충전") === -1) {
              return true;
            }
          }
        }
      }
    } catch (e) {}
  }
  return false;
}

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  if (req.method === "GET") {
    const state = await loadStateFromDb();
    return res.status(200).json({ ok: true, state });
  }

  if (req.method === "POST") {
    try {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      const action = String(body.action || "save");

      if (action === "save") {
        const rooms = Array.isArray(body.rooms) ? body.rooms : [];
        const settings = body.settings || {};
        const dbSaved = await saveStateToDb({ rooms, settings, updatedAt: Date.now() });
        return res.status(200).json({ ok: true, dbSaved });
      }

      if (action === "lookup") {
        const raw = normPhone(body.phone);
        if (!raw) return res.status(200).json({ ok: true, role: "none" });

        // 1. 대표님 만능키
        if (raw === "4150" || raw === "01022864150") {
          const state = await loadStateFromDb();
          return res.status(200).json({ ok: true, role: "master", state });
        }

        const state = await loadStateFromDb();

        // 2. 지점장(팀장) 번호 확인
        const mgrRaw = state && state.settings ? normPhone(state.settings.managerPhone) : "";
        if ((mgrRaw && mgrRaw === raw) || (await isRegisteredManagerPhone(raw))) {
          return res.status(200).json({ ok: true, role: "manager", state });
        }

        // 3. 팀원 25개 방 등록 번호 확인
        if (state && Array.isArray(state.rooms)) {
          const foundRoom = state.rooms.find(r => normPhone(r.phone) === raw && r.name && r.name !== "미배정");
          if (foundRoom) {
            return res.status(200).json({
              ok: true,
              role: "agent",
              roomNo: foundRoom.roomNo,
              agentName: foundRoom.name,
              state
            });
          }
        }

        return res.status(200).json({ ok: true, role: "none" });
      }

      return res.status(400).json({ ok: false, message: "Unknown action" });
    } catch (err) {
      return res.status(500).json({ ok: false, error: String(err.message || err) });
    }
  }

  return res.status(405).json({ ok: false, message: "Method not allowed" });
};
