import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FolderGit2,
  UploadCloud,
  Boxes,
  Box as BoxIcon,
  Waypoints,
  AlertTriangle,
  Sparkles,
  FileText,
  History,
  Cpu,
} from "lucide-react";
import clsx from "clsx";

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/designs", label: "Designs", icon: FolderGit2 },
  { to: "/upload", label: "RTL Upload", icon: UploadCloud },
  { to: "/chip", label: "Chip View", icon: Boxes },
  { to: "/chip3d", label: "3D Chip View", icon: BoxIcon },
  { to: "/netlist", label: "Netlist View", icon: Waypoints },
  { to: "/critical-path", label: "Critical Path", icon: AlertTriangle },
  { to: "/ppa", label: "PPA Analysis", icon: Cpu },
  { to: "/optimize", label: "AI Optimization", icon: Sparkles },
  { to: "/reports", label: "Reports", icon: FileText },
  { to: "/history", label: "Optimization History", icon: History },
];

export function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-[var(--color-border-subtle)] bg-[var(--color-bg-base)] md:flex">
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="flex flex-col gap-0.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  clsx(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-[var(--color-cyan-soft)] text-[var(--color-cyan)]"
                      : "text-[var(--color-text-secondary)] hover:bg-black/5 hover:text-[var(--color-text-primary)]",
                  )
                }
              >
                <Icon size={16} />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="border-t border-[var(--color-border-subtle)] px-4 py-3 text-[11px] text-[var(--color-text-tertiary)]">
        ChipMind Agent · v0.1.0
      </div>
    </aside>
  );
}
