import { useState } from "react";
import type { FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { EllipsisVertical, Plus } from "lucide-react";
import ListToolbar from "../components/ListToolbar";
import { useToast } from "../components/toast";
import { Button, ButtonLink, Card, Chip, Confirm, FormError, Input, Loading, Menu, MenuItem, Modal, ModalActions, PageHeader, Pager, Select, Table } from "../components/ui";
import { api } from "../lib/api";
import { downloadCsv } from "../lib/format";
import { useData } from "../lib/useData";
import { useSave } from "../lib/useSave";
import type { Role, User } from "../types";

function UserModal({ user, roles, onClose, onSaved }: { user?: User; roles: string[]; onClose: () => void; onSaved: (m: string) => void }) {
  const { busy, error, save } = useSave();
  const [f, setF] = useState({ name: user?.name ?? "", email: user?.email ?? "", role: user?.role ?? "" });
  const submit = (e: FormEvent) => { e.preventDefault(); save(async () => { await (user ? api.put(`/users/${user.id}`, f) : api.post("/users", f)); onSaved(user ? "Your changes were saved." : `${f.name} was added.`); }); };
  return (
    <Modal title={user ? "Edit User" : "Add User"} sub={user ? undefined : "Provide required information to create a user"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <Input label="Full Name" placeholder="Enter name" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <Input label="Email Address" type="email" placeholder="Enter address" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <Select label="Assign Role" placeholder="Select role" required options={roles} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} />
        <FormError>{error}</FormError>
        <ModalActions onCancel={onClose}><Button type="submit" look="primary" size="lg" busy={busy}>{user ? "Save Changes" : "Create User"}</Button></ModalActions>
      </form>
    </Modal>
  );
}

export default function Users() {
  const toast = useToast();
  const [params] = useSearchParams();
  const { data, error, reload } = useData<User[]>("/users");
  const { data: roles } = useData<Role[]>("/roles");
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<string[]>(params.get("role") ? [params.get("role")!] : []);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [edit, setEdit] = useState<User | "new" | null>(null);
  const [gone, setGone] = useState<User | null>(null);
  if (!data || !roles) return <Loading error={error} retry={reload} />;
  const names = roles.map((r) => r.name);
  const q = search.trim().toLowerCase();
  const byRole = picked.filter((p) => names.includes(p)), byStatus = picked.filter((p) => ["Active", "Inactive"].includes(p));
  const rows = data.filter((u) => (!q || `${u.name} ${u.id} ${u.email}`.toLowerCase().includes(q)) && (!byRole.length || byRole.includes(u.role)) && (!byStatus.length || byStatus.includes(u.status)));
  const at = Math.min(page, Math.max(0, Math.ceil(rows.length / size) - 1));
  const done = (m: string) => { setEdit(null); setGone(null); toast(m); return reload(); };
  const oops = (e: Error) => { setGone(null); toast(e.message, true); };
  return (
    <>
      <PageHeader title="User Management" sub="Here's a list of all users on the system"><ButtonLink to="/users/roles" className="border-transparent! text-brand!">Manage Roles</ButtonLink><Button look="primary" onClick={() => setEdit("new")}><Plus className="size-4" aria-hidden />Add New User</Button></PageHeader>
      <Card>
        <ListToolbar search={search} onSearch={(v) => { setSearch(v); setPage(0); }} placeholder="Search by name or user ID" filters={{ Role: names, Status: ["Active", "Inactive"] }} picked={picked} onPick={setPicked} onRefresh={reload} onCsv={() => downloadCsv("skygrit-users", ["User ID", "Full Name", "Email", "Role", "Status"], rows.map((u) => [u.id, u.name, u.email, u.role, u.status]))} />
        <Table dense rows={rows.slice(at * size, (at + 1) * size)} rowKey={(u) => u.id} empty="No users match your search." columns={[
          { head: "User ID", cell: (u) => u.id }, { head: "Full Name", cell: (u) => u.name }, { head: "Email", cell: (u) => u.email }, { head: "Role", cell: (u) => u.role }, { head: "Status", cell: (u) => <Chip>{u.status}</Chip> },
          { head: <span className="sr-only">Actions</span>, className: "text-right", cell: (u) => <Menu label={`Actions for ${u.name}, ${u.id}`} trigger={<span className="block rounded p-1.5 hover:bg-line"><EllipsisVertical className="size-4" /></span>}>{(close) => <><MenuItem onClick={() => { close(); setEdit(u); }}>Edit</MenuItem><MenuItem onClick={() => { close(); const status = u.status === "Active" ? "Inactive" : "Active"; api.put(`/users/${u.id}`, { status }).then(() => done(`${u.name} is now ${status.toLowerCase()}.`), oops); }}>{u.status === "Active" ? "Deactivate" : "Activate"}</MenuItem><MenuItem danger onClick={() => { close(); setGone(u); }}>Delete</MenuItem></>}</Menu> }]} />
        <Pager page={at} size={size} total={rows.length} onPage={setPage} onSize={setSize} />
      </Card>
      {edit && <UserModal user={edit === "new" ? undefined : edit} roles={names} onClose={() => setEdit(null)} onSaved={done} />}
      {gone && <Confirm title="Delete user?" text={`This removes ${gone.name} (${gone.id}). It can't be undone.`} action="Delete" onClose={() => setGone(null)} onConfirm={() => api.del(`/users/${gone.id}`).then(() => done(`${gone.name} was deleted.`), oops)} />}
    </>
  );
}
