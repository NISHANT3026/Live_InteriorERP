"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import DashboardMain from "../../components/DashboardMain";
import LeadsPipeline from "../../components/LeadsPipeline";
import ClientsManager from "../../components/ClientsManager";
import QuotationsBuilder from "../../components/QuotationsBuilder";
import ProjectsTracker from "../../components/ProjectsTracker";
import TaskList from "../../components/TaskList";
import BillingManager from "../../components/BillingManager";
import LabourManagerView from "../../components/LabourManagerView";
import FilesBrowser from "../../components/FilesBrowser";
import NotificationsLog from "../../components/NotificationsLog";
import SettingsPanel from "../../components/SettingsPanel";
import ConfirmModal from "../../components/ConfirmModal";
import UserApprovalManager from "../../components/UserApprovalManager";
import { api, clearAuthToken, getAuthToken } from "../../lib/api";
import { DashboardSummary, LeadStatus, QuotationStatus, TaskStatus } from "../../types";

const routes: Record<string, string> = {
  dashboard: "/dashboard",
  leads: "/dashboard/leads",
  clients: "/dashboard/clients",
  quotations: "/dashboard/quotations",
  projects: "/dashboard/projects",
  tasks: "/dashboard/tasks",
  invoices: "/dashboard/invoices",
  payments: "/dashboard/payments",
  labour: "/dashboard/labour",
  files: "/dashboard/files",
  users: "/dashboard/users",
  notifications: "/dashboard/notifications",
  settings: "/dashboard/settings"
};

const emptySummary: DashboardSummary = {
  totalLeads: 0,
  totalClients: 0,
  totalProjects: 0,
  activeProjects: 0,
  totalQuotations: 0,
  totalInvoices: 0,
  pendingPayments: 0,
  totalRevenue: 0,
  todayRevenue: 0,
  failedPayments: 0,
  paidInvoices: 0,
  labourCount: 0
};

const roleAccess: Record<string, string[]> = {
  dashboard: ["ADMIN", "STAFF", "ACCOUNTANT", "SITE_SUPERVISOR", "LABOUR_MANAGER"],
  leads: ["ADMIN", "STAFF"],
  clients: ["ADMIN", "STAFF"],
  quotations: ["ADMIN", "STAFF"],
  projects: ["ADMIN", "SITE_SUPERVISOR"],
  tasks: ["ADMIN", "SITE_SUPERVISOR"],
  invoices: ["ADMIN", "ACCOUNTANT"],
  payments: ["ADMIN", "ACCOUNTANT"],
  labour: ["ADMIN", "LABOUR_MANAGER"],
  files: ["ADMIN", "STAFF", "SITE_SUPERVISOR"],
  users: ["ADMIN"],
  notifications: ["ADMIN", "STAFF", "ACCOUNTANT", "SITE_SUPERVISOR", "LABOUR_MANAGER"],
  settings: ["ADMIN"]
};

function hasAccess(user: any, tab: string) {
  if (!user?.role) return true;
  return roleAccess[tab]?.includes(user.role) ?? false;
}

async function safeLoad<T>(loader: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await loader();
  } catch (error: any) {
    if (error?.status === 403) return fallback;
    throw error;
  }
}

export default function DashboardWorkspace({ initialTab }: { initialTab: string }) {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [currentTab, setCurrentTab] = useState(initialTab);
  const [summary, setSummary] = useState<DashboardSummary>(emptySummary);
  const [leads, setLeads] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [quotations, setQuotations] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [labours, setLabours] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [files, setFiles] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [pendingUsers, setPendingUsers] = useState<any[]>([]);
  const [isLeadDrawerOpen, setIsLeadDrawerOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<null | { title: string; message: string; run: () => Promise<void> }>(null);
  const [toast, setToast] = useState<null | { type: "success" | "error"; message: string }>(null);

  const notify = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    window.setTimeout(() => setToast(null), 3000);
  };

  const runAction = async (action: () => Promise<void>, successMessage: string) => {
    try {
      await action();
      notify("success", successMessage);
    } catch (error: any) {
      notify("error", error.message || "Action failed");
    }
  };

  const setTab = (tab: string) => {
    setCurrentTab(tab);
    router.push(routes[tab] || "/dashboard");
  };

  const loadAllDataset = async () => {
    const [sumData, leadsData, clientsData, quotesData, projData, tasksData, invData, payData, labData, attData, filesData, notData, usersData, approvalsData] =
      await Promise.all([
        safeLoad(api.getDashboardSummary, emptySummary),
        safeLoad(api.getLeads, []),
        safeLoad(api.getClients, []),
        safeLoad(api.getQuotations, []),
        safeLoad(api.getProjects, []),
        safeLoad(api.getTasks, []),
        safeLoad(api.getInvoices, []),
        safeLoad(api.getPayments, []),
        safeLoad(api.getLabour, []),
        safeLoad(api.getAttendance, []),
        safeLoad(api.getFiles, []),
        safeLoad(api.getNotifications, []),
        safeLoad(api.getUsers, []),
        safeLoad(api.getPendingUserApprovals, [])
      ]);

    setSummary(sumData);
    setLeads(leadsData);
    setClients(clientsData);
    setQuotations(quotesData);
    setProjects(projData);
    setTasks(tasksData);
    setInvoices(invData);
    setPayments(payData);
    setLabours(labData);
    setAttendance(attData);
    setFiles(filesData);
    setNotifications(notData);
    setUsers(usersData);
    setPendingUsers(approvalsData);
  };

  useEffect(() => {
    const init = async () => {
      if (!getAuthToken()) {
        router.push("/login");
        return;
      }
      try {
        const me = await api.getMe();
        setUser(me);
        await loadAllDataset();
      } catch {
        clearAuthToken();
        router.push("/login");
      }
    };
    init();
  }, []);

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      clearAuthToken();
      router.push("/");
    }
  };

  const refresh = async () => loadAllDataset();
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const canViewCurrentTab = hasAccess(user, currentTab);
  const permissionMessage = (
    <div className="rounded-lg border border-amber-200 bg-amber-50 px-6 py-5 text-sm text-amber-900 shadow-sm">
      <h2 className="font-display text-lg font-black text-slate-900">You do not have permission</h2>
      <p className="mt-1 text-xs text-amber-800">Your current role cannot access this module. Ask an admin to update your permissions if this looks wrong.</p>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#FAF9F6] text-[#0F172A]">
      <Sidebar currentTab={currentTab} setTab={setTab} user={user} onLogout={logout} notificationsCount={unreadCount} />
      <div className="flex-1 flex flex-col h-screen overflow-hidden lg:pl-72">
        <Topbar user={user} setTab={setTab} notificationsCount={unreadCount} onAddLeadClick={() => { setTab("leads"); setIsLeadDrawerOpen(true); }} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-50/50 scrollbar-thin">
          <div className="max-w-7xl mx-auto pb-12">
            {!canViewCurrentTab && permissionMessage}
            {canViewCurrentTab && currentTab === "dashboard" && <DashboardMain summary={summary} projectsList={projects} recentLeadsList={leads} recentInvoicesList={invoices} onAddLeadClick={() => { setTab("leads"); setIsLeadDrawerOpen(true); }} onSetTab={setTab} />}
            {canViewCurrentTab && currentTab === "leads" && <LeadsPipeline leads={leads} onAddLead={async (data: any) => runAction(async () => { await api.createLead(data); await refresh(); }, "Lead created")} onUpdateStatus={async (id: string, status: LeadStatus) => runAction(async () => { await api.updateLead(id, { status }); await refresh(); }, "Lead updated")} onDeleteLead={async (id: string) => setConfirmAction({ title: "Archive Lead", message: "This lead will be hidden from active pipeline lists. Continue?", run: async () => { await api.deleteLead(id); await refresh(); notify("success", "Lead archived"); } })} onConvertLead={async (id: string) => runAction(async () => { await api.convertLeadToClient(id); await refresh(); }, "Lead converted to client")} isAddLeadDrawerOpen={isLeadDrawerOpen} setIsAddLeadDrawerOpen={setIsLeadDrawerOpen} />}
            {canViewCurrentTab && currentTab === "clients" && <ClientsManager clients={clients} onAddClient={async (data: any) => { await api.createClient(data); await refresh(); }} onDeleteClient={async (id: string) => { await api.deleteClient(id); await refresh(); }} />}
            {canViewCurrentTab && currentTab === "quotations" && <QuotationsBuilder quotations={quotations} clients={clients} onAddQuotation={async (data: any) => { await api.createQuotation(data); await refresh(); }} onUpdateStatus={async (id: string, status: QuotationStatus) => { await api.updateQuotation(id, { status }); await refresh(); }} onDownloadPdf={async (quotation: any) => { await api.downloadQuotationPdf(quotation.id, `${quotation.quotationNumber || quotation.id}.pdf`); }} onCreateProject={async (quotation: any) => { await api.createProjectFromQuotation(quotation.id); await refresh(); if (hasAccess(user, "projects")) setTab("projects"); }} />}
            {canViewCurrentTab && currentTab === "projects" && <ProjectsTracker projects={projects} clients={clients} onAddProject={async (data: any) => { await api.createProject(data); await refresh(); }} />}
            {canViewCurrentTab && currentTab === "tasks" && <TaskList tasks={tasks} projects={projects} onAddTask={async (data: any) => { try { await api.createTask(data); await refresh(); notify("success", "Task created"); } catch (error: any) { notify("error", error.message || "Task creation failed"); throw error; } }} onUpdateTaskStatus={async (id: string, status: TaskStatus) => { await api.updateTask(id, { status }); await refresh(); }} />}
            {canViewCurrentTab && (currentTab === "invoices" || currentTab === "payments") && <BillingManager viewMode={currentTab === "payments" ? "payments" : "invoices"} invoices={invoices} projects={projects} payments={payments} onCreateInvoice={async (data: any) => { await api.createInvoice(data); await refresh(); }} onRegisterPayment={async (data: any) => { await api.createPayment(data); await refresh(); }} onCreateRazorpayOrder={async (data: any) => api.createRazorpayOrder(data)} onVerifyRazorpayPayment={async (data: any) => { await api.verifyRazorpayPayment(data); await refresh(); }} />}
            {canViewCurrentTab && currentTab === "labour" && <LabourManagerView labours={labours} attendance={attendance} onAddLabour={async (data: any) => { await api.createLabour(data); await refresh(); }} onMarkAttendance={async (data: any) => { await api.saveAttendance(data); await refresh(); }} />}
            {canViewCurrentTab && currentTab === "files" && <FilesBrowser files={files} onUploadFile={async (file: File) => { await api.uploadFileAsset(file); await refresh(); }} onDownloadFile={async (file: any) => { await api.downloadFile(file.id, file.fileName); }} />}
            {canViewCurrentTab && currentTab === "users" && <UserApprovalManager pendingUsers={pendingUsers} users={users} onApprove={async (id: string) => runAction(async () => { await api.approveUser(id); await refresh(); }, "User approved")} onReject={async (id: string, reason: string) => runAction(async () => { await api.rejectUser(id, reason); await refresh(); }, "User rejected")} onCreateUser={async (data: any) => runAction(async () => { await api.createUserByAdmin(data); await refresh(); }, "User created")} />}
            {canViewCurrentTab && currentTab === "notifications" && <NotificationsLog notifications={notifications} onMarkAsRead={async (id: string) => { await api.markNotificationRead(id); await refresh(); }} onMarkAllAsRead={async () => { await api.markAllNotificationsRead(); await refresh(); }} />}
            {canViewCurrentTab && currentTab === "settings" && <SettingsPanel user={user} />}
          </div>
        </main>
      </div>
      {toast && (
        <div className={`fixed right-4 top-4 z-[80] rounded-xl px-4 py-3 text-xs font-bold shadow-lg ${toast.type === "success" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`}>
          {toast.message}
        </div>
      )}
      {confirmAction && (
        <ConfirmModal
          title={confirmAction.title}
          message={confirmAction.message}
          confirmLabel="Archive"
          onCancel={() => setConfirmAction(null)}
          onConfirm={async () => {
            const action = confirmAction;
            setConfirmAction(null);
            await action.run();
          }}
        />
      )}
    </div>
  );
}
