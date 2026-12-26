import { Link } from "react-router-dom";
import { Bell, Menu as MenuIcon } from "lucide-react";
import { Menu } from "./ui";
import { ago } from "../lib/format";
import type { Dashboard } from "../types";

export interface Staff { name: string; first: string; initials: string }

export default function Headbar({ user, data, onMenu }: { user?: Staff; data?: Dashboard; onMenu: () => void }) {
  const pending = data?.totals.pending ?? 0;
  return (
    <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-white px-4 sm:px-8 2xl:px-[60px]">
      <div className="flex items-center gap-3">
        <button type="button" aria-label="Open menu" onClick={onMenu} className="rounded-md p-2 hover:bg-field lg:hidden"><MenuIcon className="size-5" /></button>
        <span className="text-xl font-medium">Hi, {user?.first}</span>
      </div>
      <div className="flex items-center gap-4">
        <Menu label={`Notifications, ${pending} pending approvals`} trigger={<span className="relative block p-1.5"><Bell className="size-5" />{pending > 0 && <span className="absolute -top-0.5 left-4 rounded-full bg-[#d30000] px-1.5 text-[10px] leading-4 font-semibold text-white">{pending > 9 ? "9+" : pending}</span>}</span>}>
          {(close) => (
            <div className="w-80 max-w-[calc(100vw-2rem)]">
              <p className="border-b border-line px-4 pt-1 pb-2.5 font-semibold">Recent activity</p>
              <ul className="max-h-80 overflow-y-auto">{data?.activity.slice(0, 6).map((a, i) => <li key={i} className="border-b border-line/70 px-4 py-2.5 last:border-0"><p className="font-medium">{a.title}</p><p className="text-xs text-muted">{a.text}</p><p className="mt-0.5 text-xs text-muted">{ago(a.at)}</p></li>)}</ul>
              <Link to="/requests" onClick={close} className="block px-4 pt-2 pb-1 font-medium text-brand hover:underline">View all requests</Link>
            </div>
          )}
        </Menu>
        <span aria-hidden className="grid size-9 place-items-center rounded-full bg-[#ffe9e6] text-sm font-semibold text-[#c0392b]">{user?.initials}</span>
        <span className="hidden text-[13px] font-medium sm:block">{user?.name}</span>
      </div>
    </header>
  );
}
