import React from "react";
import { 
  Sparkles, ShieldCheck, ArrowRight, TrendingUp, HandCoins, HardHat, Layers, Star 
} from "lucide-react";

interface LandingPageProps {
  onGetStarted: () => void;
  onSeeDemo: () => void;
}

export default function LandingPage({ onGetStarted, onSeeDemo }: LandingPageProps) {
  return (
    <div className="bg-[#FAF9F6] text-[#0F172A] font-sans min-h-screen selection:bg-amber-400 selection:text-slate-900">
      {/* Header / Navbar */}
      <nav className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between sticky top-0 bg-[#FAF9F6]/90 backdrop-blur-md z-50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#1E3A8A] flex items-center justify-center text-white font-extrabold shadow-lg shadow-blue-900/15">
            iE
          </div>
          <div>
            <h1 className="font-display font-black text-xl tracking-tight text-[#1E3A8A]">
              InteriorERP
            </h1>
            <p className="text-[9px] font-bold tracking-widest text-[#F4B400] uppercase">
              Design &amp; Build SaaS
            </p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-600">
          <a href="#features" className="hover:text-[#1E3A8A] transition-colors">Key Capability</a>
          <a href="#stats" className="hover:text-[#1E3A8A] transition-colors">Trust Scale</a>
          <a href="#builder" className="hover:text-[#1E3A8A] transition-colors">Modules</a>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={onSeeDemo}
            className="px-4 py-2 text-xs font-bold text-slate-700 hover:text-[#1E3A8A] transition-colors"
          >
            Access Demo Environment
          </button>
          <button 
            onClick={onGetStarted}
            className="px-5 py-2.5 bg-[#1E3A8A] hover:bg-blue-850 text-white rounded-xl text-xs font-extrabold transition-all shadow-md shadow-blue-900/20 active:scale-95 duration-100"
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-24 grid md:grid-cols-2 gap-12 items-center">
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#1E3A8A]/5 border border-[#1E3A8A]/10 rounded-full text-[10px] font-bold text-[#1E3A8A] uppercase tracking-wider">
            <Sparkles size={11} className="text-[#F4B400]" />
            <span>Next-Gen Enterprise ERP/CRM Platform</span>
          </div>

          <h1 className="font-display font-black text-4xl sm:text-5xl lg:text-6xl text-[#0F172A] leading-tight text-balance">
            Where Structural Rigor Meets <span className="bg-gradient-to-r from-[#1E3A8A] to-[#F4B400] bg-clip-text text-transparent">Aesthetic Perfection</span>
          </h1>

          <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-normal">
            The premium all-in-one ERP &amp; pipeline CRM built specifically for interior designers, architects, site contractors, and civil engineers. Consolidate client acquisition, lineitem quotation builders, task execution calendars, automated client invoicing, and daily labour attendance schedules.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch gap-4 pt-4">
            <button
              onClick={onGetStarted}
              className="px-8 py-4 bg-[#1E3A8A] hover:bg-blue-800 text-white rounded-xl text-sm font-extrabold transition-all shadow-xl shadow-blue-900/30 flex items-center justify-center gap-2"
            >
              <span>Initialize Workspace</span>
              <ArrowRight size={16} />
            </button>
            <button
              onClick={onSeeDemo}
              className="px-8 py-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <span>Instant Guest Login</span>
            </button>
          </div>
        </div>

        {/* Visual Showcase (Our Generated Image!) */}
        <div className="relative">
          <div className="absolute -inset-1 bg-gradient-to-tr from-[#F4B400] to-[#1E3A8A] rounded-[24px] blur-xl opacity-20 animate-pulse"></div>
          <div className="relative bg-white p-2.5 rounded-[24px] shadow-2xl border border-slate-100 overflow-hidden group">
            <img
              src="/src/assets/images/luxury_interior_1781074252068.png"
              alt="Luxury Interior ERP render"
              className="w-full h-[400px] object-cover rounded-[16px] transform duration-700 hover:scale-[1.02]"
              referrerPolicy="no-referrer"
            />
            {/* Overlay indicators matching premium engineering aesthetic */}
            <div className="absolute bottom-6 left-6 right-6 bg-slate-900/80 backdrop-blur-md p-4 rounded-xl border border-slate-700 text-white flex justify-between items-center">
              <div>
                <span className="text-[9px] font-bold tracking-widest text-[#F4B400] uppercase block">
                  Featured Layout
                </span>
                <span className="text-xs font-bold font-display block mt-0.5">
                  Burmese Teak &amp; Concrete Home Suite
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-300 block font-semibold">Project Cost</span>
                <span className="text-xs font-extrabold text-[#F4B400] block mt-0.5">₹71,70,000</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Scale Section */}
      <section id="stats" className="bg-[#0F172A] text-white py-16 px-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-900/10 rounded-full blur-3xl"></div>
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 relative z-10 text-center">
          <div className="space-y-2">
            <p className="text-3xl sm:text-4xl font-extrabold text-[#F4B400]">5K+</p>
            <p className="text-xs text-slate-400 font-bold tracking-wider uppercase">Verified Contactors</p>
          </div>
          <div className="space-y-2 border-l border-slate-800">
            <p className="text-3xl sm:text-4xl font-extrabold text-white">₹50 Cr+</p>
            <p className="text-xs text-slate-400 font-bold tracking-wider uppercase">Project Value Managed</p>
          </div>
          <div className="space-y-2 border-l border-slate-800">
            <p className="text-3xl sm:text-4xl font-extrabold text-[#F4B400]">98%</p>
            <p className="text-xs text-slate-400 font-bold tracking-wider uppercase">Business Saved Time</p>
          </div>
          <div className="space-y-2 border-l border-slate-800">
            <p className="text-3xl sm:text-4xl font-extrabold text-white">4.8 ★</p>
            <p className="text-xs text-slate-400 font-bold tracking-wider uppercase">Client Satisfaction Rating</p>
          </div>
        </div>
      </section>

      {/* Key Feature Cards Grid */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-24">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <span className="text-xs font-extrabold text-[#F4B400] uppercase tracking-widest bg-yellow-500/10 px-3 py-1 rounded-full">
            Key capabilities
          </span>
          <h2 className="font-display font-black text-3xl sm:text-4xl text-[#0F172A]">
            Architected for Construction &amp; Modern Design Workflows
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm">
            Tired of managing billings in Excel, leads in WhatsApp, and site tasks on scraps of paper? InteriorERP consolidates everything.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Card 1: Lead Pipeline */}
          <div className="bg-white p-8 rounded-[20px] shadow-lg border border-slate-100 hover:shadow-xl transition-all duration-300 relative group">
            <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-600 mb-6 group-hover:scale-110 duration-200">
              <Star size={20} fill="currentColor" />
            </div>
            <h3 className="font-display font-extrabold text-lg text-slate-900 mb-2">Lead Pipeline CRM</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Visualize sales pipelines. Sort by New, Contacted, Site Visit, and Won cards. Input customer preferences, property area measurements, and follow-ups.
            </p>
          </div>

          {/* Card 2: Smart Quotation Builder */}
          <div className="bg-white p-8 rounded-[20px] shadow-lg border border-slate-100 hover:shadow-xl transition-all duration-300 relative group">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-[#1E3A8A] mb-6 group-hover:scale-110 duration-200">
              <Layers size={20} />
            </div>
            <h3 className="font-display font-extrabold text-lg text-slate-900 mb-2">Quotation Generator</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Build itemized estimates with subheadings for Civil, Woodwork, electrical, and finishing rates. Configure dynamic Indian GST parameters of 18%.
            </p>
          </div>

          {/* Card 3: Task Execution Calendar */}
          <div className="bg-white p-8 rounded-[20px] shadow-lg border border-slate-100 hover:shadow-xl transition-all duration-300 relative group">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-[#F4B400] mb-6 group-hover:scale-110 duration-200">
              <TrendingUp size={20} />
            </div>
            <h3 className="font-display font-extrabold text-lg text-slate-900 mb-2">Schedules &amp; Work Progress</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Assign daily floor goals to supervisors. Control tile alignments, material deliveries, electrical wiring inspections etc with priority trackers.
            </p>
          </div>

          {/* Card 4: Billing & Automatic Payment Updates */}
          <div className="bg-white p-8 rounded-[20px] shadow-lg border border-slate-100 hover:shadow-xl transition-all duration-300 relative group">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 mb-6 group-hover:scale-110 duration-200">
              <HandCoins size={20} />
            </div>
            <h3 className="font-display font-extrabold text-lg text-slate-900 mb-2">Automated Billing &amp; Aging</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Log payments against invoices. Receive partial payments and witness dynamic calculation engines automatically update invoice pending balances.
            </p>
          </div>

          {/* Card 5: Labour & Site Attendance logs */}
          <div className="bg-white p-8 rounded-[20px] shadow-lg border border-slate-100 hover:shadow-xl transition-all duration-300 relative group">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-600 mb-6 group-hover:scale-110 duration-200">
              <HardHat size={20} />
            </div>
            <h3 className="font-display font-extrabold text-lg text-slate-900 mb-2">Labour Productivity Directory</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              List staff and on-contract carpenters, painters, plumbers, and bricklayers. Mark daily attendance records with clear remarks.
            </p>
          </div>

          {/* Card 6: Architectural Layout Storage */}
          <div className="bg-white p-8 rounded-[20px] shadow-lg border border-slate-100 hover:shadow-xl transition-all duration-300 relative group">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 mb-6 group-hover:scale-110 duration-200">
              <ShieldCheck size={20} />
            </div>
            <h3 className="font-display font-extrabold text-lg text-slate-900 mb-2">Architectural Blueprint Asset Storage</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Upload drawings, elevation sketches, and JPG renderings. Maintain single-source truth accessible online contextually.
            </p>
          </div>
        </div>
      </section>

      {/* Luxury Call-To-Action Section with Dark Theme */}
      <section className="bg-[#101730] text-white py-20 px-6 my-12 scroll-my-12">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-amber-400">
            Ready to Streamline Your Design Workspace?
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-2xl mx-auto">
            Take full command of raw construction margins, client acquisition pipelines, and invoice updates. Begin your 14-day free trial now or explore our ready-to-test playground environment instantly.
          </p>
          <div className="pt-4 flex flex-wrap justify-center gap-4">
            <button
              onClick={onGetStarted}
              className="px-8 py-3 bg-[#F4B400] text-[#0F172A] font-extrabold hover:bg-amber-400 rounded-lg text-xs"
            >
              Configure Enterprise Hub
            </button>
            <button
              onClick={onSeeDemo}
              className="px-8 py-3 bg-slate-800 text-slate-100 hover:bg-slate-700 rounded-lg text-xs font-semibold"
            >
              Playground Live Access
            </button>
          </div>
        </div>
      </section>

      {/* Clean Premium Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#1E3A8A] flex items-center justify-center text-white font-black text-sm">
              iE
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">InteriorERP Systems</p>
              <p className="text-[10px] text-slate-400">© 2026 InteriorERP. Built for Next-Gen Interior Craft.</p>
            </div>
          </div>
          <div className="flex items-center gap-6 text-xs text-slate-500 font-medium">
            <span>Corporate Security Verified</span>
            <span>Made in Asia-East Project Run</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
