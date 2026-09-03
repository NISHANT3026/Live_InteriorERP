import { BadRequestException, Body, Controller, Delete, Get, Param, Post, Put, Query, Res, UseGuards } from "@nestjs/common";
import { AuditAction, Prisma, ProjectStatus, QuotationStatus, UserRole } from "@prisma/client";
import type { Response } from "express";
import PDFDocument = require("pdfkit");
import { AuditLogService } from "../audit-logs/audit-log.service";
import { QuotationDto, UpdateQuotationDto } from "../common/business.dto";
import { CurrentUser } from "../common/current-user.decorator";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
import { ListQuery } from "../common/resource.service";
import { Roles } from "../common/roles.decorator";
import { RolesGuard } from "../common/roles.guard";
import { calculateQuotationTotals } from "../common/calculations";
import { PrismaService } from "../prisma/prisma.service";

@Controller("quotations")
@UseGuards(JwtAuthGuard, RolesGuard)
export class QuotationsController {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditLogService) {}

  @Get()
  @Roles(UserRole.STAFF)
  async findMany(@CurrentUser() user: any, @Query() query: ListQuery) {
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(query.limit || 25)));
    const where: any = {
      companyId: user.companyId,
      isDeleted: false,
      ...(query.status ? { status: query.status } : {}),
      ...(query.search ? { OR: [
        { quotationNumber: { contains: query.search, mode: "insensitive" } },
        { projectScope: { contains: query.search, mode: "insensitive" } }
      ] } : {})
    };
    const sortBy = ["createdAt", "updatedAt", "quotationNumber"].includes(String(query.sortBy)) ? String(query.sortBy) : "createdAt";
    const [data, total] = await Promise.all([
      this.prisma.quotation.findMany({
        where,
        include: { client: { select: { fullName: true } }, items: true },
        orderBy: { [sortBy]: query.sortOrder === "asc" ? "asc" : "desc" },
        skip: (page - 1) * limit,
        take: limit
      }),
      this.prisma.quotation.count({ where })
    ]);
    return { data, meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
  }

  @Get(":id")
  @Roles(UserRole.STAFF)
  findOne(@CurrentUser() user: any, @Param("id") id: string) {
    return this.prisma.quotation.findFirstOrThrow({
      where: { id, companyId: user.companyId, isDeleted: false },
      include: { client: { select: { fullName: true } }, items: true }
    });
  }

  @Post()
  @Roles(UserRole.STAFF)
  async create(@CurrentUser() user: any, @Body() dto: QuotationDto) {
    if ((dto as any).companyId) throw new BadRequestException("companyId is derived from authentication");
    await this.prisma.client.findFirstOrThrow({ where: { id: dto.clientId, companyId: user.companyId } });
    this.ensureItems(dto);
    const totals = calculateQuotationTotals(dto);

    const quotation = await this.prisma.quotation.create({
      data: {
        companyId: user.companyId,
        quotationNumber: `QTN-${Date.now()}`,
        clientId: dto.clientId,
        projectScope: dto.projectScope,
        status: dto.status,
        subTotal: totals.subTotal,
        taxPercent: totals.taxPercent,
        taxAmount: totals.taxAmount,
        discountAmount: totals.discountAmount,
        grandTotal: totals.grandTotal,
        items: { create: totals.items }
      },
      include: { client: { select: { fullName: true } }, items: true }
    });
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.CREATE_QUOTATION, entityType: "Quotation", entityId: quotation.id, description: "Quotation created" });
    return quotation;
  }

  @Put(":id")
  @Roles(UserRole.STAFF)
  async update(@CurrentUser() user: any, @Param("id") id: string, @Body() dto: UpdateQuotationDto) {
    if ((dto as any).companyId) throw new BadRequestException("companyId is derived from authentication");
    await this.prisma.quotation.findFirstOrThrow({ where: { id, companyId: user.companyId, isDeleted: false } });
    if (dto.clientId) {
      await this.prisma.client.findFirstOrThrow({ where: { id: dto.clientId, companyId: user.companyId } });
    }

    if (dto.items) {
      this.ensureItems(dto);
      const totals = calculateQuotationTotals(dto as QuotationDto);
      const quotation = await this.prisma.quotation.update({
        where: { id },
        data: {
          clientId: dto.clientId,
          projectScope: dto.projectScope,
          status: dto.status,
          subTotal: totals.subTotal,
          taxPercent: totals.taxPercent,
          taxAmount: totals.taxAmount,
          discountAmount: totals.discountAmount,
          grandTotal: totals.grandTotal,
          items: {
            deleteMany: {},
            create: totals.items
          }
        },
        include: { client: { select: { fullName: true } }, items: true }
      });
      await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPDATE_QUOTATION, entityType: "Quotation", entityId: id, description: "Quotation updated" });
      return quotation;
    }

    const quotation = await this.prisma.quotation.update({
      where: { id },
      data: {
        clientId: dto.clientId,
        projectScope: dto.projectScope,
        status: dto.status
      },
      include: { client: { select: { fullName: true } }, items: true }
    });
    if (dto.status === QuotationStatus.APPROVED) {
      await this.prisma.notification.create({
        data: { companyId: user.companyId, title: "Quotation approved", message: `Quotation ${quotation.quotationNumber} approved`, type: "SUCCESS" }
      });
    }
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPDATE_QUOTATION, entityType: "Quotation", entityId: id, description: "Quotation updated" });
    return quotation;
  }

  @Delete(":id")
  @Roles(UserRole.ADMIN)
  async remove(@CurrentUser() user: any, @Param("id") id: string) {
    await this.prisma.quotation.findFirstOrThrow({ where: { id, companyId: user.companyId, isDeleted: false } });
    await this.prisma.quotation.update({ where: { id }, data: { isDeleted: true, deletedAt: new Date() } });
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.DELETE_RECORD, entityType: "Quotation", entityId: id, description: "Quotation archived" });
    return { success: true };
  }

  @Get(":id/pdf")
  @Roles(UserRole.STAFF)
  async exportPdf(@CurrentUser() user: any, @Param("id") id: string, @Res() res: Response) {
    const quotation = await this.prisma.quotation.findFirstOrThrow({
      where: { id, companyId: user.companyId, isDeleted: false },
      include: { client: true, items: true }
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${quotation.quotationNumber || quotation.id}.pdf"`);
    const doc = new PDFDocument({ margin: 48 });
    doc.pipe(res);
    doc.fontSize(20).text("InteriorERP Quotation", { align: "center" });
    doc.moveDown();
    doc.fontSize(12).text(`Quotation: ${quotation.quotationNumber}`);
    doc.text(`Client: ${quotation.client.fullName}`);
    doc.text(`Scope: ${quotation.projectScope}`);
    doc.moveDown();
    quotation.items.forEach((item) => {
      doc.text(`${item.description} | Qty ${item.quantity} | Rate ${item.rate} | Amount ${item.amount}`);
    });
    doc.moveDown();
    doc.text(`Subtotal: ${quotation.subTotal}`);
    doc.text(`GST ${quotation.taxPercent}%: ${quotation.taxAmount}`);
    doc.text(`Discount: ${quotation.discountAmount}`);
    doc.fontSize(14).text(`Grand Total: ${quotation.grandTotal}`);
    doc.end();
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPDATE_QUOTATION, entityType: "Quotation", entityId: id, description: "Quotation PDF exported" });
  }

  @Post(":id/create-project")
  @Roles(UserRole.STAFF, UserRole.SITE_SUPERVISOR)
  async createProjectFromQuotation(@CurrentUser() user: any, @Param("id") id: string) {
    const quotation = await this.prisma.quotation.findFirstOrThrow({
      where: { id, companyId: user.companyId, isDeleted: false },
      include: { client: true }
    });
    if (quotation.status !== QuotationStatus.APPROVED) {
      throw new BadRequestException("Only approved quotations can be converted to projects");
    }
    const existing = await this.prisma.project.findFirst({
      where: { companyId: user.companyId, quotationId: quotation.id, isDeleted: false },
      include: { client: { select: { fullName: true } } }
    });
    if (existing) return existing;

    const project = await this.prisma.project.create({
      data: {
        companyId: user.companyId,
        clientId: quotation.clientId,
        quotationId: quotation.id,
        name: quotation.projectScope,
        status: ProjectStatus.PLANNING,
        siteStatus: "Project created from approved quotation",
        budget: quotation.grandTotal
      },
      include: { client: { select: { fullName: true } } }
    });
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPDATE_PROJECT, entityType: "Project", entityId: project.id, description: "Project created from approved quotation" });
    return project;
  }

  private ensureItems(dto: Partial<QuotationDto>) {
    if (!dto.items?.length) throw new BadRequestException("At least one quotation item is required");
  }
}
