import { useState } from "react";
import { ChevronDown, Download, LogIn } from "lucide-react";
import { Button, Card, Loading, PageHeader, Pager, SearchBox, Tabs } from "../components/ui";
import { downloadCsv } from "../lib/format";
import { useData } from "../lib/useData";

interface Entry { user: string; activity: string; description: string; kind: "user" | "policy"; at: string }
interface Data { users: { name: string; role: string }[]; entries: Entry[] }

export default function Audit() {
  const { data, error, reload } = useData<Data>("/audit");
  const [tab, setTab] = useState("User Activity Log");
  const [search, setSearch] = useState("");
  const [chosen, setChosen] = useState("");
  const [closed, setClosed] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  if (!data) return <Loading error={error} retry={reload} />;

  const users = data.users.filter((u) => u.name.toLowerCase().includes(search.trim().toLowerCase()));
  const user = chosen || data.users[0].name;
  const entries = data.entries.filter((e) => e.user === user && (tab === "User Activity Log" || e.kind === "policy"));
  const at = Math.min(page, Math.max(0, Math.ceil(entries.length / size) - 1));
  const days = new Map<string, Entry[]>();
  for (const e of entries.slice(at * size, (at + 1) * size)) days.set(e.at.slice(0, 10), [...(days.get(e.at.slice(0, 10)) ?? []), e]);

  return (
    <>
      <PageHeader title="Audit Trail" sub="Track all logged activities here"><Button onClick={() => downloadCsv(`skygrit-audit-${user.toLowerCase().replace(/\W+/g, "-")}`, ["User", "Activity", "Description", "Time Logged"], entries.map((e) => [e.user, e.activity, e.description, e.at]))}><Download className="size-4" aria-hidden />Download Report</Button></PageHeader>
      <Tabs items={["User Activity Log", "Policy Activity Log"]} value={tab} onChange={(t) => { setTab(t); setPage(0); }} />
      <Card className="mt-3 p-5 sm:p-6">
        <SearchBox placeholder="Search by user name" value={search} onChange={setSearch} className="sm:w-96" />
        <div className="mt-5 grid items-start gap-7 xl:grid-cols-[390px_1fr]">
          <div className="overflow-hidden rounded-lg border border-line"><h2 className="bg-field px-4 py-3.5 font-semibold">Users</h2>
            <ul className="max-h-[560px] overflow-y-auto">{users.map((u) => <li key={u.name}><button type="button" aria-pressed={u.name === user} onClick={() => { setChosen(u.name); setPage(0); }} className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left ${u.name === user ? "bg-brand text-white" : "hover:bg-field"}`}><span>{u.name}</span><span className="rounded-full bg-field px-3 py-1 text-xs text-ink">{u.role}</span></button></li>)}{!users.length && <li className="p-6 text-center text-muted">No users match.</li>}</ul>
          </div>
          <div className="min-w-0 rounded-lg border border-line">
            {[...days].map(([day, list]) => {
              const open = !closed.includes(user + day);
              return (
                <section key={day} className="border-b border-line last:border-0">
                  <button type="button" aria-expanded={open} onClick={() => setClosed(open ? [...closed, user + day] : closed.filter((c) => c !== user + day))} className="flex w-full items-center gap-4 px-5 py-3.5 text-left"><LogIn className="size-4 text-[#15803d]" aria-hidden /><span className="flex-1"><span className="block font-semibold">{new Date(`${day}T00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</span><span className="text-[13px] text-muted">{list.length} {list.length === 1 ? "activity" : "activities"}</span></span><ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden /></button>
                  {open && <div className="overflow-x-auto"><table className="w-full text-left"><thead><tr className="border-y border-line bg-[#fafbfc]"><th className="px-5 py-3 font-medium">Activity</th><th className="px-5 py-3 font-medium">Description</th><th className="px-5 py-3 font-medium">Time Logged</th></tr></thead><tbody>{list.map((e, i) => <tr key={i} className="border-b border-line/60 last:border-0"><td className="px-5 py-2.5 whitespace-nowrap">{e.activity}</td><td className="min-w-56 px-5 py-2.5">{e.description}</td><td className="px-5 py-2.5 whitespace-nowrap">{e.at.split("-").length > 2 ? `${e.at.slice(8, 10)}/${e.at.slice(5, 7)}/${e.at.slice(0, 4)}, ${e.at.slice(11)}` : e.at}</td></tr>)}</tbody></table></div>}
                </section>
              );
            })}
            {!days.size && <p className="px-6 py-16 text-center text-muted">No {tab === "Policy Activity Log" ? "policy " : ""}activity logged for {user} yet.</p>}
          </div>
        </div>
        <div className="-mx-6"><Pager page={at} size={size} total={entries.length} onPage={setPage} onSize={setSize} /></div>
      </Card>
    </>
  );
}
