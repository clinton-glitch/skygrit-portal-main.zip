import { naira } from "./format";
import type { RequestRow } from "../types";

/* Shared by the dashboard and the requests list. */
export const requestColumns = [
  { head: "Request ID", cell: (r: RequestRow) => r.id },
  { head: "Date", cell: (r: RequestRow) => r.date },
  { head: "Customer Name", cell: (r: RequestRow) => r.customer },
  { head: "Type", cell: (r: RequestRow) => r.type },
  { head: "Email", cell: (r: RequestRow) => r.email },
  { head: "Amount", cell: (r: RequestRow) => (r.amount ? naira(r.amount) : "-") },
];
