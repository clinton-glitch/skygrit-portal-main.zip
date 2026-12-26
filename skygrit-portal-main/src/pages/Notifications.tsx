import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CircleAlert, CircleCheck, Clock, Copy, Eye, Mail, MessageSquare, Pencil, Plus, Settings, Smartphone, Trash2, TrendingUp } from "lucide-react";
import { StatCard } from "../components/Dashboard";
import { useToast } from "../components/toast";
import { Button, ButtonLink, Card, CardTitle, Chip, Confirm, DateRange, FormError, Input, Loading, PageHeader, PlainSelect, SearchBox, Select, StatusDot, Table, Tabs, Toggle } from "../components/ui";
import { api } from "../lib/api";
import { inRange } from "../lib/format";
import { useData } from "../lib/useData";
import { useSave } from "../lib/useSave";
import type { Channel, Delivery, Template, Trigger } from "../types";

const VIEWS: Record<string, string> = { templates: "Templates", triggers: "Triggers & Rules", delivery: "Delivery & Analytics", channels: "Channel Settings" };
const iconButton = "rounded-md p-2 text-ink-2 hover:bg-field hover:text-brand";
const ICONS = { Email: Mail, SMS: MessageSquare, WhatsApp: Smartphone };

function Templates() {
  const navigate = useNavigate();
  const toast = useToast();
  const { data, error, reload } = useData<Template[]>("/templates");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [gone, setGone] = useState<Template | null>(null);
  if (!data) return <Loading error={error} retry={reload} />;
  const all = `All Templates (${data.length})`;
  const rows = data.filter((t) => t.name.toLowerCase().includes(search.trim().toLowerCase()) && (!status || t.status === status));
  const copy = (t: Template) => api.post<Template>("/templates", { name: `${t.name} (copy)`, category: t.category, client: t.client, channels: t.channels, subject: t.subject, body: t.body, status: "Draft" }).then(() => { toast("A draft copy was added."); return reload(); }, (e: Error) => toast(e.message, true));
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-3"><SearchBox placeholder="Search templates" value={search} onChange={setSearch} /><PlainSelect aria-label="Show" box="w-52" className="h-10!" options={[all, "Published", "Draft"]} value={status || all} onChange={(e) => setStatus(e.target.value === all ? "" : e.target.value)} /><ButtonLink to="/notifications/templates/new" look="primary" className="ml-auto"><Plus className="size-4" aria-hidden />New Template</ButtonLink></div>
      <ul className="space-y-4">{rows.map((t) => (
        <li key={t.id}><Card className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"><div><p className="flex items-center gap-3 text-base font-medium">{t.name}<Chip>{t.status}</Chip></p><p className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-muted"><span>Updated: {t.updated}</span><span>Sent: {t.sent} times</span><span className="flex gap-2">{t.channels.map((c) => { const I = ICONS[c as keyof typeof ICONS] ?? Mail; return <span key={c} title={c} className="rounded bg-field p-1.5"><I className="size-3.5" aria-label={c} /></span>; })}</span></p></div>
          <div className="flex gap-1"><button type="button" aria-label={`Edit ${t.name}`} title="Edit" className={iconButton} onClick={() => navigate(`/notifications/templates/${t.id}/edit`)}><Pencil className="size-[18px]" /></button><button type="button" aria-label={`Preview ${t.name}`} title="Preview" className={iconButton} onClick={() => navigate(`/notifications/templates/${t.id}`)}><Eye className="size-[18px]" /></button><button type="button" aria-label={`Copy ${t.name}`} title="Copy" className={iconButton} onClick={() => copy(t)}><Copy className="size-[18px]" /></button><button type="button" aria-label={`Delete ${t.name}`} title="Delete" className={`${iconButton} hover:text-[#d32f2f]!`} onClick={() => setGone(t)}><Trash2 className="size-[18px]" /></button></div></Card></li>))}
        {!rows.length && <li className="py-16 text-center text-muted">No templates match your search.</li>}</ul>
      {gone && <Confirm title="Delete template?" text={`This removes "${gone.name}" and its version history. It can't be undone.`} action="Delete" onClose={() => setGone(null)} onConfirm={() => api.del(`/templates/${gone.id}`).then(() => { setGone(null); toast("The template was deleted."); return reload(); }, (e: Error) => { setGone(null); toast(e.message, true); })} />}
    </>
  );
}

function Triggers() {
  const navigate = useNavigate();
  const toast = useToast();
  const { data, setData, error, reload } = useData<Trigger[]>("/triggers");
  const [gone, setGone] = useState<Trigger | null>(null);
  if (!data) return <Loading error={error} retry={reload} />;
  const flip = (t: Trigger) => api.put<Trigger>(`/triggers/${t.id}`, { active: !t.active }).then((n) => { setData(data.map((x) => (x.id === n.id ? n : x))); toast(`${t.name} is now ${n.active ? "on" : "off"}.`); }, (e: Error) => toast(e.message, true));
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-xl font-semibold">Trigger Rules</h2><p className="text-[13px] text-muted">Configure when and how notifications are sent to passengers</p></div><ButtonLink to="/notifications/triggers/new" look="primary"><Plus className="size-4" aria-hidden />New Trigger</ButtonLink></div>
      <ul className="space-y-5">{data.map((t) => (
        <li key={t.id}><Card className="px-5 py-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="flex items-center gap-3 text-base font-medium">{t.name}<Chip>{t.active ? "Active" : "Inactive"}</Chip></p><p className="mt-1 text-[13px] text-muted">{t.event}</p></div><div className="flex items-center gap-2"><Toggle label={`${t.name} on`} on={t.active} onChange={() => flip(t)} /><button type="button" aria-label={`Edit ${t.name}`} className={iconButton} onClick={() => navigate(`/notifications/triggers/${t.id}/edit`)}><Pencil className="size-[18px]" /></button><button type="button" aria-label={`Delete ${t.name}`} className={`${iconButton} hover:text-[#d32f2f]!`} onClick={() => setGone(t)}><Trash2 className="size-[18px]" /></button></div></div>
          <dl className="mt-4 flex flex-wrap gap-x-14 gap-y-3">{[["Template", t.template], ["Channels", t.channels.join(", ")], ["Triggered By", t.triggeredBy]].map(([l, v]) => <div key={l}><dt className="text-[13px] text-muted">{l}</dt><dd className="mt-1 font-medium">{v}</dd></div>)}</dl><p className="mt-4 text-[13px] text-ink-2">Last triggered: {t.last}</p></Card></li>))}</ul>
      {gone && <Confirm title="Delete trigger rule?" text={`"${gone.name}" will stop sending messages. It can't be undone.`} action="Delete" onClose={() => setGone(null)} onConfirm={() => api.del(`/triggers/${gone.id}`).then(() => { setGone(null); toast("The trigger rule was deleted."); return reload(); }, (e: Error) => { setGone(null); toast(e.message, true); })} />}
    </>
  );
}

function DeliveryView() {
  const { data, error, reload } = useData<Delivery[]>("/deliveries");
  const [range, setRange] = useState({ from: "", to: "" });
  if (!data) return <Loading error={error} retry={reload} />;
  const added = data.length - 10; // the first 10 are part of the sample totals
  const n = (v: number) => v.toLocaleString("en-NG");
  const meter = (label: string, value: string, pct: number, color: string) => <div><p className="text-[13px] text-ink-2">{label}</p><p className="mt-1 text-2xl font-semibold">{value}</p><div className="mt-2 h-1.5 max-w-80 rounded-full bg-[#dfe3e7]"><div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} /></div></div>;
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-xl font-semibold">Delivery & Analytics</h2><p className="text-[13px] text-muted">Monitor notification delivery status and engagement metrics</p></div><DateRange value={range} onChange={setRange} /></div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Total Sent" value={n(1284 + added)} icon={<TrendingUp />} tone="blue" /><StatCard label="Delivered" value={n(1280)} icon={<CircleCheck />} tone="green" /><StatCard label="Pending" value={n(2 + added)} icon={<Clock />} tone="yellow" /><StatCard label="Failed" value="2" icon={<CircleAlert />} tone="red" /></div>
      <Card className="mt-6"><CardTitle>Engagement Metrics</CardTitle><div className="grid gap-8 p-6 md:grid-cols-3">{meter("Email Open Rate", "42.3%", 42.3, "#2563eb")}{meter("Click-Through Rate", "18.7%", 18.7, "#15803d")}<div><p className="text-[13px] text-ink-2">Avg. Delivery Time</p><p className="mt-1 text-2xl font-semibold">2.3s</p><p className="mt-1 text-xs text-[#15803d]">-0.4s from average</p></div></div></Card>
      <Card className="mt-6"><h3 className="px-6 pt-5 pb-1 text-lg font-semibold">Recent Delivery Logs</h3><Table dense rows={data.filter((d) => inRange(d.sentAt, range)).slice(0, 50)} rowKey={(d) => d.id} empty="Nothing was sent in this period." columns={[{ head: "Template", cell: (d) => d.template }, { head: "Recipient", cell: (d) => d.recipient }, { head: "Channel", cell: (d) => d.channel }, { head: "Status", cell: (d) => <StatusDot status={d.status} /> }, { head: "Sent At", cell: (d) => d.sentAt }, { head: "Delivered At", cell: (d) => d.deliveredAt }]} /></Card>
    </>
  );
}

function ChannelCard({ channel }: { channel: Channel }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [c, setC] = useState(channel);
  const Icon = channel.id === "email" ? Mail : MessageSquare;
  const put = (k: "retries" | "interval" | "failover") => (e: { target: { value: string } }) => { const old = c; const v = e.target.value; setC({ ...c, [k]: v }); api.put(`/channels/${c.id}`, { [k]: v }).then(() => toast(`${c.name} settings saved.`), (err: Error) => { setC(old); toast(err.message, true); }); };
  const rows = [["API Key:", "••••••••••••••••"], ...(c.fromEmail ? [["From Email:", c.fromEmail], ["From Name:", c.fromName ?? ""]] : [["Sender ID:", c.senderId ?? ""]])];
  return (
    <Card className="p-6"><div className="flex items-center gap-4"><span aria-hidden className="grid size-14 place-items-center rounded-lg bg-[#d6e4fb] text-brand"><Icon className="size-6" /></span><div className="flex-1"><h3 className="text-lg font-semibold">{c.name}</h3><p className="text-[13px] text-muted">Provider: {c.provider}</p></div><Chip>Active</Chip><button type="button" aria-label={`Configure ${c.name}`} className={iconButton} onClick={() => navigate(`/notifications/channels/${c.id}`)}><Settings className="size-5" /></button></div>
      <div className="mt-6 grid gap-8 lg:grid-cols-2"><div><h4 className="font-medium">Configuration</h4><dl className="mt-4 space-y-3">{rows.map(([l, v]) => <div key={l} className="flex justify-between gap-4"><dt className="text-ink-2">{l}</dt><dd className="font-medium break-all">{v}</dd></div>)}</dl></div>
        <div><h4 className="font-medium">Performance (Last 24h)</h4><dl className="mt-4 grid grid-cols-2 gap-4">{[["Sent", "8,234", ""], ["Delivered", "8,156", "text-[#15803d]"], ["Failed", "78", "text-[#d32f2f]"], ["Success Rate", "99.1%", "text-[#2563eb]"]].map(([l, v, t]) => <div key={l} className="rounded-lg bg-field p-4"><dt className="text-xs text-ink-2">{l}</dt><dd className={`mt-1 text-xl font-semibold ${t}`}>{v}</dd></div>)}</dl></div></div>
      <h4 className="mt-7 mb-3 font-medium">Retry & Failover Settings</h4><div className="grid gap-5 md:grid-cols-3"><Select label="Max Retries" options={["0", "1", "2", "3", "5"]} value={c.retries} onChange={put("retries")} /><Select label="Retry Interval" options={["1 minute", "5 minutes", "15 minutes", "30 minutes"]} value={c.interval} onChange={put("interval")} /><Select label="Failover Channel" options={["None", ...["Email", "SMS", "WhatsApp"].filter((x) => x !== c.name)]} value={c.failover} onChange={put("failover")} /></div>
    </Card>
  );
}

function Channels() {
  const toast = useToast();
  const { data, error, reload } = useData<Channel[]>("/channels");
  const { data: templates } = useData<Template[]>("/templates");
  const { busy, error: failed, save } = useSave();
  const [test, setTest] = useState({ channel: "Email", template: "Booking Confirmation", to: "" });
  if (!data) return <Loading error={error} retry={reload} />;
  const send = (e: FormEvent) => { e.preventDefault(); const t = templates?.find((x) => x.name === test.template); save(async () => { await api.post("/notify/send", { recipients: [{ email: test.to, phone: test.to }], channels: [test.channel], template: test.template, body: t?.body ?? "Test" }); toast("Test notification added to the delivery log."); setTest({ ...test, to: "" }); }); };
  return (
    <>
      <h2 className="text-xl font-semibold">Channel Settings</h2><p className="mb-6 text-[13px] text-muted">Configure delivery channels and provider settings</p>
      <div className="max-w-[1488px] space-y-6">{data.map((c) => <ChannelCard key={c.id} channel={c} />)}
        <Card className="p-6"><h3 className="text-lg font-semibold">Test Notification</h3><form onSubmit={send}><div className="mt-5 grid gap-5 md:grid-cols-3"><Select label="Channel" options={["Email", "SMS"]} value={test.channel} onChange={(e) => setTest({ ...test, channel: e.target.value, to: "" })} /><Select label="Template" options={(templates ?? []).map((t) => t.name)} value={test.template} onChange={(e) => setTest({ ...test, template: e.target.value })} /><Input label="Recipient" required type={test.channel === "Email" ? "email" : "tel"} placeholder={test.channel === "Email" ? "email@example.com" : "+234 800 000 0000"} value={test.to} onChange={(e) => setTest({ ...test, to: e.target.value })} /></div><FormError>{failed}</FormError><Button type="submit" look="primary" busy={busy} className="mt-6 w-28">Send</Button></form></Card></div>
    </>
  );
}

export default function Notifications() {
  const { view = "templates" } = useParams();
  const navigate = useNavigate();
  const key = view in VIEWS ? view : "templates";
  return (
    <>
      <PageHeader title="Notification Engine" sub="Configure and manage passenger communications across all channels"><ButtonLink to="/notifications/instant" look="blue">Instant Notification</ButtonLink></PageHeader>
      <Tabs items={Object.values(VIEWS)} value={VIEWS[key]} onChange={(t) => navigate(`/notifications/${Object.keys(VIEWS).find((k) => VIEWS[k] === t)}`)} />
      <div className="mt-7">{key === "templates" ? <Templates /> : key === "triggers" ? <Triggers /> : key === "delivery" ? <DeliveryView /> : <Channels />}</div>
    </>
  );
}
