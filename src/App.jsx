import { useState, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell, ReferenceLine, ScatterChart, Scatter, ZAxis, Legend } from "recharts";

const EU27 = [
  { code: "AT", name: "Austria", flag: "🇦🇹", pop: 9.1, gdp: 471.4 },
  { code: "BE", name: "Belgium", flag: "🇧🇪", pop: 11.7, gdp: 578.7 },
  { code: "BG", name: "Bulgaria", flag: "🇧🇬", pop: 6.4, gdp: 103.1 },
  { code: "HR", name: "Croatia", flag: "🇭🇷", pop: 3.9, gdp: 73.7 },
  { code: "CY", name: "Cyprus", flag: "🇨🇾", pop: 0.9, gdp: 30.8 },
  { code: "CZ", name: "Czechia", flag: "🇨🇿", pop: 10.9, gdp: 290.5 },
  { code: "DK", name: "Denmark", flag: "🇩🇰", pop: 5.9, gdp: 398.3 },
  { code: "EE", name: "Estonia", flag: "🇪🇪", pop: 1.4, gdp: 38.4 },
  { code: "FI", name: "Finland", flag: "🇫🇮", pop: 5.6, gdp: 282.5 },
  { code: "FR", name: "France", flag: "🇫🇷", pop: 68.2, gdp: 2803.1 },
  { code: "DE", name: "Germany", flag: "🇩🇪", pop: 84.4, gdp: 4121.2 },
  { code: "GR", name: "Greece", flag: "🇬🇷", pop: 10.4, gdp: 222.8 },
  { code: "HU", name: "Hungary", flag: "🇭🇺", pop: 9.6, gdp: 188.5 },
  { code: "IE", name: "Ireland", flag: "🇮🇪", pop: 5.2, gdp: 545.6 },
  { code: "IT", name: "Italy", flag: "🇮🇹", pop: 59.0, gdp: 2069.7 },
  { code: "LV", name: "Latvia", flag: "🇱🇻", pop: 1.8, gdp: 41.2 },
  { code: "LT", name: "Lithuania", flag: "🇱🇹", pop: 2.87, gdp: 78.4 },
  { code: "LU", name: "Luxembourg", flag: "🇱🇺", pop: 0.67, gdp: 82.3 },
  { code: "MT", name: "Malta", flag: "🇲🇹", pop: 0.54, gdp: 19.2 },
  { code: "NL", name: "Netherlands", flag: "🇳🇱", pop: 17.9, gdp: 1003.5 },
  { code: "PL", name: "Poland", flag: "🇵🇱", pop: 36.8, gdp: 748.5 },
  { code: "PT", name: "Portugal", flag: "🇵🇹", pop: 10.4, gdp: 264.8 },
  { code: "RO", name: "Romania", flag: "🇷🇴", pop: 19.0, gdp: 314.5 },
  { code: "SK", name: "Slovakia", flag: "🇸🇰", pop: 5.43, gdp: 127.5 },
  { code: "SI", name: "Slovenia", flag: "🇸🇮", pop: 2.1, gdp: 62.0 },
  { code: "ES", name: "Spain", flag: "🇪🇸", pop: 48.0, gdp: 1461.9 },
  { code: "SE", name: "Sweden", flag: "🇸🇪", pop: 10.5, gdp: 585.9 },
];

const ACCRUAL_OPTS = ["Full accrual", "Modified accrual", "Cash basis", "Mixed/Transitional", "Unknown"];
const STD_OPTS = ["IPSAS-based national", "Own national standards", "IPSAS direct", "No formal PS standards", "Unknown"];
const YESNO = ["Yes", "No", "Partial", "Unknown"];

const initData = () => {
  const d = {};
  EU27.forEach(c => { d[c.code] = { accrual: "Unknown", standards: "Unknown", consolidated: "Unknown", audit: "Unknown", publicAccess: "Unknown", govDebt: "", budgetBalance: "", url: "", notes: "" }; });
  d["SK"] = { accrual: "Mixed/Transitional", standards: "Own national standards", consolidated: "Yes", audit: "No", publicAccess: "Yes", govDebt: "69790", budgetBalance: "-5.2", url: "registeruz.sk", notes: "SÚZ — 8,398 entities, IS CKS partly manual." };
  d["LT"] = { accrual: "Full accrual", standards: "IPSAS-based national", consolidated: "Yes", audit: "Yes", publicAccess: "Yes", govDebt: "29972", budgetBalance: "-1.3", url: "lietuvosfinansai.lt", notes: "VSAFAS (32 standards), VSAKIS centralised, 3,233 entities." };
  return d;
};

const TEAL = "#0d7377"; const NAVY = "#1e3a5f";

const scoreA = v => ({ "Full accrual": 4, "Modified accrual": 3, "Mixed/Transitional": 2, "Cash basis": 1 }[v] || 0);
const scoreYN = v => ({ "Yes": 2, "Partial": 1 }[v] || 0);
const scoreS = v => ({ "IPSAS direct": 4, "IPSAS-based national": 3, "Own national standards": 2, "No formal PS standards": 1 }[v] || 0);

const Select = ({ value, options, onChange, className = "" }) => (
  <select value={value} onChange={e => onChange(e.target.value)} className={`border border-slate-200 rounded px-2 py-1 text-xs bg-white focus:border-teal-400 focus:outline-none ${className}`}>
    {options.map(o => <option key={o}>{o}</option>)}
  </select>
);

const CompRow = ({ label, skVal, ltVal, hl }) => (
  <div className={`flex items-center py-2 px-3 rounded text-sm ${hl ? "bg-slate-50" : ""}`}>
    <div className="flex-1 text-slate-600">{label}</div>
    <div className="w-32 text-right font-mono font-medium" style={{ color: NAVY }}>{skVal ?? "—"}</div>
    <div className="w-32 text-right font-mono" style={{ color: ltVal && ltVal !== "—" ? TEAL : "#cbd5e1" }}>{ltVal ?? "—"}</div>
  </div>
);

const tabs = [
  { id: "entry", label: "Data Entry", icon: "✏️" },
  { id: "ranking", label: "Rankings", icon: "🏆" },
  { id: "health", label: "Financial Health", icon: "💰" },
  { id: "charts", label: "Charts", icon: "📊" },
  { id: "discuss", label: "Discussion", icon: "💬" },
];

export default function App() {
  const [data, setData] = useState(initData);
  const [tab, setTab] = useState("entry");
  const [editCountry, setEditCountry] = useState(null);
  const [sortBy, setSortBy] = useState("readiness");
  const [healthSort, setHealthSort] = useState("debtGdp");

  const update = (code, field, val) => setData(p => ({ ...p, [code]: { ...p[code], [field]: val } }));

  const scores = useMemo(() => EU27.map(c => {
    const d = data[c.code];
    const readiness = scoreA(d.accrual) + scoreS(d.standards) + scoreYN(d.consolidated) + scoreYN(d.audit) + scoreYN(d.publicAccess);
    const debt = d.govDebt ? parseFloat(d.govDebt) : null;
    const bb = d.budgetBalance ? parseFloat(d.budgetBalance) : null;
    const debtGdp = debt && c.gdp ? +(debt / 1000 / c.gdp * 100).toFixed(1) : null;
    const debtPC = debt && c.pop ? Math.round(debt / c.pop) : null;
    const filled = d.accrual !== "Unknown" || d.govDebt !== "";
    const debtOk = debtGdp != null ? debtGdp <= 60 : null;
    const bbOk = bb != null ? bb >= -3.0 : null;
    const maastricht = debtOk != null && bbOk != null ? (debtOk && bbOk ? "green" : (!debtOk && !bbOk ? "red" : "yellow")) : null;
    return { ...c, ...d, readiness, pct: Math.round(readiness / 14 * 100), debtGdp, debtPC, debt, bb, filled, debtOk, bbOk, maastricht };
  }), [data]);

  const filledCount = scores.filter(s => s.filled).length;

  const sorted = useMemo(() => {
    const s = [...scores].filter(x => x.filled);
    if (sortBy === "readiness") s.sort((a, b) => b.readiness - a.readiness);
    else if (sortBy === "name") s.sort((a, b) => a.name.localeCompare(b.name));
    return s;
  }, [scores, sortBy]);

  const healthData = useMemo(() => {
    const s = [...scores].filter(x => x.debt != null);
    if (healthSort === "debtGdp") s.sort((a, b) => (b.debtGdp ?? 0) - (a.debtGdp ?? 0));
    else if (healthSort === "debtPC") s.sort((a, b) => (b.debtPC ?? 0) - (a.debtPC ?? 0));
    else if (healthSort === "balance") s.sort((a, b) => (a.bb ?? -99) - (b.bb ?? -99));
    else if (healthSort === "best") s.sort((a, b) => (a.debtGdp ?? 999) - (b.debtGdp ?? 999));
    return s;
  }, [scores, healthSort]);

  const scatterData = useMemo(() => scores.filter(s => s.debtGdp != null && s.bb != null), [scores]);

  const chartData = useMemo(() => [...scores].filter(s => s.filled && s.readiness > 0).sort((a, b) => b.readiness - a.readiness), [scores]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100" style={{ fontFamily: "'Segoe UI', -apple-system, system-ui, sans-serif" }}>
      <header style={{ background: `linear-gradient(135deg, ${NAVY} 0%, #1a3a50 40%, ${TEAL} 100%)` }}>
        <div className="max-w-5xl mx-auto px-5 py-5">
          <div className="text-teal-300 text-xs tracking-widest uppercase">Seminar · Vilnius University · 25 March 2026</div>
          <h1 className="text-white text-xl font-bold mt-1">EU Public Sector Accounting — 27-Country Comparison</h1>
          <p className="text-slate-300 text-sm mt-1">Accrual adoption · Consolidation · EPSAS readiness · Financial health</p>
          <div className="flex gap-2 mt-2 flex-wrap">
            <span className="bg-white/10 text-white/80 text-xs px-2.5 py-1 rounded-full">27 EU member states</span>
            <span className="bg-teal-500/30 text-teal-200 text-xs px-2.5 py-1 rounded-full">{filledCount}/27 entered</span>
          </div>
        </div>
      </header>

      <nav className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b shadow-sm">
        <div className="max-w-5xl mx-auto flex overflow-x-auto">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
                tab === t.id ? "border-teal-600 text-teal-700 bg-teal-50/50" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
              <span>{t.icon}</span>{t.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-5 pb-12">

        {/* ═══ DATA ENTRY ═══ */}
        {tab === "entry" && <>
          <div className="mt-5 bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800 mb-4">
            <strong>Your task:</strong> Research your assigned EU country. Use: Eurostat EPSAS page, SWD(2025) 396, country MoF/SAI websites, Eurostat gov_10dd_ggd for debt.
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {EU27.map(c => {
              const d = data[c.code]; const filled = d.accrual !== "Unknown" || d.govDebt !== "";
              return (
                <button key={c.code} onClick={() => setEditCountry(editCountry === c.code ? null : c.code)}
                  className={`rounded-xl p-3 text-left border transition-all ${editCountry === c.code ? "border-teal-500 bg-teal-50 shadow-md" : filled ? "border-green-200 bg-green-50" : "border-slate-200 bg-white hover:border-slate-400"}`}>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{c.flag}</span>
                    <div><div className="text-sm font-medium text-slate-700">{c.name}</div><div className="text-[10px] text-slate-400">{c.pop}M · €{c.gdp}B</div></div>
                    {filled && <span className="ml-auto text-green-500 text-xs">✓</span>}
                  </div>
                </button>
              );
            })}
          </div>
          {editCountry && (() => {
            const c = EU27.find(x => x.code === editCountry); const d = data[editCountry];
            return (
              <div className="mt-4 bg-white rounded-2xl border-2 border-teal-400 p-5 shadow-lg">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-3xl">{c.flag}</span>
                  <div><div className="text-lg font-bold text-slate-700">{c.name}</div><div className="text-xs text-slate-400">Pop: {c.pop}M · GDP: €{c.gdp}B</div></div>
                  <button onClick={() => setEditCountry(null)} className="ml-auto text-slate-400 hover:text-slate-600 text-xl">✕</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="text-xs font-medium text-slate-600 block mb-1">Accounting basis</label><Select value={d.accrual} options={ACCRUAL_OPTS} onChange={v => update(editCountry, "accrual", v)} className="w-full" /></div>
                  <div><label className="text-xs font-medium text-slate-600 block mb-1">Standards framework</label><Select value={d.standards} options={STD_OPTS} onChange={v => update(editCountry, "standards", v)} className="w-full" /></div>
                  <div><label className="text-xs font-medium text-slate-600 block mb-1">Consolidated FS?</label><Select value={d.consolidated} options={YESNO} onChange={v => update(editCountry, "consolidated", v)} className="w-full" /></div>
                  <div><label className="text-xs font-medium text-slate-600 block mb-1">Statutory audit?</label><Select value={d.audit} options={YESNO} onChange={v => update(editCountry, "audit", v)} className="w-full" /></div>
                  <div><label className="text-xs font-medium text-slate-600 block mb-1">Publicly accessible?</label><Select value={d.publicAccess} options={YESNO} onChange={v => update(editCountry, "publicAccess", v)} className="w-full" /></div>
                  <div><label className="text-xs font-medium text-slate-600 block mb-1">Gov. debt (€ millions)</label>
                    <input type="text" value={d.govDebt} onChange={e => update(editCountry, "govDebt", e.target.value)} placeholder="e.g. 69790" className="border border-slate-200 rounded px-2 py-1 text-sm w-full focus:border-teal-400 focus:outline-none" /></div>
                  <div><label className="text-xs font-medium text-slate-600 block mb-1">Budget balance (% of GDP)</label>
                    <input type="text" value={d.budgetBalance} onChange={e => update(editCountry, "budgetBalance", e.target.value)} placeholder="e.g. -3.2 or 1.5" className="border border-slate-200 rounded px-2 py-1 text-sm w-full focus:border-teal-400 focus:outline-none" /></div>
                  <div><label className="text-xs font-medium text-slate-600 block mb-1">Portal URL</label>
                    <input type="text" value={d.url} onChange={e => update(editCountry, "url", e.target.value)} placeholder="e.g. finmin.gov.xx" className="border border-slate-200 rounded px-2 py-1 text-sm w-full focus:border-teal-400 focus:outline-none" /></div>
                  <div className="sm:col-span-2"><label className="text-xs font-medium text-slate-600 block mb-1">Notes</label>
                    <input type="text" value={d.notes} onChange={e => update(editCountry, "notes", e.target.value)} placeholder="Standards name, IT system, reform status..." className="border border-slate-200 rounded px-2 py-1 text-sm w-full focus:border-teal-400 focus:outline-none" /></div>
                </div>
              </div>
            );
          })()}
        </>}

        {/* ═══ RANKINGS ═══ */}
        {tab === "ranking" && <>
          <div className="mt-5 flex items-center gap-3 mb-4 flex-wrap">
            <span className="text-sm font-medium text-slate-600">Sort:</span>
            {[["readiness", "EPSAS Readiness"], ["name", "Alphabetical"]].map(([k, l]) => (
              <button key={k} onClick={() => setSortBy(k)} className={`text-xs px-3 py-1.5 rounded-full border transition ${sortBy === k ? "bg-teal-600 text-white border-teal-600" : "bg-white text-slate-600 border-slate-200"}`}>{l}</button>
            ))}
          </div>
          {sorted.length === 0 ? <div className="bg-slate-100 rounded-xl p-8 text-center text-slate-500"><div className="text-3xl mb-2">📝</div>No data yet — switch to Data Entry</div> : (
            <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
              <div className="grid text-[10px] font-bold uppercase tracking-wider bg-slate-100 px-3 py-2 text-slate-500" style={{ gridTemplateColumns: "40px 1fr 90px 90px 70px 70px 70px 50px" }}>
                <div>#</div><div>Country</div><div>Accrual</div><div>Standards</div><div>Cons.</div><div>Audit</div><div>Public</div><div>Score</div>
              </div>
              {sorted.map((s, i) => (
                <div key={s.code} className={`grid items-center px-3 py-2 text-xs border-t border-slate-100 ${i%2===0?"bg-white":"bg-slate-50"}`} style={{ gridTemplateColumns: "40px 1fr 90px 90px 70px 70px 70px 50px" }}>
                  <div className="text-sm">{i===0?"🥇":i===1?"🥈":i===2?"🥉":i+1}</div>
                  <div className="flex items-center gap-1.5 font-medium text-slate-700">{s.flag} {s.name}</div>
                  <div><span className={`px-1.5 py-0.5 rounded text-[10px] ${s.accrual==="Full accrual"?"bg-green-100 text-green-700":s.accrual==="Modified accrual"?"bg-yellow-100 text-yellow-700":s.accrual==="Cash basis"?"bg-red-100 text-red-700":s.accrual==="Mixed/Transitional"?"bg-orange-100 text-orange-700":"bg-slate-100 text-slate-500"}`}>{s.accrual}</span></div>
                  <div className="text-[10px] text-slate-600 truncate">{s.standards}</div>
                  <div>{s.consolidated==="Yes"?"✅":s.consolidated==="Partial"?"⚠️":s.consolidated==="No"?"❌":"—"}</div>
                  <div>{s.audit==="Yes"?"✅":s.audit==="No"?"❌":s.audit==="Partial"?"⚠️":"—"}</div>
                  <div>{s.publicAccess==="Yes"?"✅":s.publicAccess==="No"?"❌":s.publicAccess==="Partial"?"⚠️":"—"}</div>
                  <div><div className="w-full bg-slate-200 rounded-full h-2"><div className="h-2 rounded-full" style={{ width: `${s.pct}%`, background: s.pct>70?"#059669":s.pct>40?"#d97706":"#dc2626" }} /></div><div className="text-[9px] text-slate-400 text-center">{s.readiness}/14</div></div>
                </div>
              ))}
            </div>
          )}
          <div className="mt-3 bg-slate-50 border rounded-xl p-3 text-xs text-slate-500">
            <strong>Scoring:</strong> Accrual (0–4) + Standards (0–4) + Consolidated FS (0–2) + Audit (0–2) + Public access (0–2) = max 14.
          </div>
        </>}

        {/* ═══ FINANCIAL HEALTH ═══ */}
        {tab === "health" && <>
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-700 mt-5 mb-3"><span>🚦</span>Maastricht Compliance Dashboard</h2>
          {(() => {
            const withM = scores.filter(s => s.maastricht);
            const green = withM.filter(s => s.maastricht === "green").length;
            const yellow = withM.filter(s => s.maastricht === "yellow").length;
            const red = withM.filter(s => s.maastricht === "red").length;
            return (
              <div className="bg-white rounded-2xl p-5 shadow-sm border mb-4">
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-center">
                    <div className="text-3xl">🟢</div><div className="text-2xl font-bold text-green-700">{green}</div>
                    <div className="text-[10px] text-green-600 font-medium">Both criteria met</div>
                    <div className="text-[9px] text-green-500">Debt ≤60% + Balance ≥-3%</div>
                  </div>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-center">
                    <div className="text-3xl">🟡</div><div className="text-2xl font-bold text-yellow-700">{yellow}</div>
                    <div className="text-[10px] text-yellow-600 font-medium">One criterion breached</div>
                  </div>
                  <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-center">
                    <div className="text-3xl">🔴</div><div className="text-2xl font-bold text-red-700">{red}</div>
                    <div className="text-[10px] text-red-600 font-medium">Both criteria breached</div>
                    <div className="text-[9px] text-red-500">Debt &gt;60% AND Balance &lt;-3%</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {scores.filter(s => s.maastricht).sort((a,b) => {const o={red:0,yellow:1,green:2}; return o[a.maastricht]-o[b.maastricht];}).map(s => (
                    <span key={s.code} className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs border ${
                      s.maastricht==="green"?"bg-green-50 text-green-700 border-green-200":
                      s.maastricht==="yellow"?"bg-yellow-50 text-yellow-700 border-yellow-200":
                      "bg-red-50 text-red-700 border-red-200"}`}>
                      {s.flag} {s.code} <span className="text-[9px] opacity-70">{s.debtGdp}% / {s.bb>0?"+":""}{s.bb}%</span>
                    </span>
                  ))}
                </div>
                {withM.length === 0 && <div className="text-center text-slate-400 text-sm py-4">Enter debt + budget balance data to see compliance</div>}
              </div>
            );
          })()}

          <div className="flex items-center gap-3 mb-3 flex-wrap">
            <span className="text-sm font-medium text-slate-600">Sort:</span>
            {[["debtGdp","Highest Debt/GDP"],["best","Lowest Debt/GDP"],["debtPC","Debt per Capita"],["balance","Budget Balance"]].map(([k,l]) => (
              <button key={k} onClick={() => setHealthSort(k)} className={`text-xs px-3 py-1.5 rounded-full border transition ${healthSort===k?"bg-teal-600 text-white border-teal-600":"bg-white text-slate-600 border-slate-200"}`}>{l}</button>
            ))}
          </div>

          {healthData.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border overflow-hidden mb-4">
              <div className="grid text-[10px] font-bold uppercase tracking-wider bg-slate-100 px-3 py-2 text-slate-500" style={{ gridTemplateColumns: "40px 1fr 100px 100px 110px 60px" }}>
                <div>#</div><div>Country</div><div>Debt/GDP (%)</div><div>Debt/capita (€)</div><div>Budget bal. (%GDP)</div><div>Status</div>
              </div>
              {healthData.map((s, i) => (
                <div key={s.code} className={`grid items-center px-3 py-2 text-xs border-t border-slate-100 ${i%2===0?"bg-white":"bg-slate-50"}`} style={{ gridTemplateColumns: "40px 1fr 100px 100px 110px 60px" }}>
                  <div className="text-sm font-medium text-slate-500">{i+1}</div>
                  <div className="flex items-center gap-1.5 font-medium text-slate-700">{s.flag} {s.name}</div>
                  <div className="font-mono"><span className={s.debtGdp>60?"text-red-600 font-bold":"text-green-700"}>{s.debtGdp != null ? `${s.debtGdp}%` : "—"}</span></div>
                  <div className="font-mono text-slate-700">{s.debtPC != null ? `€${s.debtPC.toLocaleString()}` : "—"}</div>
                  <div className="font-mono"><span className={s.bb != null && s.bb < -3 ? "text-red-600 font-bold" : s.bb != null && s.bb >= 0 ? "text-green-700" : "text-slate-700"}>{s.bb != null ? `${s.bb > 0 ? "+" : ""}${s.bb}%` : "—"}</span></div>
                  <div className="text-center">{s.maastricht==="green"?"🟢":s.maastricht==="yellow"?"🟡":s.maastricht==="red"?"🔴":"—"}</div>
                </div>
              ))}
            </div>
          )}

          {healthData.length > 0 && <>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-700 mt-5 mb-3"><span>📊</span>Debt/GDP — Maastricht Threshold (60%)</h2>
            <div className="bg-white rounded-2xl p-4 shadow-sm border mb-4">
              <ResponsiveContainer width="100%" height={Math.max(200, healthData.length * 26 + 40)}>
                <BarChart data={healthData} layout="vertical" margin={{ left: 5, right: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={v => `${v}%`} />
                  <YAxis type="category" dataKey="name" width={85} tick={{ fontSize: 10, fill: "#64748b" }} tickFormatter={(v,i) => `${healthData[i]?.flag||""} ${v}`} />
                  <Tooltip formatter={v => [`${v}%`, "Debt/GDP"]} />
                  <ReferenceLine x={60} stroke="#dc2626" strokeWidth={2} strokeDasharray="8 4" label={{ value: "60% Maastricht", position: "top", fontSize: 10, fill: "#dc2626" }} />
                  <Bar dataKey="debtGdp" radius={[0,4,4,0]} barSize={16}>
                    {healthData.map((d,i) => <Cell key={i} fill={d.debtGdp>100?"#991b1b":d.debtGdp>60?"#dc2626":"#059669"} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>}

          {scatterData.length > 1 && <>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-700 mt-5 mb-3"><span>🎯</span>Debt/GDP vs. Budget Balance — Quadrant Map</h2>
            <div className="bg-white rounded-2xl p-4 shadow-sm border">
              <ResponsiveContainer width="100%" height={320}>
                <ScatterChart margin={{ left: 10, right: 30, top: 20, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" dataKey="debtGdp" name="Debt/GDP" tick={{ fontSize: 10 }} tickFormatter={v => `${v}%`} label={{ value: "Debt/GDP (%)", position: "bottom", fontSize: 11, fill: "#64748b" }} />
                  <YAxis type="number" dataKey="bb" name="Balance" tick={{ fontSize: 10 }} tickFormatter={v => `${v}%`} label={{ value: "Budget Balance (% GDP)", angle: -90, position: "insideLeft", fontSize: 11, fill: "#64748b" }} />
                  <ZAxis range={[80, 80]} />
                  <Tooltip content={({ payload }) => {
                    if (!payload?.length) return null;
                    const d = payload[0].payload;
                    return <div className="bg-white border rounded-lg shadow-lg p-2 text-xs"><div className="font-bold">{d.flag} {d.name}</div><div>Debt/GDP: {d.debtGdp}%</div><div>Balance: {d.bb>0?"+":""}{d.bb}%</div><div>Debt/capita: €{d.debtPC?.toLocaleString()}</div></div>;
                  }} />
                  <ReferenceLine x={60} stroke="#dc2626" strokeDasharray="6 3" />
                  <ReferenceLine y={-3} stroke="#dc2626" strokeDasharray="6 3" />
                  <Scatter data={scatterData} fill={TEAL}>
                    {scatterData.map((d,i) => <Cell key={i} fill={d.maastricht==="green"?"#059669":d.maastricht==="yellow"?"#d97706":"#dc2626"} />)}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-2 mt-3 text-xs text-slate-500">
                <div className="bg-green-50 rounded p-2 text-center border border-green-200">↙ Bottom-left = <strong className="text-green-700">healthy</strong> (low debt, balanced budget)</div>
                <div className="bg-red-50 rounded p-2 text-center border border-red-200">↗ Top-right = <strong className="text-red-700">at risk</strong> (high debt + deficit)</div>
              </div>
            </div>
          </>}

          {healthData.length === 0 && <div className="bg-slate-100 rounded-xl p-8 text-center text-slate-500 mt-4"><div className="text-3xl mb-2">💰</div>Enter government debt and budget balance in Data Entry to see financial health analysis</div>}
        </>}

        {/* ═══ CHARTS ═══ */}
        {tab === "charts" && <>
          {chartData.length > 0 && <>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-700 mt-5 mb-3"><span>🏆</span>EPSAS Readiness Score</h2>
            <div className="bg-white rounded-2xl p-4 shadow-sm border">
              <ResponsiveContainer width="100%" height={Math.max(200, chartData.length * 28 + 40)}>
                <BarChart data={chartData} layout="vertical" margin={{ left: 5, right: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" domain={[0, 14]} tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 10, fill: "#64748b" }} tickFormatter={(v,i) => `${chartData[i]?.flag||""} ${v}`} />
                  <Tooltip formatter={v => [`${v}/14`, "Score"]} />
                  <Bar dataKey="readiness" radius={[0,4,4,0]} barSize={16}>
                    {chartData.map((d,i) => <Cell key={i} fill={d.readiness>=10?"#059669":d.readiness>=6?"#d97706":"#dc2626"} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>}
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-700 mt-6 mb-3"><span>🗺️</span>Accrual Adoption Overview</h2>
          <div className="bg-white rounded-2xl p-4 shadow-sm border">
            <div className="grid grid-cols-4 gap-3 mb-3">
              {[["Full accrual","🟢"],["Modified accrual","🟡"],["Cash basis","🔴"],["Mixed/Trans.","🟠"]].map(([l,d]) => {
                const count = scores.filter(s => s.accrual===(l==="Mixed/Trans."?"Mixed/Transitional":l)).length;
                return <div key={l} className="text-center"><div className="text-2xl">{d}</div><div className="text-2xl font-bold text-slate-700">{count}</div><div className="text-[10px] text-slate-500">{l}</div></div>;
              })}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {scores.map(s => (
                <span key={s.code} className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs border ${s.accrual==="Full accrual"?"bg-green-50 text-green-700 border-green-200":s.accrual==="Modified accrual"?"bg-yellow-50 text-yellow-700 border-yellow-200":s.accrual==="Cash basis"?"bg-red-50 text-red-700 border-red-200":s.accrual==="Mixed/Transitional"?"bg-orange-50 text-orange-700 border-orange-200":"bg-slate-50 text-slate-400 border-slate-200"}`}>{s.flag} {s.code}</span>
              ))}
            </div>
          </div>
          {chartData.length===0 && <div className="mt-8 bg-slate-100 rounded-xl p-8 text-center text-slate-500"><div className="text-3xl mb-2">📊</div>Charts appear as you enter data</div>}
        </>}

        {/* ═══ DISCUSSION ═══ */}
        {tab === "discuss" && <>
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-700 mt-5 mb-3"><span>💬</span>Discussion Questions</h2>
          <div className="space-y-2.5">
            {[["🔴","Which countries still use cash accounting? What's holding them back from switching to accrual?"],
              ["🟡","Look at the countries with highest readiness scores. Do they share common traits — size, wealth, EU membership duration?"],
              ["🟢","Several countries have consolidated FS but NOT publicly accessible online. Is consolidation meaningful without transparency?"],
              ["🔵","Compare the Maastricht compliance map with the accrual adoption map. Does accounting sophistication correlate with fiscal discipline?"],
              ["🟣","Countries with high debt/GDP but good accounting (e.g. full accrual) vs. low debt but poor accounting. Which scenario is more dangerous?"],
              ["⚪","EPSAS remains voluntary after 12 years of preparation. Based on your research, how many more years to full implementation? What are the barriers?"],
              ["🟤","Does the debt per capita ranking change your perception of which countries are fiscally healthy? Why is per-capita more revealing than absolute numbers?"],
              ["🔶","Which country impressed you most with its transparency? Which one least? Why?"],
            ].map(([e,q],i) => (
              <div key={i} className="bg-white rounded-xl p-4 shadow-sm border flex gap-3 items-start hover:border-teal-300 transition-colors">
                <span className="text-xl flex-shrink-0">{e}</span><span className="text-sm text-slate-700 leading-relaxed">{q}</span>
              </div>
            ))}
          </div>
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-700 mt-6 mb-3"><span>📚</span>Key Sources</h2>
          <div className="bg-white rounded-2xl p-4 shadow-sm border text-sm space-y-2">
            {[["Eurostat EPSAS Overview","ec.europa.eu/eurostat/web/epsas"],["SWD(2025) 396 — Commission Progress Report","eur-lex.europa.eu"],["Eurostat 2025 Accounting Maturity Scores","ec.europa.eu/eurostat/web/epsas/key-documents"],["Council Directive 2011/85/EU","eur-lex.europa.eu"],["Eurostat Government Debt","doi.org/10.2908/GOV_10DD_GGD"],["Eurostat Budget Balance","ec.europa.eu/eurostat (gov_10dd_edpt1)"]].map(([l,u],i) => (
              <div key={i} className="flex items-start gap-2"><span className="text-teal-500">•</span><div><span className="font-medium text-slate-700">{l}</span><div className="text-xs text-slate-400">{u}</div></div></div>
            ))}
          </div>
          <div className="mt-5 rounded-2xl p-5 text-white shadow-lg" style={{ background: `linear-gradient(135deg, ${NAVY}, ${TEAL})` }}>
            <div className="text-sm font-bold mb-2">💡 Key Takeaway</div>
            <p className="text-sm leading-relaxed opacity-90">There is no single "EU consolidated financial statement." Each member state has its own framework at different maturity levels. EPSAS aims to change this — but after 12 years (since 2013), it remains voluntary. The diversity you've mapped IS the answer to why EPSAS matters — and why it's so hard to achieve.</p>
          </div>
        </>}

        <div className="mt-10 pt-4 border-t border-slate-200 text-center text-xs text-slate-400">
          <div>Ing. Anton Marci, PhD. · Bratislava University of Economics and Business (EUBA)</div>
          <div className="mt-0.5">Course: Accounting in the Public Sector · Host: Asst. Prof. Dr. Asta Šalienė</div>
        </div>
      </main>
    </div>
  );
}
