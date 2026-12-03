"use client";
import { createClient } from "@supabase/supabase-js";
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { demo } from "./demo";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const supabase = URL && KEY ? createClient(URL, KEY) : null;

let seq = 0;
const demoItems = () =>
  Object.entries(demo).flatMap(([col, rows]) =>
    (Array.isArray(rows) ? rows : [rows]).map((data, i) => ({ id: "d" + seq++, col, data, pos: i }))
  );

/* One store for the whole site. Signed in: your rows in Supabase. Signed out: the demo, kept in memory. */
export function useStore() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!supabase);
  const [items, setItems] = useState(demoItems);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState("");
  const undo = useRef(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("items").select("id,col,data,pos").order("pos");
    if (error) return setError("Could not load your data: " + error.message);
    setItems(data);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      if (data.session) load().finally(() => setReady(true)); else setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setUser(s?.user ?? null);
      if (s) load(); else setItems(demoItems());
    });
    return () => sub.subscription.unsubscribe();
  }, [load]);

  // Live updates: when an agent writes, the page changes without a reload.
  useEffect(() => {
    if (!supabase || !user) return;
    const ch = supabase.channel("items").on("postgres_changes", { event: "*", schema: "public", table: "items" }, () => load()).subscribe();
    const t = setInterval(load, 120000);
    return () => { supabase.removeChannel(ch); clearInterval(t); };
  }, [user, load]);

  const live = !!user;
  const list = useCallback((col) => items.filter((x) => x.col === col).sort((a, b) => (a.pos ?? 0) - (b.pos ?? 0)), [items]);
  const one = useCallback((col) => items.find((x) => x.col === col), [items]);

  const add = useCallback(async (col, data, pos) => {
    const p = pos ?? (Math.max(0, ...items.filter((x) => x.col === col).map((x) => x.pos ?? 0)) + 1);
    if (!live) { setItems((s) => [...s, { id: "d" + seq++, col, data, pos: p }]); return; }
    const { data: row, error } = await supabase.from("items").insert({ col, data, pos: p, source: "me" }).select("id,col,data,pos").single();
    if (error) return setError("Could not save: " + error.message);
    setItems((s) => [...s, row]);
  }, [items, live]);

  const update = useCallback(async (id, patch) => {
    const cur = items.find((x) => x.id === id); if (!cur) return;
    const data = { ...cur.data, ...patch };
    setItems((s) => s.map((x) => (x.id === id ? { ...x, data } : x)));
    if (live) {
      const { error } = await supabase.from("items").update({ data, source: "me" }).eq("id", id);
      if (error) setError("Could not save: " + error.message);
    }
  }, [items, live]);

  const remove = useCallback(async (id) => {
    const cur = items.find((x) => x.id === id); if (!cur) return;
    setItems((s) => s.filter((x) => x.id !== id));
    undo.current = cur;
    setToast("Deleted");
    if (live) await supabase.from("items").delete().eq("id", id);
  }, [items, live]);

  const restore = useCallback(async () => {
    const r = undo.current; if (!r) return; undo.current = null; setToast(null);
    if (!live) return setItems((s) => [...s, r]);
    const { data: row } = await supabase.from("items").insert({ col: r.col, data: r.data, pos: r.pos }).select("id,col,data,pos").single();
    if (row) setItems((s) => [...s, row]);
  }, [live]);

  const seedDemo = useCallback(async () => {
    const rows = demoItems().map(({ col, data, pos }) => ({ col, data, pos, source: "seed" }));
    const { error } = await supabase.from("items").insert(rows);
    if (error) setError(error.message); else load();
  }, [load]);

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 5000); return () => clearTimeout(t); }, [toast]);

  return useMemo(() => ({ user, live, ready, items, list, one, add, update, remove, restore, toast, setToast, error, setError, seedDemo, reload: load }),
    [user, live, ready, items, list, one, add, update, remove, restore, toast, error, seedDemo, load]);
}
