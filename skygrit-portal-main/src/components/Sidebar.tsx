import { NavLink } from "react-router-dom";
import skygrit from "../assets/skygrit-logo-white.png";
import { brand } from "../lib/brand";

const ICONS = import.meta.glob<string>("../assets/icons/*.svg", { eager: true, query: "?url", import: "default" });

const ITEMS = [
  ["Dashboard", "/dashboard", "dashboard"],
  ["Requests", "/requests", "requests"],
  ["Client Management", "/clients", "client-management"],
  ["Policy Management", "/policies", "policy-management"],
  ["Alert & Notifications", "/notifications", "alert-notifications"],
  ["Reports & Analytics", "/reports", "reports-analytics"],
  ["User Management", "/users", "user-management"],
  ["Audit Trail", "/audit", "audit-trail"],
  ["Help & Support", "/help", "help-support"],
  ["User Manual", "/manual", "user-manual"],
  ["Settings", "/settings", "settings"],
];

/* The icons are single-colour SVGs from Figma, tinted with the text colour. */
const Icon = ({ name, size = 24 }: { name: string; size?: number }) => (
  <span aria-hidden className="shrink-0 bg-current" style={{ width: size, height: size, mask: `url("${ICONS[`../assets/icons/${name}.svg`]}") center / contain no-repeat` }} />
);

interface SidebarProps { mini: boolean; open: boolean; onCollapse: () => void; onNavigate: () => void; onLogout: () => void }

export default function Sidebar({ mini, open, onCollapse, onNavigate, onLogout }: SidebarProps) {
  const item = "flex h-11 items-center gap-3 rounded-lg px-4 text-base font-medium transition-colors";
  const hide = mini ? "lg:hidden" : "";
  return (
    <aside className={`no-print fixed inset-y-0 left-0 z-40 flex w-[268px] flex-col bg-navy text-nav transition-[translate,width] lg:translate-x-0 ${mini ? "lg:w-20" : ""} ${open ? "translate-x-0" : "-translate-x-full"}`}>
      <div className={`flex h-16 shrink-0 items-center justify-between bg-white px-6 text-ink-2 ${mini ? "lg:justify-center lg:px-2" : ""}`}>
        <img src={brand.logo} alt={brand.name} className={`h-10 w-[100px] object-contain object-left ${hide}`} />
        <button type="button" onClick={onCollapse} aria-label={mini ? "Expand menu" : "Collapse menu"} className="rounded-md p-1 hover:bg-field"><Icon name="collapse" size={34} /></button>
      </div>
      <nav aria-label="Main menu" className="flex-1 overflow-y-auto px-6 pt-8 pb-6 lg:px-[22px]">
        <ul className="space-y-4">
          {ITEMS.map(([label, to, icon]) => (
            <li key={to}>
              <NavLink to={to} onClick={onNavigate} title={mini ? label : undefined} className={({ isActive }) => `${item} ${isActive ? "bg-brand text-white" : "hover:bg-white/10 hover:text-white"} ${mini ? "lg:-mx-1 lg:justify-center lg:px-0" : ""}`}>
                <Icon name={icon} /><span className={hide && "lg:sr-only"}>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <div className={`flex items-center gap-3 px-1 ${mini ? "lg:justify-center" : ""}`}>
            <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-xs font-semibold text-white">{brand.initials}</span>
            <p className={`text-xs leading-4 ${hide}`}><span className="font-semibold text-white">{brand.name}</span><br /><span className="text-[#8fb8f5]">Admin Account</span></p>
          </div>
          <button type="button" onClick={onLogout} title={mini ? "Logout" : undefined} className={`${item} mt-3 w-full hover:bg-white/10 hover:text-white ${mini ? "lg:justify-center lg:px-0" : ""}`}><Icon name="logout" /><span className={hide && "lg:sr-only"}>Logout</span></button>
          <p className={`mt-3 flex items-center gap-2 px-1 text-sm font-medium text-white ${hide}`}>Powered By <img src={skygrit} alt="Skygrit" className="h-5" /></p>
        </div>
      </nav>
    </aside>
  );
}
