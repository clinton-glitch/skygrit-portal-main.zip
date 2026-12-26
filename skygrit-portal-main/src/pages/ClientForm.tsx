import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useToast } from "../components/toast";
import { BackLink, Button, ButtonLink, Card, FormError, Input, Loading, PageHeader, Select } from "../components/ui";
import { api } from "../lib/api";
import { useData } from "../lib/useData";
import { useSave } from "../lib/useSave";
import type { Client, Unit } from "../types";

const FARES = ["Regular", "Discounted/Promotional", "Regular / Promotional Fares"];

function Form({ client, units }: { client?: Client; units: Unit[] }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { busy, error, save } = useSave();
  const [f, setF] = useState({ name: client?.name ?? "", account: client?.account ?? "", email: client?.email ?? "", type: client?.type ?? "", unit: client?.unit ?? "", category: client?.category ?? "", fares: client ? client.fares : "Regular / Promotional Fares" });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const back = client ? `/clients/${client.id}` : "/clients";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    save(async () => {
      const body = { ...f, account: f.account || "-" };
      const saved = client ? await api.put<Client>(`/clients/${client.id}`, body) : await api.post<Client>("/clients", body);
      toast(client ? "Your changes were saved." : `${saved.name} was added.`);
      navigate(`/clients/${saved.id}`);
    });
  };
  const soft = "bg-field! border-transparent! focus:border-brand!";
  return (
    <>
      <PageHeader title={client ? "Edit Client" : "Create New Client"} sub={client ? "Update client profile, business category, and fares classification" : "Add a new client to the system"}><BackLink to={back} /></PageHeader>
      <Card className="max-w-[1468px] p-6 sm:p-10">
        <form onSubmit={submit}>
          <div className="grid gap-x-8 gap-y-6 md:grid-cols-2">
            <Input className={soft} label="Client Name" placeholder="Enter official agency / client name" value={f.name} onChange={set("name")} required />
            <Input className={soft} label="Internal Account" placeholder="e.g., WKN12345" value={f.account} onChange={set("account")} />
            <Input className={soft} label="Primary Email Address" type="email" placeholder="michelle@example.com" value={f.email} onChange={set("email")} required />
            <Select className={soft} label="Type" placeholder="Select Sales Type (e.g. Indirect Sales)" options={["Direct Sales", "Indirect Sales"]} value={f.type} onChange={set("type")} required />
            <Select className={soft} label="Business Unit" placeholder="Select Unit (e.g. Commercial)" options={units.filter((u) => u.status === "Active" || u.name === f.unit).map((u) => u.name)} value={f.unit} onChange={set("unit")} required />
            <Select className={soft} label="Category" placeholder="Select Category (e.g. Corporate)" options={["Corporate", "Non-Corporate"]} value={f.category} onChange={set("category")} required />
            <Select className={soft} label="Fares Permission Type" options={FARES.includes(f.fares) ? FARES : [f.fares, ...FARES]} value={f.fares} onChange={set("fares")} />
          </div>
          <FormError>{error}</FormError>
          <div className="mt-8 flex gap-4 border-t border-line pt-8"><ButtonLink to={back} size="lg">Cancel</ButtonLink><Button type="submit" look="primary" size="lg" busy={busy}>{client ? "Save Changes" : "Create Client"}</Button></div>
        </form>
      </Card>
    </>
  );
}

export default function ClientForm() {
  const { id } = useParams();
  const units = useData<Unit[]>("/units");
  const clients = useData<Client[]>("/clients");
  if (!units.data || !clients.data) return <Loading error={units.error || clients.error} />;
  const client = clients.data.find((c) => c.id === id);
  if (id && !client) return <Loading error="We couldn't find that client." />;
  return <Form key={id ?? "new"} client={client} units={units.data} />;
}
