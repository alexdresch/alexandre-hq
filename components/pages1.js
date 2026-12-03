"use client";
import { useEffect, useState } from "react";
import { useHQ, Hd, Prog, Ed, Add, EditBtn, Icon, col, lines } from "./ui";

const Hero = ({ title, sub, children, kicker }) => (
  <div className="hero rise"><div>{kicker && <div className="note">{kicker}</div>}<h1>{title}</h1>{sub && <p>{sub}</p>}</div>{children}</div>);

/* ---------- HOME ---------- */
export function Home() {
  const { S, list, one, update, edit } = useHQ();
  const blocks = list("blocks"), ctr = one("counters"), up = one("upnext"), word = one("learnword");
  const now = new Date(), h = now.getHours();
  const iso = new Date().toISOString().slice(0, 10), apps = list("apps").filter((a) => a.data.appliedOn === iso).length + (+ctr?.data.apps || 0), msgs = list("people").filter((p) => p.data.messagedOn === iso).length + (+ctr?.data.msgs || 0), done = blocks.filter((b) => b.data.done).length;
  const rings = [[56, "pink", apps / (S.goalApps || 10)], [40, "green", msgs / (S.goalMsgs || 5)], [24, "teal", done / (blocks.length || S.goalBlocks || 10)]];
  const [go, setGo] = useState(false); useEffect(() => { const t = setTimeout(() => setGo(true), 150); return () => clearTimeout(t); }, []);
  const [, tick] = useState(0); useEffect(() => { const t = setInterval(() => tick((x) => x + 1), 30000); return () => clearInterval(t); }, []);
  let cd = "";
  if (up?.data.at) { const [hh, mm] = up.data.at.split(":").map(Number); const t = new Date(); t.setHours(hh, mm, 0, 0); const m = Math.round((t - new Date()) / 6e4); cd = m > 0 ? `in ${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min` : m > -30 ? "Happening now" : "Earlier today"; }
  const P = portfolio(useHQ());
  const strong = list("matches").filter((m) => !m.data.status && m.data.fit >= 85).length;
  return (<section>
    <div className="hero rise"><div><div className="note">{now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }).toUpperCase()}</div>
      <h1>{h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"}, {S.name || "Alexandre"}.</h1>
      <p>{up ? <>Next up: <b>{up.data.title}</b>{up.data.at ? <> at <b>{up.data.at}</b></> : null}. </> : null}<b>{strong} strong new match{strong === 1 ? "" : "es"}</b> waiting in Matches.</p></div>
      <svg className="scene" viewBox="0 0 170 96" aria-hidden="true"><circle cx="122" cy="34" r="16" fill="var(--yellow)"><animate attributeName="r" values="16;17.5;16" dur="4s" repeatCount="indefinite" /></circle><path d="M0 96V70q30-22 60-6t55-8q30-14 55 4v36z" fill="color-mix(in srgb,var(--green) 55%,var(--card))" /><path d="M0 96V80q40-16 80-2t90-6v24z" fill="var(--green)" /><path d="M28 24q6-6 12 0 6-4 10 2H24q0-3 4-2z" fill="var(--card)" opacity=".9"><animateTransform attributeName="transform" type="translate" values="0 0;10 0;0 0" dur="9s" repeatCount="indefinite" /></path></svg></div>
    <div className="bento">
      <div className="w c5 rise" style={{ "--i": 1 }}><Hd right={<button className="ed-btn" onClick={() => ctr ? edit(ctr) : edit(null, "counters", { apps: 0, msgs: 0 })}>Edit</button>}>Today's activity</Hd>
        <div className="rings"><svg viewBox="0 0 132 132">{rings.map(([r, c, p]) => { const L = 2 * Math.PI * r; return <g key={r}><circle className="bgc" cx="66" cy="66" r={r} stroke={col(c)} /><circle className="fg" cx="66" cy="66" r={r} stroke={col(c)} strokeDasharray={L} style={{ strokeDashoffset: go ? L * (1 - Math.min(1, p || 0)) : L }} /></g>; })}</svg>
          <div className="rl"><div style={{ color: "var(--pink)" }}>Apply<b className="num">{apps}<small>/{S.goalApps || 10}</small></b></div><div style={{ color: "var(--green)" }}>Reach out<b className="num">{msgs}<small>/{S.goalMsgs || 5}</small></b></div><div style={{ color: "var(--teal)" }}>Focus blocks<b className="num">{done}<small>/{blocks.length}</small></b></div></div></div></div>
      <div className="w c4 rise" style={{ "--i": 2 }}><Hd icon="cal" color="red" right={up && <EditBtn item={up} />}>Up next</Hd>
        {up ? <><div className="cd">{cd}</div><div className="big" style={{ margin: "4px 0 2px" }}>{up.data.title}</div><div className="note" style={{ fontSize: 13 }}>{up.data.sub}</div>
          <div className="acts">{up.data.link?.startsWith("https://") && <a className="pri" href={up.data.link} target="_blank" rel="noopener" style={{ background: "var(--blue)", color: "#fff", borderRadius: 980, padding: "7px 15px", fontSize: 14 }}>Join</a>}</div></>
          : <><div className="empty">Nothing else today.</div><Add colName="upnext" label="Add" /></>}</div>
      <div className="w c3 rise" style={{ "--i": 3 }}><Hd icon="chart" color="green">Portfolio</Hd>
        <a href="#invest" style={{ color: "inherit" }}><div className="big num">£{P.value.toFixed(2)}</div><div className={P.gain >= 0 ? "up" : "dn"} style={{ fontSize: 13.5, fontWeight: 600 }}>{P.gain >= 0 ? "▲" : "▼"} £{Math.abs(P.gain).toFixed(2)} · {P.pct.toFixed(1)}% all time</div>
          <Spark values={P.hist} /></a></div>
      <div className="w c8 rise" style={{ "--i": 4 }}><Hd icon="home" color="blue" right={<Add colName="blocks" label="Block" defaults={{ time: "", title: "", sub: "", color: "blue", done: false }} />}>Your day</Hd>
        <div className="flow">{blocks.map((b, i) => <div key={b.id} className={"blk" + (b.data.done ? " done" : "")} style={{ "--c": col(b.data.color) }} role="button" tabIndex={0}
          onClick={() => update(b.id, { done: !b.data.done })} onContextMenu={(e) => { e.preventDefault(); edit(b); }}>
          <span className="ck" /><div className="t">{b.data.time}</div><b>{b.data.title}</b><span>{b.data.sub}</span></div>)}</div>
        <div className="note" style={{ marginTop: 10 }}>Tap to tick off. Right-click (or long-press) to edit.</div></div>
      <div className="w c4 rise" style={{ "--i": 5 }}><Hd icon="spark" color="orange" right={<Add colName="activity" />}>Since yesterday</Hd>
        {list("activity").slice(0, 5).map((a) => <Ed key={a.id} item={a} className="ev"><span className="bar" style={{ "--c": col(a.data.color) }} /><div>{a.data.text}<small>{a.data.sub}</small></div></Ed>)}</div>
      <div className="w c8 rise" style={{ "--i": 6 }}><Hd icon="note" color="indigo" right={<Add colName="news" label="Story" />}>Top stories</Hd>
        <div className="stories">{list("news").slice(0, 3).map((n) => <Ed key={n.id} item={n} className="st" style={{ "--c": col(n.data.color) }}><span className="cat">{n.data.area}</span><h3>{n.data.title}</h3><p>{n.data.text}</p><small>{n.data.source}{n.data.url?.startsWith("https://") ? <> · <a href={n.data.url} target="_blank" rel="noopener">Read</a></> : null}</small></Ed>)}</div></div>
      <div className="w c4 rise" style={{ "--i": 7 }}><Hd icon="leaf" color="pink">Keep growing</Hd>
        {list("skills").slice(0, 1).map((s) => <Ed key={s.id} item={s}><div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}><b>{s.data.name}</b><span className="note" style={{ fontSize: 13 }}>{s.data.level}</span></div><div style={{ margin: "8px 0 16px" }}><Prog v={s.data.progress} c="pink" /></div></Ed>)}
        {word && <Ed item={word}><div style={{ fontSize: 12.5, color: "var(--mute)" }}>Word of the day</div><div style={{ fontSize: 17, fontWeight: 600, margin: "2px 0" }}>{word.data.word}</div><div style={{ fontSize: 13.5, color: "var(--mute)" }}>{word.data.text}</div></Ed>}</div>
    </div></section>);
}
export function portfolio({ S, list, one }) {
  const hold = list("holdings").map((h) => h.data);
  const auto = hold.reduce((s, h) => s + (+h.qty || 0) * (+h.price || 0), 0) + (+S.cash || 0);
  const value = S.valueOverride !== "" && S.valueOverride != null && !isNaN(+S.valueOverride) ? +S.valueOverride : auto;
  const moneyIn = +S.moneyIn || 0, gain = value - moneyIn, pct = moneyIn ? (gain / moneyIn) * 100 : 0;
  const hist = String(one("history")?.data.values || "").split(",").map(Number).filter((x) => !isNaN(x) && x);
  return { hold, value, moneyIn, gain, pct, hist, auto };
}
function Spark({ values }) {
  if (values.length < 2) return null;
  const mn = Math.min(...values), mx = Math.max(...values), d = values.map((v, i) => `${i ? "L" : "M"}${(i / (values.length - 1)) * 160},${40 - ((v - mn) / (mx - mn || 1)) * 34}`).join("");
  return <svg viewBox="0 0 160 44" style={{ width: "100%", height: 44, marginTop: 10 }}><path d={d} fill="none" stroke="var(--green)" strokeWidth="2.2" strokeLinecap="round" /></svg>;
}

/* ---------- AGENDA ---------- */
export function Agenda() {
  const { list, update } = useHQ();
  const now = new Date(), st = new Date(now); st.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], H0 = 8, H1 = 18, ph = 38, ev = list("events");
  const lists = [["Today", "blue", "cal"], ["Job search", "orange", "brief"], ["Life & admin", "green", "leaf"]];
  return (<section><Hero title="Agenda & reminders" sub="This week at a glance, with your shifts, calls and focus time."><Add colName="events" label="Event" defaults={{ day: (now.getDay() + 6) % 7, start: 9, len: 1, title: "", kind: "", color: "blue" }} /></Hero>
    <div className="wk rise" style={{ "--i": 1 }}><div />
      {days.map((d, i) => { const x = new Date(st); x.setDate(st.getDate() + i); return <div key={d} className={"h" + (x.toDateString() === now.toDateString() ? " td" : "")}>{d}<b>{x.getDate()}</b></div>; })}
      <div className="hrs">{Array.from({ length: H1 - H0 }, (_, i) => <div key={i}>{H0 + i}:00</div>)}</div>
      {days.map((_, i) => <div key={i} className="d" style={{ height: (H1 - H0) * ph }}>{ev.filter((e) => +e.data.day === i).map((e) => { const s = +e.data.start, top = Math.max(0, (s - H0) * ph), hh = Math.min((H1 - Math.max(s, H0)) * ph, (+e.data.len || 1) * ph) - 2;
        return <Ed key={e.id} item={e} className="e" style={{ "--c": col(e.data.color), top, height: hh }}><b>{e.data.title}</b>{e.data.kind}</Ed>; })}</div>)}</div>
    <div className="rem" style={{ marginTop: 20 }}>{lists.map(([n, c, ic], k) => { const its = list("todos").filter((t) => t.data.list === n);
      return <div key={n} className="w rise" style={{ "--i": k + 2, "--c": col(c) }}><div className="rh"><Icon id={ic} bg={c} /><b>{n}</b><span className="k">{its.filter((x) => !x.data.done).length}</span></div>
        {its.map((t) => <div key={t.id} className={"todo" + (t.data.done ? " done" : "")}><span className="cb" role="checkbox" aria-checked={!!t.data.done} tabIndex={0} onClick={() => update(t.id, { done: !t.data.done })} /><span style={{ flex: 1 }}>{t.data.text}{t.data.sub && <small>{t.data.sub}</small>}</span><EditBtn item={t} /></div>)}
        <Add colName="todos" label="New reminder" defaults={{ text: "", list: n, sub: "", done: false }} /></div>; })}</div></section>);
}

/* ---------- MATCHES ---------- */
export function Matches() {
  const { list, one, update, add } = useHQ();
  const [f, setF] = useState("all");
  const note = one("scoutnote"), all = list("matches").filter((m) => m.data.status !== "skipped" && m.data.status !== "added");
  const shown = all.filter((m) => f === "all" || m.data.type === f || (f === "saved" && m.data.status === "saved"));
  const toApp = async (m) => { await add("apps", { company: m.data.company, role: m.data.role, stage: "To apply", color: m.data.color, next: "Apply", link: m.data.link, timeline: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + ` | Matched (${m.data.fit}%)` }); update(m.id, { status: "added" }); };
  return (<section><Hero title="Matches" sub="Roles and people picked for you, with why they fit."><Add colName="matches" label="Add a match" defaults={{ type: "Job", fit: 80, exp: 80, skills: 80, loc: 80, color: "#007aff", status: "" }} /></Hero>
    {note && <Ed item={note} className="w rise" style={{ "--i": 1, marginBottom: 16 }}><div className="assist"><span className="av">S</span><div className="bubble"><p><b>Scout:</b> {note.data.text}</p><div className="chips">{String(note.data.prefs || "").split(",").filter(Boolean).map((p, i) => <span key={i} className="chip" style={{ "--c": col(["blue", "green", "orange", "purple"][i % 4]) }}>{p.trim()}</span>)}</div></div></div></Ed>}
    <div className="seg rise" style={{ "--i": 2 }}>{[["all", `All ${all.length}`], ["Job", "Jobs"], ["Grad scheme", "Grad schemes"], ["Person", "People"], ["saved", "Saved"]].map(([k, t]) => <button key={k} className={f === k ? "on" : ""} onClick={() => setF(k)}>{t}</button>)}</div>
    <div style={{ display: "grid", gap: 14 }}>{shown.map((m, i) => { const d = m.data; return <div key={m.id} className="w match rise" style={{ "--i": i }}>
      <div><div className="mh"><span className="logo" style={{ background: d.color || "#007aff" }}>{(d.company || "?")[0]}</span><div><b style={{ fontSize: 17 }}>{d.role}</b><small>{d.company} · {d.meta}</small></div><EditBtn item={m} /></div>
        <span className="chip" style={{ "--c": col(d.type === "Person" ? "teal" : d.type === "Grad scheme" ? "green" : "blue") }}>{d.type}</span>{d.status === "saved" && <span className="chip" style={{ "--c": col("orange"), marginLeft: 6 }}>Saved</span>}
        <ul className="why">{lines(d.why).map((x, j) => <li key={j}>{x}</li>)}{lines(d.warn).map((x, j) => <li key={"w" + j} className="w">{x}</li>)}</ul>
        <div className="acts"><button className="pri" onClick={() => toApp(m)}>{d.type === "Person" ? "Add to network" : "Add to applications"}</button>
          {d.link?.startsWith("https://") && <a className="tint" href={d.link} target="_blank" rel="noopener" style={{ padding: "7px 15px", borderRadius: 980, fontSize: 14, background: "color-mix(in srgb,var(--blue) 12%,transparent)" }}>Open</a>}
          <button className="tint" onClick={() => update(m.id, { status: d.status === "saved" ? "" : "saved" })}>{d.status === "saved" ? "Unsave" : "Save"}</button>
          <button className="plain" style={{ color: "var(--mute)" }} onClick={() => update(m.id, { status: "skipped" })}>Not for me</button></div></div>
      <div className="fit"><div className="fitbig">{d.fit}%</div><div className="note" style={{ marginBottom: 12 }}>match</div>
        {[["Experience", d.exp], ["Skills", d.skills], ["Location", d.loc]].map(([k, v]) => <div key={k} className="row"><span>{k}</span><Prog v={v} c="green" /><span>{v}</span></div>)}</div></div>; })}
      {!shown.length && <div className="empty">No matches here. The scout adds new ones at 07:22 and 13:10.</div>}</div></section>);
}

/* ---------- APPLICATIONS ---------- */
const STG = ["To apply", "Applied", "Screening", "Interview", "Offer"];
const SC = { Interview: "purple", Rejected: "red", "No reply": "mute", "To apply": "orange", Offer: "green", Screening: "indigo", Applied: "blue" };
export function Apps() {
  const { list, edit } = useHQ();
  const apps = list("apps"), [sel, setSel] = useState(apps[0]?.id), [q, setQ] = useState("");
  const a = apps.find((x) => x.id === sel) || apps[0];
  const n = (s) => apps.filter((x) => STG.indexOf(x.data.stage) >= STG.indexOf(s) || (s === "Applied" && ["Rejected", "No reply"].includes(x.data.stage))).length;
  const shown = apps.filter((x) => !q || (x.data.company + x.data.role).toLowerCase().includes(q.toLowerCase()));
  return (<section><Hero title="Applications" sub="Every application, its stage and what happens next. Updated from your email."><Add colName="apps" label="Add application" defaults={{ stage: "To apply", color: "#007aff", timeline: "" }} /></Hero>
    <div className="funnel rise" style={{ "--i": 1 }}>{[["Total", apps.length, "mute", 6], ["Applied", n("Applied"), "blue", 5], ["Screening", n("Screening"), "indigo", 3], ["Interview", n("Interview"), "purple", 2], ["Offer", n("Offer"), "green", 1.4]].map(([k, v, c, f]) => <div key={k} className="fs" style={{ "--c": col(c), "--f": f }}><b className="num">{v}</b><span>{k}</span></div>)}</div>
    <div className="split"><div className="w rise" style={{ "--i": 2, padding: 10 }}><input placeholder="Search applications" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: "100%", margin: "4px 0 6px" }} />
      <div className="al">{shown.map((x) => <button key={x.id} className={"ai" + (a?.id === x.id ? " on" : "")} onClick={() => setSel(x.id)}><span className="logo" style={{ background: x.data.color || "#007aff" }}>{(x.data.company || "?")[0]}</span><span><b>{x.data.company}</b><small>{x.data.role}</small></span><span className="chip" style={{ "--c": col(SC[x.data.stage] || "blue") }}>{x.data.stage}</span></button>)}</div></div>
      <div className="w rise" style={{ "--i": 3 }}>{a ? (() => { const d = a.data, si = STG.indexOf(d.stage), closed = si < 0; return <>
        <div className="mh"><span className="logo" style={{ background: d.color || "#007aff" }}>{(d.company || "?")[0]}</span><div><b style={{ fontSize: 20 }}>{d.company}</b><small>{d.role}</small></div><div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>{d.link?.startsWith("https://") && <a href={d.link} target="_blank" rel="noopener" style={{ alignSelf: "center", fontSize: 14 }}>Open posting</a>}<button className="tint" onClick={() => edit(a)}>Edit</button></div></div>
        <div className="step">{STG.map((x, i) => <div key={x} className={closed ? (i <= 1 ? "d" : "") : i < si ? "d" : i === si ? "cur" : ""}><i>{(closed ? i <= 1 : i < si) ? "✓" : ""}</i>{x}</div>)}</div>
        {closed && <span className="chip" style={{ "--c": col(SC[d.stage]) }}>{d.stage}</span>}
        <div className="nextbox"><b>Next:</b> {d.next || "Nothing to do."}</div>
        <ul className="tline">{lines(d.timeline).map((l, i) => { const [dt, ...t] = l.split("|"); return <li key={i}><span className="dt">{dt.trim()}</span><span className="dd" style={{ "--c": col(i === lines(d.timeline).length - 1 ? "blue" : "indigo") }} /><span>{t.join("|").trim()}</span></li>; })}</ul></>; })()
        : <div className="empty">No applications yet.</div>}</div></div></section>);
}

/* ---------- NETWORK ---------- */
export function Network() {
  const { list } = useHQ();
  return (<section><Hero title="Network" sub="People you've met or messaged, and when to get back in touch."><Add colName="people" label="Add person" defaults={{ color: "blue" }} /></Hero>
    <div className="bento">{list("people").map((p, k) => <Ed key={p.id} item={p} className="w c4 rise" style={{ "--i": k }}>
      <div className="mh"><span className="av" style={{ background: col(p.data.color) }}>{(p.data.name || "?")[0]}</span><div><b>{p.data.name}</b><small>{p.data.role}</small></div></div>
      <div style={{ fontSize: 13.5, color: "var(--mute)" }}>{p.data.last}</div><div style={{ fontSize: 14, marginTop: 4 }}><b style={{ color: col(p.data.color) }}>Next:</b> {p.data.next}</div></Ed>)}</div></section>);
}
