import React, { useState } from "react";
import { Plus, Search, Trash2, Mail, Phone, MapPin, Building, Globe, Sliders } from "lucide-react";
import { Client } from "../types";

interface ClientsManagerProps {
  clients: Client[];
  onAddClient: (clientData: any) => Promise<void>;
  onDeleteClient: (id: string) => Promise<void>;
}

export default function ClientsManager({ clients, onAddClient, onDeleteClient }: ClientsManagerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpenAddModal, setIsOpenAddModal] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    companyName: "",
    address: ""
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const filtered = clients.filter(c => 
    c.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.companyName && c.companyName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName || !form.email) {
      setError("Full Name and Email are mandatory");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await onAddClient(form);
      setForm({ fullName: "", email: "", phone: "", companyName: "", address: "" });
      setIsOpenAddModal(false);
    } catch (err: any) {
      setError(err.message || "Failed to create client");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top section with actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-black text-slate-900 tracking-tight">Luxurious Client Index</h2>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-none">Register and manage customer profiles to build quotation estimations.</p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search customers..."
              className="w-full sm:w-64 bg-white border border-slate-200 hover:border-slate-300 rounded-lg py-1.5 pl-8 pr-3 text-xs font-semibold text-slate-700 outline-none"
            />
          </div>

          <button
            onClick={() => setIsOpenAddModal(true)}
            className="px-4 py-2 bg-[#1E3A8A] text-white hover:bg-blue-800 rounded-lg text-xs font-extrabold flex items-center gap-1.5 shrink-0"
          >
            <Plus size={14} />
            <span>Add Client Card</span>
          </button>
        </div>
      </div>

      {/* Grid of Client Cards instead of boring raw rows */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.length > 0 ? (
          filtered.map((c) => (
            <div 
              key={c.id} 
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-[20px] p-6 shadow-sm hover:shadow-md transition-all relative group flex flex-col justify-between"
            >
              <div className="space-y-4">
                {/* Visual Circle Initial */}
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-display font-black text-base border border-slate-200">
                    {c.fullName.split(" ").map(w => w[0]).join("")}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 group-hover:text-[#1E3A8A] transition-colors">{c.fullName}</h3>
                    {c.companyName && (
                      <span className="text-[10px] text-amber-600 font-extrabold tracking-wide uppercase">
                        {c.companyName}
                      </span>
                    )}
                  </div>
                </div>

                {/* Info Fields */}
                <div className="space-y-2 text-[11px] text-slate-500 font-semibold pt-2">
                  <div className="flex items-center gap-2">
                    <Mail size={12} className="text-slate-450" />
                    <span>{c.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone size={12} className="text-slate-450" />
                    <span>{c.phone || "No direct phone"}</span>
                  </div>
                  {c.address && (
                    <div className="flex items-start gap-2 max-h-12 overflow-hidden truncate">
                      <MapPin size={12} className="text-slate-450 shrink-0 mt-0.5" />
                      <span className="line-clamp-2 leading-relaxed">{c.address}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions Footer */}
              <div className="border-t border-slate-100 mt-5 pt-3.5 flex justify-between items-center text-[10px] text-slate-400 font-bold">
                <span>Joined {new Date(c.createdAt).toLocaleDateString()}</span>
                <button
                  onClick={() => onDeleteClient(c.id)}
                  className="p-1 px-2 hover:bg-red-50 text-slate-400 hover:text-red-650 rounded-lg transition-colors border border-transparent hover:border-red-100"
                  title="Remove Profile"
                >
                  <Trash2 size={13} />
                </button>
              </div>

            </div>
          ))
        ) : (
          <div className="col-span-full border-2 border-dashed border-slate-200 p-12 text-center rounded-2xl bg-white space-y-2">
            <p className="text-slate-500 text-xs font-semibold">No clients registered inside this company database</p>
            <p className="text-[11px] text-slate-400">Click Add Client Card above to insert customers.</p>
          </div>
        )}
      </div>

      {/* --- ADD CLIENT MODAL --- */}
      {isOpenAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-fadeIn">
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="font-display font-black text-slate-900 text-sm">Register Client Profile</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Profiles are selected when generating official quotes/invoices.</p>
              </div>
              <button 
                onClick={() => setIsOpenAddModal(false)}
                className="text-xs font-semibold text-slate-505 border border-slate-200 p-1 rounded hover:bg-white"
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-2.5 bg-red-50 text-red-650 rounded-lg text-xs font-bold border border-red-100">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">
                  Full Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm(p => ({ ...p, fullName: e.target.value }))}
                  placeholder="e.g. Sarah Jenkins"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-semibold text-slate-800 outline-none focus:border-[#1E3A8A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">
                    Email address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm(p => ({ ...p, email: e.target.value }))}
                    placeholder="sarah@gmail.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-semibold text-slate-800 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">
                    Phone Link
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm(p => ({ ...p, phone: e.target.value }))}
                    placeholder="(555) 234-5678"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-semibold text-slate-800 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">
                  Company / Organization Name (Optional)
                </label>
                <input
                  type="text"
                  value={form.companyName}
                  onChange={(e) => setForm(p => ({ ...p, companyName: e.target.value }))}
                  placeholder="e.g. Private Owner / Nexus Hub LLC"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-semibold text-slate-800 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">
                  Site / Delivery Address
                </label>
                <textarea
                  value={form.address}
                  onChange={(e) => setForm(p => ({ ...p, address: e.target.value }))}
                  placeholder="e.g. 742 Evergreen Terrace, Springfield"
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-semibold text-slate-800 outline-none resize-none"
                />
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsOpenAddModal(false)}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2 bg-[#1E3A8A] hover:bg-blue-800 text-white rounded-lg text-xs font-extrabold"
                >
                  {submitting ? "Saving..." : "Create Profile"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
