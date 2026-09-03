import React from "react";
import { 
  BarChart, Sparkles, FolderKanban, IndianRupee, Users, HeartHandshake, AlertCircle, TrendingUp, HelpCircle
} from "lucide-react";
import { DashboardSummary } from "../types";

interface DashboardMainProps {
  summary: DashboardSummary;
  projectsList: any[];
  recentLeadsList: any[];
  recentInvoicesList: any[];
  onAddLeadClick: () => void;
  onSetTab: (tab: string) => void;
}

export default function DashboardMain({ 
  summary, 
  projectsList, 
  recentLeadsList, 
  recentInvoicesList,
  onAddLeadClick,
  onSetTab
}: DashboardMainProps) {
  
  // Setup standard metrics list
  const metrics = [
    { title: "Active Design Leads", value: summary.totalLeads, label: "Total in pipeline", color: "bg-orange-50 text-orange-650 border-orange-100", tab: "leads" },
    { title: "Ongoing Constructions", value: summary.activeProjects, label: `Out of ${summary.totalProjects} total`, color: "bg-blue-50 text-blue-650 border-blue-100", tab: "projects" },
    { title: "Aged Receivables", value: `₹${(summary.pendingPayments || 0).toLocaleString()}`, label: "Pending customer bills", color: "bg-rose-50 text-rose-650 border-rose-100", tab: "invoices" },
    { title: "Approved Quotations", value: summary.totalQuotations, label: "Ready estimate documents", color: "bg-amber-50 text-amber-650 border-amber-100", tab: "quotations" },
    { title: "Bespoke Clients", value: summary.totalClients, label: "Profiles index", color: "bg-emerald-50 text-emerald-650 border-emerald-100", tab: "clients" },
    { title: "Checked Labour Today", value: summary.labourCount, label: "Active craftsmen workers", color: "bg-purple-50 text-purple-650 border-purple-100", tab: "labour" },
  ];

  const formatCurrency = (val: number) => {
    return "₹" + (val || 0).toLocaleString("en-IN");
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Welcome Title & Greeting Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-8 rounded-2xl bg-gradient-to-r from-[#0F172A] to-blue-900 text-white shadow-xl relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-1/4 w-72 h-72 bg-[#F4B400]/5 rounded-full blur-3xl"></div>
        <div className="z-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-[10px] text-amber-400 font-extrabold rounded-full uppercase tracking-wider">
            <Sparkles size={11} />
            <span>Premium SaaS Edition</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-black tracking-tight leading-none text-white">
            Workspace Hub Console
          </h2>
          <p className="text-xs text-slate-300 max-w-lg">
            Operational dashboard for InteriorERP. Review ongoing floor-renovation budgets, supervisor assignments, aging invoices and client acquisition pipelines.
          </p>
        </div>
        <div className="z-10 flex flex-nowrap gap-2 shrink-0">
          <button 
            onClick={onAddLeadClick}
            className="px-5 py-3 bg-[#F4B400] text-slate-900 hover:bg-amber-400 rounded-xl text-xs font-black tracking-wide transition-all shadow-md shadow-amber-500/20 active:scale-95 duration-100 cursor-pointer"
          >
            Create Design Prospect
          </button>
        </div>
      </div>

      {/* Primary KPI Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
        {metrics.map((m, idx) => (
          <div 
            key={idx}
            onClick={() => onSetTab(m.tab)}
            className="bg-white p-6 rounded-[20px] shadow-sm hover:shadow-md border border-slate-200 transition-all cursor-pointer group relative overflow-hidden"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{m.title}</p>
                <h3 className="text-2xl sm:text-3xl font-display font-black text-[#0f172a] mt-2 group-hover:text-[#1E3A8A] transition-colors leading-none">
                  {m.value}
                </h3>
              </div>
              <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold ${m.color}`}>
                {idx + 1}
              </div>
            </div>
            <div className="flex items-center gap-1.5 mt-4 pt-4 border-t border-slate-100 text-[10px] font-semibold text-slate-500">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
              <span>{m.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Secondary Financial Quick Metrics Panel */}
      <div className="bg-amber-500/5 border border-amber-500/20 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600">
            <IndianRupee size={22} className="stroke-[2.5]" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest">Aggregate Collected Revenue</h4>
            <p className="text-[10px] text-slate-500 mt-0.5">Calculated dynamically based on approved receipt transaction registries.</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-2xl font-display font-black text-emerald-600 tracking-tight block">
            {formatCurrency(summary.totalRevenue || 0)}
          </span>
          <span className="text-[9px] font-bold text-slate-400 uppercase block tracking-wider mt-0.5">
            Realized Capital Inflow
          </span>
          <span className="text-[9px] font-bold text-slate-500 block mt-1">
            Today: {formatCurrency(summary.todayRevenue || 0)} | Paid invoices: {summary.paidInvoices || 0} | Failed payments: {summary.failedPayments || 0}
          </span>
        </div>
      </div>

      {/* Main Column Split */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Ongoing Projects Directory Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-display font-black text-slate-900 text-sm tracking-wide">Ongoing Construction Projects</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Floor plans dynamically tracking milestone completions.</p>
            </div>
            <button 
              onClick={() => onSetTab("projects")}
              className="text-xs font-bold text-[#1E3A8A] hover:underline"
            >
              See All Projects
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[9px]">
                  <th className="pb-3">Project Title</th>
                  <th className="pb-3">Assigned Client</th>
                  <th className="pb-3 text-right">Raw Budget</th>
                  <th className="pb-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                {projectsList.length > 0 ? (
                  projectsList.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50">
                      <td className="py-3.5 font-bold text-slate-900">{p.name}</td>
                      <td className="py-3.5 text-slate-500">{p.clientName || "Bespoke Owner"}</td>
                      <td className="py-3.5 text-right font-mono text-slate-800 font-bold">{formatCurrency(p.budget)}</td>
                      <td className="py-3.5 text-center">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase bg-blue-100 text-blue-800">
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400">
                      No active construction records found. Add clients and approved quotations first.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Pending Recivables & Recent Leads List */}
        <div className="space-y-6">
          {/* Recent Leads Activity */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-display font-black text-slate-900 text-xs tracking-wide uppercase">Newest Design Prospects</h3>
              <p className="text-[9px] text-slate-400 mt-0.5">Client leads recently inserted into the CRM pipeline.</p>
            </div>

            <div className="space-y-3.5">
              {recentLeadsList.slice(0, 3).map((l) => (
                <div key={l.id} className="flex justify-between items-center p-3 rounded-lg bg-slate-50 border border-slate-100 hover:border-slate-200 transition-all text-xs">
                  <div>
                    <h4 className="font-bold text-slate-800">{l.leadName}</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">{l.projectScope}</p>
                  </div>
                  <span className="text-[10px] font-extrabold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-full">
                    {l.status}
                  </span>
                </div>
              ))}
            </div>
            <button 
              onClick={() => onSetTab("leads")}
              className="w-full text-center text-xs font-bold text-[#1E3A8A] hover:underline pt-2 block"
            >
              Open Leads pipeline board
            </button>
          </div>

          {/* Aging Invoices Receivables Alert Card */}
          <div className="bg-rose-500/5 rounded-2xl border border-rose-500/20 p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                <AlertCircle size={15} />
              </div>
              <div>
                <h4 className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider">Aged Outstanding Bills</h4>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
                  Invoices awaiting customer clearance. Review partial values or register instant payment updates.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {recentInvoicesList.filter(i => i.status !== "PAID").slice(0, 2).map((inv) => (
                <div key={inv.id} className="flex justify-between items-center text-xs p-2.5 bg-white rounded-lg border border-rose-100">
                  <div>
                    <span className="font-mono text-slate-800 font-bold block">{inv.invoiceNumber}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">{inv.projectName}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-rose-700 block">{formatCurrency(inv.pendingAmount)}</span>
                    <span className="text-[9px] text-slate-400 block">PENDING</span>
                  </div>
                </div>
              ))}
            </div>
            <button 
              onClick={() => onSetTab("invoices")}
              className="w-full text-center text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 py-2.5 rounded-lg transition-colors border border-rose-100 block"
            >
              Check billing logs
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
