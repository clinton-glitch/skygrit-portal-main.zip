import { useParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { BackLink, ButtonLink, Card, Chip, Loading, PageHeader } from "../components/ui";
import { useData } from "../lib/useData";
import type { Client } from "../types";
import type { ReactNode } from "react";

const Item = ({ label, children }: { label: string; children: ReactNode }) => <div><dt className="text-[13px] font-medium tracking-wide text-muted uppercase">{label}</dt><dd className="mt-2 text-base font-medium break-words">{children}</dd></div>;

export default function ClientDetails() {
  const { id = "" } = useParams();
  const { data: c, error, reload } = useData<Client>(`/clients/${id}`);
  if (!c) return <Loading error={error} retry={reload} />;
  return (
    <>
      <PageHeader title={`Client Details: ${c.name}`} badge={<Chip>{c.status}</Chip>} sub="Verify configuration status, business channels, and automatic resolution policies"><BackLink to="/clients" /></PageHeader>
      <Card className="p-6 sm:px-10 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5"><h2 className="text-lg font-semibold">General Account Information</h2><div className="flex flex-wrap gap-3"><ButtonLink to={`/clients/${id}/edit`}>Edit Client Profile</ButtonLink><ButtonLink to={`/clients/${id}/workflow`} look="primary">Client Configuration<ArrowRight className="size-4" aria-hidden /></ButtonLink></div></div>
        <dl className="grid gap-x-8 gap-y-8 py-7 sm:grid-cols-2 lg:grid-cols-3"><Item label="Client Name">{c.name}</Item><Item label="Client ID"><span className="text-brand">{c.id}</span></Item><Item label="Internal Account Code">{c.account || "-"}</Item><Item label="Primary Contact Email">{c.email}</Item><Item label="Business Channel Type"><Chip>{c.type}</Chip></Item><Item label="Fares Allowed">{c.fares === "-" ? "Regular and Public Published" : c.fares}</Item></dl>
        <h2 className="border-b border-line pb-5 text-lg font-semibold">Organizational Properties</h2>
        <dl className="grid gap-x-8 gap-y-8 pt-7 sm:grid-cols-2 lg:grid-cols-3"><Item label="Business Unit Assignment">{c.unit}</Item><Item label="Client Category"><Chip>{c.category}</Chip></Item><Item label="Last Updated">{c.updated}</Item></dl>
      </Card>
    </>
  );
}
