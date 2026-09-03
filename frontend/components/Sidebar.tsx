import React from "react";
import { 
  BarChart3, Users, FileText, FolderGit2, CheckSquare, 
  Settings, LogOut, CreditCard, ShieldAlert, Award, FileUp, BellRing, UserCheck
} from "lucide-react";
import { UserRole } from "../types";

interface SidebarProps {
  currentTab: string;
  setTab: (tab: string) => void;
  user: any;
  onLogout: () => void;
  notificationsCount: number;
}

export default function Sidebar({ currentTab, setTab, user, onLogout, notificationsCount }: SidebarProps) {
  const accessByRole: Record<string, string[]> = {
    dashboard: ["ADMIN", "STAFF", "ACCOUNTANT", "SITE_SUPERVISOR", "LABOUR_MANAGER"],
    leads: ["ADMIN", "STAFF"],
    clients: ["ADMIN", "STAFF"],
    quotations: ["ADMIN", "STAFF"],
    projects: ["ADMIN", "SITE_SUPERVISOR"],
    tasks: ["ADMIN", "SITE_SUPERVISOR"],
    invoices: ["ADMIN", "ACCOUNTANT"],
    payments: ["ADMIN", "ACCOUNTANT"],
    labour: ["ADMIN", "LABOUR_MANAGER"],
    files: ["ADMIN", "STAFF", "SITE_SUPERVISOR"],
    users: ["ADMIN"],
    notifications: ["ADMIN", "STAFF", "ACCOUNTANT", "SITE_SUPERVISOR", "LABOUR_MANAGER"],
    settings: ["ADMIN"]
  };

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: BarChart3 },
    { id: "leads", label: "Leads Pipeline", icon: Award },
    { id: "clients", label: "Clients Index", icon: Users },
    { id: "quotations", label: "Quotations Builder", icon: FileText },
    { id: "projects", label: "Active Projects", icon: FolderGit2 },
    { id: "tasks", label: "Task Board", icon: CheckSquare },
    { id: "invoices", label: "Billing & Invoices", icon: CreditCard },
    { id: "payments", label: "Payments", icon: CreditCard },
    { id: "labour", label: "Labour & Workforces", icon: ShieldAlert },
    { id: "files", label: "System Drawings (Files)", icon: FileUp },
    { id: "users", label: "User Approvals", icon: UserCheck },
    { id: "notifications", label: "Notifications", icon: BellRing, badge: notificationsCount },
    { id: "settings", label: "ERP Customization", icon: Settings },
  ].filter((item) => !user?.role || accessByRole[item.id]?.includes(user.role));

  const mobileItems = [
    { id: "dashboard", label: "Home", icon: BarChart3 },
    { id: "leads", label: "Leads", icon: Award },
    { id: "projects", label: "Projects", icon: FolderGit2 },
    { id: "invoices", label: "Billing", icon: CreditCard },
    { id: "labour", label: "Labour", icon: ShieldAlert }
  ].filter((item) => !user?.role || accessByRole[item.id]?.includes(user.role));

  return (
    <>
    <aside className="hidden lg:flex w-72 bg-[#0F172A] border-r border-slate-800 text-slate-100 flex-col h-screen fixed left-0 top-0 z-40 shadow-2xl shrink-0 transition-all">
      {/* Top Brand Header */}
      <div className="p-6 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <span className="font-extrabold text-xl tracking-wider">iE</span>
          </div>
          <div>
            <h2 className="font-display font-extrabold text-lg tracking-tight bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 bg-clip-text text-transparent">
              InteriorERP
            </h2>
            <p className="text-[10px] font-semibold text-slate-400 tracking-widest uppercase">
              Design &amp; Build Enterprise
            </p>
          </div>
        </div>
      </div>

      {/* User Card */}
      <div className="p-5 border-b border-slate-800 bg-slate-900/40">
        <div className="flex items-center gap-3">
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuD8MdN4PxKGISMVp1Bh5rHaXv7fqQhGBpZyu9exINxOw_6JT7Y5kcwUlrxxat26rJCN5xd_jpnIfIi7Dad7QEzKjdDUYs-sOusSAkmxw_fIrNXY-8t8ptu52lHDnxNPWmETe4oMF1Tv6o3clYq0zUy1RQ7z8-cgBZMXwhk2fDUy_nZjFmggMRuIf7PHirYeOa3G7eMssTPCWLEem069NQ0t4SnLfShM6gIaU3wsNEI2Y_yh--cL0ihDJNQLLbj_XzBLpwQEriR6We8"
            alt="User Face"
            className="w-10 h-10 rounded-full object-cover border border-amber-500/20 shadow-md"
            referrerPolicy="no-referrer"
          />
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-slate-100 truncate">{user?.fullName || "Workspace User"}</h4>
            <p className="text-[10px] text-amber-400/90 font-medium tracking-wide uppercase mt-0.5">
              {user?.role || UserRole.ADMIN}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1 scrollbar-thin">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-xs font-semibold tracking-wide transition-all duration-150 group ${
                isActive
                  ? "bg-slate-800 text-amber-400 border-l-4 border-amber-500 font-bold"
                  : "text-slate-400 hover:bg-slate-905/30 hover:text-slate-100"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  size={17}
                  className={`transition-colors duration-150 ${
                    isActive ? "text-amber-400" : "text-slate-400 group-hover:text-amber-500"
                  }`}
                />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="bg-red-600 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-full scale-90">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer / Logout Control */}
      <div className="p-4 border-t border-slate-800 bg-[#0c1222]">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2 px-4 py-2.5 rounded-md text-xs font-semibold text-rose-400 hover:text-white hover:bg-rose-500/10 transition-colors"
        >
          <LogOut size={15} />
          <span>Exit Workspace</span>
        </button>
        <div className="mt-3 text-center">
          <p className="text-[9px] text-slate-600 tracking-wider">
            Licensed to {user?.companyName || "Autrob Technologies"}
          </p>
        </div>
      </div>
    </aside>
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 grid gap-1 bg-[#0F172A] border-t border-slate-800 px-2 py-2" style={{ gridTemplateColumns: `repeat(${Math.max(1, mobileItems.length)}, minmax(0, 1fr))` }}>
      {mobileItems.map((item) => {
        const Icon = item.icon;
        return (
          <button key={item.id} onClick={() => setTab(item.id)} className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg px-2 py-2 text-[10px] font-bold ${currentTab === item.id ? "text-amber-400" : "text-slate-400"}`}>
            <Icon size={17} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
    </>
  );
}
