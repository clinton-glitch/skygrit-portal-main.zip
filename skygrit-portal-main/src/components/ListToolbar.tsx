import type { ReactNode } from "react";
import { ChevronDown, Filter, RefreshCw } from "lucide-react";
import { useToast } from "./toast";
import { Button, Check, Menu, MenuItem, SearchBox, boxTrigger } from "./ui";

interface Props { search: string; onSearch: (v: string) => void; placeholder: string; filters: Record<string, string[]>; picked: string[]; onPick: (v: string[]) => void; onRefresh: () => Promise<unknown>; onCsv: () => void; children?: ReactNode }

/* Filter, search, refresh and download: the same bar sits above every list. */
export default function ListToolbar({ search, onSearch, placeholder, filters, picked, onPick, onRefresh, onCsv, children }: Props) {
  const toast = useToast();
  return (
    <>
      <div className="no-print flex flex-wrap items-center gap-3 px-6 pt-5 pb-3">
        <Menu label="Filter" align="left" trigger={<span className={boxTrigger}><Filter className="size-4" aria-hidden />Filter<ChevronDown className="size-4" aria-hidden /></span>}>
          {() => <div className="space-y-2.5 px-4 py-2">{Object.entries(filters).map(([name, options]) => <div key={name} className="space-y-2.5"><p className="font-semibold">{name}</p>{options.map((o) => <div key={o}><Check label={o} checked={picked.includes(o)} onChange={(on) => onPick(on ? [...picked, o] : picked.filter((p) => p !== o))} /></div>)}</div>)}</div>}
        </Menu>
        <SearchBox placeholder={placeholder} value={search} onChange={onSearch} className="mr-auto" />
        {children}
        <Button onClick={() => onRefresh().then(() => toast("The list is up to date."))}><RefreshCw className="size-4" aria-hidden />Refresh</Button>
        <Menu label="Download" trigger={<span className={boxTrigger}>Download<ChevronDown className="size-4" aria-hidden /></span>}>{(close) => <><MenuItem onClick={() => { close(); onCsv(); }}>CSV (Excel)</MenuItem><MenuItem onClick={() => { close(); setTimeout(() => window.print()); }}>Print or save as PDF</MenuItem></>}</Menu>
      </div>
      {picked.length > 0 && <div className="no-print flex flex-wrap items-center gap-2 px-6 pb-3">{picked.map((f) => <span key={f} className="rounded-md bg-field px-3 py-1.5 text-xs font-medium">{f}</span>)}<Button size="sm" look="redOutline" onClick={() => onPick([])}>Clear filter</Button></div>}
    </>
  );
}
