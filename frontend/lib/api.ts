"use client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const getAuthToken = () =>
  typeof window === "undefined" ? "" : localStorage.getItem("interior_erp_token") || "";

export const setAuthToken = (token: string) => localStorage.setItem("interior_erp_token", token);
export const setRefreshToken = (token: string) => localStorage.setItem("interior_erp_refresh_token", token);

export const clearAuthToken = () => {
  localStorage.removeItem("interior_erp_token");
  localStorage.removeItem("interior_erp_refresh_token");
  localStorage.removeItem("interior_erp_user");
};

const getHeaders = () => {
  const token = getAuthToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

const getAuthHeaders = (): Record<string, string> => {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const humanizeIssue = (issue: any): string => {
  if (typeof issue === "string") return issue;
  if (!issue || typeof issue !== "object") return "";
  const path = Array.isArray(issue.path) && issue.path.length ? `${issue.path.join(".")}: ` : "";
  return `${path}${issue.message || issue.error || ""}`.trim();
};

export const getApiErrorMessage = (payload: any, fallback = "Request failed"): string => {
  if (!payload) return fallback;
  if (typeof payload === "string") return payload || fallback;
  if (Array.isArray(payload)) {
    const text = payload.map(humanizeIssue).filter(Boolean).join("; ");
    return text || fallback;
  }

  const candidates = [payload.message, payload.error, payload.details, payload.issues, payload.errors];
  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      const text = candidate.map(humanizeIssue).filter(Boolean).join("; ");
      if (text) return text;
    }
    if (candidate && typeof candidate === "object") {
      const nested = getApiErrorMessage(candidate, "");
      if (nested) return nested;
    }
    if (typeof candidate === "string" && candidate.trim() && !/^\d+ issues?$/i.test(candidate.trim())) {
      return candidate;
    }
  }

  return fallback;
};

async function request(path: string, options: RequestInit = {}, retryOnUnauthorized = true): Promise<any> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, options);
  } catch {
    const error = new Error("Backend server is not running. Start backend on http://localhost:3001.") as Error & { status?: number };
    error.status = 0;
    throw error;
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && retryOnUnauthorized && typeof window !== "undefined" && path !== "/auth/refresh") {
    const refreshToken = localStorage.getItem("interior_erp_refresh_token");
    if (refreshToken) {
      try {
        const refreshed = await request(
          "/auth/refresh",
          { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refreshToken }) },
          false
        );
        setAuthToken(refreshed.accessToken);
        if (refreshed.refreshToken) setRefreshToken(refreshed.refreshToken);
        return request(
          path,
          { ...options, headers: { ...(options.headers || {}), Authorization: `Bearer ${refreshed.accessToken}` } },
          false
        );
      } catch {
        clearAuthToken();
        if (window.location.pathname !== "/login") window.location.href = "/login";
      }
    }
  }
  if (!res.ok) {
    const error = new Error(getApiErrorMessage(data, "Request failed")) as Error & { status?: number };
    error.status = res.status;
    throw error;
  }
  return data;
}

const list = async (path: string, params: Record<string, string | number | undefined> = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") query.set(key, String(value));
  });
  const result = await request(`${path}${query.toString() ? `?${query.toString()}` : ""}`, { headers: getHeaders() });
  return Array.isArray(result) ? result : result.data || [];
};

export const api = {
  signup: (data: any) => request("/auth/signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }),
  login: (data: any) => request("/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }),
  forgotPassword: (data: any) => request("/auth/forgot-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }),
  resetPassword: (data: any) => request("/auth/reset-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }),
  googleAuth: (data: any) => request("/auth/google", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }),
  refresh: (refreshToken: string) => request("/auth/refresh", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refreshToken }) }),
  logout: () => request("/auth/logout", { method: "POST", headers: getHeaders() }),
  getMe: () => request("/auth/me", { headers: getHeaders() }),
  getDashboardSummary: () => request("/dashboard/summary", { headers: getHeaders() }),
  getLeads: (params?: any) => list("/leads", params),
  createLead: (data: any) => request("/leads", { method: "POST", headers: getHeaders(), body: JSON.stringify(data) }),
  updateLead: (id: string, data: any) => request(`/leads/${id}`, { method: "PUT", headers: getHeaders(), body: JSON.stringify(data) }),
  deleteLead: (id: string) => request(`/leads/${id}`, { method: "DELETE", headers: getHeaders() }),
  convertLeadToClient: (id: string) => request(`/leads/${id}/convert-to-client`, { method: "POST", headers: getHeaders() }),
  getClients: (params?: any) => list("/clients", params),
  createClient: (data: any) => request("/clients", { method: "POST", headers: getHeaders(), body: JSON.stringify(data) }),
  updateClient: (id: string, data: any) => request(`/clients/${id}`, { method: "PUT", headers: getHeaders(), body: JSON.stringify(data) }),
  deleteClient: (id: string) => request(`/clients/${id}`, { method: "DELETE", headers: getHeaders() }),
  getQuotations: (params?: any) => list("/quotations", params),
  createQuotation: (data: any) => request("/quotations", { method: "POST", headers: getHeaders(), body: JSON.stringify(data) }),
  updateQuotation: (id: string, data: any) => request(`/quotations/${id}`, { method: "PUT", headers: getHeaders(), body: JSON.stringify(data) }),
  downloadQuotationPdf: async (id: string, fileName: string) => {
    const token = getAuthToken();
    const res = await fetch(`${API_URL}/quotations/${id}/pdf`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    if (!res.ok) throw new Error("Could not download quotation PDF");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  },
  createProjectFromQuotation: (id: string) => request(`/quotations/${id}/create-project`, { method: "POST", headers: getHeaders() }),
  getProjects: (params?: any) => list("/projects", params),
  createProject: (data: any) => request("/projects", { method: "POST", headers: getHeaders(), body: JSON.stringify(data) }),
  updateProject: (id: string, data: any) => request(`/projects/${id}`, { method: "PUT", headers: getHeaders(), body: JSON.stringify(data) }),
  getTasks: (params?: any) => list("/tasks", params),
  createTask: (data: any) => request("/tasks", { method: "POST", headers: getHeaders(), body: JSON.stringify(data) }),
  updateTask: (id: string, data: any) => request(`/tasks/${id}`, { method: "PUT", headers: getHeaders(), body: JSON.stringify(data) }),
  getInvoices: (params?: any) => list("/invoices", params),
  createInvoice: (data: any) => request("/invoices", { method: "POST", headers: getHeaders(), body: JSON.stringify(data) }),
  getPayments: (params?: any) => list("/payments", params),
  createPayment: (data: any) => request("/payments", { method: "POST", headers: getHeaders(), body: JSON.stringify(data) }),
  createRazorpayOrder: (data: any) => request("/payments/create-order", { method: "POST", headers: getHeaders(), body: JSON.stringify(data) }),
  verifyRazorpayPayment: (data: any) => request("/payments/verify", { method: "POST", headers: getHeaders(), body: JSON.stringify(data) }),
  refundRazorpayPayment: (data: any) => request("/payments/refund", { method: "POST", headers: getHeaders(), body: JSON.stringify(data) }),
  getPaymentHistory: (params?: any) => list("/payments/history", params),
  getUsers: () => request("/users", { headers: getHeaders() }),
  getPendingUserApprovals: () => request("/users/approvals/pending", { headers: getHeaders() }),
  approveUser: (id: string) => request(`/users/approvals/${id}/approve`, { method: "POST", headers: getHeaders() }),
  rejectUser: (id: string, rejectionReason: string) => request(`/users/approvals/${id}/reject`, { method: "POST", headers: getHeaders(), body: JSON.stringify({ rejectionReason }) }),
  createUserByAdmin: (data: any) => request("/users", { method: "POST", headers: getHeaders(), body: JSON.stringify(data) }),
  getLabour: (params?: any) => list("/labour", params),
  createLabour: (data: any) => request("/labour", { method: "POST", headers: getHeaders(), body: JSON.stringify(data) }),
  getAttendance: (params?: any) => list("/labour/attendance", params),
  saveAttendance: (data: any) => request("/labour/attendance", { method: "POST", headers: getHeaders(), body: JSON.stringify(data) }),
  getFiles: (params?: any) => list("/files", params),
  uploadFile: (data: any) => request("/files", { method: "POST", headers: getHeaders(), body: JSON.stringify(data) }),
  uploadFileAsset: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return request("/files/upload", { method: "POST", headers: getAuthHeaders(), body: formData });
  },
  downloadFile: async (id: string, fileName: string) => {
    const token = getAuthToken();
    const res = await fetch(`${API_URL}/files/${id}/download`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    if (!res.ok) throw new Error("Could not download file");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  },
  getNotifications: (params?: any) => list("/notifications", params),
  markNotificationRead: (id: string) => request(`/notifications/${id}/read`, { method: "PUT", headers: getHeaders() }),
  markAllNotificationsRead: () => request("/notifications/mark-all/read", { method: "PUT", headers: getHeaders() }),
  getSettings: () => request("/settings", { headers: getHeaders() }),
  saveSetting: (data: any) => request("/settings", { method: "POST", headers: getHeaders(), body: JSON.stringify(data) })
};
