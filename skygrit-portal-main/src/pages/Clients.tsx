import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, EllipsisVertical, Plus } from "lucide-react";
import ListToolbar from "../components/ListToolbar";
import { useToast } from "../components/toast";
import { ButtonLink, Card, Chip, Confirm, Loading, Menu, MenuItem, PageHeader, Pager, Table, Tabs } from "../components/ui";
import { api } from "../lib/api";
import { downloadCsv } from "../lib/format";
import { useData } from "../lib/useData";
import type { Client } from "../types";

export default function Clients() {
  const navigate = useNavigate();
  const toast = useToast();
  const { data, error, reload } = useData<Client[]>("/clients");
  const [tab, setTab] = useState("All");
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [gone, setGone] = useState<Client | null>(null);
  if (!data) return <Loading error={error} retry={reload} />;

  const units = [...new Set(data.map((c) => c.unit))];
  const q = search.trim().toLowerCase();
  const pickedUnits = picked.filter((p) => units.includes(p)), pickedTypes = picked.filter((p) => p.endsWith("Sales"));
  const rows = data.filter((c) => (tab === "All" || c.type === tab || c.category === tab) && (!q || `${c.name} ${c.id} ${c.email}`.toLowerCase().includes(q)) && (!pickedUnits.length || pickedUnits.includes(c.unit)) && (!pickedTypes.length || pickedTypes.includes(c.type)));
  const at = Math.min(page, Math.max(0, Math.ceil(rows.length / size) - 1));

  return (
    <>
      <PageHeader title="Client Management" sub="Configure and define workflows for different client types" />
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <Tabs items={["All", "Indirect Sales", "Corporate", "Non-Corporate"]} value={tab} onChange={(t) => { setTab(t); setPage(0); }} />
        <div className="no-print flex gap-3"><ButtonLink to="/clients/new" look="primary"><Plus className="size-4" aria-hidden />Add New Client</ButtonLink><ButtonLink to="/clients/units" className="border-transparent! text-brand!">Business Units<ChevronRight className="size-4" aria-hidden /></ButtonLink></div>
      </div>
      <Card>
        <ListToolbar search={search} onSearch={(v) => { setSearch(v); setPage(0); }} placeholder="Search by name or client ID" filters={{ "Business unit": units, Type: ["Direct Sales", "Indirect Sales"] }} picked={picked} onPick={setPicked} onRefresh={reload}
          onCsv={() => downloadCsv("skygrit-clients", ["Client ID", "Client Name", "Internal Account", "Email", "Type", "Business Unit", "Category", "Fares", "Last Updated"], rows.map((c) => [c.id, c.name, c.account, c.email, c.type, c.unit, c.category, c.fares, c.updated]))} />
        <Table dense rows={rows.slice(at * size, (at + 1) * size)} rowKey={(c) => c.id} empty="No clients match your search." columns={[
          { head: "Client ID", cell: (c) => c.id }, { head: "Client Name", cell: (c) => <button type="button" onClick={() => navigate(`/clients/${c.id}`)} className="font-medium hover:text-brand hover:underline">{c.name}</button> }, { head: "Internal Account", cell: (c) => c.account || "-" }, { head: "Email", cell: (c) => c.email },
          { head: "Type", cell: (c) => <Chip>{c.type}</Chip> }, { head: "Business Unit", cell: (c) => <Chip>{c.unit}</Chip> }, { head: "Category", cell: (c) => <Chip>{c.category}</Chip> }, { head: "Fares", cell: (c) => c.fares || "-" }, { head: "Last Updated", cell: (c) => c.updated },
          { head: <span className="sr-only">Actions</span>, cell: (c) => <Menu label={`Actions for ${c.name}`} trigger={<span className="block rounded p-1.5 hover:bg-line"><EllipsisVertical className="size-4" /></span>}>{(close) => <><MenuItem onClick={() => navigate(`/clients/${c.id}`)}>View</MenuItem><MenuItem onClick={() => navigate(`/clients/${c.id}/edit`)}>Edit</MenuItem><MenuItem danger onClick={() => { close(); setGone(c); }}>Delete</MenuItem></>}</Menu> }]} />
        <Pager page={at} size={size} total={rows.length} onPage={setPage} onSize={setSize} />
      </Card>
      {gone && <Confirm title="Delete client?" text={`This removes ${gone.name} (${gone.id}) and its workflow settings. It can't be undone.`} action="Delete" onClose={() => setGone(null)} onConfirm={() => api.del(`/clients/${gone.id}`).then(() => { setGone(null); toast(`${gone.name} was deleted.`); return reload(); }, (e: Error) => { setGone(null); toast(e.message, true); })} />}
    </>
  );
}
