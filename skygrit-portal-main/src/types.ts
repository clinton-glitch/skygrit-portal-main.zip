export type Status = "Pending" | "Review" | "In Progress" | "Approved" | "Declined" | "Cancelled";
export interface Field { label: string; value: string }
export interface Section { title: string; fields?: Field[]; note?: Field; compare?: { title: string; tone: "red" | "green"; fields: Field[] }[] }

export interface RequestRow {
  id: string; date: string; customer: string; type: string; email: string; phone: string; amount: number; unit: string;
  status: Status; refundId: string | null; refundValue: number | null;
}
export interface RequestDetail extends RequestRow {
  sections: Section[];
  fare?: { base: number; taxes: number; fuel: number; service: number; ancillary: number; total: number };
  history: { title: string; by: string; at: string; result?: string; note?: string }[];
  messages: { from: "customer" | "staff"; text: string; at: string }[];
  documents: { name: string; size: string; at: string }[];
  verification: { verifier: string; comment: string; at: string; approver?: string; approverComment?: string; approvedAt?: string } | null;
}
export interface Dashboard {
  totals: { refunds: number; pending: number; cancellations: number; settled: number };
  pending: RequestRow[];
  activity: Activity[];
}
export interface Client {
  id: string; name: string; account: string; email: string; type: string; unit: string; category: string; fares: string; updated: string; status: string;
  workflow: { options: string[]; mode: "semi" | "full"; involuntary: boolean; voluntary: boolean; retry: "manual" | "automated" | "both" };
}
export interface Unit { id: string; name: string; code: string; clients: number; description: string; status: "Active" | "Inactive" }
export interface User { id: string; name: string; email: string; role: string; status: "Active" | "Inactive" }
export interface Role { id: string; name: string; permissions: Record<string, string[]> }
export interface Template {
  id: string; name: string; status: "Published" | "Draft"; sent: number; updated: string; category: string; client: string; channels: string[]; subject: string; body: string;
  versions: { version: string; note: string; updated: string; by: string; subject: string; body: string }[];
}
export interface Trigger { id: string; name: string; event: string; template: string; channels: string[]; triggeredBy: string; active: boolean; last: string }
export interface Channel {
  id: string; name: string; provider: string; fromEmail?: string; fromName?: string; replyTo?: string; senderId?: string;
  retries: string; interval: string; failover: string; rate: string; timeout: string; trackOpens: boolean; trackClicks: boolean; webhook: string; events: string[];
}
export interface Policy {
  id: string; name: string; status: "Active" | "Inactive"; summary: string; updated: string; policyName: string; description: string; cabin: string; client: string; classes: string[];
  matrix: { category: string; rows: { label: string; values: boolean[] }[] }[];
  refund: Record<string, { label: string; values: string[] }[]>;
  reprotection: { partner: string; values: string[]; status: string }[];
  compensation: { rows: { label: string; values: string[] }[]; applies: Record<string, boolean>; excluded: Record<string, boolean>; requirements: Record<string, boolean> };
}
export interface Activity { kind: "cancel" | "policy"; title: string; text: string; at: string }
export interface AuditEntry { user: string; activity: string; description: string; kind: "user" | "policy"; at: string }
export interface Delivery { id: string; template: string; recipient: string; channel: string; status: string; sentAt: string; deliveredAt: string }
export type ApprovalLevel = { name: string; approver: "Department" | "User"; target: string };
export interface Setting { id: string; rows?: string[][]; type?: string; notify?: boolean; levels?: ApprovalLevel[] }
