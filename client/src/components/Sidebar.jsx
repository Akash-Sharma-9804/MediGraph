import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Pill,
  Stethoscope,
  AlertTriangle,
  GitGraph,
  X,
  Info,
} from "lucide-react";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/patients", label: "Patients", icon: Users },
  { to: "/medications", label: "Medications", icon: Pill },
  { to: "/doctors", label: "Doctors", icon: Stethoscope },
  { to: "/interactions", label: "Interactions", icon: AlertTriangle },
  { to: "/graph", label: "Graph Explorer", icon: GitGraph },
  { to: "/about", label: "About", icon: Info },
];

const Sidebar = ({ isOpen, onClose }) => {
  return (
    <>
      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-64 bg-white border-r border-line transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 px-6 flex items-center justify-between border-b border-line">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="MediGraph logo"
              className="w-9 h-9 object-contain flex-shrink-0"
            />

            <div>
              <div className="text-base font-display font-semibold text-ink">
                MediGraph
              </div>

              <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-slate">
                Care Coordination
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon;

            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-sm transition-colors ${
                    isActive
                      ? "bg-paper text-teal border-l-2 border-teal"
                      : "text-slate hover:bg-paper hover:text-ink"
                  }`
                }
              >
                <Icon className="w-5 h-5" />

                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
    </>
  );
};

export default Sidebar;