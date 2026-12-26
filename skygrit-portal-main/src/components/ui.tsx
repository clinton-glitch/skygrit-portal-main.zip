import { useEffect, useId, useRef, useState } from "react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { ArrowLeft, Calendar, ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Inbox, Loader2, Search, X } from "lucide-react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import type { Range } from "../lib/format";

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

const LOOK = {
  primary: "bg-brand text-white border-brand hover:bg-brand-dark",
  outline: "bg-white text-ink border-[#d9dde1] hover:bg-field",
  blue: "bg-white text-brand border-brand/40 hover:bg-brand-soft",
  green: "bg-[#009639] text-white border-[#009639] hover:bg-[#007d30]",
  red: "bg-[#f11d43] text-white border-[#f11d43] hover:bg-[#d01235]",
  redOutline: "bg-white text-[#d32f2f] border-[#f3c5c5] hover:bg-red-50",
  soft: "bg-field text-ink border-field hover:bg-line",
};
export type Look = keyof typeof LOOK;
const SIZE = { sm: "h-9 px-3.5 text-[13px]", md: "h-10 px-4 text-sm", lg: "h-12 px-6 text-base" };
const buttonClass = (look: Look, size: keyof typeof SIZE, extra?: string) =>
  cx("inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-60", LOOK[look], SIZE[size], extra);

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { look?: Look; size?: keyof typeof SIZE; busy?: boolean }
export function Button({ look = "outline", size = "md", busy, className, children, disabled, type = "button", ...rest }: ButtonProps) {
  return <button type={type} disabled={disabled || busy} className={buttonClass(look, size, className)} {...rest}>{busy && <Loader2 className="size-4 animate-spin" aria-hidden />}{children}</button>;
}
export function ButtonLink({ to, look = "outline", size = "md", className, children }: { to: string; look?: Look; size?: keyof typeof SIZE; className?: string; children: ReactNode }) {
  return <Link to={to} className={buttonClass(look, size, className)}>{children}</Link>;
}
export const BackLink = ({ to }: { to: string }) => (
  <Link to={to} className="inline-flex h-10 items-center gap-2 rounded-lg px-2 font-medium text-brand hover:underline"><ArrowLeft className="size-4" aria-hidden />Back</Link>
);

export function PageHeader({ title, sub, badge, children }: { title: string; sub?: ReactNode; badge?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="flex flex-wrap items-center gap-3 text-2xl leading-8 font-semibold">{title}{badge}</h1>
        {sub && <p className="mt-0.5 text-[13px] text-muted">{sub}</p>}
      </div>
      {children && <div className="no-print flex flex-wrap items-center gap-3">{children}</div>}
    </div>
  );
}

export const Card = ({ className, children }: { className?: string; children: ReactNode }) => <section className={cx("rounded-xl border border-line bg-white shadow-card", className)}>{children}</section>;
export function CardTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-3"><h2 className="text-base font-semibold">{children}</h2>{action}</div>;
}

export function Tabs({ items, value, onChange, small }: { items: string[]; value: string; onChange: (v: string) => void; small?: boolean }) {
  return (
    <div role="tablist" className="no-print flex max-w-full gap-1 overflow-x-auto border-b border-line">
      {items.map((t) => (
        <button key={t} type="button" role="tab" aria-selected={t === value} onClick={() => onChange(t)}
          className={cx("-mb-px border-b-[3px] whitespace-nowrap transition-colors", small ? "px-5 py-2.5 text-sm" : "px-4 py-3 text-[15px]", t === value ? "border-brand font-semibold text-brand" : "border-transparent text-muted hover:text-ink")}>{t}</button>
      ))}
    </div>
  );
}

const CHIP: Record<string, string> = {
  Commercial: "bg-[#defaff] text-[#0b6d7f]", "Non-Commercial": "bg-[#ffe1e1] text-[#a82121]", Others: "bg-[#f1f1f1] text-[#111827]",
  "Direct Sales": "bg-[#e6ffef] text-[#0f7a37]", "Indirect Sales": "bg-[#dbe7ff] text-[#1d4fc4]", Corporate: "bg-[#ffeccc] text-[#8a5200]", "Non-Corporate": "bg-[#f1e3ff] text-[#7a2fc0]",
  Active: "bg-[#dcfce7] text-[#00702b]", Published: "bg-[#dcfce7] text-[#00702b]", Completed: "bg-[#dcfce7] text-[#00702b]", Reconciled: "bg-[#dcfce7] text-[#00702b]", Submitted: "bg-[#dcfce7] text-[#00702b]",
  Inactive: "bg-[#eef0f2] text-ink-2", Draft: "bg-[#f4f4f4] text-ink", Pending: "bg-[#fef3c7] text-[#8a5200]", Processing: "bg-[#fef3c7] text-[#8a5200]", Cancelled: "bg-[#ffe1e1] text-[#a82121]", Current: "bg-brand-soft text-brand",
};
export const Chip = ({ children }: { children: string }) => <span className={cx("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap", CHIP[children] ?? "bg-[#e7ecf6] text-[#2c4a7d]")}>{children}</span>;

const DOT: Record<string, string> = { Pending: "bg-[#fb8c00]", "In Progress": "bg-[#2f80ed]", Processing: "bg-[#fb8c00]", Review: "bg-[#7c5cdb]", Approved: "bg-[#22a54a]", Delivered: "bg-[#22a54a]", Completed: "bg-[#22a54a]", Declined: "bg-[#e5394f]", Failed: "bg-[#e5394f]", Cancelled: "bg-[#8a9196]" };
export const StatusDot = ({ status }: { status: string }) => <span className="inline-flex items-center gap-2 text-xs font-medium whitespace-nowrap text-[#374151]"><span className={cx("size-1.5 rounded-full", DOT[status] ?? "bg-muted")} />{status}</span>;

const fieldClass = "w-full rounded-lg border border-[#d9dde1] bg-white px-4 text-ink placeholder:text-[#7a8287] focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand disabled:bg-field";
export function Labeled({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">{label}{required && <span className="text-[#d32f2f]"> *</span>}</label>
      {children(id)}
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}
type InputProps = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string };
export const Input = ({ label, hint, className, ...rest }: InputProps) => <Labeled label={label} required={rest.required} hint={hint}>{(id) => <input id={id} className={cx(fieldClass, "h-12", className)} {...rest} />}</Labeled>;
type AreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string };
export const TextArea = ({ label, className, rows = 4, ...rest }: AreaProps) => <Labeled label={label} required={rest.required}>{(id) => <textarea id={id} rows={rows} className={cx(fieldClass, "py-3", className)} {...rest} />}</Labeled>;

type PlainSelectProps = SelectHTMLAttributes<HTMLSelectElement> & { options: string[]; placeholder?: string; box?: string };
export function PlainSelect({ options, placeholder, className, box, ...rest }: PlainSelectProps) {
  return (
    <span className={cx("relative block", box)}>
      <select className={cx(fieldClass, "h-12 appearance-none pr-10", !rest.value && "text-[#7a8287]", className)} {...rest}>
        {placeholder !== undefined && <option value="" disabled>{placeholder}</option>}
        {options.map((o) => <option key={o} value={o} className="text-ink">{o}</option>)}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-2" aria-hidden />
    </span>
  );
}
export const Select = ({ label, hint, ...rest }: PlainSelectProps & { label: string; hint?: string }) => <Labeled label={label} required={rest.required} hint={hint}>{(id) => <PlainSelect id={id} {...rest} />}</Labeled>;

export const Check = ({ label, checked, onChange, disabled }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) => (
  <label className="inline-flex items-center gap-2.5"><input type="checkbox" className="size-[18px] shrink-0 accent-brand" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />{label}</label>
);
export const Toggle = ({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) => (
  <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cx("relative h-6 w-11 shrink-0 rounded-full transition-colors", on ? "bg-brand" : "bg-[#9aa2a7]")}><span className={cx("absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform", on && "translate-x-5")} /></button>
);
export const SearchBox = ({ value, onChange, placeholder, className }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) => (
  <span className={cx("relative block w-full sm:w-72", className)}>
    <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
    <input type="search" aria-label={placeholder} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className="h-10 w-full rounded-lg border border-transparent bg-field pr-3 pl-10 placeholder:text-[#6b7378] focus:border-brand focus:bg-white focus:outline-none" />
  </span>
);

export function Modal({ title, sub, onClose, children, wide }: { title: ReactNode; sub?: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  return (
    <dialog ref={ref} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); onClose(); }} onMouseDown={(e) => { if (e.target === ref.current) onClose(); }}
      className={cx("m-auto max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-xl bg-white p-0 text-ink shadow-xl backdrop:bg-black/60", wide ? "max-w-4xl" : "max-w-[518px]")}>
      <div className="flex items-start justify-between gap-4 px-7 pt-6">
        <div><h2 id={id} className="text-xl font-semibold">{title}</h2>{sub && <p className="mt-1 text-[13px] text-muted">{sub}</p>}</div>
        <button type="button" aria-label="Close" onClick={onClose} className="-mr-2 rounded-md p-2 text-ink-2 hover:bg-field"><X className="size-5" /></button>
      </div>
      <div className="px-7 pt-5 pb-7">{children}</div>
    </dialog>
  );
}
export const ModalActions = ({ onCancel, children }: { onCancel: () => void; children: ReactNode }) => <div className="mt-6 grid grid-cols-2 gap-3 [&>*]:w-full"><Button size="lg" look="outline" onClick={onCancel}>Cancel</Button>{children}</div>;

export function Confirm({ title, text, action, onConfirm, onClose }: { title: string; text: string; action: string; onConfirm: () => Promise<unknown>; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  return <Modal title={title} onClose={onClose}><p className="text-ink-2">{text}</p><ModalActions onCancel={onClose}><Button look="red" size="lg" busy={busy} onClick={() => { setBusy(true); onConfirm().finally(() => setBusy(false)); }}>{action}</Button></ModalActions></Modal>;
}

/* A button that opens a small list. Used for filters, downloads and row actions. */
export function Menu({ label, children, trigger, align = "right" }: { label: string; trigger: ReactNode; children: (close: () => void) => ReactNode; align?: "left" | "right" }) {
  const [at, setAt] = useState<{ top: number; left?: number; right?: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!at) return;
    const inside = (e: Event) => e.target instanceof Node && (ref.current?.contains(e.target) || panel.current?.contains(e.target));
    const away = (e: Event) => { if (!inside(e)) setAt(null); };
    // Opening from the keyboard should lead straight into the list.
    panel.current?.querySelector<HTMLElement>("button, a, input")?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setAt(null); ref.current?.querySelector("button")?.focus(); } };
    const opened = performance.now();
    // Opening can nudge the page into view, so ignore scrolling in the first moment.
    const gone = (e: Event) => { if (performance.now() - opened > 250 && !inside(e)) setAt(null); };
    document.addEventListener("mousedown", away); document.addEventListener("keydown", key); window.addEventListener("scroll", gone, true);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", key); window.removeEventListener("scroll", gone, true); };
  }, [at]);
  return (
    <div ref={ref} className="inline-block">
      <button type="button" aria-label={label} aria-haspopup="true" aria-expanded={!!at}
        onClick={(e) => { const b = e.currentTarget.getBoundingClientRect(); setAt(at ? null : { top: Math.min(b.bottom + 4, window.innerHeight - 180), ...(align === "right" ? { right: document.documentElement.clientWidth - b.right } : { left: b.left }) }); }}>{trigger}</button>
      {at && createPortal(<div ref={panel} style={at} className="fixed z-50 max-h-[70vh] min-w-40 overflow-y-auto rounded-lg border border-line bg-white py-1.5 text-left text-sm shadow-lg">{children(() => setAt(null))}</div>, document.body)}
    </div>
  );
}
export const MenuItem = ({ onClick, danger, children }: { onClick: () => void; danger?: boolean; children: ReactNode }) => <button type="button" onClick={onClick} className={cx("block w-full px-4 py-2 text-left text-sm hover:bg-field", danger && "text-[#c62828]")}>{children}</button>;
export const boxTrigger = "inline-flex h-10 items-center gap-2 rounded-lg border border-[#d9dde1] bg-white px-4 text-sm font-medium hover:bg-field";

export function DateRange({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  const show = (d: string) => new Date(`${d}T00:00`).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
  const text = value.from && value.to ? `${show(value.from)} - ${show(value.to)}` : value.from ? `From ${show(value.from)}` : value.to ? `Until ${show(value.to)}` : "All dates";
  return (
    <Menu label={`Date range: ${text}`} trigger={<span className={boxTrigger}><Calendar className="size-4 text-ink-2" aria-hidden />{text}<ChevronDown className="size-4 text-ink-2" aria-hidden /></span>}>
      {(close) => (
        <div className="w-64 space-y-3 px-4 py-2">
          <label className="block text-xs font-medium">From<input type="date" max={value.to || undefined} value={value.from} onChange={(e) => onChange({ ...value, from: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-[#d9dde1] px-3 text-sm" /></label>
          <label className="block text-xs font-medium">To<input type="date" min={value.from || undefined} value={value.to} onChange={(e) => onChange({ ...value, to: e.target.value })} className="mt-1 h-10 w-full rounded-lg border border-[#d9dde1] px-3 text-sm" /></label>
          <div className="flex justify-between"><Button size="sm" onClick={() => { onChange({ from: "", to: "" }); close(); }}>Clear</Button><Button size="sm" look="primary" onClick={close}>Done</Button></div>
        </div>
      )}
    </Menu>
  );
}

export interface Column<T> { head: ReactNode; cell: (row: T) => ReactNode; className?: string }
export function Table<T>({ columns, rows, rowKey, empty = "Nothing to show yet.", dense }: { columns: Column<T>[]; rows: T[]; rowKey: (row: T, i: number) => string; empty?: string; dense?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-[13px] 2xl:text-sm">
        <thead><tr className="border-b border-line">{columns.map((c, i) => <th key={i} scope="col" className={cx("px-2.5 py-3 font-medium whitespace-nowrap first:pl-6 last:sticky last:right-0 last:bg-white last:pr-6 2xl:px-4", c.className)}>{c.head}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => <tr key={rowKey(r, i)} className="group border-b border-line/70 last:border-0 hover:bg-[#fafbfc]">{columns.map((c, j) => <td key={j} className={cx("px-2.5 whitespace-nowrap first:pl-6 last:sticky last:right-0 last:bg-white last:pr-6 group-hover:last:bg-[#fafbfc] 2xl:px-4", dense ? "py-2.5" : "py-3", c.className)}>{c.cell(r)}</td>)}</tr>)}
        </tbody>
      </table>
      {rows.length === 0 && <p className="flex flex-col items-center gap-2 px-6 py-14 text-center text-muted"><Inbox className="size-7 text-nav" aria-hidden />{empty}</p>}
    </div>
  );
}

export function Pager({ page, size, total, onPage, onSize }: { page: number; size: number; total: number; onPage: (p: number) => void; onSize: (s: number) => void }) {
  const last = Math.max(0, Math.ceil(total / size) - 1);
  const b = "grid size-9 place-items-center border-r border-[#d9dde1] last:border-0 hover:bg-field disabled:cursor-not-allowed disabled:text-nav";
  return (
    <div className="no-print flex flex-wrap items-center gap-5 px-6 py-4 text-[13px]">
      <label className="flex items-center gap-2">Rows per page: <select value={size} onChange={(e) => { onSize(Number(e.target.value)); onPage(0); }} className="rounded bg-transparent py-1 font-medium">{[10, 20, 50].map((n) => <option key={n}>{n}</option>)}</select></label>
      <span>{total ? page * size + 1 : 0}-{Math.min(total, (page + 1) * size)} of {total}</span>
      <span className="flex overflow-hidden rounded-lg border border-[#d9dde1]">
        <button type="button" className={b} aria-label="First page" disabled={page === 0} onClick={() => onPage(0)}><ChevronsLeft className="size-4" /></button>
        <button type="button" className={b} aria-label="Previous page" disabled={page === 0} onClick={() => onPage(page - 1)}><ChevronLeft className="size-4" /></button>
        <button type="button" className={b} aria-label="Next page" disabled={page >= last} onClick={() => onPage(page + 1)}><ChevronRight className="size-4" /></button>
        <button type="button" className={b} aria-label="Last page" disabled={page >= last} onClick={() => onPage(last)}><ChevronsRight className="size-4" /></button>
      </span>
    </div>
  );
}

export const FormError = ({ children }: { children?: string }) => children ? <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-[#b3261e]">{children}</p> : null;
export function Loading({ error, retry }: { error?: string; retry?: () => void }) {
  if (error) return <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center text-[#b3261e]"><p>{error}</p>{retry && <Button className="mt-4" onClick={retry}>Try again</Button>}</div>;
  return <p role="status" className="flex items-center justify-center gap-3 py-24 text-muted"><Loader2 className="size-5 animate-spin" aria-hidden />Loading...</p>;
}
export const Info = ({ label, children }: { label: string; children: ReactNode }) => <div><dt className="text-xs text-muted">{label}</dt><dd className="mt-1 leading-5 font-medium break-words">{children}</dd></div>;
