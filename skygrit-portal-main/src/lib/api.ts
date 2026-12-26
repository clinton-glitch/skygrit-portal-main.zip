import { ROWS, currentStaff, portalData, seedPolicy } from "../mockData/portalData";
import type { RequestDetail } from "../types";

/* Front end only: everything is kept in memory and resets when the page is refreshed.
   To connect a backend, replace get, post, put and del with calls to it. The pages can stay as they are. */

type Item = { id: string } & Record<string, unknown>;
const lists = portalData as unknown as Record<string, Item[]>;
const PREFIX: Record<string, string> = { clients: "CL", units: "BU", users: "USR", roles: "ROLE", policies: "POL", templates: "TPL", triggers: "TRG" };

const pad = (n: number) => String(n).padStart(2, "0");
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const time = () => { const d = new Date(); return `${today()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
const longTime = () => new Date().toLocaleString("en-US", { dateStyle: "long", timeStyle: "short" });

const reply = <T,>(value: unknown): Promise<T> => new Promise((resolve) => setTimeout(() => resolve(structuredClone(value) as T), 150));
function find<T extends { id: string }>(list: T[], id: string): T {
  const item = list.find((x) => x.id === id);
  if (!item) throw new Error("We couldn't find that record.");
  return item;
}
const split = (path: string) => { const [route, search = ""] = path.split("?"); return { parts: route.split("/").filter(Boolean), query: new URLSearchParams(search) }; };

function passengers(method: string, value: string) {
  const codes = ["X7B9Q2", "K4M8TR", "P2H6WN", "R9D3LC", "B5V7JX", "T8F2GK", "M3Z6YP", "H7Q4SD", "W2N9BE", "L6C5RA"];
  const v = value.trim().toLowerCase();
  return ROWS.map(([date, name, email, amount], i) => ({ pnr: codes[i], date, name, email, phone: `+23480${i}1234567`, reference: "AC48721", ticketClass: ["Yanky", "Mike", "X-Ray"][i] ?? "Yanky", ticketType: "Individual", amount }))
    .filter((p) => (method === "Flight Number" ? v === "ark123b" : method === "PNR" ? p.pnr.toLowerCase() === v : p.email === v || p.phone === v));
}

function decide(r: RequestDetail, body: { action: "approve" | "decline" | "review"; value?: number; comment?: string }) {
  const [status, title] = ({ approve: ["Approved", "Request approved"], decline: ["Declined", "Request declined"], review: ["Review", "Sent for review"] } as const)[body.action];
  if (r.status === "Pending") portalData.totals.pending -= 1;
  r.status = status;
  r.history.push({ title, by: currentStaff.name, note: body.comment, at: longTime() });
  if (body.action === "approve") {
    if (body.value) r.refundValue = body.value;
    r.verification = { ...(r.verification ?? { verifier: currentStaff.name, comment: "Successfully verified", at: time() }), approver: currentStaff.name, approverComment: body.comment || "Approved", approvedAt: time() };
  }
  return r;
}

export const api = {
  get: async <T,>(path: string): Promise<T> => {
    const { parts: [area, id], query } = split(path);
    if (area === "dashboard") return reply({ totals: portalData.totals, pending: portalData.requests.filter((r) => r.status === "Pending").slice(0, 5), activity: portalData.activity });
    if (area === "notify") return reply(passengers(query.get("method") ?? "", query.get("value") ?? ""));
    return reply(id ? find(lists[area], id) : lists[area]);
  },

  post: async <T,>(path: string, body: object): Promise<T> => {
    const { parts: [area, id, action] } = split(path);
    if (area === "requests") {
      const r = find(portalData.requests, id);
      if (action === "messages") r.messages.push({ from: "staff", text: (body as { text: string }).text, at: longTime() });
      else decide(r, body as Parameters<typeof decide>[1]);
      return reply(r);
    }
    if (area === "notify") {
      const { recipients, channels, template } = body as { recipients: { email: string; phone: string }[]; channels: string[]; template?: string };
      for (const p of recipients) for (const channel of channels) portalData.deliveries.unshift({ id: crypto.randomUUID(), template: template ?? "Instant Notification", recipient: channel === "Email" ? p.email : p.phone, channel, status: "Pending", sentAt: time(), deliveredAt: "-" });
      return reply({ queued: recipients.length * channels.length });
    }
    const fields = body as Record<string, string>;
    const defaults: Record<string, object> = {
      clients: { status: "Active", workflow: { options: ["Refund"], mode: "semi", involuntary: true, voluntary: true, retry: "manual" } },
      units: { status: "Active", clients: 0 },
      users: { status: "Active" },
      policies: area === "policies" ? seedPolicy("", fields.name, "Active", fields.description, fields.name) : {},
      templates: { sent: 0, versions: [{ version: "1.0", note: "Initial version", updated: today(), by: "admin@skygrit.com", subject: fields.subject, body: fields.body }] },
      triggers: { active: true, last: "Never" },
    };
    const next = Math.max(0, ...lists[area].map((x) => Number(x.id.split("-")[1]))) + 1;
    const item = { ...defaults[area], ...body, id: `${PREFIX[area]}-${next}`, updated: today() };
    if (area === "clients" || area === "users") lists[area].unshift(item); else lists[area].push(item);
    return reply(item);
  },

  put: async <T,>(path: string, body: object): Promise<T> => {
    const { parts: [area, id] } = split(path);
    const item = find(lists[area], id);
    const { note, ...changes } = body as Record<string, unknown>;
    if (area === "templates" && changes.body !== undefined && (changes.body !== item.body || changes.subject !== item.subject)) {
      const versions = item.versions as { version: string }[];
      changes.versions = [{ version: (Number(versions[0].version) + 0.1).toFixed(1), note: note ?? "Edited template", updated: today(), by: "admin@skygrit.com", subject: changes.subject, body: changes.body }, ...versions];
    }
    return reply(Object.assign(item, structuredClone(changes), { updated: today() }));
  },

  del: async (path: string) => {
    const { parts: [area, id] } = split(path);
    lists[area].splice(lists[area].findIndex((x) => x.id === id), 1);
    return reply({ ok: true });
  },
};
