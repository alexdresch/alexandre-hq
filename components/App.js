"use client";
import { useCallback, useEffect, useState } from "react";
import { useStore, supabase } from "@/lib/store";
import { Ctx, Sheet } from "./ui";
import { Home, Agenda, Matches, Apps, Network } from "./pages1";
import { Invest, Growth, Notes, Portfolio, Settings, About } from "./pages2";

const PAGES = [
  ["home", "Home", "home", "blue"], ["agenda", "Agenda & reminders", "cal", "red"],
  ["matches", "Matches", "spark", "orange", "Career"], ["apps", "Applications", "brief", "indigo"], ["network", "Network", "people", "teal"],
  ["invest", "Investments", "chart", "green", "Life"], ["growth", "Growth", "leaf", "pink"], ["notes", "Notes & journal", "note", "yellow"], ["portfolio", "Portfolio & docs", "star", "purple"],
  ["settings", "Settings", "gear", "#8e8e93", "System"], ["about", "How I built this", "info", "#5ac8fa"],
];
const VIEWS = { home: Home, agenda: Agenda, matches: Matches, apps: Apps, network: Network, invest: Invest, growth: Growth, notes: Notes, portfolio: Portfolio, settings: Settings, about: About };

export default function App() {
  const store = useStore();
  const [route, setRoute] = useState("home");
  const readHash = () => { const r = location.hash.slice(1); return VIEWS[r] ? r : "home"; };
  const [sheet, setSheet] = useState(null);
  const [cmd, setCmd] = useState(false);
  const [q, setQ] = useState("");
  const [login, setLogin] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setRoute(readHash()); setMounted(true); const t = setTimeout(() => setRoute(readHash()), 50); return () => clearTimeout(t); }, []);

  useEffect(() => {
    const go = () => { const r = location.hash.slice(1); setRoute(VIEWS[r] ? r : "home"); scrollTo(0, 0); };
    go(); addEventListener("hashchange", go);
    const k = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setCmd(true); setQ(""); } };
    addEventListener("keydown", k);
    return () => { removeEventListener("hashchange", go); removeEventListener("keydown", k); };
  }, []);

  const edit = useCallback((item, col, defaults) => setSheet({ item, col: item?.col || col, defaults }), []);
  const S = store.one("settings")?.data || {};
  const View = VIEWS[route];
  const counts = { matches: store.list("matches").filter((m) => !m.data.status).length, apps: store.list("apps").filter((a) => !["Rejected", "No reply"].includes(a.data.stage)).length, agenda: store.list("todos").filter((t) => !t.data.done).length };
  const hits = PAGES.filter((p) => p[1].toLowerCase().includes(q.toLowerCase())).map((p) => [p[1], p[0], "Page"])
    .concat(q ? store.items.filter((x) => JSON.stringify(x.data).toLowerCase().includes(q.toLowerCase())).slice(0, 8).map((x) => [x.data.title || x.data.name || x.data.company || x.data.text || x.col, { apps: "apps", matches: "matches", people: "network", notes: "notes", holdings: "invest", todos: "agenda", goals: "growth", books: "growth" }[x.col] || "home", x.col]) : []);

  if (!mounted) return null; // the page depends on the time and your data, so it draws in the browser only
  return (
    <Ctx.Provider value={{ ...store, edit, S }}>
      <Sprite />
      <div className="app">
        <nav>
          <div className="me"><span className="av">{(S.name || "A").slice(0, 1)}D</span><div><b>{S.name || "Alexandre"} Dresch</b><small>{S.headline}</small></div></div>
          <div className="srch" role="button" tabIndex={0} onClick={() => { setCmd(true); setQ(""); }}>⌕ Search ⌘K</div>
          {PAGES.map(([k, t, ic, c, grp]) => (
            <span key={k} style={{ display: "contents" }}>
              {grp && <div className="lab">{grp}</div>}
              <a href={"#" + k} className={route === k ? "on" : ""}><span className="ti" style={{ background: c.startsWith("#") ? c : `var(--${c})` }}><svg><use href={"#i-" + ic} /></svg></span><span className="tx">{t}</span>{counts[k] ? <span className="k">{counts[k]}</span> : null}</a>
            </span>))}
          <div className="sync"><i style={{ background: store.live ? "var(--green)" : "var(--orange)" }} />
            {store.live ? <>Signed in · <button className="plain" style={{ padding: 0, minHeight: 0, fontSize: 12 }} onClick={() => supabase.auth.signOut()}>Sign out</button></>
              : <>Demo data · <button className="plain" style={{ padding: 0, minHeight: 0, fontSize: 12 }} onClick={() => setLogin(true)}>Sign in</button></>}
          </div>
        </nav>
        <main>
          {!store.live && <div className="demo">You're looking at a demo with sample data. Edits work but aren't saved. <a href="#about">How I built this →</a></div>}
          {store.error && <div className="demo" style={{ background: "color-mix(in srgb,var(--red) 14%,var(--card))" }}>{store.error}<button className="plain" onClick={() => store.setError("")}>Dismiss</button></div>}
          {store.live && store.ready && store.items.length === 0 && <div className="demo">Your account is empty. <button className="tint" onClick={store.seedDemo}>Start from the sample data</button> or add things as you go.</div>}
          <View key={route} />
        </main>
      </div>
      <Sheet open={sheet} onClose={() => setSheet(null)} />
      {store.toast && <div className="toast">{store.toast}<button onClick={store.restore}>Undo</button></div>}
      {cmd && <><div className="scrim" onClick={() => setCmd(false)} /><div className="sheet" style={{ inset: "12vh auto auto 50%", transform: "translateX(-50%)", width: "min(560px,92vw)", borderRadius: 18, padding: 0, height: "auto" }}>
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pages, jobs, people, notes" style={{ width: "100%", background: "none", borderBottom: "1px solid var(--line)", borderRadius: 0, padding: "16px 18px", fontSize: 17 }}
          onKeyDown={(e) => { if (e.key === "Enter" && hits[0]) { location.hash = hits[0][1]; setCmd(false); } if (e.key === "Escape") setCmd(false); }} />
        <div style={{ padding: 8, maxHeight: 340, overflow: "auto" }}>{hits.map(([t, h, k], i) => <a key={i} href={"#" + h} onClick={() => setCmd(false)} style={{ display: "flex", padding: "9px 12px", borderRadius: 10, color: "var(--ink)", fontSize: 14 }}>{t}<span style={{ marginLeft: "auto", opacity: .55, fontSize: 12 }}>{k}</span></a>)}</div></div></>}
      {login && <Login onClose={() => setLogin(false)} />}
    </Ctx.Provider>
  );
}

function Login({ onClose }) {
  const [email, setEmail] = useState(""); const [msg, setMsg] = useState("");
  const send = async (e) => {
    e.preventDefault();
    if (!supabase) return setMsg("The database isn't connected yet.");
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin } });
    setMsg(error ? "That didn't work: " + error.message : "Check your inbox for a sign-in link.");
  };
  return (<><div className="scrim" onClick={onClose} /><form className="sheet" onSubmit={send}>
    <h2>Sign in</h2><p className="note" style={{ fontSize: 14 }}>Only the owner can sign in. You'll get a one-time link by email.</p>
    <label htmlFor="em">Email</label><input id="em" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
    <div className="bar"><button className="pri">Send link</button><button type="button" onClick={onClose}>Cancel</button></div>
    {msg && <p style={{ fontSize: 14 }}>{msg}</p>}</form></>);
}

function Sprite() {
  return (<svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
    <symbol id="i-home" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.2 2.8 11h2.7v9.3h5V14h3v6.3h5V11h2.7z" /></symbol>
    <symbol id="i-cal" viewBox="0 0 24 24" fill="currentColor"><path d="M7 2h2v2h6V2h2v2h2.5A1.5 1.5 0 0 1 21 5.5v14a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5v-14A1.5 1.5 0 0 1 4.5 4H7zm-2 7v10h14V9z" /></symbol>
    <symbol id="i-spark" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z" /></symbol>
    <symbol id="i-brief" viewBox="0 0 24 24" fill="currentColor"><path d="M9 3h6a2 2 0 0 1 2 2v1h3a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3V5a2 2 0 0 1 2-2zm0 3h6V5H9z" /></symbol>
    <symbol id="i-chart" viewBox="0 0 24 24" fill="currentColor"><path d="M4 19h16v2H4zM5 16l4-5 3 3 6-8 2 1.5-7.7 10.3-3-3-2.8 3.6z" /></symbol>
    <symbol id="i-leaf" viewBox="0 0 24 24" fill="currentColor"><path d="M20 3c-9 0-15 4-15 11 0 1.5.4 3 1 4.2L4 20.5 5.5 22l2.2-2.1C9 20.6 10.5 21 12 21c7 0 9-7 8-18zM8.5 16.8c2-4 4.6-6.8 8-8.6-3 2.4-5.4 5.2-6.8 9.4z" /></symbol>
    <symbol id="i-note" viewBox="0 0 24 24" fill="currentColor"><path d="M5 3h10l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm2 7v2h10v-2zm0 4v2h7v-2z" /></symbol>
    <symbol id="i-star" viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.8 2.8 6 6.5.6-4.9 4.3 1.5 6.4L12 16.7 6.1 20.1l1.5-6.4L2.7 9.4l6.5-.6z" /></symbol>
    <symbol id="i-gear" viewBox="0 0 24 24" fill="currentColor"><path d="m13.6 2 .5 2.6 1.6.7 2.2-1.5 2.3 2.3-1.5 2.2.7 1.6 2.6.5v3.2l-2.6.5-.7 1.6 1.5 2.2-2.3 2.3-2.2-1.5-1.6.7-.5 2.6h-3.2l-.5-2.6-1.6-.7-2.2 1.5-2.3-2.3 1.5-2.2-.7-1.6L2 13.6v-3.2l2.6-.5.7-1.6-1.5-2.2 2.3-2.3 2.2 1.5 1.6-.7.5-2.6zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z" /></symbol>
    <symbol id="i-people" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="8" r="3.5" /><circle cx="17" cy="9" r="2.6" /><path d="M2.5 19c0-3.6 3-6 6.5-6s6.5 2.4 6.5 6zM16 19c0-2-.6-3.6-1.6-4.8 3.2-.7 6.6 1.2 7.1 4.8z" /></symbol>
    <symbol id="i-info" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-1 8v7h2v-7zm1-4a1.3 1.3 0 1 0 0 2.6A1.3 1.3 0 0 0 12 6z" /></symbol>
  </svg>);
}
