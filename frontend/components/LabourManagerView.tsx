import React, { useEffect, useState } from "react";
import { Plus, Search, Calendar, Heart, ShieldMinus, Sliders, HardHat, FileBadge, CheckSquare, Sparkles } from "lucide-react";
import { Labour, LabourAttendance, LabourStatus } from "../types";

interface LabourManagerViewProps {
  labours: Labour[];
  attendance: LabourAttendance[];
  onAddLabour: (labourData: any) => Promise<void>;
  onMarkAttendance: (attData: any) => Promise<void>;
}

export default function LabourManagerView({ 
  labours, 
  attendance, 
  onAddLabour, 
  onMarkAttendance 
}: LabourManagerViewProps) {
  
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpenAdd, setIsOpenAdd] = useState(false);
  
  // New Labor State
  const [fullName, setFullName] = useState("");
  const [skillType, setSkillType] = useState("Carpenter");
  const [dailyWage, setDailyWage] = useState("");
  const [mobile, setMobile] = useState("");
  const [status, setStatus] = useState<LabourStatus>(LabourStatus.ACTIVE);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Attendance Tracker state
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [remarksState, setRemarksState] = useState<{ [key: string]: string }>({});
  const [localAttendance, setLocalAttendance] = useState<Record<string, boolean>>({});
  const [updatingAttendance, setUpdatingAttendance] = useState<Record<string, boolean>>({});
  const [attendanceError, setAttendanceError] = useState("");

  const attendanceKey = (labourId: string, date = selectedDate) => `${labourId}:${date}`;
  const normalizeDateOnly = (value?: string) => value ? value.slice(0, 10) : "";

  useEffect(() => {
    const next: Record<string, boolean> = {};
    attendance.forEach((record) => {
      next[attendanceKey(record.labourId, normalizeDateOnly(record.date))] = Boolean(record.isPresent);
    });
    setLocalAttendance(next);
    setAttendanceError("");
  }, [attendance, selectedDate]);

  const handleCreateLabour = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !skillType || !dailyWage) {
      setError("Please fill in Name, Skill and Daily Wage fields");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await onAddLabour({
        fullName,
        skillType,
        dailyWage: Number(dailyWage),
        mobile,
        status
      });
      // reset
      setFullName("");
      setDailyWage("");
      setMobile("");
      setIsOpenAdd(false);
    } catch (err: any) {
      setError(err.message || "Failed to catalog workforce details");
    } finally {
      setSubmitting(false);
    }
  };

  const getAttendanceErrorMessage = (err: any) => {
    const message = String(err?.message || "").trim();
    if (message && !/^\d+ issues?$/i.test(message)) return message;
    if (err?.status === 403) return "You do not have permission to update attendance.";
    if (err?.status === 404) return "Labour record not found.";
    if (err?.status === 400) return "Invalid attendance date or attendance value.";
    return "Attendance update failed. Please try again.";
  };

  const toggleTodayAttendance = async (labourId: string, currentPresent: boolean) => {
    const key = attendanceKey(labourId);
    const nextPresent = !Boolean(currentPresent);
    setAttendanceError("");
    setUpdatingAttendance(prev => ({ ...prev, [key]: true }));
    setLocalAttendance(prev => ({ ...prev, [key]: nextPresent }));
    try {
      const remarks = (remarksState[labourId] || "").trim();
      await onMarkAttendance({
        labourId,
        date: selectedDate,
        isPresent: nextPresent,
        status: nextPresent ? "PRESENT" : "ABSENT",
        ...(remarks ? { remarks } : {})
      });
    } catch (err: any) {
      setLocalAttendance(prev => ({ ...prev, [key]: Boolean(currentPresent) }));
      setAttendanceError(getAttendanceErrorMessage(err));
      console.error("Attendance registry failed", err);
    } finally {
      setUpdatingAttendance(prev => ({ ...prev, [key]: false }));
    }
  };

  const handleRemarkChange = (labourId: string, val: string) => {
    setRemarksState(prev => ({ ...prev, [labourId]: val }));
  };

  const getAttendanceState = (labourId: string) => {
    const key = attendanceKey(labourId);
    if (key in localAttendance) return Boolean(localAttendance[key]);
    const record = attendance.find(a => a.labourId === labourId && normalizeDateOnly(a.date) === selectedDate);
    return Boolean(record?.isPresent);
  };

  const filteredLabours = labours.filter(l => 
    l.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.skillType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-black text-slate-900 tracking-tight">Supervisor Site Attendance &amp; Labours</h2>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-none">Catalog contract workers, painters, plumbers, and carpenters. Audit daily presence logs easily.</p>
        </div>

        <button
          onClick={() => setIsOpenAdd(true)}
          className="px-4 py-2 bg-[#1E3A8A] text-white hover:bg-blue-800 rounded-lg text-xs font-extrabold flex items-center gap-1.5 shrink-0 self-start"
        >
          <Plus size={14} />
          <span>Add Contractor Craftsperson</span>
        </button>
      </div>

      {/* Main Grid: Left is Attendance Matrix of today, Right is directory */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: ATTENDANCE ENTRY MATRIX (Extremely functional!) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <span className="text-[10px] font-black text-[#1E3A8A] uppercase tracking-widest block">
                Matrix Presence Logs
              </span>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">Toggle checks against active contract labors to record daily wage liabilities.</p>
            </div>

            <div className="flex items-center gap-2">
              <Calendar size={13} className="text-amber-500" />
              <input
                type="date"
                value={selectedDate ?? ""}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg py-1 px-2.5 text-xs font-bold text-slate-800 outline-none cursor-pointer"
              />
            </div>
          </div>

          {attendanceError && (
            <div className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-[11px] font-bold text-red-700">
              {attendanceError}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[9px] bg-slate-50">
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-4">Skill Capability</th>
                  <th className="py-3 px-4 text-center">Is Present Today?</th>
                  <th className="py-3 px-4">Supervisor Notes / Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                {labours.filter(l => l.status === LabourStatus.ACTIVE).map(l => {
                  const present = getAttendanceState(l.id);
                  const key = attendanceKey(l.id);
                  return (
                    <tr key={l.id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-bold text-slate-900">{l.fullName}</td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-[9px] font-extrabold uppercase text-slate-600">
                          {l.skillType}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <label className="inline-flex items-center cursor-pointer justify-center relative">
                          <input
                            type="checkbox"
                            checked={Boolean(present)}
                            disabled={Boolean(updatingAttendance[key])}
                            onChange={() => toggleTodayAttendance(l.id, present)}
                            className="rounded border-slate-305 text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                          />
                          <span className={`text-[10px] font-extrabold ml-1.5 ${present ? "text-emerald-600" : "text-slate-400"}`}>
                            {present ? "PRESENT" : "ABSENT"}
                          </span>
                        </label>
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={remarksState[l.id] ?? ""}
                          onChange={(e) => handleRemarkChange(l.id, e.target.value)}
                          placeholder="Daily floor goal remarks..."
                          className="bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-800 outline-none py-1 px-2.5 rounded-lg border border-slate-200 focus:border-[#1E3A8A] w-full"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 1 Column: Directory List */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-2">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Workforce Directory profiles</span>
            <div className="relative mt-2">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search labor catalog..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1 pl-7 pr-3 text-[11px] font-semibold text-slate-700 outline-none"
              />
            </div>
          </div>

          <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
            {filteredLabours.map(l => (
              <div key={l.id} className="p-3.5 bg-slate-50 border border-slate-150 rounded-xl space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <h4 className="font-extrabold text-slate-900">{l.fullName}</h4>
                  <span className="font-mono text-slate-800 font-bold bg-[#FAF9F6] border border-amber-500/10 px-2 py-0.5 rounded text-[10px]">
                    ₹{l.dailyWage}/day
                  </span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-450 font-semibold uppercase">
                  <span>{l.skillType}</span>
                  <span>{l.mobile || "No phone logged"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* --- ADD CONTRACT WOODWORK WORKER MODAL --- */}
      {isOpenAdd && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-sm overflow-hidden animate-fadeIn">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="font-display font-black text-slate-900 text-sm">Register Craftsperson</h3>
                <p className="text-[10px] text-slate-451 mt-0.5">Enrolls painter, carpenter or mason records to today's sheets.</p>
              </div>
              <button onClick={() => setIsOpenAdd(false)} className="text-xs">✕</button>
            </div>

            <form onSubmit={handleCreateLabour} className="p-6 space-y-4">
              {error && (
                <div className="p-2.5 bg-red-50 text-red-650 rounded-lg text-xs font-bold border border-red-100">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                  Full Craftsperson Name *
                </label>
              <input
                  type="text"
                  required
                  value={fullName ?? ""}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Ramesh Sharma"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-semibold text-slate-800 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                    Skill Type Category *
                  </label>
                  <select
                    value={skillType ?? "Carpenter"}
                    onChange={(e) => setSkillType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-2 text-xs font-semibold outline-none cursor-pointer text-slate-800"
                  >
                    <option value="Carpenter">Carpenter (Teak &amp; Veneer)</option>
                    <option value="Painter">Painter &amp; Polishing</option>
                    <option value="Plumber">Plumbing Supervisor</option>
                    <option value="Mason">Brickwork Mason</option>
                    <option value="Electrician">Electrical Wiring specialist</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                    Daily Payout Wage (₹/day) *
                  </label>
                  <input
                    type="number"
                    required
                    value={dailyWage ?? ""}
                    onChange={(e) => setDailyWage(e.target.value)}
                    placeholder="e.g. 1200"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-3 text-xs font-semibold text-slate-800 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                  Mobile Number Link
                </label>
                <input
                  type="text"
                  value={mobile ?? ""}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="e.g. +91 98123 45670"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs font-semibold text-slate-800 outline-none"
                />
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsOpenAdd(false)}
                  className="flex-1 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2 bg-[#1E3A8A] text-white hover:bg-blue-800 rounded-lg text-xs font-extrabold animate-pulse"
                >
                  {submitting ? "Writing..." : "Add to Workforce"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
