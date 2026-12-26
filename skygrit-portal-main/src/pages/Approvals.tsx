import { useState } from "react";
import { useLocation } from "react-router-dom";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { useToast } from "../components/toast";
import { BackLink, Button, Card, FormError, Input, Loading, PageHeader, Select } from "../components/ui";
import { api } from "../lib/api";
import { useData } from "../lib/useData";
import { useSave } from "../lib/useSave";
import type { User } from "../types";

interface Setup { id: string; type: "dependent" | "independent"; notify: boolean; levels: { name: string; approver: "Department" | "User"; target: string }[] }
const STEPS = ["Eligibility Checks", "Refund Calculation", "Passenger Acceptance", "Passenger Validation (OTP)", "In Progress", "Airline Internal Approval(s)", "Payment Processing", "Approved"];
const TEAMS = ["Finance Team (finance@example.com)", "Customer Relations (care@example.com)", "Revenue Accounting (revenue@example.com)"];

function Editor({ setup, users }: { setup: Setup; users: User[] }) {
  const toast = useToast();
  const back = (useLocation().state as { back?: string } | null)?.back ?? "/clients";
  const { busy, error, save } = useSave();
  const [s, setS] = useState(setup);
  const change = (i: number, patch: Partial<Setup["levels"][0]>) => setS({ ...s, levels: s.levels.map((l, j) => (j === i ? { ...l, ...patch } : l)) });
  const people = users.filter((u) => u.status === "Active").map((u) => `${u.name} (${u.id})`);
  const incomplete = s.levels.some((l) => !l.name.trim() || !l.target);

  return (
    <>
      <PageHeader title="Workflow Configuration: Internal Approval" sub="Define approval steps and departments for the semi-automated refund workflow"><BackLink to={back} /></PageHeader>
      <Card className="max-w-[1238px] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4"><h2 className="text-xl font-semibold">Refund Workflow</h2><Button look="primary" busy={busy} onClick={() => save(async () => { if (incomplete) throw new Error("Give each approval level a name and choose who approves it."); await api.put("/settings/approvals", s); toast("Approval steps saved."); })}>Save Configuration</Button></div>
        <FormError>{error}</FormError>
        <h3 className="mt-7 mb-3 font-semibold">Process Sequence</h3>
        <ol className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border border-line bg-field px-5 py-5 text-[13px]">{STEPS.map((x, i) => <li key={x} className="flex items-center gap-4"><span className={i === 5 ? "rounded-md border border-brand/30 bg-[#d6e4fb] px-3 py-1.5 font-semibold text-brand" : "text-ink-2"}>{x}</span>{i < STEPS.length - 1 && <ArrowRight className="size-3.5 text-muted" aria-hidden />}</li>)}</ol>
        <fieldset className="mt-8"><legend className="mb-3 font-semibold">Workflow Type</legend>
          <div className="grid gap-4 lg:grid-cols-2">{([["dependent", "Dependent Workflow", "Approvals happen in sequence. Each step depends on the previous one (e.g., Department A must approve before Department B)."], ["independent", "Independent Workflow", "Approvals can happen in any order. There is no dependency between departments."]] as const).map(([v, t, d]) => <label key={v} className={`flex gap-3 rounded-lg border p-5 ${s.type === v ? "border-brand bg-brand-soft" : "border-line hover:bg-field"}`}><input type="radio" name="type" checked={s.type === v} onChange={() => setS({ ...s, type: v })} className="mt-0.5 size-[18px] shrink-0 accent-brand" /><span><span className="font-medium">{t}</span><span className="mt-1.5 block text-[13px] leading-5 text-ink-2">{d}</span></span></label>)}</div>
        </fieldset>
        <div className="mt-8 mb-3 flex items-center justify-between"><h3 className="font-semibold">Approval Levels</h3><button type="button" onClick={() => setS({ ...s, levels: [...s.levels, { name: "", approver: "Department", target: "" }] })} className="flex items-center gap-2 font-medium text-brand hover:underline"><Plus className="size-4" aria-hidden />Add Approval Level</button></div>
        <ol className="space-y-4">{s.levels.map((l, i) => (
          <li key={i} className="flex gap-4 rounded-lg border border-line p-5"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#d6e4fb] text-sm font-semibold text-brand">{i + 1}</span>
            <div className="grid flex-1 gap-4 sm:grid-cols-2"><Input label="Approval Level Name" value={l.name} onChange={(e) => change(i, { name: e.target.value })} /><Select label="Approver Type" options={["Department", "User"]} value={l.approver} onChange={(e) => change(i, { approver: e.target.value as "Department" | "User", target: "" })} /><div className="sm:col-span-2"><Select label={l.approver === "User" ? "Select User" : "Select Department / Group"} placeholder={l.approver === "User" ? "Select an individual user" : "Select a department"} options={l.approver === "User" ? people : TEAMS} value={l.target} onChange={(e) => change(i, { target: e.target.value })} /></div></div>
            <button type="button" aria-label={`Remove level ${i + 1}`} disabled={s.levels.length === 1} onClick={() => setS({ ...s, levels: s.levels.filter((_, j) => j !== i) })} className="self-start rounded p-2 text-ink-2 hover:bg-field disabled:text-nav"><Trash2 className="size-4" /></button>
          </li>))}</ol>
        <label className="mt-8 flex gap-3 rounded-lg border border-line bg-field p-5"><input type="checkbox" checked={s.notify} onChange={(e) => setS({ ...s, notify: e.target.checked })} className="mt-0.5 size-[18px] shrink-0 accent-brand" /><span><span className="font-medium">Enable Approval Request Notifications</span><span className="mt-1 block text-[13px] leading-5 text-ink-2">Once active, configured departments and users will automatically receive email notifications whenever a refund request enters their approval queue.</span></span></label>
      </Card>
    </>
  );
}

export default function Approvals() {
  const setup = useData<Setup>("/settings/approvals");
  const users = useData<User[]>("/users");
  return setup.data && users.data ? <Editor setup={setup.data} users={users.data} /> : <Loading error={setup.error || users.error} />;
}
