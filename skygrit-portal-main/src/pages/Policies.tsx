import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Check as Tick, CircleAlert, CircleCheck, CircleMinus, Download, EllipsisVertical, Info as InfoIcon, Pencil, Plus } from "lucide-react";
import { useToast } from "../components/toast";
import { Button, ButtonLink, Card, Check, Chip, Confirm, FormError, Info, Input, Loading, Menu, MenuItem, Modal, ModalActions, PageHeader, PlainSelect, SearchBox, Select, Tabs, TextArea } from "../components/ui";
import { api } from "../lib/api";
import { downloadCsv } from "../lib/format";
import { useData } from "../lib/useData";
import { useSave } from "../lib/useSave";
import type { Policy } from "../types";

const VIEWS = ["Policy Matrix", "Refund", "Reprotection", "Compensation", "Accommodation"];
const box = "h-9 w-full min-w-20 rounded-md border border-[#d9dde1] bg-white px-2.5 focus:border-brand focus:outline-none";
const swap = <T,>(list: T[], i: number, v: T) => list.map((x, j) => (j === i ? v : x));

const Grid = ({ head, children }: { head: ReactNode[]; children: ReactNode }) => (
  <div className="overflow-x-auto"><table className="w-full text-left"><thead><tr className="border-b border-line">{head.map((h, i) => <th key={i} className="px-3 py-3.5 font-medium first:pl-5">{h}</th>)}</tr></thead><tbody className="[&_td]:px-3 [&_td]:py-2 [&_td:first-child]:pl-5 [&_tr]:border-b [&_tr]:border-line/70 [&_tr:last-child]:border-0">{children}</tbody></table></div>
);

function Matrix({ p, set, editing, setEditing }: { p: Policy; set: (p: Policy) => void; editing: boolean; setEditing: (v: boolean) => void }) {
  const [modal, setModal] = useState<"class" | "sub" | null>(null);
  const [dropClass, setDropClass] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");
  const close = () => { setModal(null); setName(""); setCategory(""); setError(""); };

  const addClass = (e: FormEvent) => {
    e.preventDefault();
    if (p.classes.some((c) => c.toLowerCase() === name.trim().toLowerCase())) return setError("That ticket class is already in the matrix.");
    const grow = (rows: { label: string; values: string[] }[], v: string) => rows.map((r) => ({ ...r, values: [...r.values, v] }));
    set({ ...p, classes: [...p.classes, name.trim()], matrix: p.matrix.map((c) => ({ ...c, rows: c.rows.map((r) => ({ ...r, values: [...r.values, false] })) })), refund: Object.fromEntries(Object.entries(p.refund).map(([k, rows]) => [k, grow(rows, "0")])), compensation: { ...p.compensation, rows: grow(p.compensation.rows, "₦0") } });
    close();
  };
  const removeClass = async () => {
    const i = dropClass!;
    const cut = <T extends { values: unknown[] }>(r: T): T => ({ ...r, values: r.values.filter((_, j) => j !== i) });
    set({ ...p, classes: p.classes.filter((_, j) => j !== i), matrix: p.matrix.map((c) => ({ ...c, rows: c.rows.map(cut) })), refund: Object.fromEntries(Object.entries(p.refund).map(([k, rows]) => [k, rows.map(cut)])), compensation: { ...p.compensation, rows: p.compensation.rows.map(cut) } });
    setDropClass(null);
  };
  const addSub = (e: FormEvent) => {
    e.preventDefault();
    const c = p.matrix.find((x) => x.category === category);
    if (!c) return setError("Please select a category.");
    if (c.rows.some((r) => r.label.toLowerCase() === name.trim().toLowerCase())) return setError("That sub-category already exists.");
    set({ ...p, matrix: p.matrix.map((x) => (x === c ? { ...x, rows: [...x.rows, { label: name.trim(), values: p.classes.map(() => false) }] } : x)) });
    close();
  };

  return (
    <div className="rounded-xl border border-line bg-[#fafbfc] p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">{editing ? "Cancellation & Refund Policy Matrix" : "Eligibility Conditions"}</h3>
        {editing ? <div className="flex flex-wrap gap-2"><Button size="sm" look="blue" onClick={() => setModal("class")}><Plus className="size-4" aria-hidden />Add Ticket Class</Button><Button size="sm" className="border-[#9bd9b1]! text-[#0f7a37]!" onClick={() => setModal("sub")}><Plus className="size-4" aria-hidden />Add Sub-Category</Button><Button size="sm" onClick={() => downloadCsv("policy-matrix-template", ["Category", "Sub-Category", ...p.classes], p.matrix.flatMap((c) => c.rows.map((r) => [c.category, r.label, ...r.values.map((v) => (v ? "Yes" : "No"))])))}><Download className="size-4" aria-hidden />Download Template</Button></div>
          : <Button size="sm" look="blue" onClick={() => setEditing(true)}><Pencil className="size-4" aria-hidden />Edit</Button>}
      </div>
      <div className="rounded-lg border border-line bg-white">
        <Grid head={["Category", "Sub-Categories", ...p.classes.map((c, i) => <span key={c} className="flex items-center gap-2 whitespace-nowrap">{c}{editing && p.classes.length > 1 && <button type="button" aria-label={`Remove ticket class ${c}`} onClick={() => setDropClass(i)} className="text-[#8a9196] hover:text-[#d32f2f] focus-visible:text-[#d32f2f]"><CircleMinus className="size-4" /></button>}</span>)]}>
          {p.matrix.flatMap((c, ci) => c.rows.map((r, ri) => (
            <tr key={c.category + r.label} className="group hover:bg-brand-soft">
              {ri === 0 && <td rowSpan={c.rows.length} className="min-w-40 bg-white align-middle font-medium">{c.category}</td>}
              <td className="min-w-56 pl-3!"><span className="flex items-center justify-between gap-2">{r.label}{editing && c.rows.length > 1 && <button type="button" aria-label={`Remove ${r.label}`} onClick={() => set({ ...p, matrix: swap(p.matrix, ci, { ...c, rows: c.rows.filter((_, j) => j !== ri) }) })} className="text-[#d32f2f] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"><CircleMinus className="size-4" /></button>}</span></td>
              {r.values.map((v, vi) => <td key={vi}>{!editing ? <span role="img" aria-label={v ? "Yes" : "No"} className={`grid size-[18px] place-items-center rounded border ${v ? "border-brand bg-brand text-white" : "border-[#aab1b6] bg-white"}`}>{v && <Tick className="size-3.5" strokeWidth={3} aria-hidden />}</span> : <input type="checkbox" aria-label={`${r.label}, ${p.classes[vi]}`} checked={v} onChange={(e) => set({ ...p, matrix: swap(p.matrix, ci, { ...c, rows: swap(c.rows, ri, { ...r, values: swap(r.values, vi, e.target.checked) }) }) })} className="size-[18px] accent-brand" />}</td>)}
            </tr>)))}
        </Grid>
      </div>
      {editing && <p className="mt-3 text-[13px] text-muted">Point at a row to remove it</p>}
      {modal === "class" && <Modal title="Add Ticket Class" onClose={close}><form onSubmit={addClass}><Input label="Ticket Class Name" placeholder="Enter class name" required value={name} onChange={(e) => setName(e.target.value)} hint="This will be displayed as a column in the policy matrix." /><FormError>{error}</FormError><ModalActions onCancel={close}><Button type="submit" look="primary" size="lg">Add Ticket Class</Button></ModalActions></form></Modal>}
      {modal === "sub" && <Modal title="Add Sub-Category" onClose={close}><form onSubmit={addSub} className="space-y-5"><Select label="Category" placeholder="Select category" required options={p.matrix.map((c) => c.category)} value={category} onChange={(e) => setCategory(e.target.value)} /><Input label="Sub Category Name" placeholder="Enter sub-category name" required value={name} onChange={(e) => setName(e.target.value)} hint="This will be added to the selected category" /><FormError>{error}</FormError><ModalActions onCancel={close}><Button type="submit" look="primary" size="lg">Add Sub-Category</Button></ModalActions></form></Modal>}
      {dropClass !== null && <Confirm title="Remove Ticket Class" text={`Are you sure you want to remove the ticket class ${p.classes[dropClass].toUpperCase()} from ${p.policyName}? Its refund and compensation values go with it.`} action="Remove" onClose={() => setDropClass(null)} onConfirm={removeClass} />}
    </div>
  );
}

function Refund({ p, set }: { p: Policy; set: (p: Policy) => void }) {
  const [reason, setReason] = useState("No Show");
  const rows = p.refund[reason];
  const put = (i: number, j: number, v: string) => set({ ...p, refund: { ...p.refund, [reason]: swap(rows, i, { ...rows[i], values: swap(rows[i].values, j, v) }) } });
  return (
    <div className="rounded-xl border border-line bg-[#fafbfc]"><h3 className="px-5 pt-4 text-xl font-medium">Refund Policy</h3><Tabs small items={Object.keys(p.refund)} value={reason} onChange={setReason} />
      <div className="m-4 rounded-lg bg-white"><Grid head={["Sub-Categories", ...p.classes]}>{rows.map((r, i) => <tr key={r.label}><td className="min-w-48 font-medium">{r.label}</td>{r.values.map((v, j) => <td key={j}>{r.label === "Refund Timeline" ? <PlainSelect aria-label={`${r.label}, ${p.classes[j]}`} className="h-9! min-w-24 px-2.5! pr-8!" options={[...new Set(["3 days", "7 days", "14 days", "30 days", v])]} value={v} onChange={(e) => put(i, j, e.target.value)} /> : <input aria-label={`${r.label}, ${p.classes[j]}`} className={box} value={v} onChange={(e) => put(i, j, e.target.value)} />}</td>)}</tr>)}</Grid></div>
    </div>
  );
}

function Reprotection({ p, set }: { p: Policy; set: (p: Policy) => void }) {
  const head = ["Partner", "Base Fare", "Taxes & Govt. Fees", "Fuel Surcharge", "Airport Service Fees", "Ancillary (seat + bag)", "Minimum Hour To Flight", "Maximum Hour To Flight", "Status"];
  const put = (i: number, patch: Partial<Policy["reprotection"][0]>) => set({ ...p, reprotection: swap(p.reprotection, i, { ...p.reprotection[i], ...patch }) });
  return (
    <div className="rounded-xl border border-line bg-[#fafbfc] pb-3"><h3 className="px-5 py-4 text-xl font-medium">Partner Fee Allocation</h3>
      <Grid head={head}>{p.reprotection.map((r, i) => <tr key={i}><td><PlainSelect aria-label={`Partner ${i + 1}`} className="h-9! min-w-32 px-2.5! pr-8!" options={["Air Peace", "Ibom Air", "ValueJet"]} value={r.partner} onChange={(e) => put(i, { partner: e.target.value })} /></td>{r.values.map((v, j) => <td key={j}><input aria-label={`${head[j + 1]}, ${r.partner}`} className={box} value={v} onChange={(e) => put(i, { values: swap(r.values, j, e.target.value) })} /></td>)}<td><PlainSelect aria-label={`Status, ${r.partner}`} className="h-9! min-w-32 px-2.5! pr-8!" options={["Approved", "Pending", "Declined"]} value={r.status} onChange={(e) => put(i, { status: e.target.value })} /></td></tr>)}</Grid>
    </div>
  );
}

function Compensation({ p, set }: { p: Policy; set: (p: Policy) => void }) {
  const c = p.compensation;
  const group = (title: string, icon: ReactNode, key: "applies" | "excluded" | "requirements", row?: boolean) => (
    <fieldset className="rounded-lg border border-line bg-white p-5"><legend className="sr-only">{title}</legend><p aria-hidden className="mb-4 flex items-center gap-3 text-base font-medium">{icon}{title}</p><div className={row ? "flex flex-wrap gap-x-16 gap-y-3" : "space-y-3"}>{Object.entries(c[key]).map(([k, v]) => <div key={k}><Check label={k} checked={v} onChange={(on) => set({ ...p, compensation: { ...c, [key]: { ...c[key], [k]: on } } })} /></div>)}</div></fieldset>
  );
  return (
    <div className="rounded-xl border border-line bg-[#fafbfc] p-4 sm:p-5"><h3 className="mb-3 text-xl font-medium">Delay Compensation Matrix</h3>
      <Grid head={["Sub-Categories", ...p.classes]}>{c.rows.map((r, i) => <tr key={r.label}><td className="min-w-32">{r.label}</td>{r.values.map((v, j) => <td key={j}><input aria-label={`${r.label}, ${p.classes[j]}`} className={box} value={v} onChange={(e) => set({ ...p, compensation: { ...c, rows: swap(c.rows, i, { ...r, values: swap(r.values, j, e.target.value) }) } })} /></td>)}</tr>)}</Grid>
      <div className="mt-6 grid gap-5 md:grid-cols-2">{group("Compensation Applies When", <CircleCheck className="size-5 text-[#15803d]" />, "applies")}{group("Compensation Excluded When", <CircleAlert className="size-5 text-[#d32f2f]" />, "excluded")}<div className="md:col-span-2">{group("Passenger Requirements", <InfoIcon className="size-5 text-[#2f80ed]" />, "requirements", true)}</div></div>
    </div>
  );
}

function Editor({ policy, onSaved }: { policy: Policy; onSaved: (p: Policy, m: string) => void }) {
  const [p, set] = useState(policy);
  const [view, setView] = useState("Policy Matrix");
  const [editing, setEditing] = useState(false);
  const [details, setDetails] = useState(false);
  const { busy, error, save } = useSave();
  const dirty = JSON.stringify(p) !== JSON.stringify(policy);
  const props = { p, set };
  const put = (body: Partial<Policy>, m: string) => save(async () => { const next = await api.put<Policy>(`/policies/${p.id}`, body); setEditing(false); setDetails(false); onSaved(next, m); });
  return (
    <Card className="min-w-0">
      <div className="flex h-14 items-center justify-between border-b border-line px-6"><h2 className="font-semibold">Policy Details</h2>
        <Menu label="Policy actions" trigger={<span className="block rounded p-1.5 hover:bg-field"><EllipsisVertical className="size-4" /></span>}>{(close) => <><MenuItem onClick={() => { close(); setDetails(true); }}>Edit Policy</MenuItem><MenuItem onClick={() => { close(); const status = p.status === "Active" ? "Inactive" : "Active"; put({ status }, `The ${p.name} policy is now ${status.toLowerCase()}.`); }}>{p.status === "Active" ? "Deactivate Policy" : "Activate Policy"}</MenuItem></>}</Menu>
      </div>
      <div className="px-4 py-6 sm:px-6">
        <dl className="grid gap-6 sm:grid-cols-2"><Info label="Policy Name">{p.policyName}</Info><Info label="Status">{p.status}</Info><Info label="Description">{p.description}</Info></dl>
        <div className="mt-8 mb-5"><Tabs small items={VIEWS} value={view} onChange={setView} /></div>
        {view === "Policy Matrix" && <Matrix {...props} editing={editing} setEditing={setEditing} />}
        {view === "Refund" && <Refund {...props} />}
        {view === "Reprotection" && <Reprotection {...props} />}
        {view === "Compensation" && <Compensation {...props} />}
        {view === "Accommodation" ? <p className="rounded-xl border border-line bg-[#fafbfc] py-24 text-center text-lg font-medium text-muted">Coming Soon</p> : <>
          <FormError>{error}</FormError>
          <div className="mt-5 flex justify-end gap-3"><Button disabled={!dirty && !editing} onClick={() => { set(policy); setEditing(false); }}>Cancel</Button><Button look="primary" busy={busy} disabled={!dirty} onClick={() => put(p, "Your policy changes were saved.")}>Save Changes</Button></div>
        </>}
      </div>
      {details && <DetailsModal p={p} busy={busy} error={error} onClose={() => setDetails(false)} onSave={(body) => put(body, "Your policy changes were saved.")} />}
    </Card>
  );
}

function DetailsModal({ p, busy, error, onSave, onClose }: { p: Policy; busy: boolean; error: string; onSave: (b: Partial<Policy>) => void; onClose: () => void }) {
  const [policyName, setName] = useState(p.policyName);
  const [description, setDescription] = useState(p.description);
  return <Modal title="Edit Policy" onClose={onClose}><form className="space-y-5" onSubmit={(e) => { e.preventDefault(); onSave({ policyName, description, summary: description }); }}><Input label="Policy Name" required value={policyName} onChange={(e) => setName(e.target.value)} /><TextArea label="Description" required value={description} onChange={(e) => setDescription(e.target.value)} /><FormError>{error}</FormError><ModalActions onCancel={onClose}><Button type="submit" look="primary" size="lg" busy={busy}>Save Changes</Button></ModalActions></form></Modal>;
}

export default function Policies() {
  const toast = useToast();
  const { data, setData, error, reload } = useData<Policy[]>("/policies");
  const [region, setRegion] = useState("Domestic Flight");
  const [search, setSearch] = useState("");
  const [id, setId] = useState("");
  const [saved, setSaved] = useState(0);
  if (!data) return <Loading error={error} retry={reload} />;
  const list = data.filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase()));
  const policy = data.find((p) => p.id === id) ?? data[0];
  return (
    <>
      <PageHeader title="Policy Management" sub="Manage system rules and configurations"><ButtonLink to="/policies/upgrade" className="border-transparent! text-brand!">Upgrade and Downgrade Setup</ButtonLink><ButtonLink to="/policies/new" look="primary"><Plus className="size-4" aria-hidden />New Policy</ButtonLink></PageHeader>
      <div className="grid items-start gap-6 xl:grid-cols-[300px_1fr] 2xl:grid-cols-[440px_1fr]">
        <Card className="overflow-hidden"><div className="p-4"><SearchBox placeholder="Search policies" value={search} onChange={setSearch} className="sm:w-full!" /></div>
          <ul>{list.map((p) => <li key={p.id} className="border-t border-line"><button type="button" aria-pressed={p.id === policy.id} onClick={() => setId(p.id)} className={`block w-full border-l-4 px-4 py-4 text-left ${p.id === policy.id ? "border-brand bg-brand-soft" : "border-transparent hover:bg-field"}`}><span className="flex items-center justify-between gap-3"><span className="text-base font-medium">{p.name}</span><Chip>{p.status}</Chip></span><span className="mt-1.5 block text-[13px] text-ink-2">{p.summary}</span><span className="mt-2 block text-xs text-muted">Last updated: {p.updated}</span></button></li>)}{!list.length && <li className="px-6 py-10 text-center text-muted">No policies match your search.</li>}</ul>
        </Card>
        <div className="min-w-0 space-y-6">
          <div role="group" aria-label="Flight type" className="flex w-fit max-w-full flex-wrap rounded-full bg-[#edf2fa]">{["Domestic Flight", "International Flight", "Regional Flight"].map((r) => <button key={r} type="button" aria-pressed={r === region} onClick={() => setRegion(r)} className={`h-11 rounded-full px-6 font-medium ${r === region ? "bg-brand text-white" : "hover:text-brand"}`}>{r}</button>)}</div>
          {region === "Domestic Flight" ? <Editor key={policy.id + saved} policy={policy} onSaved={(next, m) => { setData(data.map((x) => (x.id === next.id ? next : x))); setSaved(saved + 1); toast(m); }} />
            : <Card className="px-6 py-20 text-center"><p className="text-lg font-semibold">No {region.toLowerCase()} rules yet</p><p className="mt-1 text-muted">Only domestic rules have been designed so far.</p></Card>}
        </div>
      </div>
    </>
  );
}

export function NewPolicy() {
  const navigate = useNavigate();
  const toast = useToast();
  const { data: clients } = useData<{ name: string }[]>("/clients");
  const { busy, error, save } = useSave();
  const [f, setF] = useState({ name: "", cabin: "", client: "", description: "" });
  const [file, setFile] = useState("");
  const [bad, setBad] = useState("");
  const pick = (x?: File) => { if (!x) return; if (!/\.(svg|png|jpe?g|pdf|csv)$/i.test(x.name)) return setBad("Please choose an SVG, PNG, JPG, PDF or CSV file."); setBad(""); setFile(x.name); };
  const submit = (e: FormEvent) => { e.preventDefault(); save(async () => { await api.post("/policies", { ...f, summary: f.description, policyName: f.name }); toast(`${f.name} was created.`); navigate("/policies"); }); };
  return (
    <>
      <PageHeader title="Policy Management" sub="Manage system rules and configurations"><ButtonLink to="/policies" className="border-transparent! text-brand!">← Back</ButtonLink></PageHeader>
      <h2 className="mb-4 text-xl font-semibold">Create New Policy</h2>
      <div className="grid items-start gap-8 xl:grid-cols-[966px_1fr] xl:gap-[72px]">
        <Card className="p-6"><form onSubmit={submit} className="space-y-6">
          <Input label="Policy Name" placeholder="Enter policy name" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <div className="grid gap-5 sm:grid-cols-2"><Select label="Cabin Type" placeholder="Select" required options={["Economy", "Business Class", "First Class"]} value={f.cabin} onChange={(e) => setF({ ...f, cabin: e.target.value })} /><Select label="Client" placeholder="Select" required options={["All clients", ...new Set((clients ?? []).map((c) => c.name))]} value={f.client} onChange={(e) => setF({ ...f, client: e.target.value })} /></div>
          <TextArea label="Description" placeholder="Enter policy description" rows={6} required value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
          <FormError>{error}</FormError>
          <div className="flex gap-3"><ButtonLink to="/policies">Cancel</ButtonLink><Button type="submit" look="primary" busy={busy}>Create Policy</Button></div>
        </form></Card>
        <aside className="max-w-[420px] rounded-xl bg-brand-soft p-5"><h3 className="text-base font-semibold">Policy Template</h3><p className="mt-1.5 mb-4 text-[13px]">Download and upload policy template</p>
          <Button className="w-full" onClick={() => downloadCsv("policy-template", ["Category", "Sub-Category", "Yanky", "Mike", "X-Ray", "India", "Nancy", "Bravo"], [["Trip", "One-Way", "Yes", "Yes", "No", "No", "No", "No"]])}>Download Template<Download className="size-4" aria-hidden /></Button>
          <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }} className="mt-4 block rounded-lg border border-dashed border-brand/60 px-4 py-7 text-center text-[13px] has-focus-visible:outline-2 has-focus-visible:outline-brand"><input type="file" className="sr-only" accept=".svg,.png,.jpg,.jpeg,.pdf,.csv" onChange={(e) => pick(e.target.files?.[0])} /><strong className="font-semibold text-brand">{file ? "Choose another file" : "Click to upload"}</strong>{!file && " or drag and drop"}<span className="mt-1.5 block">{file || "SVG, PNG, JPG, PDF or CSV"}</span></label>
          {bad && <p role="alert" className="mt-3 text-[13px] text-[#b3261e]">{bad}</p>}
          {file && <p className="mt-3 text-[13px] text-ink-2">File storage isn't connected yet, so this file won't be saved with the policy.</p>}
        </aside>
      </div>
    </>
  );
}
