import { useState } from "react";
import { useToast } from "../components/toast";
import { BackLink, Button, Card, FormError, Loading, PageHeader, PlainSelect } from "../components/ui";
import { api } from "../lib/api";
import { useData } from "../lib/useData";
import { useSave } from "../lib/useSave";

interface Setup { id: string; rows: string[][] }
const CABINS = ["Economy Class", "Business Class", "First Class"];
const PARTNERS = ["Air Peace", "Ibom Air", "ValueJet"];

function Section({ kind, setup }: { kind: "Upgrade" | "Downgrade"; setup: Setup }) {
  const toast = useToast();
  const { busy, error, save } = useSave();
  const [saved, setSaved] = useState(setup.rows);
  const [rows, setRows] = useState(setup.rows);
  const up = kind === "Upgrade";
  const put = (i: number, j: number, v: string) => setRows(rows.map((r, k) => (k === i ? r.map((x, l) => (l === j ? v : x)) : r)));
  const heads = [`${kind} From`, `${kind} To`, "Base Fare", ...(up ? ["Partner"] : [])];

  const submit = () => save(async () => {
    for (const [from, to, fare] of rows) {
      if (up && CABINS.indexOf(to) <= CABINS.indexOf(from)) throw new Error(`An upgrade must go to a higher cabin. Please change "${from} to ${to}".`);
      const n = Number(fare.replace("%", ""));
      if (!fare.trim() || !Number.isFinite(n) || n < 0 || n > 100) throw new Error("Base fare must be between 0% and 100%.");
    }
    const clean = rows.map((r) => r.map((x, j) => (j === 2 ? `${Number(x.replace("%", ""))}%` : x)));
    await api.put(`/settings/${setup.id}`, { rows: clean });
    setRows(clean); setSaved(clean); toast(`${kind} setup saved.`);
  });

  return (
    <Card className="bg-[#fafbfc] p-6"><h2 className="text-base font-semibold">{kind} Setup</h2>
      <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[720px] text-left"><thead><tr className="border-b border-line">{heads.map((h) => <th key={h} className="w-1/4 py-3 pr-5 font-medium text-ink-2">{h}</th>)}{!up && <th aria-hidden />}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-b border-line/70">
          {[0, 1].map((j) => <td key={j} className="py-2.5 pr-5">{up ? <PlainSelect aria-label={`${heads[j]}, row ${i + 1}`} className="h-10!" options={CABINS} value={r[j]} onChange={(e) => put(i, j, e.target.value)} /> : r[j]}</td>)}
          <td className="py-2.5 pr-5"><input aria-label={`Base fare, row ${i + 1}`} value={r[2]} onChange={(e) => put(i, 2, e.target.value)} className="h-10 w-full max-w-44 rounded-lg border border-[#d9dde1] bg-white px-3 focus:border-brand focus:outline-none" /></td>
          {up ? <td className="py-2.5"><PlainSelect aria-label={`Partner, row ${i + 1}`} className="h-10!" options={PARTNERS} value={r[3]} onChange={(e) => put(i, 3, e.target.value)} /></td> : <td />}
        </tr>)}</tbody></table></div>
      <FormError>{error}</FormError>
      <div className="mt-6 flex justify-end gap-3"><Button onClick={() => setRows(saved)}>Cancel</Button><Button look="primary" busy={busy} onClick={submit}>Save Changes</Button></div>
    </Card>
  );
}

export default function UpgradeSetup() {
  const { data, error, reload } = useData<Setup[]>("/settings");
  const get = (id: string) => data?.find((s) => s.id === id);
  return (
    <>
      <PageHeader title="Upgrade and Downgrade Setup" sub="Passenger Fee Sharing"><BackLink to="/policies" /></PageHeader>
      {data ? <div className="space-y-6"><Section kind="Upgrade" setup={get("upgrade")!} /><Section kind="Downgrade" setup={get("downgrade")!} /></div> : <Loading error={error} retry={reload} />}
    </>
  );
}
