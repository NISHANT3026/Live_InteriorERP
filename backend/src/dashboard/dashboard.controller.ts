import { Controller, Get, UseGuards } from "@nestjs/common";
import { InvoiceStatus, PaymentStatus, ProjectStatus, UserRole } from "@prisma/client";
import { CurrentUser } from "../common/current-user.decorator";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
import { Roles } from "../common/roles.decorator";
import { RolesGuard } from "../common/roles.guard";
import { PrismaService } from "../prisma/prisma.service";

@Controller("dashboard")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.STAFF, UserRole.ACCOUNTANT, UserRole.SITE_SUPERVISOR, UserRole.LABOUR_MANAGER)
export class DashboardController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("summary")
  async summary(@CurrentUser() user: any) {
    const companyId = user.companyId;
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);
    const upcomingDeadline = new Date(todayStart);
    upcomingDeadline.setDate(upcomingDeadline.getDate() + 7);

    const [totalLeads, totalClients, totalProjects, activeProjects, totalQuotations, totalInvoices, pendingInvoices, revenue, todayRevenue, failedPayments, paidInvoices, labourCount, recentLeads, activeProjectsList, pendingPaymentsList, todayFollowUps, tasksDueToday, overdueInvoices, upcomingProjectDeadlines, attendanceToday] =
      await Promise.all([
        this.prisma.lead.count({ where: { companyId, isDeleted: false } }),
        this.prisma.client.count({ where: { companyId, isDeleted: false } }),
        this.prisma.project.count({ where: { companyId, isDeleted: false } }),
        this.prisma.project.count({ where: { companyId, isDeleted: false, status: ProjectStatus.IN_PROGRESS } }),
        this.prisma.quotation.count({ where: { companyId, isDeleted: false } }),
        this.prisma.invoice.count({ where: { companyId, isDeleted: false } }),
        this.prisma.invoice.aggregate({ where: { companyId, isDeleted: false, status: { not: InvoiceStatus.PAID } }, _sum: { pendingAmount: true } }),
        this.prisma.payment.aggregate({ where: { companyId, isDeleted: false, paymentStatus: PaymentStatus.PAID }, _sum: { amount: true } }),
        this.prisma.payment.aggregate({ where: { companyId, isDeleted: false, paymentStatus: PaymentStatus.PAID, paymentDate: { gte: todayStart, lt: todayEnd } }, _sum: { amount: true } }),
        this.prisma.payment.count({ where: { companyId, isDeleted: false, paymentStatus: PaymentStatus.FAILED } }),
        this.prisma.invoice.count({ where: { companyId, isDeleted: false, status: InvoiceStatus.PAID } }),
        this.prisma.labour.count({ where: { companyId, isDeleted: false } }),
        this.prisma.lead.findMany({ where: { companyId, isDeleted: false }, orderBy: { createdAt: "desc" }, take: 5 }),
        this.prisma.project.findMany({ where: { companyId, isDeleted: false, status: ProjectStatus.IN_PROGRESS }, orderBy: { createdAt: "desc" }, take: 5 }),
        this.prisma.invoice.findMany({ where: { companyId, isDeleted: false, status: { not: InvoiceStatus.PAID } }, orderBy: { dueDate: "asc" }, take: 5 }),
        this.prisma.lead.count({ where: { companyId, isDeleted: false, followUpDate: { gte: todayStart, lt: todayEnd } } }),
        this.prisma.task.count({ where: { companyId, isDeleted: false, dueDate: { gte: todayStart, lt: todayEnd } } }),
        this.prisma.invoice.count({ where: { companyId, isDeleted: false, status: { not: InvoiceStatus.PAID }, dueDate: { lt: todayStart } } }),
        this.prisma.project.count({ where: { companyId, isDeleted: false, deadline: { gte: todayStart, lte: upcomingDeadline } } }),
        this.prisma.labourAttendance.count({ where: { companyId, date: { gte: todayStart, lt: todayEnd } } })
      ]);

    const base = {
      role: user.role,
      totalLeads,
      totalClients,
      totalProjects,
      activeProjects,
      totalQuotations,
      totalInvoices,
      pendingPayments: Number(pendingInvoices._sum.pendingAmount || 0),
      totalRevenue: Number(revenue._sum.amount || 0),
      todayRevenue: Number(todayRevenue._sum.amount || 0),
      failedPayments,
      paidInvoices,
      labourCount,
      todayFollowUps,
      tasksDueToday,
      overdueInvoices,
      upcomingProjectDeadlines,
      attendanceToday,
      recentLeads,
      activeProjectsList,
      pendingPaymentsList
    };

    if (user.role === UserRole.ACCOUNTANT) {
      return { ...base, roleScope: "billing", totalLeads: 0, totalClients: 0, totalProjects: 0, activeProjects: 0, totalQuotations: 0, labourCount: 0, recentLeads: [], activeProjectsList: [] };
    }
    if (user.role === UserRole.SITE_SUPERVISOR) {
      return { ...base, roleScope: "site", totalLeads: 0, totalClients: 0, totalQuotations: 0, totalInvoices: 0, pendingPayments: 0, totalRevenue: 0, labourCount: 0, recentLeads: [], pendingPaymentsList: [] };
    }
    if (user.role === UserRole.LABOUR_MANAGER) {
      return { ...base, roleScope: "labour", totalLeads: 0, totalClients: 0, totalProjects: 0, activeProjects: 0, totalQuotations: 0, totalInvoices: 0, pendingPayments: 0, totalRevenue: 0, recentLeads: [], activeProjectsList: [], pendingPaymentsList: [] };
    }
    if (user.role === UserRole.STAFF) {
      return { ...base, roleScope: "crm", totalProjects: 0, activeProjects: 0, totalInvoices: 0, pendingPayments: 0, totalRevenue: 0, labourCount: 0, activeProjectsList: [], pendingPaymentsList: [] };
    }

    return { ...base, roleScope: "admin" };
  }
}
