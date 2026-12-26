import { useState } from "react";
import type { FormEvent } from "react";
import { Plus } from "lucide-react";
import { useToast } from "../components/toast";
import { BackLink, Button, ButtonLink, Card, Check, FormError, Input, Loading, Modal, ModalActions, PageHeader } from "../components/ui";
import { api } from "../lib/api";
import { useData } from "../lib/useData";
import { useSave } from "../lib/useSave";
import type { Role, User } from "../types";

/* Each group: [label in the form, name on the card, { short label: full permission }] */
const GROUPS: [string, string, Record<string, string>][] = [
  ["User Management", "Users", { Create: "Can Add Users", View: "Can View User", Edit: "Can Edit Users", Delete: "Can Delete User" }],
  ["Waiver Request", "Waiver Request", { View: "Can View Waiver", Review: "Can Review Waiver", Approve: "Can Approve Waiver", Decline: "Can Decline Waiver" }],
  ["Policy", "Policy Management", { Create: "Can Add Policy", View: "Can View Policy", Edit: "Can Edit Policy", Delete: "Can Delete Policy" }],
  ["Audit Trail", "Audit Trail", { View: "Can View Audit", Download: "Can Download Audit" }],
  ["Reports", "Reports", { View: "Can View Report", Download: "Can Download Report" }],
];
const ALL = Object.fromEntries(GROUPS.map(([, k, p]) => [k, Object.values(p)]));

function RoleModal({ role, onClose, onSaved }: { role?: Role; onClose: () => void; onSaved: (m: string) => void }) {
  const { busy, error, save } = useSave();
  const [name, setName] = useState(role?.name ?? "");
  const [p, setP] = useState<Record<string, string[]>>(role?.permissions ?? {});
  const all = GROUPS.every(([, k, o]) => Object.values(o).every((v) => p[k]?.includes(v)));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    save(async () => {
      const permissions = Object.fromEntries(Object.entries(p).filter(([, v]) => v.length));
      if (!Object.keys(permissions).length) throw new Error("Choose at least one permission.");
      await (role ? api.put(`/roles/${role.id}`, { name, permissions }) : api.post("/roles", { name, permissions }));
      onSaved(role ? "Your changes were saved." : `${name} was added.`);
    });
  };
  return (
    <Modal title={role ? "Edit Role" : "Add Role"} sub={role ? undefined : "Provide required information to create a new role"} onClose={onClose}>
      <form onSubmit={submit}>
        <Input label="Enter role name" placeholder="Enter role name" required value={name} onChange={(e) => setName(e.target.value)} />
        <h3 className="mt-6 text-lg font-semibold">Role Permissions</h3>
        <fieldset className="mt-4"><legend className="mb-2 font-semibold">Super Admin</legend><Check label="Check All" checked={all} onChange={(on) => setP(on ? ALL : {})} /></fieldset>
        {GROUPS.map(([label, k, options]) => <fieldset key={k} className="mt-4"><legend className="mb-2 font-semibold">{label}</legend><div className="flex flex-wrap gap-x-5 gap-y-2">{Object.entries(options).map(([short, full]) => <Check key={full} label={short} checked={!!p[k]?.includes(full)} onChange={(on) => setP({ ...p, [k]: on ? [...(p[k] ?? []), full] : (p[k] ?? []).filter((x) => x !== full) })} />)}</div></fieldset>)}
        <FormError>{error}</FormError>
        <ModalActions onCancel={onClose}><Button type="submit" look="primary" size="lg" busy={busy}>{role ? "Save Changes" : "Create Role"}</Button></ModalActions>
      </form>
    </Modal>
  );
}

export default function Roles() {
  const toast = useToast();
  const { data, error, reload } = useData<Role[]>("/roles");
  const { data: users } = useData<User[]>("/users");
  const [edit, setEdit] = useState<Role | "new" | null>(null);
  if (!data) return <Loading error={error} retry={reload} />;
  return (
    <>
      <PageHeader title="Role Management" sub="Here's a list of all Roles on the system"><BackLink to="/users" /><Button look="primary" onClick={() => setEdit("new")}><Plus className="size-4" aria-hidden />Add New Role</Button></PageHeader>
      <div className="grid items-start gap-6 md:grid-cols-2 xl:grid-cols-4">
        {data.map((r) => (
          <Card key={r.id} className="p-6"><h2 className="text-lg font-semibold">{r.name}</h2><p className="mt-3 font-medium text-ink-2">Total users with this role: {users?.filter((u) => u.role === r.name).length ?? "-"}</p>
            {Object.entries(r.permissions).map(([g, list]) => <div key={g} className="mt-4"><h3 className="font-semibold">{g}</h3><ul className="mt-2 list-disc space-y-1.5 pl-6 text-[13px] text-ink-2">{list.map((x) => <li key={x}>{x}</li>)}</ul></div>)}
            <div className="mt-6 flex gap-3"><Button onClick={() => setEdit(r)}>Edit Roles</Button><ButtonLink look="primary" to={`/users?role=${encodeURIComponent(r.name)}`}>View Users</ButtonLink></div>
          </Card>
        ))}
      </div>
      {edit && <RoleModal role={edit === "new" ? undefined : edit} onClose={() => setEdit(null)} onSaved={(m) => { setEdit(null); toast(m); reload(); }} />}
    </>
  );
}
