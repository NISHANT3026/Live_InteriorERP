import React from "react";
import { Settings, Landmark, ShieldAlert, Award, Star, Info, HardHat, FileText, CheckCircle2 } from "lucide-react";

interface SettingsPanelProps {
  user: any;
}

export default function SettingsPanel({ user }: SettingsPanelProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-display font-black text-slate-800 tracking-tight">Enterprise ERP Customization</h2>
        <p className="text-[11px] text-slate-500 mt-0.5 leading-none">Review database settings, region specifications, and regional tax bracket configurations.</p>
      </div>

      <div className="max-w-3xl space-y-6">
        
        {/* Box 1: Profile info */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
          <div className="flex gap-2 items-center text-[#1E3A8A]">
            <Settings size={16} />
            <span className="text-[10px] font-black uppercase tracking-wider block">1. Company Workspace Bio</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-xs font-semibold">
            <div>
              <span className="text-[9px] text-slate-400 uppercase tracking-widest block">System Manager Name</span>
              <p className="text-slate-850 text-sm font-bold mt-1">{user?.fullName || "Workspace User"}</p>
            </div>
            <div>
              <span className="text-[9px] text-slate-400 uppercase tracking-widest block">Registered Enterprise Company</span>
              <p className="text-slate-850 text-sm font-bold mt-1">{user?.companyName || "Autrob Technologies"}</p>
            </div>
            <div>
              <span className="text-[9px] text-slate-400 uppercase tracking-widest block">Corporate Email</span>
              <p className="text-[#1E3A8A] font-mono mt-1">{user?.businessEmail || "admin@interiorerp.com"}</p>
            </div>
            <div>
              <span className="text-[9px] text-slate-400 uppercase tracking-widest block">Mobile Payload Link</span>
              <p className="text-slate-800 mt-1">{user?.mobileNumber || "None mapped"}</p>
            </div>
          </div>
        </div>

        {/* Box 2: Regional parameters default */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
          <div className="flex gap-2 items-center text-amber-600">
            <Landmark size={16} />
            <span className="text-[10px] font-black uppercase tracking-wider block">2. Regional Tax &amp; Localization Configuration</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
                Currency Notation Scale
              </label>
              <select className="bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2 w-full outline-none text-slate-700 font-bold" disabled>
                <option>₹ INR (Indian Rupee) Standard</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
                Default CGST + SGST Bracket
              </label>
              <select className="bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2 w-full outline-none text-slate-700 font-bold" disabled>
                <option>18% Flat Service GST</option>
              </select>
            </div>
          </div>
        </div>

        {/* Box 3: Technical system info */}
        <div className="bg-amber-500/5 border border-amber-500/20 p-5 rounded-2xl flex items-start gap-4">
          <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-600 shrink-0">
            <Info size={15} />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Workspace Container Status</h4>
            <p className="text-[10px] text-slate-500 leading-relaxed max-w-xl">
              InteriorERP uses a Next.js frontend, NestJS backend, Prisma ORM, PostgreSQL database, JWT authentication, and role-based company-scoped APIs.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
