export default function AccessDeniedPage() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-6 text-[#0F172A]">
      <section className="max-w-lg rounded-2xl border border-amber-200 bg-white p-8 shadow-xl shadow-slate-200/70">
        <p className="text-[10px] font-black uppercase tracking-widest text-[#F4B400]">Access Denied</p>
        <h1 className="mt-3 font-display text-3xl font-black text-[#1E3A8A]">You do not have permission</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Your current role cannot access this InteriorERP module. Ask your company admin to update your role if this looks incorrect.
        </p>
        <a href="/dashboard" className="mt-6 inline-flex rounded-xl bg-[#1E3A8A] px-5 py-3 text-xs font-extrabold text-white shadow-lg shadow-blue-900/20">
          Return to Dashboard
        </a>
      </section>
    </main>
  );
}
