/**
 * InteriorERP Shared Type Definitions
 */

export enum UserRole {
  ADMIN = 'ADMIN',
  STAFF = 'STAFF',
  ACCOUNTANT = 'ACCOUNTANT',
  SITE_SUPERVISOR = 'SITE_SUPERVISOR',
  LABOUR_MANAGER = 'LABOUR_MANAGER',
  EMPLOYEE = 'EMPLOYEE',
}

export enum UserApprovalStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export enum LeadStatus {
  NEW = 'NEW',
  CONTACTED = 'CONTACTED',
  SITE_VISIT = 'SITE_VISIT',
  QUOTATION_SENT = 'QUOTATION_SENT',
  WON = 'WON',
  LOST = 'LOST',
}

export enum QuotationStatus {
  DRAFT = 'DRAFT',
  SENT = 'SENT',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export enum ProjectStatus {
  PLANNING = 'PLANNING',
  IN_PROGRESS = 'IN_PROGRESS',
  ON_HOLD = 'ON_HOLD',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  REVIEW = 'REVIEW',
  DONE = 'DONE',
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

export enum InvoiceStatus {
  UNPAID = 'UNPAID',
  PENDING = 'PENDING',
  PARTIALLY_PAID = 'PARTIALLY_PAID',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
}

export enum PaymentMode {
  CASH = 'CASH',
  BANK_TRANSFER = 'BANK_TRANSFER',
  UPI = 'UPI',
  CHEQUE = 'CHEQUE',
  CARD = 'CARD',
  ONLINE = 'ONLINE',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export enum LabourStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  ON_LEAVE = 'ON_LEAVE',
}

export enum NotificationType {
  INFO = 'INFO',
  ALERT = 'ALERT',
  SUCCESS = 'SUCCESS',
  TASK = 'TASK',
}

export interface Company {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  companyId: string;
  fullName: string;
  businessEmail: string;
  mobileNumber?: string;
  department?: string;
  role: UserRole;
  isApproved?: boolean;
  approvalStatus?: UserApprovalStatus;
  createdAt: string;
}

export interface Lead {
  id: string;
  companyId: string;
  leadName: string;
  email?: string;
  phone?: string;
  projectName?: string;
  projectScope: string;
  estimatedValue: number;
  source: string;
  status: LeadStatus;
  followUpDate?: string;
  createdAt: string;
}

export interface Client {
  id: string;
  companyId: string;
  fullName: string;
  email: string;
  phone: string;
  companyName?: string;
  address?: string;
  createdAt: string;
}

export interface QuotationItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface Quotation {
  id: string;
  companyId: string;
  clientId: string;
  quotationNumber?: string;
  clientName?: string;
  projectScope: string;
  status: QuotationStatus;
  subTotal: number;
  taxPercent: number;
  taxAmount: number;
  discountAmount: number;
  grandTotal: number;
  items: QuotationItem[];
  createdAt: string;
}

export interface Project {
  id: string;
  companyId: string;
  clientId: string;
  quotationId?: string;
  clientName?: string;
  name: string;
  status: ProjectStatus;
  startDate?: string;
  endDate?: string;
  budget: number;
  createdAt: string;
}

export interface Task {
  id: string;
  companyId: string;
  projectId: string;
  projectName?: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignedTo?: string; // User Name
  dueDate?: string;
  createdAt: string;
}

export interface Invoice {
  id: string;
  companyId: string;
  projectId: string;
  projectName?: string;
  invoiceNumber: string;
  amount: number;
  paidAmount: number;
  pendingAmount: number;
  status: InvoiceStatus;
  dueDate: string;
  createdAt: string;
}

export interface PaymentOption {
  id: string;
  companyId: string;
  invoiceId: string;
  invoiceNumber?: string;
  amount: number;
  paymentMode: PaymentMode;
  paymentDate: string;
  transactionRef?: string;
  status: PaymentStatus;
  paymentStatus?: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paymentMethod?: string;
  createdAt: string;
}

export interface Labour {
  id: string;
  companyId: string;
  fullName: string;
  skillType: string; // e.g. Carpenter, Painter, Plumber, Mason
  dailyWage: number;
  status: LabourStatus;
  mobile: string;
  createdAt: string;
}

export interface LabourAttendance {
  id: string;
  companyId: string;
  labourId: string;
  labourName?: string;
  date: string;
  isPresent: boolean;
  remarks?: string;
}

export interface FileAsset {
  id: string;
  companyId: string;
  fileName: string;
  fileSize: string;
  fileUrl: string;
  uploadedBy: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  companyId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
}

export interface DashboardSummary {
  totalLeads: number;
  totalClients: number;
  totalProjects: number;
  activeProjects: number;
  totalQuotations: number;
  totalInvoices: number;
  pendingPayments: number;
  totalRevenue: number;
  todayRevenue?: number;
  failedPayments?: number;
  paidInvoices?: number;
  labourCount: number;
}
