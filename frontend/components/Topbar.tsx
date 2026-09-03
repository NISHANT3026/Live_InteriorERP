import React, { useState, useEffect } from "react";
import { Search, Bell, Sparkles, Clock, Globe, ArrowRight } from "lucide-react";

interface TopbarProps {
  user: any;
  setTab: (tab: string) => void;
  notificationsCount: number;
  onAddLeadClick: () => void;
}

export default function Topbar({ user, setTab, notificationsCount, onAddLeadClick }: TopbarProps) {
  const [timeStr, setTimeStr] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString("en-US", { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 h-16 px-8 sticky top-0 z-30 flex items-center justify-between shadow-sm transition-all">
      {/* Left Search Bar Input */}
      <div className="flex items-center gap-4 flex-1">
        <div className="relative max-w-sm w-full">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search leads, projects, client folders..."
            className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-amber-500 rounded-full py-2 pl-10 pr-4 text-xs font-medium text-slate-700 outline-none transition-all placeholder-slate-400 focus:ring-1 focus:ring-amber-500"
          />
        </div>
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-600 uppercase tracking-wider">
          <Clock size={11} className="text-amber-500 animate-pulse" />
          <span>SYS Time: <span className="font-mono text-slate-800">{timeStr}</span></span>
        </div>
      </div>

      {/* Right User Actions Panel */}
      <div className="flex items-center gap-5">
        <button
          onClick={onAddLeadClick}
          className="flex items-center gap-2 px-4 py-2 bg-[#1E3A8A] text-white hover:bg-blue-800 text-xs font-bold rounded-lg transition-colors shadow-md shadow-blue-900/10 active:scale-95 duration-100 cursor-pointer"
        >
          <Sparkles size={13} className="text-amber-400" />
          <span>Add Lead</span>
        </button>

        <div className="h-6 w-px bg-slate-200"></div>

        {/* Notifications Tray Action */}
        <button
          onClick={() => setTab("notifications")}
          className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-full transition-colors"
        >
          <Bell size={18} />
          {notificationsCount > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-600 rounded-full" />
          )}
        </button>

        {/* User Workspace Meta */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest leading-none">
              Workspace
            </span>
            <span className="text-xs font-bold text-slate-800 leading-tight">
              {user?.companyName || "Autrob Technologies"}
            </span>
          </div>
          <button 
            onClick={() => setTab("settings")}
            className="w-9 h-9 rounded-full overflow-hidden border border-slate-200 shadow-inner hover:scale-105 duration-150 relative group"
          >
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuD8MdN4PxKGISMVp1Bh5rHaXv7fqQhGBpZyu9exINxOw_6JT7Y5kcwUlrxxat26rJCN5xd_jpnIfIi7Dad7QEzKjdDUYs-sOusSAkmxw_fIrNXY-8t8ptu52lHDnxNPWmETe4oMF1Tv6o3clYq0zUy1RQ7z8-cgBZMXwhk2fDUy_nZjFmggMRuIf7PHirYeOa3G7eMssTPCWLEem069NQ0t4SnLfShM6gIaU3wsNEI2Y_yh--cL0ihDJNQLLbj_XzBLpwQEriR6We8"
              alt="Profile Face"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </button>
        </div>
      </div>
    </header>
  );
}
