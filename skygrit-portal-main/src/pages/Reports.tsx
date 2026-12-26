import { useState } from "react";
import type { ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BedDouble, Check, CircleAlert, CircleCheck, Clock, Download, FileText, MessageSquare, Plane, Send, ShieldCheck, TrendingUp, TriangleAlert, UserRound } from "lucide-react";
import { StatCard } from "../components/Dashboard";
import { useToast } from "../components/toast";
import { Button, Card, Chip, DateRange, Info, Modal, PageHeader, StatusDot, Table, Tabs } from "../components/ui";
import { REPORTS } from "../data/reports";
import type { RecentReport } from "../data/reports";
import { downloadCsv, inRange } from "../lib/format";
import type { Range } from "../lib/format";

const ICONS: Record<string, ReactNode> = { alert: <CircleAlert />, clock: <Clock />, trend: <TrendingUp />, check: <CircleCheck />, message: <MessageSquare />, naira: <span className="text-lg font-bold">₦</span>, warn: <TriangleAlert />, plane: <Plane />, user: <UserRound />, send: <Send />, shield: <ShieldCheck />, file: <FileText />, bed: <BedDouble /> };
const slug = (t: string) => t.toLowerCase().replace(/\W+/g, "-");
const CHIPS = ["Pending", "Completed", "Cancelled", "Reconciled", "Submitted"];
const show = (v: string): ReactNode => CHIPS.includes(v) ? <Chip>{v}</Chip> : /^✓|Sent$/.test(v) ? <span className="text-[#15803d]">{v}</span> : /^✗/.test(v) ? <span className="text-[#d32f2f]">{v}</span> : /^⚠|Retry$/.test(v) ? <span className="text-[#a16207]">{v}</span> : v;
const Title = ({ children, action }: { children: ReactNode; action?: ReactNode }) => <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-base font-semibold">{children}</h2>{action}</div>;
const link = "font-medium text-brand hover:underline";

function DataTable({ title, head, rows, filter, more, range }: { title: string; head: string[]; rows: string[][]; filter?: { column: number; options: string[] }; more?: string; range: Range }) {
  const [pick, setPick] = useState("All");
  const dated = rows.filter((r) => { const d = r.find((v) => /^\d{4}-\d{2}-\d{2}/.test(v)); return !d || inRange(d, range); });
  const list = filter && pick !== "All" ? dated.filter((r) => r[filter.column] === pick) : dated;
  return (
    <Card className="p-6"><Title action={filter ? <span className="flex gap-1">{filter.options.map((o) => <button key={o} type="button" aria-pressed={o === pick} onClick={() => setPick(o)} className={`rounded-md border px-3 py-1.5 text-[13px] font-medium ${o === pick ? "border-[#d6e4fb] bg-[#d6e4fb] text-brand" : "border-line hover:bg-field"}`}>{o}</button>)}</span> : more && <button type="button" onClick={() => downloadCsv(slug(title), head, rows)} className={link}>Download CSV</button>}>{title}</Title>
      <div className="rounded-lg border border-line"><Table rows={list} rowKey={(r) => r[0] + r[1]} empty="Nothing in this period." columns={head.map((h, i) => ({ head: h, cell: (r: string[]) => show(r[i]) }))} /></div></Card>
  );
}

function ReportModal({ row, onClose }: { row: string[]; onClose: () => void }) {
  const [name, frequency, generated, , due] = row;
  const first = name === "Disruption Response Time Report";
  const kpis = [["Total Disruptions", "23", ""], ["Avg Response Time", "8.5 mins", "text-[#15803d]"], ["Within SLA", "96.8%", "text-[#15803d]"], ["SLA Breaches", "2", "text-[#a16207]"]];
  const findings = ["All major disruptions were communicated within the 15-minute regulatory window", "2 minor delays in notification due to system load during peak hours", "Response time improved by 12% compared to previous reporting period", "All passengers received compensation eligibility notifications"];
  return (
    <Modal wide title={<span className="flex items-center gap-3"><ShieldCheck className="size-5 text-brand" aria-hidden />{name}</span>} sub="NCAA Regulatory Compliance Report" onClose={onClose}>
      <h3 className="font-semibold">Report Information</h3><dl className="mt-3 grid gap-5 rounded-lg border border-line bg-field p-5 sm:grid-cols-2"><Info label="Generated Date">{generated}</Info><Info label="Reporting Frequency">{frequency}</Info><Info label="Next Report Due">{due}</Info><Info label="Report Status"><Chip>Submitted</Chip></Info></dl>
      {first ? <>
        <h3 className="mt-6 font-semibold">Executive Summary</h3><p className="mt-3 rounded-lg border border-line bg-field p-5">Daily report on airline response times to flight disruptions and cancellations.</p>
        <h3 className="mt-6 font-semibold">Key Performance Indicators</h3><dl className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">{kpis.map(([l, v, c]) => <div key={l} className="rounded-lg border border-line p-4"><dt className="text-xs text-muted">{l}</dt><dd className={`mt-2 text-xl font-semibold ${c}`}>{v}</dd></div>)}</dl>
        <h3 className="mt-6 font-semibold">Key Findings</h3><ul className="mt-3 list-disc space-y-2.5 rounded-lg border border-line py-5 pr-5 pl-9 marker:text-brand">{findings.map((f) => <li key={f}>{f}</li>)}</ul>
        <div className="mt-6 flex gap-3 rounded-lg border border-[#86e0a5] bg-[#e9fbef] p-5 text-[#0b5a28]"><Check className="mt-0.5 size-5 shrink-0" aria-hidden /><div><p className="font-semibold">Compliance Status: COMPLIANT</p><p className="mt-1 text-[13px]">All operations during this reporting period met NCAA regulatory requirements.</p></div></div>
      </> : <p className="mt-6 rounded-lg border border-dashed border-[#d9dde1] py-12 text-center text-muted">The detailed figures for this report aren't available yet.</p>}
      <div className="no-print mt-7 flex flex-wrap gap-3"><Button className="mr-auto" onClick={onClose}>Close</Button><Button look="primary" onClick={() => downloadCsv(slug(name), ["Item", "Value"], [["Report", name], ["Frequency", frequency], ["Generated", generated], ["Next due", due], ...(first ? [...kpis.map(([l, v]) => [l, v]), ...findings.map((f, i) => [`Finding ${i + 1}`, f])] : [])])}><Download className="size-4" aria-hidden />Download CSV</Button></div>
    </Modal>
  );
}

export default function Reports() {
  const { tab: param = "overview" } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [range, setRange] = useState<Range>({ from: "", to: "" });
  const [open, setOpen] = useState<string[] | null>(null);
  const tab = Object.keys(REPORTS).find((k) => k.toLowerCase() === param) ?? "Overview";
  const { stats, columns, blocks } = REPORTS[tab];
  const alert = blocks.find((b) => b.kind === "alert");
  const exportStats = (name: string, extra: string[][] = []) => downloadCsv(slug(name), ["Metric", "Value", "Change from last month"], [...extra, ...stats.map(([l, v, c]) => [l, v, c])]);
  const recent = (reports: RecentReport[]) => reports.filter((r) => inRange(r[1], range));

  return (
    <>
      <PageHeader title="Reports & Analytics" sub="Comprehensive insights and regulatory reporting" />
      <Tabs items={Object.keys(REPORTS)} value={tab} onChange={(t) => navigate(`/reports/${t.toLowerCase()}`)} />
      <div className="no-print mt-7 mb-6 flex flex-wrap items-center gap-3"><DateRange value={range} onChange={setRange} /><span className="mr-auto text-[13px] text-muted">{range.from || range.to ? "Dates apply to the tables below" : ""}</span><Button onClick={() => window.print()}><Download className="size-4" aria-hidden />Export PDF</Button><Button look="primary" onClick={() => { exportStats(`skygrit-${tab}`); toast(`${tab} figures downloaded.`); }}><Download className="size-4" aria-hidden />Export CSV</Button></div>
      {alert?.kind === "alert" && <div role="alert" className="mb-6 flex gap-3 rounded-xl border border-[#f2d64b] bg-[#fff8c9] px-6 py-4 text-[#7a4a00]"><CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden /><div><p className="font-semibold">{alert.title}</p><p className="mt-1 text-[13px]">{alert.text}</p></div></div>}
      <div className={`grid gap-6 sm:grid-cols-2 ${columns === 3 ? "xl:grid-cols-3" : "xl:grid-cols-4"}`}>{stats.map(([label, value, change, good, icon, tone]) => <StatCard key={label} label={label} value={value} change={change} good={good} tone={tone} icon={ICONS[icon]} />)}</div>
      <div className="mt-6 space-y-6">
        {blocks.map((b, i) => {
          if (b.kind === "tiles") return <Card key={i} className="p-6"><Title>{b.title}</Title><dl className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{b.tiles.map(([v, l, n, c]) => <div key={l} className="rounded-lg bg-field p-5"><dd className="text-xl font-semibold" style={{ color: c }}>{v}</dd><dt className="mt-1.5 font-medium">{l}</dt>{n && <dd className="mt-1 text-xs text-ink-2">{n}</dd>}</div>)}</dl></Card>;
          if (b.kind === "units") return <Card key={i} className="p-6"><Title>{b.title}</Title><div className={`grid gap-5 md:grid-cols-2 ${b.units.length === 4 ? "xl:grid-cols-4" : "xl:grid-cols-3"}`}>{b.units.map((u) => <div key={u.name} className="rounded-lg border border-line bg-[#fafbfc] p-5"><p className="flex items-center justify-between gap-3 font-semibold">{u.name}{u.badge && <span className="rounded-full border border-line bg-white px-2.5 py-0.5 text-xs font-normal">{u.badge}</span>}</p><dl className={b.units.length === 4 ? "mt-3 space-y-2" : "mt-4 grid grid-cols-2 gap-4"}>{u.items.map(([l, v, c]) => <div key={l} className={b.units.length === 4 ? "flex justify-between text-[13px]" : ""}><dt className="text-[13px] text-ink-2">{l}</dt><dd className={b.units.length === 4 ? "font-semibold" : "mt-1 text-base font-semibold"} style={{ color: c }}>{v}</dd></div>)}</dl></div>)}</div></Card>;
          if (b.kind === "lists") return <div key={i} className="grid gap-6 lg:grid-cols-2">{b.lists.map((l) => <Card key={l.title} className="p-6"><Title>{l.title}</Title><dl>{[...l.rows, ...(l.total ? [l.total] : [])].map(([k, v, c], j) => <div key={k} className={`flex justify-between border-b border-line py-3 last:border-0 ${j === l.rows.length ? "font-semibold" : ""}`}><dt className={j === l.rows.length ? "" : "text-ink-2"}>{k}</dt><dd className="font-semibold" style={{ color: c }}>{v}</dd></div>)}</dl></Card>)}</div>;
          if (b.kind === "table") return <DataTable key={tab + i} {...b} range={range} />;
          if (b.kind === "recent") return <Card key={i} className="p-6"><Title>Recent Reports</Title><div className="rounded-lg border border-line"><Table rows={recent(b.reports)} rowKey={(r) => r[0]} empty="No reports in this period." columns={[{ head: "Report Type", cell: (r) => r[0] }, { head: "Generated At", cell: (r) => r[1] }, { head: "Period", cell: (r) => r[2] }, { head: "Status", cell: (r) => <StatusDot status={r[3]} /> }, { head: "Action", cell: (r) => r[3] === "Completed" ? <button type="button" aria-label={`Download ${r[0]}`} className={link} onClick={() => exportStats(r[0], [["Report", r[0], ""], ["Generated", r[1], ""], ["Period", r[2], ""]])}>Download</button> : <span className="text-muted">Pending</span> }]} /></div></Card>;
          if (b.kind === "ncaa") return <Card key={i} className="p-6"><Title action={<Button size="sm" look="primary" onClick={() => toast("Custom reports haven't been designed yet.", true)}>Generate Custom Report</Button>}>NCAA Regulatory Reports</Title><div className="rounded-lg border border-line"><Table rows={b.rows.filter((r) => inRange(r[2], range))} rowKey={(r) => r[0]} empty="No reports in this period." columns={[...["Report Name", "Frequency", "Last Generated", "Status", "Next Due"].map((h, j) => ({ head: h, cell: (r: string[]) => show(r[j]) })), { head: "Action", cell: (r: string[]) => <button type="button" aria-label={`View ${r[0]}`} className={link} onClick={() => setOpen(r)}>View</button> }]} /></div></Card>;
          return null;
        })}
      </div>
      {open && <ReportModal row={open} onClose={() => setOpen(null)} />}
    </>
  );
}
