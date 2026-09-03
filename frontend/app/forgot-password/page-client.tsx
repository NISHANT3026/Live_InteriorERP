"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Mail } from "lucide-react";
import { api } from "../../lib/api";

export default function ForgotPasswordClient() {
  const router = useRouter();
  const [businessEmail, setBusinessEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const result = await api.forgotPassword({ businessEmail });
      const tokenHelp = result.devResetToken ? ` Local reset token: ${result.devResetToken}` : "";
      setMessage((result.message || "If the account exists, reset instructions will be sent.") + tokenHelp);
    } catch (err: any) {
      setError(err.message || "Could not submit reset request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF9F6] flex items-center justify-center px-6 text-[#0F172A]">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-xl shadow-slate-200/60 p-8 space-y-6">
        <button type="button" onClick={() => router.push("/login")} className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#1E3A8A]">
          <ArrowLeft size={14} /> Back to login
        </button>
        <div>
          <h1 className="font-display text-2xl font-black text-[#1E3A8A]">Reset Password</h1>
          <p className="mt-2 text-sm text-slate-500">Enter your business email and we will start the reset flow.</p>
        </div>
        <label className="block">
          <span className="text-xs font-bold text-slate-600">Business Email</span>
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-3">
            <Mail size={16} className="text-slate-400" />
            <input value={businessEmail} onChange={(e) => setBusinessEmail(e.target.value)} type="email" required className="w-full bg-transparent text-sm outline-none" />
          </div>
        </label>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{error}</p>}
        {message && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">{message}</p>}
        {message.includes("Local reset token:") && (
          <button type="button" onClick={() => router.push("/reset-password")} className="w-full rounded-xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm font-extrabold text-amber-800">
            Continue to Reset Password
          </button>
        )}
        <button disabled={loading} className="w-full rounded-xl bg-[#1E3A8A] px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-blue-900/20 disabled:opacity-60">
          {loading ? "Submitting..." : "Send Reset Request"}
        </button>
      </form>
    </main>
  );
}
