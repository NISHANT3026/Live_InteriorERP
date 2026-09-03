import React, { useState } from "react";
import { Plus, Search, Calendar, FolderCheck, DollarSign, ListCollapse, HardHat, TrendingUp } from "lucide-react";
import { Project, Client, ProjectStatus } from "../types";

interface ProjectsTrackerProps {
  projects: Project[];
  clients: Client[];
  onAddProject: (projData: any) => Promise<void>;
  onUpdateStatus?: (id: string, next: ProjectStatus) => Promise<void>;
}

export default function ProjectsTracker({ 
  projects, 
  clients, 
  onAddProject,
  onUpdateStatus 
}: ProjectsTrackerProps) {
  
  const [isOpenAdd, setIsOpenAdd] = useState(false);
  const [name, setName] = useState("");
  const [selectedClientId, setSelectedClientId] = useState("");
  const [budget, setBudget] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState<ProjectStatus>(ProjectStatus.PLANNING);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !selectedClientId || !budget) {
      setError("Please fill in Name, Client, and Budget fields");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await onAddProject({
        name,
        clientId: selectedClientId,
        budget: Number(budget) || 0,
        startDate,
        endDate,
        status
      });
      // reset
      setName("");
      setSelectedClientId("");
      setBudget("");
      setEndDate("");
      setStatus(ProjectStatus.PLANNING);
      setIsOpenAdd(false);
    } catch (err: any) {
      setError(err.message || "Failed to create project card");
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (val: number) => {
    return "₹" + (val || 0).toLocaleString("en-IN");
  };

  return (
    <div className="space-y-6">
      
      {/* Header element */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-black text-slate-900 tracking-tight">Enterprise Construction Projects</h2>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-none">Track floor plans, civil milestones, material allocations and budgets.</p>
        </div>

        <button
          onClick={() => setIsOpenAdd(true)}
          className="px-4 py-2 bg-[#1E3A8A] text-white hover:bg-blue-800 rounded-lg text-xs font-extrabold flex items-center gap-1.5 shrink-0"
        >
          <Plus size={14} />
          <span>Launch Project Stage</span>
        </button>
      </div>

      {/* Grid of Dynamic Project Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.length > 0 ? (
          projects.map((p) => {
            const client = clients.find(c => c.id === p.clientId);
            return (
              <div 
                key={p.id} 
                className="bg-white border border-slate-200 rounded-[20px] p-6 shadow-sm hover:shadow-md transition-all relative overflow-hidden group flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Status Banner */}
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-black text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {p.id.toUpperCase()}
                    </span>
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                      p.status === ProjectStatus.IN_PROGRESS 
                        ? "bg-blue-50 text-blue-800 border border-blue-105" 
                        : "bg-slate-100 text-slate-700"
                    }`}>
                      {p.status}
                    </span>
                  </div>

                  {/* Name and Client details */}
                  <div className="space-y-1">
                    <h3 className="font-display font-black text-slate-900 group-hover:text-[#1E3A8A] transition-colors">
                      {p.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
                      <span>Owner:</span>
                      <span className="text-slate-800 font-bold">{p.clientName || client?.fullName || "Bespoke Patron"}</span>
                    </p>
                  </div>

                  {/* Financial & Schedule markers */}
                  <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-xs">
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-widest">Construct Budget</span>
                      <span className="font-mono font-bold text-slate-800 text-sm mt-0.5 block">
                        {formatCurrency(p.budget)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-widest">Start Schedule</span>
                      <span className="font-mono font-medium text-slate-600 mt-0.5 block">
                        {p.startDate || "Not booked"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Progress bar visual styling */}
                <div className="mt-5 space-y-1">
                  <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                    <span>Construct stage progress:</span>
                    <span className="text-slate-700 font-bold">
                      {p.status === ProjectStatus.COMPLETED ? "100%" : "35% Completed"}
                    </span>
                  </div>
                  <div className="w-full bg-slate-150 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${p.status === ProjectStatus.COMPLETED ? "bg-emerald-600 w-full" : "bg-[#1E3A8A] w-1/3"}`}
                    />
                  </div>
                </div>

              </div>
            );
          })
        ) : (
          <div className="col-span-full border-2 border-dashed border-slate-200 p-12 text-center rounded-2xl bg-white space-y-1">
            <p className="text-slate-500 text-xs font-semibold">No active projects registered inside this enterprise hub</p>
            <p className="text-[11px] text-slate-450">Create an itemized quotation estimate and click launch projectAbove!</p>
          </div>
        )}
      </div>

      {/* --- ADD EXPANSION PROJECT MODAL --- */}
      {isOpenAdd && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-fadeIn">
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="font-display font-black text-slate-900 text-sm">Launch Site Project</h3>
                <p className="text-[10px] text-slate-401 mt-0.5">Launches tasks tracking boards, supervisor records and client bill registers.</p>
              </div>
              <button 
                onClick={() => setIsOpenAdd(false)}
                className="text-xs font-semibold border border-slate-200 p-1 rounded hover:bg-white"
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-2.5 bg-red-50 text-red-650 rounded-lg text-xs font-bold border border-red-101">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">
                  Project Title Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Harrison Villa Teak Woodwork Phase"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-semibold text-slate-800 outline-none focus:border-[#1E3A8A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">
                    Client Assignment *
                  </label>
                  <select
                    required
                    value={selectedClientId}
                    onChange={(e) => setSelectedClientId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-2 text-xs font-semibold outline-none cursor-pointer"
                  >
                    <option value="">-- Choose client --</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.fullName}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">
                    Raw Budget Valuation *
                  </label>
                  <input
                    type="number"
                    required
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="e.g. 71700"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-semibold text-slate-800 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">
                    Start Schedule Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2 text-xs font-semibold outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">
                    Expected Deadline Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2 text-xs font-semibold outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">
                  Active Status Level
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-2 text-xs font-semibold outline-none cursor-pointer"
                >
                  <option value={ProjectStatus.PLANNING}>PLANNING</option>
                  <option value={ProjectStatus.IN_PROGRESS}>IN PROGRESS</option>
                  <option value={ProjectStatus.ON_HOLD}>ON HOLD</option>
                  <option value={ProjectStatus.COMPLETED}>COMPLETED</option>
                </select>
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsOpenAdd(false)}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2 bg-[#1E3A8A] hover:bg-blue-800 text-white rounded-lg text-xs font-extrabold"
                >
                  {submitting ? "Deploying..." : "Launch Active Stage"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
