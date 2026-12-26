import { useState } from "react";
import type { FormEvent } from "react";
import { useParams } from "react-router-dom";
import { Check, Clock, FileText, MessageSquare, RotateCcw, SendHorizontal, UserRound, X } from "lucide-react";
import { useToast } from "../components/toast";
import { BackLink, Button, Card, CardTitle, Chip, FormError, Info, Input, Loading, Modal, ModalActions, PageHeader, StatusDot, TextArea } from "../components/ui";
import { api } from "../lib/api";
import { naira } from "../lib/format";
import { useData } from "../lib/useData";
import type { Field, RequestDetail } from "../types";

const Fields = ({ fields, two }: { fields: Field[]; two?: boolean }) => <dl className={`grid gap-x-6 gap-y-5 ${two ? "grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>{fields.map((f) => <Info key={f.label} label={f.label}>{f.value}</Info>)}</dl>;

type Action = "approve" | "decline" | "review";
const WORDS = { approve: ["Payment Update", "Approve", "approved"], decline: ["Decline Approval?", "Decline", "declined"], review: ["Review Approval?", "Review", "sent for review"] };

function ActionModal({ action, request, onDone, onClose }: { action: Action; request: RequestDetail; onDone: (r: RequestDetail) => void; onClose: () => void }) {
  const paid = action === "approve" && ["Cancellation", "Refund", "Compensation"].includes(request.type) && request.amount > 0;
  const [value, setValue] = useState(paid ? String(request.amount) : "");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [title, label] = WORDS[action];

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    try { onDone(await api.post<RequestDetail>(`/requests/${request.id}/action`, { action, ...(paid ? { value: Number(value) } : {}), comment: note })); }
    catch (err) { setError((err as Error).message); setBusy(false); }
  }
  return (
    <Modal title={action === "approve" && !paid ? "Approve Request?" : title} onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        {paid && <Input label="Refund Value" type="number" min="1" max={request.amount} step="any" inputMode="decimal" placeholder="Enter value" value={value} onChange={(e) => setValue(e.target.value)} required hint={`In naira. Requested: ${naira(request.amount)}`} />}
        <TextArea label={action === "approve" ? "Comment (Optional)" : `Reason for ${action}`} required={action !== "approve"} value={note} onChange={(e) => setNote(e.target.value)} />
        <FormError>{error}</FormError>
        <ModalActions onCancel={onClose}><Button type="submit" size="lg" busy={busy} look={action === "approve" ? "green" : action === "decline" ? "red" : "primary"}>{label}</Button></ModalActions>
      </form>
    </Modal>
  );
}

export default function RequestDetails() {
  const { id = "" } = useParams();
  const toast = useToast();
  const { data: r, setData, error, reload } = useData<RequestDetail>(`/requests/${id}`);
  const [action, setAction] = useState<Action | null>(null);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  if (!r) return <><div className="flex justify-end"><BackLink to="/requests" /></div><Loading error={error} retry={reload} /></>;

  const open = ["Pending", "Review", "In Progress"].includes(r.status);
  const total = r.fare?.total;

  async function send(e: FormEvent) {
    e.preventDefault();
    setSending(true);
    try { setData(await api.post<RequestDetail>(`/requests/${id}/messages`, { text: message })); setMessage(""); }
    catch (err) { toast((err as Error).message, true); }
    setSending(false);
  }

  return (
    <>
      <div className="no-print sticky top-16 z-10 -mx-1 bg-white px-1 pt-2">
        <PageHeader title={`Review Request ${r.id.replace("REQ-", "")}`} sub={`Submitted on ${new Date(r.date.replace(" ", "T")).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`}>
          <BackLink to="/requests" />
          {open && <>
            {r.status === "Pending" && <Button className="w-[120px]" onClick={() => setAction("review")}><RotateCcw className="size-4" aria-hidden />Review</Button>}
            <Button className="w-[120px]" look="redOutline" onClick={() => setAction("decline")}><X className="size-4" aria-hidden />Decline</Button>
            <Button className="w-[120px]" look="primary" onClick={() => setAction("approve")}><Check className="size-4" aria-hidden />Approve</Button>
          </>}
        </PageHeader>
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-[1.06fr_1fr]">
        <div className="space-y-5">
          <Card className="flex flex-wrap items-center justify-between gap-3 px-6 py-4"><p className="font-semibold">{r.type} Request <span className="mx-2 text-nav">•</span><span className="font-normal text-muted">{r.id}</span></p><span className="rounded-full bg-field px-3 py-1"><StatusDot status={r.status} /></span></Card>
          {r.sections.map((s) => (
            <Card key={s.title}><CardTitle>{s.title}</CardTitle>
              <div className="space-y-5 p-6">
                {s.fields && <Fields fields={s.fields} />}
                {s.note && <dl><Info label={s.note.label}>{s.note.value}</Info></dl>}
                {s.compare && <div className="grid gap-6 md:grid-cols-2 md:divide-x md:divide-line">{s.compare.map((c, i) => <div key={c.title} className={i ? "" : "md:pr-6"}><span className={`mb-5 inline-block rounded-full px-3 py-1 text-xs font-medium ${c.tone === "red" ? "bg-[#ffe1e1] text-[#a82121]" : "bg-[#dcfce7] text-[#00702b]"}`}>{c.title}</span><Fields fields={c.fields} two /></div>)}</div>}
              </div>
            </Card>
          ))}
          {r.fare && total !== undefined && (
            <Card><CardTitle>Fare Breakdown</CardTitle>
              <div className="p-6">
                <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3"><Info label="Base Fare">{naira(r.fare.base)}</Info><Info label="Tax & Govt. Fees">{naira(r.fare.taxes)}</Info><Info label="Fuel Surcharge">{naira(r.fare.fuel)}</Info><Info label="Airport Service Fee">{naira(r.fare.service)}</Info><Info label="Ancillary (Seat + Bag)">{naira(r.fare.ancillary)}</Info><Info label="Total"><span className="text-xl font-semibold">{naira(total)}</span></Info></dl>
                <div className="mt-6 rounded-lg border border-[#d6e4fb] bg-brand-soft px-5 py-4"><p className="text-[13px] text-ink-2">Refund Amount</p><p className="mt-1 text-lg font-semibold">{r.refundValue ? naira(r.refundValue) : "-"}</p></div>
              </div>
            </Card>
          )}
          {r.documents.length > 0 && <Card><CardTitle>Supporting Documents</CardTitle><ul className="space-y-3 p-6">{r.documents.map((d, i) => <li key={i} className="flex items-center gap-3 rounded-lg bg-field px-4 py-3"><FileText className="size-4 shrink-0 text-ink-2" aria-hidden /><div className="min-w-0 flex-1"><p className="truncate font-medium">{d.name}</p><p className="text-xs text-muted">{d.size} • Uploaded on {d.at}</p></div><button type="button" onClick={() => toast("File storage isn't connected yet, so this document can't be opened.", true)} className="font-medium text-brand hover:underline">View</button></li>)}</ul></Card>}
        </div>
        <div className="space-y-5">
          <Card><CardTitle>Request History</CardTitle>
            <ol className="space-y-5 p-6">{r.history.map((h, i) => <li key={i} className="flex gap-4"><span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-[#d6e4fb] text-brand"><Clock className="size-4" /></span><div className="text-[13px] leading-5"><p className="text-sm font-semibold">{h.title}</p><p className="text-ink-2">By: {h.by}</p>{h.result && <p>Result: <span className="text-[#c62828]">{h.result}</span></p>}{h.note && <p className="text-ink">Note: {h.note}</p>}<p className="text-muted">{h.at}</p></div></li>)}</ol>
          </Card>
          {(r.messages.length > 0 || r.status === "Review") && (
            <Card><CardTitle>Communication</CardTitle>
              <div className="p-6">
                <ul className="space-y-4">{r.messages.map((m, i) => <li key={i} className="flex gap-3"><span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-field text-ink-2">{m.from === "customer" ? <UserRound className="size-4" /> : <MessageSquare className="size-4 text-brand" />}</span><div className={`rounded-lg px-4 py-3 ${m.from === "customer" ? "bg-field" : "bg-[#d6e4fb]"}`}><p className="sr-only">{m.from === "customer" ? "Passenger" : "Staff"}:</p><p className="whitespace-pre-line">{m.text}</p><p className="mt-1.5 text-xs text-ink-2">{m.at}</p></div></li>)}</ul>
                <form onSubmit={send} className="mt-5 flex gap-2"><input aria-label="Message to passenger" placeholder="Type a message..." value={message} onChange={(e) => setMessage(e.target.value)} className="h-11 min-w-0 flex-1 rounded-lg border border-[#d9dde1] px-4 focus:border-brand focus:outline-none" /><Button type="submit" look="primary" className="h-11" busy={sending} disabled={!message.trim()} aria-label="Send message">{!sending && <SendHorizontal className="size-4" />}</Button></form>
              </div>
            </Card>
          )}
          {r.verification && <Card><CardTitle action={r.status === "Approved" ? <Chip>Completed</Chip> : undefined}>Verification</CardTitle><dl className="grid grid-cols-2 gap-x-6 gap-y-5 p-6"><Info label="Verifier">{r.verification.verifier}</Info><Info label="Approver">{r.verification.approver ?? "-"}</Info><Info label="Verification Comment">{r.verification.comment}</Info><Info label="Approval Comment">{r.verification.approverComment ?? "-"}</Info><Info label="Verified On">{r.verification.at}</Info><Info label="Approved On">{r.verification.approvedAt ?? "-"}</Info></dl></Card>}
        </div>
      </div>
      {action && <ActionModal action={action} request={r} onClose={() => setAction(null)} onDone={(next) => { setData(next); setAction(null); toast(`Request ${r.id} was ${WORDS[action][2]}.`); }} />}
    </>
  );
}
