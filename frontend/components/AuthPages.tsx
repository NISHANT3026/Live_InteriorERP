import React, { useState } from "react";
import {
  Lock,
  Mail,
  Building,
  Phone,
  User,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { api } from "../lib/api";

interface AuthPagesProps {
  onLoginSuccess: (user: any) => void;
  onSignupSuccess: (user: any) => void;
  activeScreen: "login" | "signup";
  setActiveScreen: (screen: "login" | "signup") => void;
  onBackToLanding: () => void;
}

type SignupForm = {
  fullName: string;
  companyName: string;
  businessEmail: string;
  mobileNumber: string;
  password: string;
  confirmPassword: string;
  termsAccepted: boolean;
};

const initialSignupForm: SignupForm = {
  fullName: "",
  companyName: "",
  businessEmail: "",
  mobileNumber: "",
  password: "",
  confirmPassword: "",
  termsAccepted: false,
};

export default function AuthPages({
  onLoginSuccess,
  onSignupSuccess,
  activeScreen,
  setActiveScreen,
  onBackToLanding,
}: AuthPagesProps) {
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [signupForm, setSignupForm] = useState<SignupForm>(initialSignupForm);
  const [signupError, setSignupError] = useState("");
  const [signupInfo, setSignupInfo] = useState("");
  const [signupLoading, setSignupLoading] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!loginEmail || !loginPassword) {
      setLoginError("Please enter your login email and password");
      return;
    }

    setLoginLoading(true);
    setLoginError("");

    try {
      const data = await api.login({
        businessEmail: loginEmail,
        password: loginPassword,
      });

      onLoginSuccess(data);
    } catch (e: any) {
      setLoginError(
        e?.status === 401
          ? "Invalid email or password."
          : e?.message ||
              "Backend server is not running. Start backend on http://localhost:3001."
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const {
      fullName,
      companyName,
      businessEmail,
      mobileNumber,
      password,
      confirmPassword,
      termsAccepted,
    } = signupForm;

    if (!fullName || !companyName || !businessEmail || !password || !confirmPassword) {
      setSignupError("Please fill in all mandatory fields");
      return;
    }

    if (password !== confirmPassword) {
      setSignupError("Passwords do not match");
      return;
    }

    if (!termsAccepted) {
      setSignupError("Please read and accept the workspace compliance guidelines");
      return;
    }

    setSignupLoading(true);
    setSignupError("");

    try {
      const data = await api.signup({
        fullName,
        companyName,
        businessEmail,
        mobileNumber,
        password,
      });

      setSignupInfo(data?.message || "Your account is pending administrator approval.");
      onSignupSuccess(data);
      setSignupForm(initialSignupForm);
    } catch (e: any) {
      setSignupError(
        e?.message ||
          "Backend server is not running. Start backend on http://localhost:3001."
      );
    } finally {
      setSignupLoading(false);
    }
  };

  const updateSignupField = <K extends keyof SignupForm>(
    field: K,
    value: SignupForm[K]
  ) => {
    setSignupForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const switchToLogin = () => {
    setActiveScreen("login");
    setLoginError("");
    setSignupError("");
    setSignupInfo("");
  };

  const switchToSignup = () => {
    setActiveScreen("signup");
    setLoginError("");
    setSignupError("");
    setSignupInfo("");
  };

  const loginTabClass =
    activeScreen === "login"
      ? "bg-white text-[#1E3A8A] border-b-2 border-[#1E3A8A]"
      : "text-slate-500 hover:text-slate-800";

  const signupTabClass =
    activeScreen === "signup"
      ? "bg-white text-[#1E3A8A] border-b-2 border-[#1E3A8A]"
      : "text-slate-500 hover:text-slate-800";

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans selection:bg-amber-400">
      <div className="w-full md:w-5/12 bg-[#0F172A] text-white p-12 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-900/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-92 h-92 bg-amber-500/10 rounded-full blur-2xl" />

        <div
          onClick={onBackToLanding}
          className="flex items-center gap-3 cursor-pointer group z-10 self-start"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-slate-900 font-extrabold group-hover:bg-[#1E3A8A] group-hover:text-white transition-colors duration-200 shadow-md">
            iE
          </div>
          <div>
            <h1 className="text-xl font-display font-black tracking-tight text-white group-hover:text-amber-400 transition-colors">
              InteriorERP
            </h1>
            <p className="text-[9px] font-bold tracking-widest text-[#F4B400] uppercase">
              Design &amp; Build Space
            </p>
          </div>
        </div>

        <div className="my-12 z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-800 text-[9px] font-bold tracking-widest text-amber-400 uppercase">
            <ShieldCheck size={10} className="text-amber-400" />
            <span>ISO 27001 Secure Container</span>
          </div>

          <h2 className="font-display font-black text-2xl sm:text-4xl leading-tight">
            The Digital Spine for High-End Construction &amp; Bespoke Design Teams.
          </h2>

          <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-md">
            Streamline civil construction workflows, configure luxurious interior
            quotations, track site attendance, and monitor dynamic billing aging
            records directly.
          </p>

          <div className="pt-4 space-y-1">
            <p className="text-xs font-bold text-amber-400">Demo Admin</p>
            <p className="text-[10px] text-slate-400 inline-block leading-relaxed">
              Use{" "}
              <span className="text-amber-300 font-semibold">
                admin@interiorerp.com
              </span>{" "}
              with password{" "}
              <span className="text-amber-300 font-semibold">Admin@12345</span>{" "}
              after seeding the database.
            </p>
          </div>
        </div>

        <div className="z-10 text-[10px] text-slate-500 flex justify-between items-center border-t border-slate-800 pt-6">
          <span>Enterprise Version 2.4.1</span>
          <span>© 2026 Autrob Technologies Private Limited</span>
        </div>
      </div>

      <div className="flex-1 bg-slate-50 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden transform duration-200">
          <div className="flex border-b border-slate-100 bg-slate-50">
            <button
              type="button"
              onClick={switchToLogin}
              className={`flex-1 text-center py-4 text-xs font-bold transition-colors ${loginTabClass}`}
            >
              Sign In To System
            </button>

            <button
              type="button"
              onClick={switchToSignup}
              className={`flex-1 text-center py-4 text-xs font-bold transition-colors ${signupTabClass}`}
            >
              Create Corporate Workspace
            </button>
          </div>

          <div className="p-8">
            {activeScreen === "login" ? (
              <form onSubmit={handleLoginSubmit} className="space-y-6">
                <div>
                  <h3 className="font-display font-black text-xl text-slate-900">
                    Welcome Back
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Sign in with your business email and workspace password.
                  </p>
                </div>

                {loginError && (
                  <div className="p-3 bg-red-50 text-red-600 rounded-lg text-xs font-bold border border-red-100">
                    {loginError}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-widest mb-1.5">
                      Business Email address
                    </label>
                    <div className="relative">
                      <Mail
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="admin@interiorerp.com"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 pl-9 pr-4 text-xs font-medium text-slate-800 outline-none focus:border-[#1E3A8A] focus:bg-white transition-all focus:ring-1 focus:ring-blue-900"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-widest">
                        Workspace Password
                      </label>
                      <a
                        href="/forgot-password"
                        className="text-[10px] text-amber-600 hover:underline"
                      >
                        Forgot Password?
                      </a>
                    </div>
                    <div className="relative">
                      <Lock
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2.5 pl-9 pr-4 text-xs font-medium text-slate-800 outline-none focus:border-[#1E3A8A] focus:bg-white transition-all focus:ring-1 focus:ring-blue-900"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="remember"
                    checked={true}
                    readOnly
                    className="rounded border-slate-300 text-[#1E3A8A] focus:ring-[#1E3A8A] h-3.5 w-3.5"
                  />
                  <label
                    htmlFor="remember"
                    className="text-[11px] text-slate-600 ml-2 font-medium"
                  >
                    Store login token securely in this browser (Remember Me)
                  </label>
                </div>

                <div className="space-y-3 pt-2">
                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full py-3 bg-[#1E3A8A] hover:bg-blue-800 text-white rounded-lg text-xs font-extrabold transition-all shadow-md shadow-blue-900/15 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {loginLoading ? "Verifying Keys..." : "Access Workspace System"}
                    <ArrowRight size={14} />
                  </button>

                  <p className="rounded-lg bg-amber-50 border border-amber-100 px-3 py-2 text-[10px] font-semibold text-amber-800">
                    Demo Admin: admin@interiorerp.com / Admin@12345
                  </p>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSignupSubmit} className="space-y-5">
                <div>
                  <h3 className="font-display font-black text-xl text-slate-900">
                    Provision ERP Hub
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Request access to a company workspace. Login is enabled only after administrator approval.
                  </p>
                </div>

                {signupError && (
                  <div className="p-3 bg-red-50 text-red-600 rounded-lg text-xs font-bold border border-red-100">
                    {signupError}
                  </div>
                )}
                {signupInfo && (
                  <div className="p-3 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-bold border border-emerald-100">
                    {signupInfo}
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Full Name *
                    </label>
                    <div className="relative">
                      <User
                        size={13}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        required
                        value={signupForm.fullName}
                        onChange={(e) => updateSignupField("fullName", e.target.value)}
                        placeholder="Demo Admin"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-9 pr-3 text-xs font-semibold text-slate-800 outline-none focus:border-[#1E3A8A] focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Corporate/Company Name *
                    </label>
                    <div className="relative">
                      <Building
                        size={13}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        required
                        value={signupForm.companyName}
                        onChange={(e) => updateSignupField("companyName", e.target.value)}
                        placeholder="Autrob Interiors"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-9 pr-3 text-xs font-semibold text-slate-800 outline-none focus:border-[#1E3A8A] focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                        Corporate Email *
                      </label>
                      <div className="relative">
                        <Mail
                          size={13}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                          type="email"
                          required
                          value={signupForm.businessEmail}
                          onChange={(e) =>
                            updateSignupField("businessEmail", e.target.value)
                          }
                          placeholder="admin@interiorerp.com"
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-9 pr-3 text-xs font-semibold text-slate-800 outline-none focus:border-[#1E3A8A] focus:bg-white transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                        Mobile Number
                      </label>
                      <div className="relative">
                        <Phone
                          size={13}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                          type="text"
                          value={signupForm.mobileNumber}
                          onChange={(e) =>
                            updateSignupField("mobileNumber", e.target.value)
                          }
                          placeholder="+91 99999 88888"
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-9 pr-3 text-xs font-semibold text-slate-800 outline-none focus:border-[#1E3A8A] focus:bg-white transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                        Password *
                      </label>
                      <div className="relative">
                        <Lock
                          size={13}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                          type="password"
                          required
                          value={signupForm.password}
                          onChange={(e) => updateSignupField("password", e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-9 pr-3 text-xs font-semibold text-slate-800 outline-none focus:border-[#1E3A8A] focus:bg-white transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                        Confirm *
                      </label>
                      <div className="relative">
                        <Lock
                          size={13}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                          type="password"
                          required
                          value={signupForm.confirmPassword}
                          onChange={(e) =>
                            updateSignupField("confirmPassword", e.target.value)
                          }
                          placeholder="••••••••"
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-9 pr-3 text-xs font-semibold text-slate-800 outline-none focus:border-[#1E3A8A] focus:bg-white transition-all"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-start">
                  <input
                    type="checkbox"
                    id="terms"
                    checked={signupForm.termsAccepted}
                    onChange={(e) =>
                      updateSignupField("termsAccepted", e.target.checked)
                    }
                    className="rounded border-slate-300 text-[#1E3A8A] focus:ring-[#1E3A8A] h-3.5 w-3.5 mt-0.5"
                  />
                  <label
                    htmlFor="terms"
                    className="text-[10px] text-slate-500 ml-2 leading-relaxed"
                  >
                    I represent that my company complies with standard building
                    construction data privacy norms, and accept all regional tax setup
                    liabilities.
                  </label>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={signupLoading}
                    className="w-full py-3 bg-[#1E3A8A] hover:bg-blue-800 text-white rounded-lg text-xs font-extrabold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {signupLoading
                      ? "Submitting Access Request..."
                      : "Request Administrator Approval"}
                    <ArrowRight size={14} />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
