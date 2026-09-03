import React, { useState } from "react";
import { Plus, Trash, Receipt, Download, FolderPlus } from "lucide-react";
import { Quotation, Client, QuotationStatus } from "../types";

interface QuotationsBuilderProps {
  quotations: Quotation[];
  clients: Client[];
  onAddQuotation: (quoteData: any) => Promise<void>;
  onUpdateStatus: (id: string, next: QuotationStatus) => Promise<void>;
  onDownloadPdf: (quotation: Quotation) => Promise<void>;
  onCreateProject: (quotation: Quotation) => Promise<void>;
}

export default function QuotationsBuilder({ 
  quotations, 
  clients, 
  onAddQuotation,
  onUpdateStatus,
  onDownloadPdf,
  onCreateProject
}: QuotationsBuilderProps) {
  
  const [isOpenCreator, setIsOpenCreator] = useState(false);
  const [projectScope, setProjectScope] = useState("");
  const [selectedClientId, setSelectedClientId] = useState("");
  
  // Tax & Discount parameters
  const [taxPercent, setTaxPercent] = useState(18);
  const [discountAmount, setDiscountAmount] = useState(0);

  // Line items states
  const [items, setItems] = useState<any[]>([
    { description: "Solid Oak custom walk-in wardrobes", quantity: 1, rate: 35000 },
    { description: "Designer kitchen veneer finish cabinets", quantity: 1, rate: 30000 }
  ]);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const addLineItem = () => {
    setItems(prev => [...prev, { description: "", quantity: 1, rate: 0 }]);
  };

  const updateLineItem = (index: number, key: string, value: any) => {
    setItems(prev => prev.map((itm, i) => {
      if (i === index) {
        return { ...itm, [key]: value };
      }
      return itm;
    }));
  };

  const removeLineItem = (index: number) => {
    if (items.length <= 1) return;
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  // Live client-side Calculations values
  const subTotal = items.reduce((sum, itm) => sum + (Number(itm.quantity) || 1) * (Number(itm.rate) || 0), 0);
  const taxAmount = (subTotal * (Number(taxPercent) || 0)) / 100;
  const grandTotal = Math.max(0, subTotal + taxAmount - (Number(discountAmount) || 0));

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientId) {
      setError("Please select a client profile for the quotation");
      return;
    }
    if (!projectScope) {
      setError("Project Scope is required");
      return;
    }
    if (items.some(i => !i.description)) {
      setError("Line Item descriptions cannot be empty");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await onAddQuotation({
        clientId: selectedClientId,
        projectScope,
        taxPercent,
        discountAmount,
        items
      });
      // Reset
      setProjectScope("");
      setSelectedClientId("");
      setTaxPercent(18);
      setDiscountAmount(0);
      setItems([{ description: "", quantity: 1, rate: 0 }]);
      setIsOpenCreator(false);
    } catch (err: any) {
      setError(err.message || "Failed to finalize quote document");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-black text-slate-900 tracking-tight">Smart Estimates &amp; Quotations</h2>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-none">Draft premium woodwork or civil itemized rate cards with automated GST calculations.</p>
        </div>

        <button
          onClick={() => setIsOpenCreator(true)}
          className="px-4 py-2 bg-[#1E3A8A] text-white hover:bg-blue-800 rounded-lg text-xs font-extrabold flex items-center gap-1.5 shrink-0 self-start"
        >
          <Plus size={14} />
          <span>New Quotation Builder</span>
        </button>
      </div>

      {/* Main Quotations List */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <span className="text-xs font-black text-slate-800 uppercase tracking-widest leading-none">Active Estimate Documents</span>
          <span className="text-[10px] text-slate-400 font-bold">{quotations.length} items logged</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-150 text-slate-400 font-bold uppercase tracking-wider text-[9px] bg-slate-50">
                <th className="py-3 px-6">ID / Created</th>
                <th className="py-3 px-6">Client Name</th>
                <th className="py-3 px-6">Project Scope</th>
                <th className="py-3 px-6 text-right">Items Count</th>
                <th className="py-3 px-6 text-right">Aggregate Total</th>
                <th className="py-3 px-6 text-center">Status</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-semibold">
              {quotations.length > 0 ? (
                quotations.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50/50">
                    <td className="py-4 px-6 font-mono text-[10px] text-slate-500">
                      <span className="font-bold text-slate-800 block">{q.id.toUpperCase()}</span>
                      <span>{new Date(q.createdAt).toLocaleDateString()}</span>
                    </td>
                    <td className="py-4 px-6 text-slate-900 font-bold">{q.clientName || "Bespoke Patron"}</td>
                    <td className="py-4 px-6 text-slate-500 truncate max-w-xs">{q.projectScope}</td>
                    <td className="py-4 px-6 text-right font-mono text-slate-600">{(q.items || []).length} lines</td>
                    <td className="py-4 px-6 text-right font-mono font-bold text-[#1E3A8A]">
                      ₹{(q.grandTotal || 0).toLocaleString()}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <select
                        value={q.status}
                        onChange={(event) => onUpdateStatus(q.id, event.target.value as QuotationStatus)}
                        className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase border outline-none ${
                          q.status === "APPROVED"
                            ? "bg-emerald-50 text-[#16A34A] border-emerald-100"
                            : "bg-amber-50 text-[#F4B400] border-amber-100"
                        }`}
                      >
                        {Object.values(QuotationStatus).map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onDownloadPdf(q)}
                          className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600"
                          title="Download PDF"
                        >
                          <Download size={13} />
                        </button>
                        {q.status === QuotationStatus.APPROVED && (
                          <button
                            type="button"
                            onClick={() => onCreateProject(q)}
                            className="p-2 rounded-lg border border-emerald-200 hover:bg-emerald-50 text-emerald-700"
                            title="Create Project from Quotation"
                          >
                            <FolderPlus size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No quotations generated yet. Tap the button above to build your first rate estimate card.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- LIVE INTERACTIVE QUOTATION BUILDING DRAWER --- */}
      {isOpenCreator && (
        <>
          <div 
            onClick={() => setIsOpenCreator(false)}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 transition-opacity animate-fadeIn"
          />

          <div className="fixed inset-y-0 right-0 w-full lg:w-[650px] bg-white z-50 shadow-2xl border-l border-slate-200 flex flex-col transform transition-transform duration-300">
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div className="flex items-center gap-2">
                <Receipt className="text-[#1E3A8A]" size={18} />
                <div>
                  <h3 className="font-display font-black text-slate-900 text-sm">Line-Item Quotation Creator</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Generate formal PDF-ready quotes with precise breakdown subtotals.</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpenCreator(false)}
                className="p-1 px-2 text-xs border border-slate-200 rounded hover:bg-white text-slate-500"
              >
                ✕
              </button>
            </div>

            {/* Scrollable building workspace form */}
            <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
              {error && (
                <div className="p-3 bg-red-50 text-red-650 rounded-lg text-xs font-bold border border-red-100">
                  {error}
                </div>
              )}

              {/* Group 1: Identity mapping */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-4">
                <span className="text-[10px] font-extrabold text-[#1E3A8A] uppercase block tracking-wider">
                  1. Client Assignment &amp; Project Description
                </span>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                      Client Profile *
                    </label>
                    <select
                      required
                      value={selectedClientId}
                      onChange={(e) => setSelectedClientId(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg py-2 px-2 text-xs font-semibold outline-none cursor-pointer"
                    >
                      <option value="">-- Choose Target Client --</option>
                      {clients.map(c => (
                        <option key={c.id} value={c.id}>{c.fullName} ({c.companyName || "Private House"})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                      Global Project Scope Header *
                    </label>
                    <input
                      type="text"
                      required
                      value={projectScope}
                      onChange={(e) => setProjectScope(e.target.value)}
                      placeholder="e.g. Master Bedroom veneer cupboards & sliding doors"
                      className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-xs font-semibold outline-none focus:border-[#1E3A8A]"
                    />
                  </div>
                </div>
              </div>

              {/* Group 2: Dynamic list of items */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-extrabold text-slate-800 uppercase tracking-wider">
                    2. Dynamic Itemized Billing breakdown rows
                  </span>
                  <button
                    type="button"
                    onClick={addLineItem}
                    className="text-[10px] font-bold text-[#1E3A8A] hover:bg-slate-50 border border-[#1E3A8A]/30 py-1 px-2.5 rounded flex items-center gap-1 transition-all"
                  >
                    <Plus size={10} />
                    <span>Add breakdown item</span>
                  </button>
                </div>

                {/* Rows Grid */}
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {items.map((itm, index) => (
                    <div 
                      key={index}
                      className="flex flex-col sm:flex-row items-stretch gap-2.5 p-3.5 bg-slate-50 border border-slate-200 rounded-lg relative"
                    >
                      {/* Description input */}
                      <div className="flex-1">
                        <input
                          type="text"
                          required
                          value={itm.description}
                          onChange={(e) => updateLineItem(index, "description", e.target.value)}
                          placeholder="e.g. 19mm Commercial grade wood wardrobes with high-gloss laminate"
                          className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs font-medium outline-none"
                        />
                      </div>

                      {/* Numeric values */}
                      <div className="w-20">
                        <input
                          type="number"
                          required
                          value={itm.quantity}
                          min={1}
                          onChange={(e) => updateLineItem(index, "quantity", e.target.value)}
                          placeholder="Qty"
                          className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-2 text-xs font-semibold outline-none text-center"
                          title="Quantity"
                        />
                      </div>

                      <div className="w-32">
                        <input
                          type="number"
                          required
                          value={itm.rate}
                          min={0}
                          onChange={(e) => updateLineItem(index, "rate", e.target.value)}
                          placeholder="Rate ₹"
                          className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs font-bold outline-none text-right"
                          title="Rate (per Unit)"
                        />
                      </div>

                      {/* Line total estimation */}
                      <div className="w-24 flex items-center justify-between text-right pl-2 shrink-0">
                        <span className="font-mono text-xs text-slate-800 font-bold block w-full text-right pr-2">
                          ₹{((itm.quantity || 1) * (itm.rate || 0)).toLocaleString()}
                        </span>

                        <button
                          type="button"
                          onClick={() => removeLineItem(index)}
                          className="text-slate-400 hover:text-rose-600 p-1"
                          title="Remove item"
                        >
                          <Trash size={12} />
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              </div>

              {/* Group 3: Taxation details */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-150">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">
                    GST Tax rate (%)
                  </label>
                  <input
                    type="number"
                    value={taxPercent}
                    onChange={(e) => setTaxPercent(Number(e.target.value) || 0)}
                    className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs font-bold text-slate-700 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">
                    Special discount value (₹ Deducted)
                  </label>
                  <input
                    type="number"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(Number(e.target.value) || 0)}
                    className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs font-black text-slate-700 outline-none"
                  />
                </div>
              </div>

              {/* Calculations Total Panel */}
              <div className="bg-[#FAF9F6] border border-amber-500/20 p-5 rounded-xl space-y-2.5 text-xs">
                <div className="flex justify-between items-center text-slate-550">
                  <span>Cumulative Sub-Total:</span>
                  <span className="font-mono font-bold text-slate-800">
                    ₹{subTotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-550">
                  <span>Tax calculated amount ({taxPercent}%):</span>
                  <span className="font-mono font-bold text-slate-800">
                    + ₹{taxAmount.toLocaleString()}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between items-center text-rose-700">
                    <span>Loyalty Discount subtracted values:</span>
                    <span className="font-mono font-bold">
                      - ₹{discountAmount.toLocaleString()}
                    </span>
                  </div>
                )}
                <div className="border-t border-slate-200 pt-3 flex justify-between items-center text-[#1E3A8A] font-extrabold text-sm uppercase">
                  <span>Grand Estimation Aggregate Total:</span>
                  <span className="font-mono font-black text-lg text-emerald-700">
                    ₹{grandTotal.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Actions submit */}
              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsOpenCreator(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold"
                >
                  Clear &amp; Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 bg-[#1e3a8a] hover:bg-blue-800 text-white rounded-lg text-xs font-black transition-all"
                >
                  {submitting ? "Compiling documents..." : "Approve &amp; Send Estimate"}
                </button>
              </div>

            </form>
          </div>
        </>
      )}

    </div>
  );
}
