import { useState } from "react";
import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { useToast } from "../components/toast";
import { BackLink, Button, Card, FormError, Loading, PageHeader } from "../components/ui";
import { api } from "../lib/api";
import { useData } from "../lib/useData";
import { useSave } from "../lib/useSave";
import type { Client } from "../types";

const box = (on: boolean, extra = "") => `rounded-lg border px-5 transition-colors ${on ? "border-brand bg-brand-soft" : "border-line bg-white hover:bg-field"} ${extra}`;
const Pick = ({ type, name, on, onChange, title, children }: { type: "checkbox" | "radio"; name: string; on: boolean; onChange: () => void; title: string; children?: ReactNode }) => (
  <label className={box(on, "flex items-start gap-3 py-4")}><input type={type} name={name} checked={on} onChange={onChange} className="mt-0.5 size-[18px] shrink-0 accent-brand" /><span><span className="font-medium">{title}</span>{children && <span className="mt-1.5 block text-[13px] leading-5 text-ink-2">{children}</span>}</span></label>
);
const START = "Eligibility Checks → Refund Calculation → Passenger Acceptance → Passenger Authentication/Validation (OTP) → In Progress (Queued based on refund timeline)";

function Editor({ client }: { client: Client }) {
  const toast = useToast();
  const { busy, error, save } = useSave();
  const [w, setW] = useState(client.workflow);
  const flip = (o: string) => setW({ ...w, options: w.options.includes(o) ? w.options.filter((x) => x !== o) : [...w.options, o] });
  return (
    <>
      <PageHeader title={`Workflow Configuration: ${client.name}`} sub="Define resolution options and workflows for this client"><BackLink to={`/clients/${client.id}`} /></PageHeader>
      <Card className="max-w-[1238px] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-lg font-semibold">Resolution Options</h2><p className="mt-1 text-[13px] text-muted">Select the resolution options available for this client type</p></div><Button look="primary" size="lg" busy={busy} onClick={() => save(async () => { await api.put(`/clients/${client.id}`, { workflow: w }); toast("Configuration saved."); })}>Save Configuration</Button></div>
        <FormError>{error}</FormError>
        <div className="mt-5 grid gap-4 border-b border-line pb-8 sm:grid-cols-3 xl:grid-cols-5">{["Refund", "Rebooking", "Reprotection", "Compensation", "Accommodation"].map((o) => <Pick key={o} type="checkbox" name="options" title={o} on={w.options.includes(o)} onChange={() => flip(o)} />)}</div>
        <fieldset className="mt-8"><legend className="text-lg font-semibold">Refund Workflow</legend><p className="mt-1 text-[13px] text-muted">Configure the refund workflow process for this client</p>
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <div className="relative [&>label]:h-full"><Pick type="radio" name="mode" title="Semi-Automated Flow" on={w.mode === "semi"} onChange={() => setW({ ...w, mode: "semi" })}>{START} → <strong className="font-semibold">Airline Internal Approval(s)</strong> → Payment Processing → Approved</Pick>{w.mode === "semi" && <Link to="/clients/approvals" state={{ back: `/clients/${client.id}/workflow` }} className="absolute top-3 right-3 rounded-md border border-brand/40 bg-white px-2.5 py-1 text-xs font-medium text-brand hover:bg-brand-soft">Configure Approvals</Link>}</div>
            <div className="[&>label]:h-full"><Pick type="radio" name="mode" title="Fully Automated Flow" on={w.mode === "full"} onChange={() => setW({ ...w, mode: "full" })}>{START} → Payment Processing → Approved</Pick></div>
          </div>
        </fieldset>
        <h3 className="mt-7 mb-4 text-base font-semibold">Refund Display - Value and Breakdown</h3>
        <div className="grid gap-4 lg:grid-cols-2"><Pick type="checkbox" name="show" title="Involuntary Cancellation" on={w.involuntary} onChange={() => setW({ ...w, involuntary: !w.involuntary })}>Airline-Initiated (e.g., flight cancellations, schedule changes)</Pick><Pick type="checkbox" name="show" title="Voluntary Cancellation" on={w.voluntary} onChange={() => setW({ ...w, voluntary: !w.voluntary })}>Customer-Initiated (e.g., passenger requests refund)</Pick></div>
        <fieldset className="mt-7"><legend className="text-base font-semibold">Refund Retry Method</legend><p className="mt-1 mb-4 text-[13px] text-muted">Retry payment request beyond the airline's configured refund timeline</p>
          <div className="grid gap-4 sm:grid-cols-3">{([["manual", "Manual Retry", "By airline staff"], ["automated", "Automated Retry", "System-triggered"], ["both", "Both Methods", "Manual + Automated"]] as const).map(([v, t, d]) => <label key={v} className={box(w.retry === v, "py-4 text-center has-focus-visible:outline-2 has-focus-visible:outline-brand")}><input type="radio" name="retry" className="sr-only" checked={w.retry === v} onChange={() => setW({ ...w, retry: v })} /><span className="font-medium">{t}</span><span className="mt-1 block text-xs text-ink-2">{d}</span></label>)}</div>
        </fieldset>
      </Card>
    </>
  );
}

export default function ClientWorkflow() {
  const { id = "" } = useParams();
  const { data, error, reload } = useData<Client>(`/clients/${id}`);
  return data ? <Editor key={id} client={data} /> : <Loading error={error} retry={reload} />;
}
