"use client";
import { useEffect, useRef, useState } from "react";
import { useHQ, Hd, Prog, Ed, Add, EditBtn, col, lines, up } from "./ui";
import { portfolio } from "./pages1";

const Hero = ({ title, sub, children, kicker }) => (
  <div className="hero rise"><div>{kicker && <div className="note">{kicker}</div>}<h1>{title}</h1>{sub && <p>{sub}</p>}</div>{children}</div>);
const nums = (s) => String(s || "").split(",").map(Number).filter((x) => !isNaN(x) && x);

/* ---------- INVESTMENTS ---------- */
export function Invest() {
  const hq = useHQ(), { S, list, one, edit, update } = hq, P = portfolio(hq);
  const hist = one("history"), lesson = one("lesson"), [ans, setAns] = useState("");
  const goalPct = S.investGoal ? Math.min(100, (P.value / S.investGoal) * 100) : 0;
  const crypto = P.hold.filter((h) => h.type === "Crypto").reduce((s, h) => s + h.qty * h.price, 0);
  const big = P.hold.map((h) => [h.name, h.qty * h.price]).sort((a, b) => b[1] - a[1])[0];
  const [go, setGo] = useState(false); useEffect(() => { const t = setTimeout(() => setGo(true), 150); return () => clearTimeout(t); }, []);
  const settings = one("settings");
  return (<section>
    <div className="hero rise"><div><div className="note">Portfolio value {S.valueOverride ? "· set by you" : ""}</div><h1 className="num" style={{ cursor: "pointer" }} onClick={() => settings && edit(settings)}>£{P.value.toFixed(2)}</h1>
      <p><span className={P.gain >= 0 ? "up" : "dn"} style={{ fontWeight: 600 }}>{P.gain >= 0 ? "▲" : "▼"} £{Math.abs(P.gain).toFixed(2)} ({P.pct.toFixed(1)}%)</span> since you started · £{P.moneyIn} put in · £{S.cash || 0} cash ready</p></div>
      <button className="tint" onClick={() => settings && edit(settings)}>Edit money settings</button></div>
    <div className="ticker rise" style={{ "--i": 1, marginBottom: 16 }}>{list("markets").map((m) => <Ed key={m.id} item={m} className="tk">{m.data.name}<b className="num">{m.data.value}</b><span className={up(m.data.change)}>{m.data.change}</span></Ed>)}<button className="add" onClick={() => edit(null, "markets", {})}>+</button></div>
    <div className="bento">
      <div className="w c8 rise" style={{ "--i": 2 }}><Hd right={hist && <EditBtn item={hist} label="Edit history" />}>Value against money put in</Hd><Chart v={nums(hist?.data.values)} m={nums(hist?.data.moneyIn)} /></div>
      <div className="w c4 rise" style={{ "--i": 3 }}><Hd>Goal</Hd><div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <svg viewBox="0 0 100 100" width="104" height="104" style={{ transform: "rotate(-90deg)", flex: "none" }}><circle cx="50" cy="50" r="42" fill="none" stroke="var(--card2)" strokeWidth="10" /><circle cx="50" cy="50" r="42" fill="none" stroke="var(--green)" strokeWidth="10" strokeLinecap="round" strokeDasharray="264" style={{ strokeDashoffset: go ? 264 * (1 - goalPct / 100) : 264, transition: "stroke-dashoffset 1.4s" }} /></svg>
        <div><div className="big num">{Math.round(goalPct)}%</div><div className="note" style={{ fontSize: 13 }}>£{Math.round(P.value)} of £{S.investGoal} by {S.investGoalDate}</div><div style={{ fontSize: 13, marginTop: 6 }}>£{S.monthlyTopup}/month top-up</div></div></div></div>
      <div className="w c8 rise" style={{ "--i": 4 }}><Hd right={<Add colName="holdings" label="Holding" />}>Holdings</Hd><div style={{ overflowX: "auto" }}><table><thead><tr><th>Name</th><th className="n">Qty</th><th className="n">Price</th><th className="n">Value</th><th className="n">Today</th><th className="n">Total</th><th className="n">Share</th></tr></thead>
        <tbody>{list("holdings").map((h) => { const d = h.data, v = d.qty * d.price, t = d.avg ? (d.price / d.avg - 1) * 100 : 0; return <tr key={h.id} className="ed-row" onClick={() => edit(h)}><td><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 3, background: d.color, marginRight: 8 }} /><b>{d.name}</b></td><td className="n">{d.qty}</td><td className="n">£{d.price}</td><td className="n">£{v.toFixed(2)}</td><td className={"n " + up(d.day)}>{d.day}</td><td className={"n " + (t >= 0 ? "up" : "dn")}>{t >= 0 ? "+" : ""}{t.toFixed(1)}%</td><td className="n">{P.value ? Math.round((v / P.value) * 100) : 0}%</td></tr>; })}
          <tr><td><b>Cash</b></td><td /><td /><td className="n">£{(+S.cash || 0).toFixed(2)}</td><td /><td /><td className="n">{P.value ? Math.round(((+S.cash || 0) / P.value) * 100) : 0}%</td></tr></tbody></table></div><div className="note" style={{ marginTop: 8 }}>Click a row to change quantity, prices or delete it.</div></div>
      <div className="w c4 rise" style={{ "--i": 5 }}><Hd>Health check</Hd>
        {[["Biggest position", big ? `${big[0]} ${Math.round((big[1] / (P.value || 1)) * 100)}%` : "–", big ? (big[1] / (P.value || 1)) * 500 : 0, "orange"], [`Crypto (cap ${S.cryptoCap || 10}%)`, `${Math.round((crypto / (P.value || 1)) * 100)}%`, ((crypto / (P.value || 1)) * 100 / (S.cryptoCap || 10)) * 100, "yellow"], ["Positions", `${P.hold.length}`, P.hold.length * 12, "green"]].map(([a, b, p, c]) =>
          <div key={a} style={{ marginBottom: 12 }}><div style={{ fontSize: 13.5, marginBottom: 4, display: "flex", justifyContent: "space-between" }}><span>{a}</span><b>{b}</b></div><Prog v={p} c={c} /></div>)}
        <div style={{ fontSize: 13.5, display: "flex", justifyContent: "space-between" }}><span>Fees paid so far</span><b>£{S.feesPaid || 0}</b></div></div>
      <List title="Coming up" c="ievents" cls="c4" i={6} row={(d) => <><span className="bar" style={{ "--c": "var(--blue)" }} /><div>{d.text}</div><span className="tm">{d.date}</span></>} />
      <List title="Watchlist" c="watch" cls="c4" i={7} row={(d) => <><div><b>{d.name}</b><small>{d.note}</small></div><span className="tm num">{d.price}</span></>} />
      <List title="News on what you own" c="hnews" cls="c4" i={8} row={(d) => <div><b>{d.name}</b><small>{d.text}</small></div>} />
      <div className="w c6 rise" style={{ "--i": 9 }}><Hd right={<Add colName="ideas" label="Idea" />}>Ideas</Hd>{list("ideas").slice(-3).reverse().map((x) => <Ed key={x.id} item={x} style={{ marginBottom: 14 }}>
        <div className="mh"><div><b style={{ fontSize: 16 }}>{x.data.name}</b><small>{x.data.date} · {x.data.meta}</small></div>{x.data.decision && <span className="chip" style={{ marginLeft: "auto", "--c": col(x.data.decision === "Bought" ? "green" : x.data.decision === "Pass" ? "mute" : "orange") }}>{x.data.decision}</span>}</div>
        <ul className="why">{lines(x.data.pros).map((p, i) => <li key={i}>{p}</li>)}{lines(x.data.cons).map((p, i) => <li key={"c" + i} className="w">{p}</li>)}</ul></Ed>)}<div className="note">Research, not advice.</div></div>
      <div className="w c6 rise" style={{ "--i": 10 }}><Hd right={lesson && <EditBtn item={lesson} />}>Learn</Hd>{lesson && <>
        <span className="chip">Concept · {lesson.data.concept}</span><p style={{ fontSize: 14, margin: "10px 0 12px" }}>{lesson.data.text}</p>
        <div className="quiz"><b style={{ fontSize: 14 }}>Quick check: {lesson.data.q}</b>{["a", "b"].map((k) => <button key={k} className={ans === k ? (k === lesson.data.right ? "ok" : "no") : ""} onClick={() => setAns(k)}>{lesson.data[k]}{ans === k && k === lesson.data.right ? " ✓" : ""}</button>)}</div>
        <div style={{ marginTop: 14, fontSize: 12.5, color: "var(--mute)" }}>Glossary you've learned</div><div className="gl" style={{ marginTop: 6 }}>{String(lesson.data.glossary || "").split(",").filter(Boolean).map((g) => <span key={g} className="chip" style={{ "--c": "var(--mute)" }}>{g.trim()}</span>)}</div></>}</div>
      <div className="w c12 rise" style={{ "--i": 11 }}><Hd right={<Add colName="plan" label="Month" />}>Money plan</Hd><table><thead><tr><th>Month</th><th className="n">Top-up</th><th className="n">Invested</th><th>Note</th></tr></thead>
        <tbody>{list("plan").map((p) => <tr key={p.id} className="ed-row" onClick={() => edit(p)}><td>{p.data.month}</td><td className="n">£{p.data.topup}</td><td className="n">£{p.data.invested}</td><td>{p.data.note}</td></tr>)}</tbody></table></div>
    </div></section>);
}
function List({ title, c, cls, i, row }) {
  const { list } = useHQ();
  return <div className={"w rise " + cls} style={{ "--i": i }}><Hd right={<Add colName={c} />}>{title}</Hd>{list(c).map((x) => <Ed key={x.id} item={x} className="ev">{row(x.data)}</Ed>)}</div>;
}
function Chart({ v, m }) {
  const ref = useRef(null), [w, setW] = useState(0);
  useEffect(() => { const ro = new ResizeObserver(([e]) => setW(e.contentRect.width)); ref.current && ro.observe(ref.current); return () => ro.disconnect(); }, []);
  if (v.length < 2) return <div className="empty">Add values in Edit history to draw the chart.</div>;
  const H = 230, p = { l: 44, r: 12, t: 12, b: 20 }, all = [...v, ...m], mn = Math.min(...all) * 0.97, mx = Math.max(...all) * 1.02;
  const x = (i, n) => p.l + (i * (w - p.l - p.r)) / (n - 1), y = (k) => p.t + (1 - (k - mn) / (mx - mn || 1)) * (H - p.t - p.b);
  const L = (a) => a.map((k, i) => (i ? "L" : "M") + x(i, a.length).toFixed(1) + "," + y(k).toFixed(1)).join("");
  const ticks = [mn, (mn + mx) / 2, mx].map((t) => Math.round(t / 10) * 10);
  return <div className="fig" ref={ref}>{w > 0 && <svg role="img" aria-label="Portfolio value against money put in"><defs><linearGradient id="gg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#34c759" stopOpacity=".25" /><stop offset="1" stopColor="#34c759" stopOpacity="0" /></linearGradient></defs>
    {ticks.map((t) => <g key={t}><line x1={p.l} x2={w - p.r} y1={y(t)} y2={y(t)} stroke="var(--line)" /><text x={p.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--mute)">£{t}</text></g>)}
    <path d={`${L(v)}L${x(v.length - 1, v.length)},${H - p.b}L${x(0, v.length)},${H - p.b}Z`} fill="url(#gg)" />
    {m.length > 1 && <path d={L(m)} fill="none" stroke="var(--faint)" strokeWidth="1.5" strokeDasharray="4 4" />}
    <path d={L(v)} fill="none" stroke="var(--green)" strokeWidth="2.4" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset="1"><animate attributeName="stroke-dashoffset" from="1" to="0" dur="1.2s" fill="freeze" /></path>
    <circle cx={x(v.length - 1, v.length)} cy={y(v[v.length - 1])} r="4.5" fill="var(--green)" /></svg>}</div>;
}

/* ---------- GROWTH ---------- */
export function Growth() {
  const { list, one } = useHQ(), rev = one("review");
  return (<section><div className="hero rise"><div><h1>Growth</h1><p>Goals for this quarter, skills you're building, habits and reading.</p></div>
    <svg className="scene" viewBox="0 0 170 96" aria-hidden="true"><rect x="60" y="62" width="50" height="34" rx="6" fill="var(--orange)" opacity=".85" /><path d="M85 62V30" stroke="var(--green)" strokeWidth="4" strokeLinecap="round" /><path d="M85 44c-14-2-20-12-18-22 12 0 18 8 18 22zM85 38c12-4 22-2 26 8-10 6-20 2-26-8z" fill="var(--green)"><animateTransform attributeName="transform" type="rotate" values="-2 85 60;2 85 60;-2 85 60" dur="5s" repeatCount="indefinite" /></path></svg></div>
    <div className="bento">
      <div className="w c6 rise" style={{ "--i": 1 }}><Hd right={<Add colName="goals" label="Goal" defaults={{ progress: 0, color: "blue" }} />}>Goals</Hd>{list("goals").map((g) => <Ed key={g.id} item={g} style={{ marginBottom: 14 }}><div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}><b>{g.data.title}</b><span className="note" style={{ fontSize: 13 }}>{g.data.sub}</span></div><div style={{ marginTop: 7 }}><Prog v={g.data.progress} c={g.data.color} /></div></Ed>)}</div>
      <div className="w c6 rise" style={{ "--i": 2 }}><Hd right={<Add colName="skills" label="Skill" defaults={{ progress: 0, color: "teal" }} />}>Skills</Hd>{list("skills").map((s) => <Ed key={s.id} item={s} style={{ marginBottom: 12 }}><div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}><span>{s.data.name}</span><span className="chip" style={{ "--c": col(s.data.color) }}>{s.data.level}</span></div><div style={{ marginTop: 7 }}><Prog v={s.data.progress} c={s.data.color} /></div></Ed>)}</div>
      <div className="w c7 rise" style={{ "--i": 3 }}><Hd right={<Add colName="habits" label="Habit" defaults={{ weeks: "0,0,0,0,0,0,0,0,0,0,0,0,0,0,0" }} />}>Habits · last 15 weeks</Hd>{list("habits").map((h) => <Ed key={h.id} item={h} style={{ display: "grid", gridTemplateColumns: "96px minmax(0,1fr)", gap: 10, alignItems: "center", marginBottom: 10 }}><span style={{ fontSize: 13.5 }}>{h.data.name}</span><div className="heat">{String(h.data.weeks || "").split(",").slice(-15).map((v, i) => <i key={i} data-v={Math.max(0, Math.min(3, +v || 0))} />)}</div></Ed>)}<div className="note">Darker = more days that week. Click a habit to update it.</div></div>
      <div className="w c5 rise" style={{ "--i": 4 }}><Hd right={<Add colName="books" label="Book" defaults={{ status: "Next", color: "#5856d6" }} />}>Reading</Hd>{list("books").map((b) => <Ed key={b.id} item={b} className="book"><span className="cover" style={{ background: b.data.color }} /><div><b>{b.data.title}</b><small>{b.data.author}</small></div><span className="chip" style={{ "--c": col(b.data.status === "Finished" ? "green" : b.data.status === "Reading" ? "blue" : "mute") }}>{b.data.status}</span></Ed>)}</div>
      {rev && <Ed item={rev} className="w c12 rise" style={{ "--i": 5 }}><Hd>Weekly review</Hd><div className="bento" style={{ gap: 12 }}>{[["Wins", "wins", "green"], ["Lessons", "lessons", "orange"], ["Next week", "next", "blue"]].map(([t, k, c]) => <div key={k} style={{ gridColumn: "span 4" }}><b style={{ color: col(c) }}>{t}</b><p style={{ fontSize: 14, margin: "6px 0", whiteSpace: "pre-line" }}>{rev.data[k]}</p></div>)}</div></Ed>}
    </div></section>);
}

/* ---------- NOTES ---------- */
export function Notes() {
  const { list, update, add, remove } = useHQ(), ns = list("notes").slice().reverse();
  const [cur, setCur] = useState(ns[0]?.id), n = ns.find((x) => x.id === cur) || ns[0];
  const [t, setT] = useState(n?.data.title || ""), [b, setB] = useState(n?.data.body || "");
  useEffect(() => { setT(n?.data.title || ""); setB(n?.data.body || ""); }, [n?.id]);
  useEffect(() => { if (!n) return; const h = setTimeout(() => { if (t !== n.data.title || b !== n.data.body) update(n.id, { title: t, body: b, date: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" }) }); }, 800); return () => clearTimeout(h); }, [t, b]);
  return (<section><Hero title="Notes & journal" sub="Call notes, ideas, and one line a day about how it went."><button className="pri" onClick={() => add("notes", { title: "New note", body: "", date: "Now" })}>+ New note</button></Hero>
    <div className="notes rise" style={{ "--i": 1 }}><div className="w nl" style={{ padding: 8 }}>{ns.map((x) => <button key={x.id} className={x.id === n?.id ? "on" : ""} onClick={() => setCur(x.id)}><b>{x.data.title}</b><small>{x.data.date}</small></button>)}</div>
      <div className="w ed">{n ? <><div className="note" style={{ display: "flex" }}>{n.data.date} · saves automatically<button className="plain" style={{ marginLeft: "auto", color: "var(--red)" }} onClick={() => remove(n.id)}>Delete</button></div><input value={t} onChange={(e) => setT(e.target.value)} aria-label="Title" /><textarea value={b} onChange={(e) => setB(e.target.value)} aria-label="Note" /></> : <div className="empty">No notes yet.</div>}</div></div></section>);
}

/* ---------- PORTFOLIO ---------- */
export function Portfolio() {
  const { list } = useHQ();
  return (<section><Hero title="Portfolio & docs" sub="What I've built and the documents I send with applications."><Add colName="projects" label="Project" defaults={{ grad: "linear-gradient(140deg,#5ac8fa,#007aff)" }} /></Hero>
    <div className="proj">{list("projects").map((p, i) => <Ed key={p.id} item={p} className="w rise" style={{ "--i": i + 1 }}><div className="pa" style={{ background: p.data.grad }}><span style={{ color: "#fff", fontSize: 40, fontWeight: 700 }}>{(p.data.title || "?")[0]}</span></div><div className="note">{p.data.meta}</div><h3 style={{ fontSize: 17, margin: "3px 0 6px" }}>{p.data.title}</h3><p style={{ margin: "0 0 8px", fontSize: 14, color: "var(--mute)" }}>{p.data.desc}</p>{p.data.link?.startsWith("https://") && <a href={p.data.link} target="_blank" rel="noopener">Open</a>}</Ed>)}</div>
    <div className="bento" style={{ marginTop: 18 }}>
      <div className="w c7 rise" style={{ "--i": 4 }}><Hd right={<Add colName="docs" label="Document" defaults={{ kind: "PDF" }} />}>Documents</Hd>{list("docs").map((d) => <Ed key={d.id} item={d} className="doc"><span className="ic" style={{ background: col(d.data.kind === "PDF" ? "red" : "blue") }}>{d.data.kind}</span><div><b>{d.data.title}</b><small>{d.data.sub}</small></div>{d.data.link?.startsWith("https://") && <a href={d.data.link} target="_blank" rel="noopener" style={{ marginLeft: "auto" }}>Open</a>}</Ed>)}</div>
      <div className="w c5 rise" style={{ "--i": 5 }}><Hd right={<Add colName="milestones" label="Milestone" defaults={{ color: "blue" }} />}>Milestones</Hd>{list("milestones").map((m) => <Ed key={m.id} item={m} className="ev"><span className="bar" style={{ "--c": col(m.data.color) }} /><div>{m.data.text}</div><span className="tm">{m.data.date}</span></Ed>)}</div>
    </div></section>);
}

/* ---------- SETTINGS ---------- */
export function Settings() {
  const { S, one, edit, list, live } = useHQ(), s = one("settings");
  const fb = list("feedback");
  const Row = ({ k, label, sub, v }) => <div className="row"><div>{label}{sub && <small>{sub}</small>}</div><span>{v ?? String(S[k] ?? "")}</span></div>;
  return (<section><Hero title="Settings" sub="Everything that drives the system, in one place.">{s && <button className="pri" onClick={() => edit(s)}>Edit settings</button>}</Hero>
    <div className="bento"><div className="c6">
      <div className="gt">Daily goals</div><div className="grp rise" style={{ "--i": 1 }}><Row k="goalApps" label="Applications per day" /><Row k="goalMsgs" label="Messages per day" /><Row k="hours" label="Working hours" sub="The plan fills this window" /><Row label="No plan on Pear Tree days" v={S.skipOnShift ? "On" : "Off"} /></div>
      <div className="gt">Money</div><div className="grp rise" style={{ "--i": 2 }}><Row k="moneyIn" label="Money put in (£)" /><Row k="cash" label="Cash ready (£)" /><Row k="monthlyTopup" label="Monthly top-up (£)" /><Row k="cryptoCap" label="Crypto cap (%)" /><Row label="Portfolio value" v={S.valueOverride ? `£${S.valueOverride} (set by you)` : "Automatic"} /></div></div>
      <div className="c6">
        <div className="gt">Agents · last run</div><div className="grp rise" style={{ "--i": 3 }}><Row label="Account" v={live ? "Signed in" : "Demo"} />{list("runs").map((r) => <div key={r.id} className="row ed-row" onClick={() => edit(r)}><div>{r.data.agent}<small>{r.data.at} · {r.data.note}</small></div><span className="chip" style={{ "--c": col(r.data.status === "ok" ? "green" : r.data.status === "warning" ? "orange" : "red") }}>{r.data.status === "ok" ? "Working" : r.data.status === "warning" ? "Check" : "Failed"}</span></div>)}</div>
        <div className="gt">Report a problem or ask for a change</div><div className="grp rise" style={{ "--i": 4 }}>{fb.map((f) => <div key={f.id} className="row ed-row" onClick={() => edit(f)}><div>{f.data.text}<small>{f.data.kind}</small></div><span className="chip" style={{ "--c": col(f.data.status === "Done" ? "green" : "orange") }}>{f.data.status || "Open"}</span></div>)}<div className="row"><Add colName="feedback" label="Report something" defaults={{ kind: "Bug", status: "Open" }} /></div></div></div></div></section>);
}

/* ---------- ABOUT (public) ---------- */
export function About() {
  const steps = [["Scout", "Twice a day an AI agent searches job boards and startup news, checks each posting is open, and scores it against my rules (0–2 years, product roles, London first).", "orange"], ["Inbox reader", "Every hour an agent reads new emails: confirmations, rejections, interview invites and replies move applications along on their own.", "blue"], ["Morning brief", "At 07:10 an agent builds my day from my routine and calendar, skips days I have a shift, and writes six neutral news summaries.", "indigo"], ["Investment brief", "Each weekday it checks markets and my holdings, suggests at most one researched idea, and teaches one concept.", "green"], ["This site", "Next.js on Vercel with a Supabase database. Agents write to the database; I can edit anything by hand, and my edits always win.", "pink"]];
  return (<section><Hero kicker="CASE STUDY" title="How I built this" sub="A personal operating system for a job search, money and growth, run by AI agents I set up with Claude." />
    <div className="bento">{steps.map(([t, d, c], i) => <div key={t} className="w c4 rise" style={{ "--i": i + 1 }}><span className="chip" style={{ "--c": col(c) }}>{String(i + 1).padStart(2, "0")}</span><h3 style={{ fontSize: 18, margin: "10px 0 6px" }}>{t}</h3><p style={{ margin: 0, fontSize: 14.5, color: "var(--mute)" }}>{d}</p></div>)}
      <div className="w c8 rise" style={{ "--i": 6 }}><Hd>What I learned</Hd><p style={{ fontSize: 15, margin: 0 }}>Agents are only as reliable as the shared state they write to. Moving from spreadsheets to one database with clear rules (agents add, I decide, my edits win) removed most of the glitches. The demo you're looking at uses sample data; my real data stays behind my login.</p></div></div></section>);
}
