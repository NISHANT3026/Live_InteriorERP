import React, { useState } from "react";
import { UserRole } from "../types";

type Props = {
  pendingUsers: any[];
  users: any[];
  onApprove: (id: string) => Promise<void>;
  onReject: (id: string, reason: string) => Promise<void>;
  onCreateUser: (data: any) => Promise<void>;
};

const roles = [UserRole.ADMIN, UserRole.STAFF, UserRole.ACCOUNTANT, UserRole.SITE_SUPERVISOR, UserRole.LABOUR_MANAGER, UserRole.EMPLOYEE];

export default function UserApprovalManager({ pendingUsers, users, onApprove, onReject, onCreateUser }: Props) {
  const [rejectingId, setRejectingId] = useState("");
  const [reason, setReason] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ fullName: "", businessEmail: "", mobileNumber: "", department: "", role: UserRole.EMPLOYEE, password: "" });
  const [error, setError] = useState("");

  const submitCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await onCreateUser(form);
      setForm({ fullName: "", businessEmail: "", mobileNumber: "", department: "", role: UserRole.EMPLOYEE, password: "" });
      setCreateOpen(false);
    } catch (err: any) {
      setError(err.message || "Could not create user");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-display font-black text-slate-900 tracking-tight">User Approval Management</h2>
          <p className="text-[11px] text-slate-500 mt-0.5">Review signup requests and create approved users directly.</p>
        </div>
        <button onClick={() => setCreateOpen(true)} className="px-4 py-2 bg-[#1E3A8A] text-white rounded-lg text-xs font-extrabold">
          Create User
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-[10px] font-black uppercase tracking-widest text-amber-700">Pending Requests</p>
          <p className="mt-2 text-3xl font-black text-slate-900">{pendingUsers.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Approved Users</p>
          <p className="mt-2 text-3xl font-black text-slate-900">{users.filter((u) => u.approvalStatus === "APPROVED").length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Rejected Users</p>
          <p className="mt-2 text-3xl font-black text-slate-900">{users.filter((u) => u.approvalStatus === "REJECTED").length}</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h3 className="font-display font-black text-sm text-slate-900 mb-4">Pending Signup Requests</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[9px] uppercase tracking-widest text-slate-400">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Phone</th>
                <th className="p-3">Department</th>
                <th className="p-3">Requested</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pendingUsers.map((user) => (
                <tr key={user.id}>
                  <td className="p-3 font-bold text-slate-900">{user.fullName}</td>
                  <td className="p-3 text-slate-600">{user.businessEmail}</td>
                  <td className="p-3 text-slate-500">{user.mobileNumber || "-"}</td>
                  <td className="p-3 text-slate-500">{user.department || "-"}</td>
                  <td className="p-3 text-slate-500">{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td className="p-3 text-right space-x-2">
                    <button onClick={() => onApprove(user.id)} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold">Approve</button>
                    <button onClick={() => setRejectingId(user.id)} className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold">Reject</button>
                  </td>
                </tr>
              ))}
              {!pendingUsers.length && (
                <tr><td colSpan={6} className="p-8 text-center text-slate-400">No pending approval requests.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {rejectingId && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm space-y-4">
            <h3 className="font-black text-slate-900">Reject Request</h3>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} className="w-full min-h-24 rounded-lg border border-slate-200 p-3 text-xs" placeholder="Enter rejection reason" />
            <div className="flex gap-2">
              <button onClick={() => { setRejectingId(""); setReason(""); }} className="flex-1 py-2 bg-slate-100 rounded-lg text-xs font-bold">Cancel</button>
              <button onClick={async () => { await onReject(rejectingId, reason || "Rejected by administrator"); setRejectingId(""); setReason(""); }} className="flex-1 py-2 bg-rose-600 text-white rounded-lg text-xs font-black">Reject</button>
            </div>
          </div>
        </div>
      )}

      {createOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
          <form onSubmit={submitCreate} className="bg-white rounded-2xl p-6 w-full max-w-md space-y-3">
            <h3 className="font-black text-slate-900">Create Approved User</h3>
            {error && <div className="rounded-lg bg-red-50 text-red-600 text-xs font-bold p-2">{error}</div>}
            <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full rounded-lg border p-2 text-xs" placeholder="Full name" />
            <input required type="email" value={form.businessEmail} onChange={(e) => setForm({ ...form, businessEmail: e.target.value })} className="w-full rounded-lg border p-2 text-xs" placeholder="Business email" />
            <input value={form.mobileNumber} onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })} className="w-full rounded-lg border p-2 text-xs" placeholder="Phone" />
            <input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="w-full rounded-lg border p-2 text-xs" placeholder="Department" />
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })} className="w-full rounded-lg border p-2 text-xs">
              {roles.map((role) => <option key={role} value={role}>{role}</option>)}
            </select>
            <input required type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-lg border p-2 text-xs" placeholder="Temporary password" />
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setCreateOpen(false)} className="flex-1 py-2 bg-slate-100 rounded-lg text-xs font-bold">Cancel</button>
              <button type="submit" className="flex-1 py-2 bg-[#1E3A8A] text-white rounded-lg text-xs font-black">Create</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
