import { useState, useRef } from "react";

// ─── Storage ──────────────────────────────────────────────────────────────────
const KEYS = {
  customers: "cpc_customers", components: "cpc_components", tools: "cpc_tools",
  toolMap: "cpc_toolmap", challans: "cpc_challans", reservice: "cpc_reservice",
  invoices: "cpc_invoices", users: "cpc_users", toolChanges: "cpc_toolchanges",
};
function load(key) { try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : []; } catch { return []; } }
function save(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }

// ─── Seed ─────────────────────────────────────────────────────────────────────
function seedIfEmpty() {
  if (localStorage.getItem(KEYS.customers)) return;
  save(KEYS.customers, [{ id: "C001", name: "Bharat Forge Ltd" }, { id: "C002", name: "Sona BLW Precision" }]);
  save(KEYS.components, [
    { id: "K001", customerId: "C001", name: "Crankshaft Flange", targetCost: 180 },
    { id: "K002", customerId: "C001", name: "Bearing Housing", targetCost: 95 },
    { id: "K003", customerId: "C002", name: "Diff. Ring Gear", targetCost: 240 },
  ]);
  save(KEYS.tools, [
    { id: "T-BFL-001", name: "SC Drill 8mm", type: "reserviceable", unitCost: 1200, maxCycles: 5 },
    { id: "T-BFL-002", name: "Carbide Endmill 12mm", type: "reserviceable", unitCost: 1800, maxCycles: 4 },
    { id: "T-BFL-003", name: "CCMT Insert", type: "consumable", unitCost: 180, maxCycles: 1 },
    { id: "T-BFL-004", name: "PCD Reamer 20mm", type: "reserviceable", unitCost: 8500, maxCycles: 8 },
    { id: "T-BFL-005", name: "M8 Tap", type: "consumable", unitCost: 320, maxCycles: 1 },
  ]);
  save(KEYS.toolMap, [
    { componentId: "K001", toolId: "T-BFL-001" }, { componentId: "K001", toolId: "T-BFL-002" },
    { componentId: "K001", toolId: "T-BFL-003" }, { componentId: "K002", toolId: "T-BFL-003" },
    { componentId: "K002", toolId: "T-BFL-005" }, { componentId: "K003", toolId: "T-BFL-004" },
    { componentId: "K003", toolId: "T-BFL-001" }, { componentId: "K003", toolId: "T-BFL-002" },
    { componentId: "K003", toolId: "T-BFL-003" },
  ]);
  save(KEYS.invoices, [
    { id: "INV-001", customerId: "C001", month: "2025-02", amount: 142000, qty: 820 },
    { id: "INV-002", customerId: "C002", month: "2025-02", amount: 96000, qty: 400 },
  ]);
  save(KEYS.challans, [
    { id: "DC-001", customerId: "C001", month: "2025-02", date: "2025-02-05", toolId: "T-BFL-001", qty: 2, unitCost: 1200 },
    { id: "DC-002", customerId: "C001", month: "2025-02", date: "2025-02-10", toolId: "T-BFL-003", qty: 40, unitCost: 180 },
    { id: "DC-003", customerId: "C001", month: "2025-02", date: "2025-02-18", toolId: "T-BFL-002", qty: 1, unitCost: 1800 },
    { id: "DC-004", customerId: "C002", month: "2025-02", date: "2025-02-12", toolId: "T-BFL-004", qty: 1, unitCost: 8500 },
    { id: "DC-005", customerId: "C002", month: "2025-02", date: "2025-02-20", toolId: "T-BFL-001", qty: 1, unitCost: 1200 },
  ]);
  save(KEYS.reservice, [
    { id: "RS-001", toolId: "T-BFL-001", uniqueCode: "T-BFL-001-A", event: "resharpened", date: "2025-02-03", cycle: 1, note: "Good condition" },
    { id: "RS-002", toolId: "T-BFL-004", uniqueCode: "T-BFL-004-A", event: "retipped", date: "2025-02-15", cycle: 1, note: "PCD tip replaced" },
  ]);
  save(KEYS.users, [
    { id: "U001", name: "Admin", pin: "0000", role: "admin", customerId: null },
    { id: "U002", name: "Rajan Kumar", pin: "1234", role: "operator", customerId: "C001" },
    { id: "U003", name: "Suresh Patil", pin: "5678", role: "operator", customerId: "C001" },
    { id: "U004", name: "Vinod Sharma", pin: "9012", role: "operator", customerId: "C002" },
  ]);
  save(KEYS.toolChanges, [
    { id: "TC-001", userId: "U002", customerId: "C001", componentId: "K001", machineNo: "VMC-3", toolId: "T-BFL-001", uniqueCode: "T-BFL-001-A", shift: "Morning", operatorName: "Rajan Kumar", date: "2025-02-18", reason: "wear", lifeAchieved: 420, note: "Normal end of life", photo: null, status: "approved", approvedBy: "U001" },
    { id: "TC-002", userId: "U003", customerId: "C001", componentId: "K001", machineNo: "VMC-3", toolId: "T-BFL-003", uniqueCode: "T-BFL-003-A", shift: "Night", operatorName: "Suresh Patil", date: "2025-02-19", reason: "breakage", lifeAchieved: 85, note: "Sudden breakage at high feed", photo: null, status: "pending", approvedBy: null },
    { id: "TC-003", userId: "U004", customerId: "C002", componentId: "K003", machineNo: "HMC-1", toolId: "T-BFL-004", uniqueCode: "T-BFL-004-A", shift: "Afternoon", operatorName: "Vinod Sharma", date: "2025-02-20", reason: "scheduled", lifeAchieved: 800, photo: null, note: "Planned change", status: "approved", approvedBy: "U001" },
  ]);
}

// ─── Utils ────────────────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 8).toUpperCase();
const months = ["2025-01","2025-02","2025-03","2025-04","2025-05","2025-06","2025-07","2025-08","2025-09","2025-10","2025-11","2025-12","2026-01","2026-02","2026-03"];
const fmtCur = v => "Rs." + Number(v).toLocaleString("en-IN");
const fmtMonth = m => { if (!m) return ""; const [y, mo] = m.split("-"); return new Date(y, mo-1).toLocaleString("default",{month:"short",year:"numeric"}); };
function parseCSV(text) {
  const lines = text.trim().split("\n");
  const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
  return lines.slice(1).map(line => {
    const vals = line.split(",").map(v => v.trim());
    const obj = {};
    headers.forEach((h, i) => obj[h] = vals[i] || "");
    return obj;
  });
}

const REASON_META = {
  wear:      { label: "Normal Wear",  color: "#4ade80", bg: "#0d2e1a", border: "#166534", icon: "o" },
  scheduled: { label: "Scheduled",   color: "#60a5fa", bg: "#0d1e2e", border: "#1e3a5f", icon: "S" },
  breakage:  { label: "BREAKAGE",    color: "#f87171", bg: "#2e0d0d", border: "#7f1d1d", icon: "!" },
};
const SHIFTS = ["Morning", "Afternoon", "Night"];

// ══════════════════════════════════════════════════════════════════════════════
// ROOT
// ══════════════════════════════════════════════════════════════════════════════
export default function App() {
  seedIfEmpty();
  const [currentUser, setCurrentUser] = useState(null);
  const [tab, setTab] = useState("dashboard");

  const [customers,   setCustomers]   = useState(() => load(KEYS.customers));
  const [components,  setComponents]  = useState(() => load(KEYS.components));
  const [tools,       setTools]       = useState(() => load(KEYS.tools));
  const [toolMap,     setToolMap]     = useState(() => load(KEYS.toolMap));
  const [challans,    setChallans]    = useState(() => load(KEYS.challans));
  const [reservice,   setReservice]   = useState(() => load(KEYS.reservice));
  const [invoices,    setInvoices]    = useState(() => load(KEYS.invoices));
  const [users,       setUsers]       = useState(() => load(KEYS.users));
  const [toolChanges, setToolChanges] = useState(() => load(KEYS.toolChanges));

  const persist = (key, setter, val) => { setter(val); save(key, val); };
  const ctx = {
    customers, components, tools, toolMap, challans, reservice, invoices, users, toolChanges, currentUser,
    setCustomers:   v => persist(KEYS.customers,   setCustomers,   v),
    setComponents:  v => persist(KEYS.components,  setComponents,  v),
    setTools:       v => persist(KEYS.tools,       setTools,       v),
    setToolMap:     v => persist(KEYS.toolMap,     setToolMap,     v),
    setChallans:    v => persist(KEYS.challans,    setChallans,    v),
    setReservice:   v => persist(KEYS.reservice,   setReservice,   v),
    setInvoices:    v => persist(KEYS.invoices,    setInvoices,    v),
    setUsers:       v => persist(KEYS.users,       setUsers,       v),
    setToolChanges: v => persist(KEYS.toolChanges, setToolChanges, v),
  };

  if (!currentUser) return <LoginScreen users={users} onLogin={u => { setCurrentUser(u); setTab(u.role === "operator" ? "toolchange" : "dashboard"); }} />;

  const isAdmin = currentUser.role === "admin";
  const allTabs = [
    { id: "dashboard",  icon: "H", label: "Home",     adminOnly: true  },
    { id: "toolchange", icon: "C", label: "Log",      adminOnly: false },
    { id: "challans",   icon: "D", label: "Challans", adminOnly: true  },
    { id: "tools",      icon: "T", label: "Tools",    adminOnly: true  },
    { id: "masters",    icon: "M", label: "Masters",  adminOnly: true  },
    { id: "reports",    icon: "R", label: "Reports",  adminOnly: true  },
  ].filter(t => isAdmin || !t.adminOnly);

  const pendingCount = toolChanges.filter(t => t.status === "pending").length;

  return (
    <div style={{ fontFamily: "'DM Mono','Courier New',monospace", background: "#0d0f14", minHeight: "100vh", color: "#e8e0d0", maxWidth: 480, margin: "0 auto", paddingBottom: 80 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Bebas+Neue&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{display:none}
        .card{background:#161920;border:1px solid #252830;border-radius:12px;padding:16px;margin-bottom:12px}
        .tag{display:inline-block;padding:2px 8px;border-radius:4px;font-size:11px;letter-spacing:.05em}
        .tag-green{background:#0d2e1a;color:#4ade80;border:1px solid #166534}
        .tag-amber{background:#2e1f0d;color:#fbbf24;border:1px solid #92400e}
        .tag-red{background:#2e0d0d;color:#f87171;border:1px solid #7f1d1d}
        .tag-blue{background:#0d1e2e;color:#60a5fa;border:1px solid #1e3a5f}
        .tag-purple{background:#1a0d2e;color:#c084fc;border:1px solid #6b21a8}
        .inp{background:#0f1115;border:1px solid #252830;border-radius:8px;padding:10px 12px;color:#e8e0d0;font-family:'DM Mono',monospace;font-size:13px;width:100%;outline:none}
        .inp:focus{border-color:#e8a020}
        .btn{border:none;border-radius:8px;padding:10px 18px;font-family:'DM Mono',monospace;font-size:13px;cursor:pointer;font-weight:500;letter-spacing:.04em}
        .btn-primary{background:#e8a020;color:#0d0f14}
        .btn-ghost{background:#1e2128;color:#a0a8b8;border:1px solid #252830}
        .btn-danger{background:#2e0d0d;color:#f87171;border:1px solid #7f1d1d}
        .btn-green{background:#0d2e1a;color:#4ade80;border:1px solid #166534}
        .divider{height:1px;background:#1e2128;margin:12px 0}
        .metric-val{font-family:'Bebas Neue',sans-serif;font-size:28px;letter-spacing:.04em;line-height:1}
        .progress-bar{height:6px;background:#1e2128;border-radius:3px;overflow:hidden}
        .progress-fill{height:100%;border-radius:3px;transition:width .4s}
        .list-item{padding:12px;background:#0f1115;border:1px solid #1e2128;border-radius:8px;margin-bottom:8px}
        .modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:100;display:flex;align-items:flex-end}
        .modal{background:#161920;border-top:1px solid #252830;border-radius:20px 20px 0 0;padding:24px 16px 40px;width:100%;max-height:88vh;overflow-y:auto}
        .modal-title{font-family:'Bebas Neue',sans-serif;font-size:22px;letter-spacing:.06em;color:#e8a020;margin-bottom:16px}
        label{font-size:11px;color:#6b7280;letter-spacing:.1em;text-transform:uppercase;display:block;margin-bottom:4px;margin-top:10px}
        .section-title{font-family:'Bebas Neue',sans-serif;font-size:20px;letter-spacing:.08em;color:#e8a020;margin-bottom:14px}
        select.inp option{background:#161920}
        .tab-btn{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:none;color:#6b7280;cursor:pointer;padding:8px 0;font-size:10px;font-family:'DM Mono',monospace;letter-spacing:.06em;transition:color .2s;position:relative}
        .tab-btn.active{color:#e8a020}
        .badge-dot{position:absolute;top:2px;right:calc(50% - 16px);background:#ef4444;color:#fff;border-radius:10px;font-size:9px;min-width:16px;height:16px;display:flex;align-items:center;justify-content:center;padding:0 3px}
        .shift-btn{flex:1;padding:10px 4px;border:1px solid #252830;border-radius:8px;background:#0f1115;color:#a0a8b8;font-family:'DM Mono',monospace;font-size:12px;cursor:pointer;text-align:center;transition:all .2s}
        .shift-btn.active{background:#e8a020;color:#0d0f14;border-color:#e8a020}
        .reason-btn{flex:1;padding:8px 4px;border-radius:8px;font-family:'DM Mono',monospace;font-size:11px;cursor:pointer;text-align:center;border:1px solid #252830;background:#0f1115;color:#a0a8b8;transition:all .2s}
        .pin-key{width:80px;height:64px;background:#161920;border:1px solid #252830;border-radius:14px;font-family:'Bebas Neue',sans-serif;font-size:26px;color:#e8e0d0;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s}
        .pin-key:active{background:#2a2d35}
        @keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
      `}</style>

      {/* Header */}
      <div style={{ padding:"20px 16px 12px", borderBottom:"1px solid #1e2128", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div>
          <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:26, letterSpacing:".1em", color:"#e8a020" }}>CPC TOOL MGR</div>
          <div style={{ fontSize:10, color:"#6b7280", letterSpacing:".14em" }}>COST PER COMPONENT</div>
        </div>
        <div style={{ textAlign:"right" }}>
          <div style={{ fontSize:11, color:"#e8a020" }}>{currentUser.name}</div>
          <div style={{ fontSize:10, color:"#6b7280" }}>{currentUser.role.toUpperCase()}</div>
          <button onClick={() => setCurrentUser(null)} style={{ background:"none", border:"none", color:"#6b7280", fontSize:10, cursor:"pointer", fontFamily:"'DM Mono',monospace" }}>[ logout ]</button>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding:"16px" }}>
        {tab === "dashboard"  && <Dashboard ctx={ctx} />}
        {tab === "toolchange" && <ToolChangeLog ctx={ctx} />}
        {tab === "challans"   && <Challans ctx={ctx} />}
        {tab === "tools"      && <ToolTracker ctx={ctx} />}
        {tab === "masters"    && <Masters ctx={ctx} />}
        {tab === "reports"    && <Reports ctx={ctx} />}
      </div>

      {/* Bottom Nav */}
      <div style={{ position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:480, background:"#0d0f14", borderTop:"1px solid #1e2128", display:"flex", padding:"6px 0 10px", zIndex:50 }}>
        {allTabs.map(t => (
          <button key={t.id} className={`tab-btn ${tab===t.id?"active":""}`} onClick={() => setTab(t.id)}>
            <span style={{ fontSize:16, fontFamily:"'Bebas Neue',sans-serif", letterSpacing:".06em" }}>{t.icon}</span>
            {t.id === "toolchange" && pendingCount > 0 && isAdmin && <span className="badge-dot">{pendingCount}</span>}
            <span>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// LOGIN
// ══════════════════════════════════════════════════════════════════════════════
function LoginScreen({ users, onLogin }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [shaking, setShaking] = useState(false);

  const press = v => {
    if (pin.length >= 4) return;
    const next = pin + v;
    setPin(next);
    if (next.length === 4) {
      const user = users.find(u => u.pin === next);
      if (user) { onLogin(user); }
      else {
        setShaking(true); setError("Wrong PIN");
        setTimeout(() => { setPin(""); setShaking(false); setError(""); }, 800);
      }
    }
  };

  return (
    <div style={{ fontFamily:"'DM Mono','Courier New',monospace", background:"#0d0f14", minHeight:"100vh", color:"#e8e0d0", maxWidth:480, margin:"0 auto", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:32 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Bebas+Neue&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        .pin-key{width:80px;height:64px;background:#161920;border:1px solid #252830;border-radius:14px;font-family:'Bebas Neue',sans-serif;font-size:26px;color:#e8e0d0;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s}
        .pin-key:active{background:#2a2d35}
        @keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
      `}</style>
      <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:36, letterSpacing:".12em", color:"#e8a020", marginBottom:6 }}>CPC TOOL MGR</div>
      <div style={{ fontSize:11, color:"#6b7280", letterSpacing:".18em", marginBottom:48 }}>ENTER YOUR PIN</div>

      <div style={{ display:"flex", gap:16, marginBottom:12, animation: shaking ? "shake 0.4s" : "none" }}>
        {[0,1,2,3].map(i => (
          <div key={i} style={{ width:16, height:16, borderRadius:"50%", border:"2px solid #e8a020", background: i < pin.length ? "#e8a020" : "transparent", transition:"background .15s" }} />
        ))}
      </div>
      <div style={{ height:20, marginBottom:12, fontSize:12, color:"#f87171" }}>{error}</div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,80px)", gap:12 }}>
        {[1,2,3,4,5,6,7,8,9].map(n => <button key={n} className="pin-key" onClick={() => press(String(n))}>{n}</button>)}
        <div />
        <button className="pin-key" onClick={() => press("0")}>0</button>
        <button className="pin-key" onClick={() => setPin(p => p.slice(0,-1))} style={{ fontSize:18 }}>back</button>
      </div>
      <div style={{ marginTop:40, fontSize:11, color:"#6b7280", textAlign:"center", lineHeight:2 }}>
        Demo PINs:<br/>
        <span style={{ color:"#e8a020" }}>0000</span> Admin &nbsp;·&nbsp;
        <span style={{ color:"#e8a020" }}>1234</span> Rajan (BFL)<br/>
        <span style={{ color:"#e8a020" }}>5678</span> Suresh (BFL) &nbsp;·&nbsp;
        <span style={{ color:"#e8a020" }}>9012</span> Vinod (Sona)
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TOOL CHANGE LOG
// ══════════════════════════════════════════════════════════════════════════════
function ToolChangeLog({ ctx }) {
  const { customers, components, tools, toolMap, toolChanges, setToolChanges, currentUser, users } = ctx;
  const isAdmin = currentUser.role === "admin";

  const visibleChanges = isAdmin
    ? [...toolChanges].sort((a,b) => b.date.localeCompare(a.date))
    : toolChanges.filter(tc => tc.customerId === currentUser.customerId).sort((a,b) => b.date.localeCompare(a.date));

  const [showAdd, setShowAdd]     = useState(false);
  const [viewEntry, setViewEntry] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [form, setForm] = useState({
    componentId:"", machineNo:"", toolId:"", uniqueCode:"",
    shift:"Morning", operatorName: currentUser.name,
    date: new Date().toISOString().slice(0,10),
    reason:"wear", lifeAchieved:"", note:"", photo: null,
  });
  const photoRef = useRef();

  const myComponents = isAdmin ? components : components.filter(c => c.customerId === currentUser.customerId);
  const mappedTools  = form.componentId
    ? toolMap.filter(m => m.componentId === form.componentId).map(m => tools.find(t => t.id === m.toolId)).filter(Boolean)
    : tools;

  const handlePhoto = e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = ev => setForm(p => ({ ...p, photo: ev.target.result }));
    r.readAsDataURL(f);
  };

  const submit = () => {
    if (!form.componentId || !form.toolId || !form.uniqueCode || !form.date) return;
    const comp = components.find(c => c.id === form.componentId);
    setToolChanges([{
      id: "TC-" + uid(),
      userId: currentUser.id,
      customerId: isAdmin ? (comp?.customerId || "") : currentUser.customerId,
      componentId: form.componentId, machineNo: form.machineNo,
      toolId: form.toolId, uniqueCode: form.uniqueCode,
      shift: form.shift, operatorName: form.operatorName,
      date: form.date, reason: form.reason,
      lifeAchieved: +form.lifeAchieved || 0,
      note: form.note, photo: form.photo,
      status: "pending", approvedBy: null,
    }, ...toolChanges]);
    setShowAdd(false);
    setForm({ componentId:"", machineNo:"", toolId:"", uniqueCode:"", shift:"Morning", operatorName:currentUser.name, date:new Date().toISOString().slice(0,10), reason:"wear", lifeAchieved:"", note:"", photo:null });
  };

  const approve = id => { setToolChanges(toolChanges.map(tc => tc.id===id ? {...tc, status:"approved", approvedBy:currentUser.id} : tc)); setViewEntry(null); };
  const reject  = id => { setToolChanges(toolChanges.map(tc => tc.id===id ? {...tc, status:"rejected", approvedBy:currentUser.id} : tc)); setViewEntry(null); };

  const filtered    = filterStatus==="all" ? visibleChanges : visibleChanges.filter(tc => tc.status===filterStatus);
  const pendingCount = toolChanges.filter(tc => tc.status==="pending").length;

  const custName = id => customers.find(c=>c.id===id)?.name||id;
  const compName = id => components.find(c=>c.id===id)?.name||id;
  const toolName = id => tools.find(t=>t.id===id)?.name||id;
  const userName = id => users.find(u=>u.id===id)?.name||id;

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <div className="section-title" style={{ marginBottom:0 }}>TOOL CHANGE LOG</div>
        <button className="btn btn-primary" style={{ fontSize:12, padding:"7px 14px" }} onClick={() => setShowAdd(true)}>+ Log Change</button>
      </div>

      {isAdmin && pendingCount > 0 && (
        <div style={{ background:"#2e1f0d", border:"1px solid #92400e", borderRadius:10, padding:"10px 14px", marginBottom:14, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span style={{ fontSize:12, color:"#fbbf24" }}>! {pendingCount} entr{pendingCount>1?"ies":"y"} pending review</span>
          <button onClick={() => setFilterStatus("pending")} style={{ background:"none", border:"none", color:"#e8a020", fontSize:12, cursor:"pointer", fontFamily:"'DM Mono',monospace" }}>View</button>
        </div>
      )}

      {/* Status filter pills */}
      <div style={{ display:"flex", gap:6, marginBottom:14 }}>
        {["all","pending","approved","rejected"].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)} style={{ background:filterStatus===s?"#e8a020":"#1e2128", color:filterStatus===s?"#0d0f14":"#a0a8b8", border:"none", borderRadius:6, padding:"5px 10px", fontSize:11, fontFamily:"'DM Mono',monospace", cursor:"pointer", textTransform:"uppercase", letterSpacing:".06em" }}>
            {s}{s==="pending"&&pendingCount>0?` (${pendingCount})`:""}
          </button>
        ))}
      </div>

      {filtered.length===0 && <div style={{ color:"#6b7280", textAlign:"center", marginTop:32, fontSize:13 }}>No entries found</div>}
      {filtered.map(tc => {
        const rm = REASON_META[tc.reason] || REASON_META.wear;
        return (
          <div key={tc.id} className="list-item" style={{ borderColor:tc.reason==="breakage"?"#7f1d1d":"#1e2128", cursor:"pointer" }} onClick={() => setViewEntry(tc)}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
              <div style={{ fontSize:11, color:"#6b7280" }}>{tc.id} · {tc.date} · {tc.shift}</div>
              <span className={`tag ${tc.status==="approved"?"tag-green":tc.status==="rejected"?"tag-red":"tag-amber"}`}>{tc.status}</span>
            </div>
            <div style={{ fontSize:13, fontWeight:500, marginBottom:4 }}>{toolName(tc.toolId)}</div>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:11 }}>
              <span style={{ color:"#a0a8b8" }}>{compName(tc.componentId)} · {tc.machineNo}</span>
              <span style={{ color:rm.color }}>{rm.label}</span>
            </div>
            <div style={{ fontSize:11, color:"#6b7280", marginTop:3 }}>{tc.operatorName} · Life: {tc.lifeAchieved} pcs</div>
          </div>
        );
      })}

      {/* Add Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">LOG TOOL CHANGE</div>

            <label>Component / Job</label>
            <select className="inp" value={form.componentId} onChange={e => setForm({...form, componentId:e.target.value, toolId:""})}>
              <option value="">Select component...</option>
              {myComponents.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>

            <label>Machine No.</label>
            <input className="inp" placeholder="e.g. VMC-3" value={form.machineNo} onChange={e => setForm({...form, machineNo:e.target.value})} />

            <label>Tool</label>
            <select className="inp" value={form.toolId} onChange={e => setForm({...form, toolId:e.target.value})}>
              <option value="">Select tool...</option>
              {mappedTools.map(t => <option key={t.id} value={t.id}>{t.name} ({t.id})</option>)}
            </select>

            <label>Unique Tool Code</label>
            <input className="inp" placeholder="e.g. T-BFL-001-A" value={form.uniqueCode} onChange={e => setForm({...form, uniqueCode:e.target.value})} />

            <label>Shift</label>
            <div style={{ display:"flex", gap:6, marginTop:4 }}>
              {SHIFTS.map(s => <button key={s} className={`shift-btn ${form.shift===s?"active":""}`} onClick={() => setForm({...form, shift:s})}>{s}</button>)}
            </div>

            <label>Operator Name</label>
            <input className="inp" value={form.operatorName} onChange={e => setForm({...form, operatorName:e.target.value})} />

            <label>Date</label>
            <input className="inp" type="date" value={form.date} onChange={e => setForm({...form, date:e.target.value})} />

            <label>Reason for Change</label>
            <div style={{ display:"flex", gap:6, marginTop:4 }}>
              {Object.entries(REASON_META).map(([key, rm]) => (
                <button key={key} className="reason-btn"
                  onClick={() => setForm({...form, reason:key})}
                  style={{ borderColor:form.reason===key?rm.color:"#252830", background:form.reason===key?rm.bg:"#0f1115", color:form.reason===key?rm.color:"#6b7280" }}>
                  {key.charAt(0).toUpperCase()+key.slice(1)}
                </button>
              ))}
            </div>

            {form.reason === "breakage" && (
              <div style={{ background:"#2e0d0d", border:"1px solid #7f1d1d", borderRadius:8, padding:"8px 12px", marginTop:8, fontSize:12, color:"#f87171" }}>
                ! Breakage flagged as loss event - admin will be notified
              </div>
            )}

            <label>Tool Life Achieved (components made)</label>
            <input className="inp" type="number" placeholder="e.g. 420" value={form.lifeAchieved} onChange={e => setForm({...form, lifeAchieved:e.target.value})} />

            <label>Notes</label>
            <input className="inp" placeholder="Any observations..." value={form.note} onChange={e => setForm({...form, note:e.target.value})} />

            <label>Photo of Worn Tool (optional)</label>
            <input ref={photoRef} type="file" accept="image/*" capture="environment" style={{ display:"none" }} onChange={handlePhoto} />
            <button className="btn btn-ghost" style={{ width:"100%", marginTop:4 }} onClick={() => photoRef.current.click()}>
              {form.photo ? "Photo attached (tap to change)" : "Take / Upload Photo"}
            </button>
            {form.photo && <img src={form.photo} alt="worn tool" style={{ width:"100%", borderRadius:8, marginTop:8, maxHeight:160, objectFit:"cover" }} />}

            <div style={{ display:"flex", gap:8, marginTop:16 }}>
              <button className="btn btn-ghost" style={{ flex:1 }} onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex:1 }} onClick={submit}>Submit</button>
            </div>
          </div>
        </div>
      )}

      {/* View / Approve Modal */}
      {viewEntry && (
        <div className="modal-overlay" onClick={() => setViewEntry(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
              <div className="modal-title" style={{ marginBottom:0 }}>ENTRY DETAIL</div>
              <span className={`tag ${viewEntry.status==="approved"?"tag-green":viewEntry.status==="rejected"?"tag-red":"tag-amber"}`}>{viewEntry.status}</span>
            </div>

            {viewEntry.reason === "breakage" && (
              <div style={{ background:"#2e0d0d", border:"1px solid #7f1d1d", borderRadius:8, padding:"8px 12px", marginBottom:12, fontSize:12, color:"#f87171" }}>
                ! BREAKAGE EVENT — Tool failed before expected end of life
              </div>
            )}

            {[
              ["Entry ID",    viewEntry.id],
              ["Date",        viewEntry.date],
              ["Shift",       viewEntry.shift],
              ["Customer",    custName(viewEntry.customerId)],
              ["Component",   compName(viewEntry.componentId)],
              ["Machine",     viewEntry.machineNo],
              ["Tool",        toolName(viewEntry.toolId)],
              ["Unique Code", viewEntry.uniqueCode],
              ["Operator",    viewEntry.operatorName],
              ["Reason",      REASON_META[viewEntry.reason]?.label || viewEntry.reason],
              ["Life Achieved", `${viewEntry.lifeAchieved} pcs`],
              ["Submitted by",  userName(viewEntry.userId)],
              viewEntry.approvedBy ? ["Reviewed by", userName(viewEntry.approvedBy)] : null,
            ].filter(Boolean).map(([l,v]) => (
              <div key={l} style={{ display:"flex", justifyContent:"space-between", padding:"7px 0", borderBottom:"1px solid #1e2128", fontSize:12 }}>
                <span style={{ color:"#6b7280" }}>{l}</span>
                <span style={{ color:"#e8e0d0", textAlign:"right", maxWidth:"60%" }}>{v}</span>
              </div>
            ))}

            {viewEntry.note && <div style={{ marginTop:10, fontSize:12, color:"#a0a8b8" }}>Note: {viewEntry.note}</div>}
            {viewEntry.photo && <img src={viewEntry.photo} alt="tool" style={{ width:"100%", borderRadius:8, marginTop:12, maxHeight:200, objectFit:"cover" }} />}

            {isAdmin && viewEntry.status === "pending" && (
              <div style={{ display:"flex", gap:8, marginTop:16 }}>
                <button className="btn btn-danger" style={{ flex:1 }} onClick={() => reject(viewEntry.id)}>Reject</button>
                <button className="btn btn-green" style={{ flex:1 }} onClick={() => approve(viewEntry.id)}>Approve</button>
              </div>
            )}
            <button className="btn btn-ghost" style={{ width:"100%", marginTop:10 }} onClick={() => setViewEntry(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════════════════════════════════════
function Dashboard({ ctx }) {
  const { customers, challans, invoices, tools, reservice, toolChanges } = ctx;
  const currentMonth = "2025-02";

  const monthChallans    = challans.filter(c => c.month === currentMonth);
  const totalConsumption = monthChallans.reduce((s,c) => s + c.qty*c.unitCost, 0);
  const totalInvoice     = invoices.filter(i => i.month === currentMonth).reduce((s,i) => s + i.amount, 0);
  const grossProfit      = totalInvoice - totalConsumption;
  const gpPct            = totalInvoice > 0 ? ((grossProfit/totalInvoice)*100).toFixed(1) : 0;
  const gpColor          = gpPct >= 30 ? "#4ade80" : gpPct >= 15 ? "#fbbf24" : "#f87171";

  const custGP = customers.map(c => {
    const inv  = invoices.filter(i => i.customerId===c.id && i.month===currentMonth).reduce((s,i)=>s+i.amount,0);
    const cons = challans.filter(ch => ch.customerId===c.id && ch.month===currentMonth).reduce((s,ch)=>s+ch.qty*ch.unitCost,0);
    return { ...c, inv, cons, gp:inv-cons, gpPct: inv>0?(((inv-cons)/inv)*100).toFixed(1):0 };
  });

  const alerts = tools.filter(t=>t.type==="reserviceable").map(t => {
    const cycles = reservice.filter(r=>r.toolId===t.id).length;
    return { ...t, cycles, pct: Math.min(100, Math.round((cycles/t.maxCycles)*100)) };
  }).filter(t => t.pct >= 60).sort((a,b) => b.pct-a.pct).slice(0,3);

  const todayStr  = new Date().toISOString().slice(0,10);
  const todayLogs = toolChanges.filter(tc => tc.date === todayStr).length;
  const pending   = toolChanges.filter(tc => tc.status === "pending").length;
  const breakages = toolChanges.filter(tc => tc.reason === "breakage").length;

  return (
    <div>
      <div className="section-title">OVERVIEW — {fmtMonth(currentMonth)}</div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:14 }}>
        {[["Today Logs", todayLogs, "#60a5fa"],["Pending", pending, "#fbbf24"],["Breakages", breakages, "#f87171"]].map(([l,v,c])=>(
          <div key={l} className="card" style={{ padding:12, textAlign:"center" }}>
            <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:30, color:c }}>{v}</div>
            <div style={{ fontSize:10, color:"#6b7280", letterSpacing:".08em" }}>{l}</div>
          </div>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
        <div className="card"><div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:22, color:"#60a5fa" }}>{fmtCur(totalInvoice)}</div><div style={{ fontSize:10, color:"#6b7280", letterSpacing:".1em" }}>INVOICE</div></div>
        <div className="card"><div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:22, color:"#f87171" }}>{fmtCur(totalConsumption)}</div><div style={{ fontSize:10, color:"#6b7280", letterSpacing:".1em" }}>CONSUMPTION</div></div>
        <div className="card" style={{ gridColumn:"1/-1", background:grossProfit>=0?"#0d2e1a":"#2e0d0d", borderColor:grossProfit>=0?"#166534":"#7f1d1d" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div><div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:30, color:gpColor }}>{fmtCur(grossProfit)}</div><div style={{ fontSize:10, color:"#6b7280", letterSpacing:".1em" }}>GROSS PROFIT</div></div>
            <div style={{ textAlign:"right" }}><div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:40, color:gpColor }}>{gpPct}%</div><div style={{ fontSize:10, color:"#6b7280" }}>MARGIN</div></div>
          </div>
        </div>
      </div>

      <div className="section-title" style={{ fontSize:16 }}>BY CUSTOMER</div>
      {custGP.map(c => (
        <div key={c.id} className="card">
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
            <div style={{ fontSize:13, fontWeight:500 }}>{c.name}</div>
            <span className={`tag ${c.gpPct>=30?"tag-green":c.gpPct>=15?"tag-amber":"tag-red"}`}>{c.gpPct}% GP</span>
          </div>
          <div style={{ display:"flex", gap:16, fontSize:12, color:"#a0a8b8", marginBottom:8 }}>
            <span>Inv: <strong style={{ color:"#e8e0d0" }}>{fmtCur(c.inv)}</strong></span>
            <span>Cons: <strong style={{ color:"#f87171" }}>{fmtCur(c.cons)}</strong></span>
          </div>
          <div className="progress-bar"><div className="progress-fill" style={{ width:`${Math.max(0,100-c.gpPct)}%`, background:c.gpPct>=30?"#4ade80":c.gpPct>=15?"#fbbf24":"#f87171" }}/></div>
        </div>
      ))}

      {alerts.length > 0 && (
        <>
          <div className="section-title" style={{ fontSize:16, marginTop:8, color:"#fbbf24" }}>TOOL CYCLE ALERTS</div>
          {alerts.map(t => (
            <div key={t.id} className="card" style={{ borderColor:t.pct>=90?"#7f1d1d":"#92400e" }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                <div style={{ fontSize:12 }}>{t.name}</div>
                <span className={`tag ${t.pct>=90?"tag-red":"tag-amber"}`}>{t.cycles}/{t.maxCycles} cycles</span>
              </div>
              <div className="progress-bar"><div className="progress-fill" style={{ width:`${t.pct}%`, background:t.pct>=90?"#ef4444":"#f59e0b" }}/></div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// CHALLANS
// ══════════════════════════════════════════════════════════════════════════════
function Challans({ ctx }) {
  const { customers, tools, challans, setChallans } = ctx;
  const [showAdd, setShowAdd]         = useState(false);
  const [showImport, setShowImport]   = useState(false);
  const [filterMonth, setFilterMonth] = useState("2025-02");
  const [filterCust, setFilterCust]   = useState("ALL");
  const [form, setForm] = useState({ customerId:"", month:"2025-02", date:"", toolId:"", qty:"", unitCost:"" });
  const [importText, setImportText]   = useState("");
  const [importResult, setImportResult] = useState(null);
  const fileRef = useRef();

  const filtered = challans.filter(c => (!filterMonth||c.month===filterMonth)&&(filterCust==="ALL"||c.customerId===filterCust));
  const totalVal = filtered.reduce((s,c)=>s+c.qty*c.unitCost,0);

  const addChallan = () => {
    if (!form.customerId||!form.toolId||!form.qty||!form.unitCost) return;
    setChallans([...challans,{id:"DC-"+uid(),...form,qty:+form.qty,unitCost:+form.unitCost}]);
    setShowAdd(false); setForm({customerId:"",month:"2025-02",date:"",toolId:"",qty:"",unitCost:""});
  };
  const runImport = () => {
    try {
      const rows = parseCSV(importText);
      const mapped = rows.map(r=>({id:"DC-"+uid(),customerId:r["customer_id"]||"",month:r["month"]||"",date:r["date"]||"",toolId:r["tool_id"]||"",qty:+(r["qty"]||0),unitCost:+(r["unit_cost"]||0)})).filter(r=>r.customerId&&r.toolId&&r.qty>0);
      setChallans([...challans,...mapped]); setImportResult({ok:mapped.length,fail:rows.length-mapped.length});
    } catch { setImportResult({ok:0,fail:-1}); }
  };

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <div className="section-title" style={{ marginBottom:0 }}>CHALLANS</div>
        <div style={{ display:"flex", gap:6 }}>
          <button className="btn btn-ghost" style={{ fontSize:12, padding:"7px 12px" }} onClick={()=>setShowImport(true)}>Import</button>
          <button className="btn btn-primary" style={{ fontSize:12, padding:"7px 12px" }} onClick={()=>setShowAdd(true)}>+ Add</button>
        </div>
      </div>
      <div style={{ display:"flex", gap:8, marginBottom:12 }}>
        <select className="inp" value={filterMonth} onChange={e=>setFilterMonth(e.target.value)}>
          <option value="">All Months</option>{months.map(m=><option key={m} value={m}>{fmtMonth(m)}</option>)}
        </select>
        <select className="inp" value={filterCust} onChange={e=>setFilterCust(e.target.value)}>
          <option value="ALL">All Customers</option>{customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div className="card" style={{ background:"#0f1115", marginBottom:14 }}>
        <div style={{ display:"flex", justifyContent:"space-between" }}>
          <div><div style={{ fontSize:11, color:"#6b7280", letterSpacing:".1em" }}>TOTAL VALUE</div><div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:28, color:"#f87171" }}>{fmtCur(totalVal)}</div></div>
          <div style={{ textAlign:"right" }}><div style={{ fontSize:11, color:"#6b7280", letterSpacing:".1em" }}>ENTRIES</div><div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:28 }}>{filtered.length}</div></div>
        </div>
      </div>
      {filtered.length===0 && <div style={{ color:"#6b7280", textAlign:"center", marginTop:32, fontSize:13 }}>No challans found</div>}
      {filtered.map(c=>{
        const tool=tools.find(t=>t.id===c.toolId); const cust=customers.find(cu=>cu.id===c.customerId);
        return (
          <div key={c.id} className="list-item">
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
              <div style={{ fontSize:12, color:"#e8a020" }}>{c.id}</div>
              <div style={{ fontSize:12, color:"#4ade80" }}>{fmtCur(c.qty*c.unitCost)}</div>
            </div>
            <div style={{ fontSize:13, marginBottom:4 }}>{tool?.name||c.toolId}</div>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:"#6b7280" }}>
              <span>{cust?.name||c.customerId} · {c.date}</span>
              <span>Qty {c.qty} x {fmtCur(c.unitCost)}</span>
            </div>
            <div style={{ marginTop:8, display:"flex", justifyContent:"flex-end" }}>
              <button className="btn btn-danger" style={{ fontSize:11, padding:"4px 10px" }} onClick={()=>setChallans(challans.filter(x=>x.id!==c.id))}>Delete</button>
            </div>
          </div>
        );
      })}

      {showAdd && (
        <div className="modal-overlay" onClick={()=>setShowAdd(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-title">ADD CHALLAN</div>
            <label>Customer</label><select className="inp" value={form.customerId} onChange={e=>setForm({...form,customerId:e.target.value})}><option value="">Select...</option>{customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
            <label>Month</label><select className="inp" value={form.month} onChange={e=>setForm({...form,month:e.target.value})}>{months.map(m=><option key={m} value={m}>{fmtMonth(m)}</option>)}</select>
            <label>Date</label><input className="inp" type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} />
            <label>Tool</label><select className="inp" value={form.toolId} onChange={e=>{const t=tools.find(t=>t.id===e.target.value);setForm({...form,toolId:e.target.value,unitCost:t?t.unitCost:""});}}><option value="">Select...</option>{tools.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select>
            <label>Qty</label><input className="inp" type="number" value={form.qty} onChange={e=>setForm({...form,qty:e.target.value})} />
            <label>Unit Cost</label><input className="inp" type="number" value={form.unitCost} onChange={e=>setForm({...form,unitCost:e.target.value})} />
            <div style={{ display:"flex", gap:8, marginTop:16 }}>
              <button className="btn btn-ghost" style={{ flex:1 }} onClick={()=>setShowAdd(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex:1 }} onClick={addChallan}>Save</button>
            </div>
          </div>
        </div>
      )}
      {showImport && (
        <div className="modal-overlay" onClick={()=>setShowImport(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-title">IMPORT CSV</div>
            <div style={{ fontSize:12, color:"#6b7280", marginBottom:12, lineHeight:1.6 }}>Required columns:<br/><span style={{ color:"#e8a020" }}>customer_id, month, date, tool_id, qty, unit_cost</span></div>
            <input ref={fileRef} type="file" accept=".csv" style={{ display:"none" }} onChange={e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=ev=>setImportText(ev.target.result);r.readAsText(f);}} />
            <button className="btn btn-ghost" style={{ width:"100%", marginBottom:10 }} onClick={()=>fileRef.current.click()}>Choose CSV File</button>
            {importText && <div style={{ background:"#0f1115", border:"1px solid #252830", borderRadius:8, padding:10, fontSize:11, color:"#a0a8b8", maxHeight:100, overflow:"auto", marginBottom:10 }}>{importText.slice(0,400)}</div>}
            {importResult && <div className={`tag ${importResult.ok>0?"tag-green":"tag-red"}`} style={{ marginBottom:10, display:"block" }}>{importResult.fail===-1?"Parse error":`${importResult.ok} imported, ${importResult.fail} skipped`}</div>}
            <div style={{ display:"flex", gap:8 }}>
              <button className="btn btn-ghost" style={{ flex:1 }} onClick={()=>{setShowImport(false);setImportResult(null);setImportText("");}}>Close</button>
              {importText && <button className="btn btn-primary" style={{ flex:1 }} onClick={runImport}>Import</button>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TOOL TRACKER
// ══════════════════════════════════════════════════════════════════════════════
function ToolTracker({ ctx }) {
  const { tools, reservice, setReservice } = ctx;
  const [selected, setSelected] = useState(null);
  const [showEvent, setShowEvent] = useState(false);
  const [form, setForm] = useState({ uniqueCode:"", event:"resharpened", date:"", note:"" });

  const toolCycles = id => reservice.filter(r => r.toolId===id);
  const addEvent = () => {
    if (!form.uniqueCode||!form.date) return;
    const cycles = toolCycles(selected.id);
    setReservice([...reservice,{id:"RS-"+uid(),toolId:selected.id,uniqueCode:form.uniqueCode,event:form.event,date:form.date,cycle:cycles.filter(c=>c.uniqueCode===form.uniqueCode).length+1,note:form.note}]);
    setShowEvent(false); setForm({uniqueCode:"",event:"resharpened",date:"",note:""});
  };

  return (
    <div>
      <div className="section-title">TOOL LIFE TRACKER</div>
      <div style={{ fontSize:11, color:"#6b7280", letterSpacing:".1em", marginBottom:10 }}>RESERVICEABLE</div>
      {tools.filter(t=>t.type==="reserviceable").map(t => {
        const cycles=toolCycles(t.id); const total=cycles.length;
        const pct=Math.min(100,Math.round((total/t.maxCycles)*100));
        const barColor=pct>=90?"#ef4444":pct>=60?"#f59e0b":"#4ade80";
        const codes=[...new Set(cycles.map(c=>c.uniqueCode))];
        return (
          <div key={t.id} className="card" style={{ cursor:"pointer", borderColor:selected?.id===t.id?"#e8a020":"#252830" }} onClick={()=>setSelected(selected?.id===t.id?null:t)}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
              <div><div style={{ fontSize:13, fontWeight:500 }}>{t.name}</div><div style={{ fontSize:11, color:"#6b7280" }}>{t.id}</div></div>
              <div style={{ textAlign:"right" }}><span className={`tag ${pct>=90?"tag-red":pct>=60?"tag-amber":"tag-green"}`}>{total}/{t.maxCycles}</span><div style={{ fontSize:10, color:"#6b7280", marginTop:4 }}>cycles</div></div>
            </div>
            <div className="progress-bar"><div className="progress-fill" style={{ width:`${pct}%`, background:barColor }}/></div>
            <div style={{ marginTop:6, fontSize:11, color:"#6b7280" }}>{codes.length} tool(s) tracked</div>
            {selected?.id===t.id && (
              <div style={{ marginTop:12 }} onClick={e=>e.stopPropagation()}>
                <div className="divider"/>
                <button className="btn btn-primary" style={{ width:"100%", marginBottom:10 }} onClick={()=>setShowEvent(true)}>+ Log Reservice Event</button>
                {cycles.length===0 && <div style={{ fontSize:12, color:"#6b7280", textAlign:"center" }}>No events yet</div>}
                {cycles.sort((a,b)=>b.date.localeCompare(a.date)).map(r=>(
                  <div key={r.id} style={{ padding:"8px 0", borderBottom:"1px solid #1e2128" }}>
                    <div style={{ display:"flex", justifyContent:"space-between" }}>
                      <div style={{ fontSize:12 }}><span style={{ color:"#e8a020" }}>{r.uniqueCode}</span> · Cycle #{r.cycle}</div>
                      <span className={`tag ${r.event==="resharpened"?"tag-blue":"tag-amber"}`}>{r.event}</span>
                    </div>
                    <div style={{ fontSize:11, color:"#6b7280", marginTop:2 }}>{r.date} · {r.note}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
      <div style={{ fontSize:11, color:"#6b7280", letterSpacing:".1em", marginBottom:10, marginTop:16 }}>CONSUMABLE</div>
      {tools.filter(t=>t.type==="consumable").map(t=>(
        <div key={t.id} className="list-item">
          <div style={{ display:"flex", justifyContent:"space-between" }}>
            <div><div style={{ fontSize:13 }}>{t.name}</div><div style={{ fontSize:11, color:"#6b7280" }}>{t.id}</div></div>
            <span className="tag tag-amber">One-time</span>
          </div>
          <div style={{ fontSize:11, color:"#6b7280", marginTop:4 }}>Unit cost: {fmtCur(t.unitCost)}</div>
        </div>
      ))}
      {showEvent && selected && (
        <div className="modal-overlay" onClick={()=>setShowEvent(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-title">LOG RESERVICE — {selected.name}</div>
            <label>Unique Tool Code</label><input className="inp" placeholder="e.g. T-BFL-001-A" value={form.uniqueCode} onChange={e=>setForm({...form,uniqueCode:e.target.value})} />
            <label>Event Type</label>
            <select className="inp" value={form.event} onChange={e=>setForm({...form,event:e.target.value})}>
              <option value="resharpened">Resharpened</option><option value="retipped">Retipped</option><option value="recoated">Recoated</option><option value="scrapped">Scrapped</option>
            </select>
            <label>Date</label><input className="inp" type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} />
            <label>Notes</label><input className="inp" placeholder="Condition, reason..." value={form.note} onChange={e=>setForm({...form,note:e.target.value})} />
            <div style={{ display:"flex", gap:8, marginTop:16 }}>
              <button className="btn btn-ghost" style={{ flex:1 }} onClick={()=>setShowEvent(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex:1 }} onClick={addEvent}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// MASTERS
// ══════════════════════════════════════════════════════════════════════════════
function Masters({ ctx }) {
  const { customers, setCustomers, components, setComponents, tools, setTools, toolMap, setToolMap, invoices, setInvoices, users, setUsers } = ctx;
  const [activeTab, setActiveTab] = useState("customers");
  const [modal, setModal] = useState(null);
  const [form, setForm]   = useState({});

  const masterTabs = ["customers","components","tools","toolmap","invoices","users"];
  const close = () => { setModal(null); setForm({}); };

  const saveMaster = () => {
    if (modal==="customers")  { if(!form.name)return; setCustomers([...customers,{id:"C"+uid(),name:form.name}]); }
    else if (modal==="components") { if(!form.name||!form.customerId)return; setComponents([...components,{id:"K"+uid(),customerId:form.customerId,name:form.name,targetCost:+(form.targetCost||0)}]); }
    else if (modal==="tools")      { if(!form.name||!form.type)return; setTools([...tools,{id:"T-"+uid(),name:form.name,type:form.type,unitCost:+(form.unitCost||0),maxCycles:+(form.maxCycles||1)}]); }
    else if (modal==="toolmap")    { if(!form.componentId||!form.toolId)return; setToolMap([...toolMap,{componentId:form.componentId,toolId:form.toolId}]); }
    else if (modal==="invoices")   { if(!form.customerId||!form.month||!form.amount)return; setInvoices([...invoices,{id:"INV-"+uid(),customerId:form.customerId,month:form.month,amount:+form.amount,qty:+(form.qty||0)}]); }
    else if (modal==="users")      { if(!form.name||!form.pin||form.pin.length!==4)return; setUsers([...users,{id:"U"+uid(),name:form.name,pin:form.pin,role:form.role||"operator",customerId:form.customerId||null}]); }
    close();
  };

  const custById = id => customers.find(c=>c.id===id)?.name||id;
  const toolById = id => tools.find(t=>t.id===id)?.name||id;

  return (
    <div>
      <div className="section-title">MASTER DATA</div>
      <div style={{ display:"flex", gap:6, marginBottom:16, overflowX:"auto", paddingBottom:4 }}>
        {masterTabs.map(t=>(
          <button key={t} onClick={()=>setActiveTab(t)} style={{ background:activeTab===t?"#e8a020":"#1e2128", color:activeTab===t?"#0d0f14":"#a0a8b8", border:"none", borderRadius:6, padding:"6px 12px", fontSize:11, fontFamily:"'DM Mono',monospace", letterSpacing:".06em", cursor:"pointer", whiteSpace:"nowrap", textTransform:"uppercase" }}>{t}</button>
        ))}
      </div>

      {activeTab==="customers" && (<div>
        <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:10 }}><button className="btn btn-primary" style={{ fontSize:12 }} onClick={()=>setModal("customers")}>+ Customer</button></div>
        {customers.map(c=><div key={c.id} className="list-item"><div style={{ display:"flex", justifyContent:"space-between" }}><div><div style={{ fontSize:13 }}>{c.name}</div><div style={{ fontSize:11, color:"#6b7280" }}>{c.id}</div></div><button className="btn btn-danger" style={{ fontSize:11, padding:"4px 10px" }} onClick={()=>setCustomers(customers.filter(x=>x.id!==c.id))}>Del</button></div></div>)}
      </div>)}

      {activeTab==="components" && (<div>
        <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:10 }}><button className="btn btn-primary" style={{ fontSize:12 }} onClick={()=>setModal("components")}>+ Component</button></div>
        {components.map(c=><div key={c.id} className="list-item"><div style={{ display:"flex", justifyContent:"space-between" }}><div><div style={{ fontSize:13 }}>{c.name}</div><div style={{ fontSize:11, color:"#6b7280" }}>{custById(c.customerId)} · Target: {fmtCur(c.targetCost)}</div></div><button className="btn btn-danger" style={{ fontSize:11, padding:"4px 10px" }} onClick={()=>setComponents(components.filter(x=>x.id!==c.id))}>Del</button></div></div>)}
      </div>)}

      {activeTab==="tools" && (<div>
        <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:10 }}><button className="btn btn-primary" style={{ fontSize:12 }} onClick={()=>setModal("tools")}>+ Tool</button></div>
        {tools.map(t=><div key={t.id} className="list-item"><div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}><div><div style={{ fontSize:13 }}>{t.name}</div><div style={{ fontSize:11, color:"#6b7280" }}>{t.id} · {fmtCur(t.unitCost)}</div></div><div style={{ display:"flex", gap:6 }}><span className={`tag ${t.type==="reserviceable"?"tag-green":"tag-amber"}`}>{t.type==="reserviceable"?`${t.maxCycles}x`:"1x"}</span><button className="btn btn-danger" style={{ fontSize:11, padding:"4px 10px" }} onClick={()=>setTools(tools.filter(x=>x.id!==t.id))}>Del</button></div></div></div>)}
      </div>)}

      {activeTab==="toolmap" && (<div>
        <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:10 }}><button className="btn btn-primary" style={{ fontSize:12 }} onClick={()=>setModal("toolmap")}>+ Map</button></div>
        {components.map(comp=>{const mapped=toolMap.filter(m=>m.componentId===comp.id);if(!mapped.length)return null;return(<div key={comp.id} className="card"><div style={{ fontSize:13, fontWeight:500, marginBottom:8 }}>{comp.name}</div>{mapped.map((m,i)=><div key={i} style={{ display:"flex", justifyContent:"space-between", fontSize:12, padding:"4px 0", borderBottom:"1px solid #1e2128" }}><span style={{ color:"#a0a8b8" }}>{toolById(m.toolId)}</span><button style={{ background:"none", border:"none", color:"#f87171", fontSize:11, cursor:"pointer" }} onClick={()=>setToolMap(toolMap.filter(x=>x!==m))}>x</button></div>)}</div>);})}
      </div>)}

      {activeTab==="invoices" && (<div>
        <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:10 }}><button className="btn btn-primary" style={{ fontSize:12 }} onClick={()=>setModal("invoices")}>+ Invoice</button></div>
        {invoices.map(inv=><div key={inv.id} className="list-item"><div style={{ display:"flex", justifyContent:"space-between" }}><div><div style={{ fontSize:12, color:"#e8a020" }}>{inv.id} · {fmtMonth(inv.month)}</div><div style={{ fontSize:13 }}>{custById(inv.customerId)}</div><div style={{ fontSize:11, color:"#6b7280" }}>{fmtCur(inv.amount)} · {inv.qty} pcs</div></div><button className="btn btn-danger" style={{ fontSize:11, padding:"4px 10px" }} onClick={()=>setInvoices(invoices.filter(x=>x.id!==inv.id))}>Del</button></div></div>)}
      </div>)}

      {activeTab==="users" && (<div>
        <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:10 }}><button className="btn btn-primary" style={{ fontSize:12 }} onClick={()=>setModal("users")}>+ User</button></div>
        {users.map(u=>(
          <div key={u.id} className="list-item">
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div>
                <div style={{ fontSize:13 }}>{u.name}</div>
                <div style={{ fontSize:11, color:"#6b7280" }}>PIN: {u.pin} · {u.role.toUpperCase()}</div>
                {u.customerId && <div style={{ fontSize:11, color:"#e8a020" }}>{custById(u.customerId)}</div>}
              </div>
              <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                <span className={`tag ${u.role==="admin"?"tag-purple":"tag-blue"}`}>{u.role}</span>
                {u.role!=="admin" && <button className="btn btn-danger" style={{ fontSize:11, padding:"4px 10px" }} onClick={()=>setUsers(users.filter(x=>x.id!==u.id))}>Del</button>}
              </div>
            </div>
          </div>
        ))}
      </div>)}

      {modal && (
        <div className="modal-overlay" onClick={close}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-title">ADD {modal.toUpperCase()}</div>
            {modal==="customers" && (<><label>Customer Name</label><input className="inp" placeholder="Company name" value={form.name||""} onChange={e=>setForm({...form,name:e.target.value})} /></>)}
            {modal==="components" && (<>
              <label>Customer</label><select className="inp" value={form.customerId||""} onChange={e=>setForm({...form,customerId:e.target.value})}><option value="">Select...</option>{customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
              <label>Component Name</label><input className="inp" placeholder="e.g. Crankshaft Flange" value={form.name||""} onChange={e=>setForm({...form,name:e.target.value})} />
              <label>Target Cost / Component (Rs.)</label><input className="inp" type="number" value={form.targetCost||""} onChange={e=>setForm({...form,targetCost:e.target.value})} />
            </>)}
            {modal==="tools" && (<>
              <label>Tool Name</label><input className="inp" value={form.name||""} onChange={e=>setForm({...form,name:e.target.value})} />
              <label>Type</label><select className="inp" value={form.type||""} onChange={e=>setForm({...form,type:e.target.value})}><option value="">Select...</option><option value="reserviceable">Reserviceable</option><option value="consumable">Consumable</option></select>
              <label>Unit Cost (Rs.)</label><input className="inp" type="number" value={form.unitCost||""} onChange={e=>setForm({...form,unitCost:e.target.value})} />
              {form.type==="reserviceable" && (<><label>Max Reservice Cycles</label><input className="inp" type="number" value={form.maxCycles||""} onChange={e=>setForm({...form,maxCycles:e.target.value})} /></>)}
            </>)}
            {modal==="toolmap" && (<>
              <label>Component</label><select className="inp" value={form.componentId||""} onChange={e=>setForm({...form,componentId:e.target.value})}><option value="">Select...</option>{components.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
              <label>Tool</label><select className="inp" value={form.toolId||""} onChange={e=>setForm({...form,toolId:e.target.value})}><option value="">Select...</option>{tools.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select>
            </>)}
            {modal==="invoices" && (<>
              <label>Customer</label><select className="inp" value={form.customerId||""} onChange={e=>setForm({...form,customerId:e.target.value})}><option value="">Select...</option>{customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
              <label>Month</label><select className="inp" value={form.month||""} onChange={e=>setForm({...form,month:e.target.value})}><option value="">Select...</option>{months.map(m=><option key={m} value={m}>{fmtMonth(m)}</option>)}</select>
              <label>Amount (Rs.)</label><input className="inp" type="number" value={form.amount||""} onChange={e=>setForm({...form,amount:e.target.value})} />
              <label>Qty Produced (pcs)</label><input className="inp" type="number" value={form.qty||""} onChange={e=>setForm({...form,qty:e.target.value})} />
            </>)}
            {modal==="users" && (<>
              <label>Full Name</label><input className="inp" placeholder="e.g. Rajan Kumar" value={form.name||""} onChange={e=>setForm({...form,name:e.target.value})} />
              <label>4-Digit PIN</label><input className="inp" type="number" placeholder="e.g. 1234" value={form.pin||""} onChange={e=>setForm({...form,pin:e.target.value.slice(0,4)})} />
              <label>Role</label><select className="inp" value={form.role||"operator"} onChange={e=>setForm({...form,role:e.target.value})}><option value="operator">Operator</option><option value="admin">Admin</option></select>
              {(form.role||"operator")!=="admin" && (<><label>Assigned Customer</label><select className="inp" value={form.customerId||""} onChange={e=>setForm({...form,customerId:e.target.value})}><option value="">Select...</option>{customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></>)}
            </>)}
            <div style={{ display:"flex", gap:8, marginTop:16 }}>
              <button className="btn btn-ghost" style={{ flex:1 }} onClick={close}>Cancel</button>
              <button className="btn btn-primary" style={{ flex:1 }} onClick={saveMaster}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// REPORTS
// ══════════════════════════════════════════════════════════════════════════════
function Reports({ ctx }) {
  const { customers, components, tools, challans, invoices, reservice, toolMap, toolChanges } = ctx;
  const [selMonth, setSelMonth] = useState("2025-02");
  const [selCust,  setSelCust]  = useState("ALL");

  const gpReport = customers.map(c => {
    const inv  = invoices.filter(i=>i.customerId===c.id&&i.month===selMonth).reduce((s,i)=>s+i.amount,0);
    const cons = challans.filter(ch=>ch.customerId===c.id&&ch.month===selMonth).reduce((s,ch)=>s+ch.qty*ch.unitCost,0);
    return { ...c, inv, cons, gp:inv-cons, pct:inv>0?((inv-cons)/inv*100).toFixed(1):0 };
  }).filter(c=>selCust==="ALL"||c.id===selCust);

  const compReport = components.filter(c=>selCust==="ALL"||c.customerId===selCust).map(comp=>{
    const compTools=toolMap.filter(m=>m.componentId===comp.id).map(m=>m.toolId);
    const cons=challans.filter(ch=>ch.customerId===comp.customerId&&ch.month===selMonth&&compTools.includes(ch.toolId)).reduce((s,ch)=>s+ch.qty*ch.unitCost,0);
    const inv=invoices.find(i=>i.customerId===comp.customerId&&i.month===selMonth);
    const qty=inv?.qty||0; const actual=qty>0?cons/qty:0;
    return { ...comp, cons, qty, actual, diff:actual-comp.targetCost };
  });

  const toolLifeReport = tools.filter(t=>t.type==="reserviceable").map(t=>{
    const events=reservice.filter(r=>r.toolId===t.id); const codes=[...new Set(events.map(e=>e.uniqueCode))];
    return { ...t, cycles:events.length, uniqueCodes:codes.length };
  });

  const breakageMap = toolChanges.filter(tc=>tc.reason==="breakage").reduce((acc,tc)=>{
    if(!acc[tc.toolId]) acc[tc.toolId]={toolId:tc.toolId,count:0,totalLife:0};
    acc[tc.toolId].count++; acc[tc.toolId].totalLife+=tc.lifeAchieved||0; return acc;
  },{});
  const breakages = Object.values(breakageMap).map(b=>({...b,toolName:tools.find(t=>t.id===b.toolId)?.name||b.toolId,unitCost:tools.find(t=>t.id===b.toolId)?.unitCost||0}));

  return (
    <div>
      <div className="section-title">REPORTS</div>
      <div style={{ display:"flex", gap:8, marginBottom:16 }}>
        <select className="inp" value={selMonth} onChange={e=>setSelMonth(e.target.value)}>{months.map(m=><option key={m} value={m}>{fmtMonth(m)}</option>)}</select>
        <select className="inp" value={selCust} onChange={e=>setSelCust(e.target.value)}><option value="ALL">All Customers</option>{customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
      </div>

      <div style={{ fontSize:11, color:"#6b7280", letterSpacing:".12em", marginBottom:8 }}>GROSS PROFIT</div>
      {gpReport.map(c=>(
        <div key={c.id} className="card">
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}><div style={{ fontSize:13, fontWeight:500 }}>{c.name}</div><span className={`tag ${c.pct>=30?"tag-green":c.pct>=15?"tag-amber":"tag-red"}`}>{c.pct}% GP</span></div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
            {[["Invoice",fmtCur(c.inv),"#60a5fa"],["Consumption",fmtCur(c.cons),"#f87171"],["GP",fmtCur(c.gp),c.gp>=0?"#4ade80":"#f87171"]].map(([l,v,col])=>(
              <div key={l} style={{ textAlign:"center", padding:"8px 4px", background:"#0f1115", borderRadius:8 }}>
                <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:14, color:col }}>{v}</div>
                <div style={{ fontSize:10, color:"#6b7280", marginTop:2 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      ))}

      <div style={{ fontSize:11, color:"#6b7280", letterSpacing:".12em", marginBottom:8, marginTop:16 }}>ACTUAL VS TARGET — COST / COMPONENT</div>
      {compReport.map(c=>{
        const over=c.diff>0;
        return (
          <div key={c.id} className="card">
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}><div style={{ fontSize:13, fontWeight:500 }}>{c.name}</div><span className={`tag ${!over?"tag-green":c.diff<c.targetCost*0.1?"tag-amber":"tag-red"}`}>{over?"Over":"Under"} {fmtCur(Math.abs(c.diff).toFixed(0))}</span></div>
            <div style={{ display:"flex", gap:12, fontSize:12 }}>
              <span style={{ color:"#6b7280" }}>Target: <strong style={{ color:"#e8e0d0" }}>{fmtCur(c.targetCost)}</strong></span>
              <span style={{ color:"#6b7280" }}>Actual: <strong style={{ color:over?"#f87171":"#4ade80" }}>{fmtCur(c.actual.toFixed(0))}</strong></span>
              <span style={{ color:"#6b7280" }}>Qty: <strong>{c.qty}</strong></span>
            </div>
          </div>
        );
      })}

      <div style={{ fontSize:11, color:"#6b7280", letterSpacing:".12em", marginBottom:8, marginTop:16 }}>TOOL LIFE AND RESERVICE</div>
      {toolLifeReport.map(t=>{
        const pct=Math.min(100,Math.round((t.cycles/t.maxCycles)*100));
        return (
          <div key={t.id} className="card">
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}><div><div style={{ fontSize:13 }}>{t.name}</div><div style={{ fontSize:11, color:"#6b7280" }}>{t.uniqueCodes} tool(s) tracked · {t.cycles} events</div></div><span className={`tag ${pct>=90?"tag-red":pct>=60?"tag-amber":"tag-green"}`}>{t.cycles}/{t.maxCycles}</span></div>
            <div className="progress-bar"><div className="progress-fill" style={{ width:`${pct}%`, background:pct>=90?"#ef4444":pct>=60?"#f59e0b":"#4ade80" }}/></div>
            <div style={{ fontSize:11, color:"#6b7280", marginTop:6 }}>Est. saving vs new: {fmtCur(t.cycles*t.unitCost*0.4)}</div>
          </div>
        );
      })}

      {breakages.length > 0 && (
        <>
          <div style={{ fontSize:11, color:"#f87171", letterSpacing:".12em", marginBottom:8, marginTop:16 }}>BREAKAGE LOSS ANALYSIS</div>
          {breakages.map(b=>(
            <div key={b.toolId} className="card" style={{ borderColor:"#7f1d1d" }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}><div style={{ fontSize:13 }}>{b.toolName}</div><span className="tag tag-red">{b.count} breakage{b.count>1?"s":""}</span></div>
              <div style={{ display:"flex", gap:12, fontSize:12 }}>
                <span style={{ color:"#6b7280" }}>Loss value: <strong style={{ color:"#f87171" }}>{fmtCur(b.count*b.unitCost)}</strong></span>
                <span style={{ color:"#6b7280" }}>Avg life: <strong>{b.count>0?(b.totalLife/b.count).toFixed(0):0} pcs</strong></span>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
