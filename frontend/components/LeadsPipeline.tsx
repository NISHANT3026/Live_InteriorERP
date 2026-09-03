import React, { useState } from "react";
import { 
  Plus, Search, ArrowRight, ArrowLeft, Calendar, Mail, Phone, 
  MapPin, Milestone, DollarSign, Filter, Info, Trash2, Sliders, CheckCircle2 
} from "lucide-react";
import { LeadStatus, Lead } from "../types";

interface LeadsPipelineProps {
  leads: Lead[];
  onAddLead: (leadData: any) => Promise<void>;
  onUpdateStatus: (leadId: string, nextStatus: LeadStatus) => Promise<void>;
  onDeleteLead: (leadId: string) => Promise<void>;
  onConvertLead: (leadId: string) => Promise<void>;
  isAddLeadDrawerOpen: boolean;
  setIsAddLeadDrawerOpen: (open: boolean) => void;
}

export default function LeadsPipeline({ 
  leads, 
  onAddLead, 
  onUpdateStatus, 
  onDeleteLead,
  onConvertLead,
  isAddLeadDrawerOpen,
  setIsAddLeadDrawerOpen
}: LeadsPipelineProps) {

  // Search/Filter local controls
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSource, setSelectedSource] = useState("ALL");

  // Sliding Drawer Form states
  const [newLeadForm, setNewLeadForm] = useState({
    leadName: "",
    email: "",
    phone: "",
    projectName: "",
    projectScope: "Residential Interior",
    estimatedValue: "",
    source: "Website",
    followUpDate: "2026-06-25",
  });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Status Columns Map
  const columnsList = [
    { title: "New Prospects", status: LeadStatus.NEW, color: "bg-amber-500", label: "NEW" },
    { title: "Contacted", status: LeadStatus.CONTACTED, color: "bg-blue-500", label: "CONTACTED" },
    { title: "Site Visit Scheduled", status: LeadStatus.SITE_VISIT, color: "bg-indigo-500", label: "SITE VISIT" },
    { title: "Estimate Sent", status: LeadStatus.QUOTATION_SENT, color: "bg-purple-500", label: "QUOTED" },
    { title: "Won Projects", status: LeadStatus.WON, color: "bg-emerald-500", label: "WON" },
    { title: "Lost Trails", status: LeadStatus.LOST, color: "bg-slate-500", label: "LOST" },
  ];

  // Filters application
  const filteredLeads = leads.filter(l => {
    const matchesSearch = l.leadName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (l.projectName && l.projectName.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesSource = selectedSource === "ALL" || l.source === selectedSource;
    return matchesSearch && matchesSource;
  });

  const getLeadsByStatus = (status: LeadStatus) => {
    return filteredLeads.filter(l => l.status === status);
  };

  const formSubmitHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadForm.leadName) {
      setFormError("Leader prospect name is mandatory");
      return;
    }
    setFormError("");
    setSubmitting(true);
    try {
      await onAddLead({
        ...newLeadForm,
        estimatedValue: Number(newLeadForm.estimatedValue) || 0,
        status: LeadStatus.NEW
      });
      // Reset Form and close drawer
      setNewLeadForm({
        leadName: "",
        email: "",
        phone: "",
        projectName: "",
        projectScope: "Residential Interior",
        estimatedValue: "",
        source: "Website",
        followUpDate: "2026-06-25"
      });
      setIsAddLeadDrawerOpen(false);
    } catch (e: any) {
      setFormError(e.message || "Failed to submit lead data");
    } finally {
      setSubmitting(false);
    }
  };

  const cycleStatus = async (leadId: string, currentStatus: LeadStatus, direction: "next" | "prev") => {
    const statuses = [
      LeadStatus.NEW,
      LeadStatus.CONTACTED,
      LeadStatus.SITE_VISIT,
      LeadStatus.QUOTATION_SENT,
      LeadStatus.WON,
      LeadStatus.LOST
    ];
    const currentIndex = statuses.indexOf(currentStatus);
    let nextIndex = currentIndex;
    if (direction === "next" && currentIndex < statuses.length - 1) {
      nextIndex += 1;
    } else if (direction === "prev" && currentIndex > 0) {
      nextIndex -= 1;
    }
    if (nextIndex !== currentIndex) {
      await onUpdateStatus(leadId, statuses[nextIndex]);
    }
  };

  return (
    <div className="space-y-6 relative">
      {/* Header with KPI and Filtering controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-black text-slate-800 tracking-tight">Interactive CRM Lead Pipeline</h2>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-none">Move prospects visually or spawn a new estimate deal directly.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter names..."
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-lg py-1.5 pl-8 pr-3 text-xs font-semibold text-slate-700 outline-none w-48"
            />
          </div>

          <select
            value={selectedSource}
            onChange={(e) => setSelectedSource(e.target.value)}
            className="bg-white border border-slate-200 text-xs font-bold py-1.5 px-2.5 rounded-lg text-slate-700 outline-none cursor-pointer"
          >
            <option value="ALL">All Channels</option>
            <option value="Website">Website</option>
            <option value="Referral">Referral</option>
            <option value="Social Media">Social Media</option>
            <option value="Other">Other Category</option>
          </select>

          <button
            onClick={() => setIsAddLeadDrawerOpen(true)}
            className="px-4 py-2 bg-[#1E3A8A] text-white hover:bg-blue-800 rounded-lg text-xs font-extrabold flex items-center gap-1.5 shadow"
          >
            <Plus size={14} />
            <span>Create Prospect</span>
          </button>
        </div>
      </div>

      {/* Kanban Layout Stage */}
      <div className="overflow-x-auto pb-4 scrollbar-thin">
        <div className="flex gap-4 min-w-[1200px] items-start">
          {columnsList.map((col) => {
            const colLeads = getLeadsByStatus(col.status);
            return (
              <div 
                key={col.status} 
                className="w-1/6 bg-slate-100 rounded-2xl p-3 border border-slate-200 shrink-0 min-h-[500px]"
              >
                {/* Column Title Header */}
                <div className="flex items-center justify-between mb-4 px-1">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${col.color}`}></span>
                    <h3 className="font-display font-black text-xs text-slate-800 uppercase tracking-wide">
                      {col.label}
                    </h3>
                  </div>
                  <span className="text-[10px] font-black text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                    {colLeads.length}
                  </span>
                </div>

                {/* Cards Block */}
                <div className="space-y-3">
                  {colLeads.length > 0 ? (
                    colLeads.map((l) => (
                      <div 
                        key={l.id} 
                        className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all space-y-3 relative group"
                      >
                        {/* Title and delete action */}
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <h4 className="font-extrabold text-xs text-slate-900 line-clamp-1 group-hover:text-[#1E3A8A] transition-colors">
                              {l.leadName}
                            </h4>
                            <p className="text-[10px] text-slate-400 mt-0.5">{l.projectScope}</p>
                          </div>
                          <button 
                            onClick={() => onDeleteLead(l.id)}
                            className="text-slate-350 hover:text-red-650 rounded p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Delete Lead"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>

                        {/* Extra indicators */}
                        <div className="space-y-1.5 text-[10px] text-slate-500 font-semibold">
                          {l.projectName && (
                            <div className="flex items-center gap-1.5 truncate">
                              <Milestone size={11} className="text-slate-400" />
                              <span>{l.projectName}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1.5">
                            <DollarSign size={11} className="text-slate-400" />
                            <span className="text-slate-800 font-bold">₹{(l.estimatedValue || 0).toLocaleString()}</span>
                          </div>
                          {l.followUpDate && (
                            <div className="flex items-center gap-1.5 text-amber-600">
                              <Calendar size={11} />
                              <span>Est: {l.followUpDate}</span>
                            </div>
                          )}
                        </div>

                        <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-[10px] text-slate-450 uppercase font-black">
                          <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[9px] font-bold">
                            {l.source}
                          </span>
                          
                          {/* Movement controls */}
                          <div className="flex items-center gap-1 shrink-0">
                            {l.status !== LeadStatus.WON && (
                              <button
                                onClick={() => onConvertLead(l.id)}
                                className="p-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors cursor-pointer"
                                title="Convert to Client"
                              >
                                <CheckCircle2 size={10} />
                              </button>
                            )}
                            <button
                              onClick={() => cycleStatus(l.id, l.status, "prev")}
                              className="p-1 rounded bg-slate-50 hover:bg-slate-200 text-slate-500 transition-colors cursor-pointer"
                              title="Move Left"
                            >
                              <ArrowLeft size={10} />
                            </button>
                            <button
                              onClick={() => cycleStatus(l.id, l.status, "next")}
                              className="p-1 rounded bg-slate-50 hover:bg-slate-200 text-slate-500 transition-colors cursor-pointer"
                              title="Move Right"
                            >
                              <ArrowRight size={10} />
                            </button>
                          </div>
                        </div>

                      </div>
                    ))
                  ) : (
                    <div className="border border-dashed border-slate-200 p-6 text-center rounded-xl bg-slate-50/50">
                      <p className="text-[10px] text-slate-400">Empty stage</p>
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* --- ADD LEAD PREIMIUM SLIDEOVER DRAWER MODAL --- */}
      {isAddLeadDrawerOpen && (
        <>
          {/* Back Drop obscure */}
          <div 
            onClick={() => setIsAddLeadDrawerOpen(false)}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 transition-opacity cursor-pointer animate-fadeIn"
          />

          {/* Sliding panel sheet radius rounded xl */}
          <div className="fixed inset-y-0 right-0 w-full sm:w-[500px] bg-white z-50 shadow-2xl border-l border-slate-200 flex flex-col transform transition-transform duration-300 ease-in-out">
            
            {/* Header elements */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="font-display font-black text-slate-900 text-base">Register Property Lead</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Assign raw project scopes and estimated budget valuation parameters.</p>
              </div>
              <button 
                onClick={() => setIsAddLeadDrawerOpen(false)}
                className="p-2 border border-slate-200 text-xs font-black rounded-lg hover:bg-white text-slate-600 transition-colors"
              >
                Close
              </button>
            </div>

            {/* Scrolling Form element */}
            <form onSubmit={formSubmitHandler} className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {formError && (
                <div className="p-3 bg-red-50 text-red-650 rounded-lg text-xs font-bold border border-red-100">
                  {formError}
                </div>
              )}

              {/* Box 1: Customer Bio */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                <span className="text-[10px] font-extrabold text-[#1E3A8A] block uppercase tracking-wider">
                  Section 1: Contact Payload
                </span>

                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                    Lead Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newLeadForm.leadName}
                    onChange={(e) => setNewLeadForm(prev => ({ ...prev, leadName: e.target.value }))}
                    placeholder="e.g. Harrison Villa Proprietor"
                    className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-xs font-medium outline-none text-slate-850 focus:border-[#1E3A8A]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                      Client Email
                    </label>
                    <input
                      type="email"
                      value={newLeadForm.email}
                      onChange={(e) => setNewLeadForm(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="e.g. sarah@harrison.com"
                      className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-xs font-medium outline-none text-slate-850"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={newLeadForm.phone}
                      onChange={(e) => setNewLeadForm(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="(555) 234-5678"
                      className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-xs font-medium outline-none text-slate-850"
                    />
                  </div>
                </div>
              </div>

              {/* Box 2: Scope specs */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                <span className="text-[10px] font-extrabold text-[#1E3A8A] block uppercase tracking-wider">
                  Section 2: Construction Details
                </span>

                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                    Project/Company Name
                  </label>
                  <input
                    type="text"
                    value={newLeadForm.projectName}
                    onChange={(e) => setNewLeadForm(prev => ({ ...prev, projectName: e.target.value }))}
                    placeholder="e.g. Harrison Teak Suite"
                    className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-xs font-medium outline-none text-slate-850 focus:border-[#1E3A8A]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                      Project Scope
                    </label>
                    <select
                      value={newLeadForm.projectScope}
                      onChange={(e) => setNewLeadForm(prev => ({ ...prev, projectScope: e.target.value }))}
                      className="w-full bg-white border border-slate-200 rounded-lg py-2 px-2 text-xs font-medium outline-none text-slate-850 cursor-pointer"
                    >
                      <option value="Residential Renovation">Residential Renovation</option>
                      <option value="Commercial Fit-out">Commercial Fit-out</option>
                      <option value="Modular Kitchen Veneer">Modular Kitchen Veneer</option>
                      <option value="Full Architectural Build">Full Architectural Build</option>
                      <option value="Consultation Office Expansion">Office Expansion</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                      Estimated value (₹ INR)
                    </label>
                    <input
                      type="number"
                      value={newLeadForm.estimatedValue}
                      onChange={(e) => setNewLeadForm(prev => ({ ...prev, estimatedValue: e.target.value }))}
                      placeholder="e.g. 75000"
                      className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-xs font-semibold text-slate-850 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                    Expected follow up measurement date
                  </label>
                  <input
                    type="date"
                    value={newLeadForm.followUpDate}
                    onChange={(e) => setNewLeadForm(prev => ({ ...prev, followUpDate: e.target.value }))}
                    className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-xs font-bold outline-none text-slate-800"
                  />
                </div>
              </div>

              {/* Box 3: Marketing source payload */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <label className="block text-[10px] font-bold text-[#1E3A8A] uppercase tracking-wide mb-1">
                  Section 3: Acquisition Source Channel
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {["Website", "Referral", "Social Media", "Other"].map((src) => (
                    <label 
                      key={src}
                      className="flex items-center gap-2 p-2.5 bg-white rounded-lg border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer text-[11px] font-semibold text-slate-700"
                    >
                      <input 
                        type="radio" 
                        name="lead_source"
                        checked={newLeadForm.source === src}
                        onChange={() => setNewLeadForm(prev => ({ ...prev, source: src }))}
                        className="text-[#1E3A8A] focus:ring-[#1E3A8A] h-3.5 w-3.5"
                      />
                      <span>{src}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddLeadDrawerOpen(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-slate-900 rounded-lg text-xs font-black transition-all flex items-center justify-center gap-1.5"
                >
                  {submitting ? "Deploying..." : "Save Prospect Card"}
                </button>
              </div>

            </form>
          </div>
        </>
      )}
    </div>
  );
}
