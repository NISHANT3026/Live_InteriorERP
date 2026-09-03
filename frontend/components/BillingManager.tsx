import React, { useState } from "react";
import { Plus, Search, HelpCircle, Receipt, DollarSign, ArrowUpRight, ShieldCheck, CheckCircle2 } from "lucide-react";
import { Invoice, Project, PaymentOption, PaymentMode, InvoiceStatus } from "../types";

interface BillingManagerProps {
  invoices: Invoice[];
  projects: Project[];
  payments: PaymentOption[];
  onCreateInvoice: (invData: any) => Promise<void>;
  onRegisterPayment: (payData: any) => Promise<void>;
  onCreateRazorpayOrder?: (orderData: any) => Promise<any>;
  onVerifyRazorpayPayment?: (verifyData: any) => Promise<void>;
  viewMode?: "invoices" | "payments";
}

export default function BillingManager({ 
  invoices, 
  projects, 
  payments, 
  onCreateInvoice, 
  onRegisterPayment,
  onCreateRazorpayOrder,
  onVerifyRazorpayPayment,
  viewMode = "invoices"
}: BillingManagerProps) {

  const [isOpenAddInvoice, setIsOpenAddInvoice] = useState(false);
  const [isOpenAddPayment, setIsOpenAddPayment] = useState(false);

  // New Invoice form states
  const [projectId, setProjectId] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("2026-06-30");
  const [invError, setInvError] = useState("");
  const [invSubmitting, setInvSubmitting] = useState(false);

  // Register Payment form states
  const [selectedInvoiceId, setSelectedInvoiceId] = useState("");
  const [payAmount, setPayAmount] = useState("");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(PaymentMode.BANK_TRANSFER);
  const [transactionRef, setTransactionRef] = useState("");
  const [payError, setPayError] = useState("");
  const [paySubmitting, setPaySubmitting] = useState(false);
  const [razorpayLoadingId, setRazorpayLoadingId] = useState("");

  const loadRazorpayScript = () =>
    new Promise<boolean>((resolve) => {
      if (typeof window === "undefined") return resolve(false);
      if ((window as any).Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId || !amount) {
      setInvError("Target construction project and invoice amount values are required");
      return;
    }
    setInvError("");
    setInvSubmitting(true);
    try {
      await onCreateInvoice({
        projectId,
        amount: Number(amount),
        dueDate
      });
      setProjectId("");
      setAmount("");
      setIsOpenAddInvoice(false);
    } catch (e: any) {
      setInvError(e.message || "Failed to create invoice");
    } finally {
      setInvSubmitting(false);
    }
  };

  const handleRegisterPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoiceId || !payAmount) {
      setPayError("Select an Invoice and enter payment amount");
      return;
    }

    const parentInvoice = invoices.find(i => i.id === selectedInvoiceId);
    if (parentInvoice && Number(payAmount) > parentInvoice.pendingAmount) {
      setPayError(`Payment cannot exceed invoice outstanding balance of ₹${parentInvoice.pendingAmount}`);
      return;
    }

    setPayError("");
    setPaySubmitting(true);
    try {
      await onRegisterPayment({
        invoiceId: selectedInvoiceId,
        amount: Number(payAmount),
        paymentMode,
        transactionRef,
        paymentDate: new Date().toISOString().split('T')[0]
      });
      setSelectedInvoiceId("");
      setPayAmount("");
      setTransactionRef("");
      setIsOpenAddPayment(false);
    } catch (e: any) {
      setPayError(e.message || "Failed to record transaction receipt");
    } finally {
      setPaySubmitting(false);
    }
  };

  const getStatusColor = (status: InvoiceStatus) => {
    switch (status) {
      case InvoiceStatus.PAID: return "bg-emerald-50 text-emerald-800 border-emerald-150";
      case InvoiceStatus.PARTIALLY_PAID: return "bg-blue-50 text-blue-800 border-blue-150";
      default: return "bg-amber-50 text-[#F4B400] border border-amber-100";
    }
  };

  const handleRazorpayPay = async (invoice: Invoice) => {
    if (!onCreateRazorpayOrder || !onVerifyRazorpayPayment) return;
    setPayError("");
    setRazorpayLoadingId(invoice.id);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) throw new Error("Razorpay Checkout script could not be loaded");
      const order = await onCreateRazorpayOrder({ invoiceId: invoice.id, amount: invoice.pendingAmount || invoice.amount });
      const checkout = new (window as any).Razorpay({
        key: order.key,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "InteriorERP",
        description: `Invoice ${invoice.invoiceNumber}`,
        order_id: order.orderId,
        handler: async (response: any) => {
          await onVerifyRazorpayPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature
          });
        },
        modal: {
          ondismiss: () => setRazorpayLoadingId("")
        }
      });
      checkout.open();
    } catch (e: any) {
      setPayError(e.message || "Razorpay payment could not be started");
    } finally {
      setRazorpayLoadingId("");
    }
  };

  return (
    <div className="space-y-8">
      {/* Overview Billing Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-black text-slate-900 tracking-tight">
            {viewMode === "payments" ? "Payments" : "Accounts &amp; Client Invoices"}
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-none">
            {viewMode === "payments"
              ? "Register receipts, reconcile invoice balances, and review collection history."
              : "Spawn customer invoices, register payments, and track dynamic aging schedules."}
          </p>
        </div>

        <div className="flex gap-2 text-xs">
          <button
            onClick={() => setIsOpenAddInvoice(true)}
            className="px-4 py-2 border border-[#1E3A8A] text-[#1E3A8A] hover:bg-slate-50 font-bold rounded-lg transition-colors"
          >
            Create New Invoice
          </button>
          <button
            onClick={() => setIsOpenAddPayment(true)}
            className="px-4 py-2 bg-[#1E3A8A] text-white hover:bg-blue-800 font-extrabold rounded-lg shadow"
          >
            Receive Client Payment
          </button>
        </div>
      </div>

      {/* Main Grid: Left is Invoice Table, Right is Payments Log */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Invoice Table */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
            Customer Invoices Directory
          </span>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[9px] bg-slate-50">
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Project Name</th>
                  <th className="py-3 px-4 text-right">Total Billing</th>
                  <th className="py-3 px-4 text-right">Paid Amount</th>
                  <th className="py-3 px-4 text-right">Outstanding Balance</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Online Pay</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                {invoices.length > 0 ? (
                  invoices.map(inv => (
                    <tr key={inv.id} className="hover:bg-slate-50/50">
                      <td className="py-3.5 px-4">
                        <span className="font-mono text-slate-900 font-bold block">{inv.invoiceNumber}</span>
                        <span className="text-[9px] text-slate-400">Due: {inv.dueDate}</span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 max-w-xs truncate">{inv.projectName}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-950">₹{(inv.amount || 0).toLocaleString()}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-emerald-700">₹{(inv.paidAmount || 0).toLocaleString()}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-rose-700 font-bold">₹{(inv.pendingAmount || 0).toLocaleString()}</td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase border ${getStatusColor(inv.status)}`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {inv.status !== InvoiceStatus.PAID && (
                          <button
                            type="button"
                            onClick={() => handleRazorpayPay(inv)}
                            disabled={!onCreateRazorpayOrder || razorpayLoadingId === inv.id}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[10px] font-black disabled:opacity-50"
                          >
                            {razorpayLoadingId === inv.id ? "Starting..." : "Pay Now"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      No invoices found. Generate a customer invoice first.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 1 Column: Transaction Log of receipts */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
            Payment Receipts Ledger
          </span>
          {payError && (
            <div className="p-2.5 bg-red-50 text-red-650 rounded-lg text-xs font-bold border border-red-100">
              {payError}
            </div>
          )}

          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
            {payments.length > 0 ? (
              payments.map(pay => (
                <div key={pay.id} className="p-3.5 bg-slate-50 border border-slate-150 rounded-xl space-y-2 text-xs">
                  <div className="flex justify-between items-center text-slate-500">
                    <span className="font-mono text-[10px]">{pay.transactionRef || "TXN82348"}</span>
                    <span>{pay.paymentDate}</span>
                  </div>

                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-extrabold text-slate-800 leading-none">
                        Cleared for {pay.invoiceNumber || "INV-001"}
                      </h4>
                      <span className="text-[9px] text-slate-400 mt-1 uppercase font-bold tracking-wide block">
                        via {pay.paymentMethod || pay.paymentMode} / {pay.paymentStatus || pay.status}
                      </span>
                    </div>

                    <span className="font-mono font-black text-emerald-700">
                      + ₹{pay.amount.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="border border-dashed border-slate-200 p-8 text-center rounded-xl bg-slate-50/50">
                <p className="text-[10px] text-slate-400">No payment records logged in ledger yet.</p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* --- ADD NEW CUSTOMER INVOICE MODAL --- */}
      {isOpenAddInvoice && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-sm overflow-hidden animate-fadeIn">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="font-display font-black text-slate-900 text-sm">Spawn Customer Invoice</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Generates and appends a pending invoice bill in directory.</p>
              </div>
              <button onClick={() => setIsOpenAddInvoice(false)} className="text-xs">✕</button>
            </div>

            <form onSubmit={handleCreateInvoice} className="p-6 space-y-4">
              {invError && (
                <div className="p-2.5 bg-red-50 text-red-650 rounded-lg text-xs font-bold border border-red-100">
                  {invError}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                  Target Construction Project *
                </label>
                <select
                  required
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-2 text-xs font-semibold outline-none cursor-pointer"
                >
                  <option value="">-- Choose ongoing project --</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                  Billing Value amount (₹ INR) *
                </label>
                <input
                  type="number"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 35000"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-semibold text-slate-850 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                  Invoice Payment Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-2 text-xs font-bold text-slate-800 outline-none"
                />
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsOpenAddInvoice(false)}
                  className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold animate-pulse"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={invSubmitting}
                  className="flex-1 py-2 bg-[#1E3A8A] hover:bg-blue-800 text-white rounded-lg text-xs font-extrabold"
                >
                  {invSubmitting ? "Drafting..." : "Generate Bill"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- RECELVE PAYMENT OPTION SLIDEOVER MODAL --- */}
      {isOpenAddPayment && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-sm overflow-hidden animate-fadeIn">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="font-display font-black text-slate-900 text-sm">Register Payment Receipt</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Dynamically recalculates bill outstanding balance &amp; updates statuses.</p>
              </div>
              <button onClick={() => setIsOpenAddPayment(false)} className="text-xs">✕</button>
            </div>

            <form onSubmit={handleRegisterPaymentSubmit} className="p-6 space-y-4">
              {payError && (
                <div className="p-2.5 bg-red-50 text-red-650 rounded-lg text-xs font-bold border border-red-100">
                  {payError}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                  Assigned Pending Invoice *
                </label>
                <select
                  required
                  value={selectedInvoiceId}
                  onChange={(e) => setSelectedInvoiceId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-2 text-xs font-semibold outline-none cursor-pointer text-slate-800"
                >
                  <option value="">-- Choose outstanding bill --</option>
                  {invoices.filter(i => i.status !== InvoiceStatus.PAID).map(inv => (
                    <option key={inv.id} value={inv.id}>
                      {inv.invoiceNumber} - {inv.projectName} (Pending: ₹{inv.pendingAmount.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                  Collected payment (₹ INR) *
                </label>
                <input
                  type="number"
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder="e.g. 15000"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-bold outline-none text-slate-950"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                  Payment Mode
                </label>
                <select
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-2 text-xs font-semibold outline-none"
                >
                  <option value={PaymentMode.BANK_TRANSFER}>Bank Transfer (NEFT/IMPS)</option>
                  <option value={PaymentMode.UPI}>UPI (Google Pay/PhonePe)</option>
                  <option value={PaymentMode.ONLINE}>Razorpay / Card Link</option>
                  <option value={PaymentMode.CASH}>Cash on Hand</option>
                  <option value={PaymentMode.CHEQUE}>Cheque Book</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                  Transaction reference block ID (Optional)
                </label>
                <input
                  type="text"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  placeholder="e.g. UPI8234857"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-medium outline-none"
                />
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsOpenAddPayment(false)}
                  className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={paySubmitting}
                  className="flex-1 py-2 bg-[#1e3a8a] text-white hover:bg-blue-800 rounded-lg text-xs font-black"
                >
                  {paySubmitting ? "Syncing..." : "Record collected payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
