"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { FIELDS, NEW } from "@/lib/fields";

export const Ctx = createContext(null);
export const useHQ = () => useContext(Ctx);
export const col = (c) => (!c ? "var(--blue)" : c.startsWith("#") ? c : `var(--${c})`);
export const lines = (s) => String(s || "").split("\n").map((x) => x.trim()).filter(Boolean);
export const money = (n, d = 2) => "£" + Number(n || 0).toLocaleString("en-GB", { minimumFractionDigits: d, maximumFractionDigits: d });
export const up = (s) => (String(s).startsWith("+") ? "up" : String(s).match(/^[−-]/) ? "dn" : "");

export function Icon({ id, bg, size }) {
  return <span className="ti" style={{ background: col(bg), ...(size ? { width: size, height: size } : {}) }}><svg><use href={"#i-" + id} /></svg></span>;
}
export function Hd({ icon, color, children, right }) {
  return <div className="hd">{icon && <Icon id={icon} bg={color} />}{children}{right != null && <span className="r">{right}</span>}</div>;
}
export function Prog({ v, c }) {
  const [w, setW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setW(Math.max(0, Math.min(100, +v || 0))), 120); return () => clearTimeout(t); }, [v]);
  return <div className="prog" style={{ "--c": col(c) }}><i style={{ width: w + "%" }} /></div>;
}
/* Wraps anything editable: click opens the edit sheet for that item. */
export function Ed({ item, colName, children, className = "", style }) {
  const { edit } = useHQ();
  return <div className={"ed-row " + className} style={style} role="button" tabIndex={0}
    onClick={(e) => { if (e.target.closest("button,a,input")) return; edit(item, colName); }}
    onKeyDown={(e) => { if (e.key === "Enter" && e.target === e.currentTarget) edit(item, colName); }}>{children}</div>;
}
export function Add({ colName, label = "Add", defaults }) {
  const { edit } = useHQ();
  return <button className="add" onClick={() => edit(null, colName, defaults || NEW[colName] || {})}>+ {label}</button>;
}
export function EditBtn({ item, colName, label = "Edit" }) {
  const { edit } = useHQ();
  return <button className="ed-btn" onClick={() => edit(item, colName)}>{label}</button>;
}

export function Sheet({ open, onClose }) {
  const { add, update, remove } = useHQ();
  const [v, setV] = useState({});
  useEffect(() => { if (open) setV({ ...(open.item?.data || open.defaults || {}) }); }, [open]);
  useEffect(() => { const k = (e) => e.key === "Escape" && onClose(); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [onClose]);
  if (!open) return null;
  const f = FIELDS[open.col] || Object.keys(v).map((k) => [k, k]);
  const save = () => {
    const out = { ...v };
    f.forEach(([k, , t]) => { if (t === "number" && out[k] !== "" && out[k] != null) out[k] = Number(out[k]); });
    open.item ? update(open.item.id, out) : add(open.col, out);
    onClose();
  };
  return (<>
    <div className="scrim" onClick={onClose} />
    <aside className="sheet" role="dialog" aria-label="Edit">
      <h2>{open.item ? "Edit" : "Add"}</h2>
      {f.map(([k, label, type, opts]) => (
        <div key={k}>
          <label htmlFor={"f-" + k}>{label}</label>
          {type === "textarea" ? <textarea id={"f-" + k} value={v[k] ?? ""} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
            : type === "select" ? <select id={"f-" + k} value={v[k] ?? ""} onChange={(e) => setV({ ...v, [k]: e.target.value })}>{opts.map((o) => <option key={o} value={o}>{o || "None"}</option>)}</select>
            : type === "check" ? <button id={"f-" + k} className={"tog" + (v[k] ? " on" : "")} onClick={() => setV({ ...v, [k]: !v[k] })} aria-pressed={!!v[k]} />
            : type === "color" ? <input id={"f-" + k} type="color" value={v[k] || "#007aff"} onChange={(e) => setV({ ...v, [k]: e.target.value })} style={{ height: 40, padding: 4 }} />
            : <input id={"f-" + k} type={type === "number" ? "number" : "text"} step="any" value={v[k] ?? ""} onChange={(e) => setV({ ...v, [k]: e.target.value })} />}
        </div>))}
      <div className="bar">
        <button className="pri" onClick={save}>Save</button><button onClick={onClose}>Cancel</button>
        {open.item && <button style={{ marginLeft: "auto", color: "var(--red)" }} onClick={() => { remove(open.item.id); onClose(); }}>Delete</button>}
      </div>
    </aside>
  </>);
}
