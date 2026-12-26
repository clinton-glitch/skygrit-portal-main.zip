import { useState } from "react";
import type { FormEvent } from "react";
import { ChevronRight, EllipsisVertical, Plus } from "lucide-react";
import ListToolbar from "../components/ListToolbar";
import { useToast } from "../components/toast";
import { Button, ButtonLink, Card, Chip, Confirm, FormError, Input, Loading, Menu, MenuItem, Modal, ModalActions, PageHeader, Table, TextArea } from "../components/ui";
import { api } from "../lib/api";
import { downloadCsv } from "../lib/format";
import { useData } from "../lib/useData";
import { useSave } from "../lib/useSave";
import type { Unit } from "../types";

function UnitModal({ unit, onClose, onSaved }: { unit?: Unit; onClose: () => void; onSaved: (m: string) => void }) {
  const { busy, error, save } = useSave();
  const [f, setF] = useState({ name: unit?.name ?? "", code: unit?.code ?? "", description: unit?.description ?? "" });
  const submit = (e: FormEvent) => { e.preventDefault(); save(async () => { await (unit ? api.put(`/units/${unit.id}`, f) : api.post("/units", f)); onSaved(unit ? "Your changes were saved." : `${f.name} was added.`); }); };
  return (
    <Modal title={unit ? "Edit Business Unit" : "Add Business Unit"} sub="New units appear straight away when adding a client." onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <Input label="Unit Name" placeholder="Enter unit name" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <Input label="Unit Code" placeholder="Enter code" required maxLength={8} value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} />
        <TextArea label="Description" placeholder="Enter a short description" required value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        <FormError>{error}</FormError>
        <ModalActions onCancel={onClose}><Button type="submit" look="primary" size="lg" busy={busy}>{unit ? "Save Changes" : "Create Unit"}</Button></ModalActions>
      </form>
    </Modal>
  );
}

export default function BusinessUnits() {
  const toast = useToast();
  const { data, error, reload } = useData<Unit[]>("/units");
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [edit, setEdit] = useState<Unit | "new" | null>(null);
  const [gone, setGone] = useState<Unit | null>(null);
  if (!data) return <Loading error={error} retry={reload} />;
  const q = search.trim().toLowerCase();
  const rows = data.filter((u) => (!q || `${u.name} ${u.code}`.toLowerCase().includes(q)) && (!picked.length || picked.includes(u.status)));
  const done = (m: string) => { setEdit(null); setGone(null); toast(m); return reload(); };
  const oops = (e: Error) => { setGone(null); toast(e.message, true); };
  return (
    <>
      <PageHeader title="Business Unit" sub="Configurable registry of business units used to classify every client on the platform."><ButtonLink to="/clients" className="border-transparent! text-brand!"><ChevronRight className="size-4 rotate-180" aria-hidden />Client Management</ButtonLink><Button look="primary" onClick={() => setEdit("new")}><Plus className="size-4" aria-hidden />Add Business Unit</Button></PageHeader>
      <Card>
        <ListToolbar search={search} onSearch={setSearch} placeholder="Search by name or code" filters={{ Status: ["Active", "Inactive"] }} picked={picked} onPick={setPicked} onRefresh={reload} onCsv={() => downloadCsv("skygrit-business-units", ["Business Unit", "Code", "Clients", "Description", "Status"], rows.map((u) => [u.name, u.code, u.clients, u.description, u.status]))} />
        <Table rows={rows} rowKey={(u) => u.id} empty="No business units match your search." columns={[
          { head: "Business Unit", cell: (u) => <Chip>{u.name}</Chip> }, { head: "Code", cell: (u) => u.code }, { head: "Clients", cell: (u) => u.clients }, { head: "Description", cell: (u) => u.description, className: "whitespace-normal! min-w-72" }, { head: "Status", cell: (u) => <Chip>{u.status}</Chip> },
          { head: <span className="sr-only">Actions</span>, cell: (u) => <Menu label={`Actions for ${u.name}`} trigger={<span className="block rounded p-1.5 hover:bg-line"><EllipsisVertical className="size-4" /></span>}>{(close) => <><MenuItem onClick={() => { close(); setEdit(u); }}>Edit</MenuItem><MenuItem onClick={() => { close(); const status = u.status === "Active" ? "Inactive" : "Active"; api.put(`/units/${u.id}`, { status }).then(() => done(`${u.name} is now ${status.toLowerCase()}.`), oops); }}>{u.status === "Active" ? "Deactivate" : "Activate"}</MenuItem><MenuItem danger onClick={() => { close(); setGone(u); }}>Delete</MenuItem></>}</Menu> }]} />
      </Card>
      {edit && <UnitModal unit={edit === "new" ? undefined : edit} onClose={() => setEdit(null)} onSaved={done} />}
      {gone && <Confirm title="Delete business unit?" text={`This removes ${gone.name}. It can't be undone.`} action="Delete" onClose={() => setGone(null)} onConfirm={() => api.del(`/units/${gone.id}`).then(() => done(`${gone.name} was deleted.`), oops)} />}
    </>
  );
}
