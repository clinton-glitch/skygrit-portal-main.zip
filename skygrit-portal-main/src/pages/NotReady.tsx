import { Hammer } from "lucide-react";
import { ButtonLink, Card, PageHeader } from "../components/ui";

/* Menu items with no screen in the Figma file yet. */
export default function NotReady({ title }: { title: string }) {
  return <><PageHeader title={title} /><Card className="flex flex-col items-center px-6 py-20 text-center"><Hammer className="size-8 text-nav" aria-hidden /><p className="mt-4 text-lg font-semibold">Coming soon</p><p className="mt-1 mb-6 text-muted">This page hasn't been designed yet.</p><ButtonLink to="/dashboard">Go to Dashboard</ButtonLink></Card></>;
}
