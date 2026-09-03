import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from "@nestjs/common";
import { AuditAction, UserRole } from "@prisma/client";
import { AuditLogService } from "../audit-logs/audit-log.service";
import { InvoiceDto, UpdateInvoiceDto } from "../common/business.dto";
import { CurrentUser } from "../common/current-user.decorator";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
import { ResourceController } from "../common/resource.controller";
import { ListQuery, ResourceService } from "../common/resource.service";
import { Roles } from "../common/roles.decorator";
import { RolesGuard } from "../common/roles.guard";

@Controller("invoices")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ACCOUNTANT)
export class InvoicesController extends ResourceController<InvoiceDto> {
  protected readonly model = "invoice";
  protected readonly include = { project: { select: { name: true } } };
  constructor(resources: ResourceService, private readonly audit: AuditLogService) { super(resources); }

  @Get() findMany(@CurrentUser() user: any, @Query() query: ListQuery) { return this.resources.findMany(this.model, user.companyId, this.include, query); }
  @Get(":id") findOne(@CurrentUser() user: any, @Param("id") id: string) { return this.resources.findOne(this.model, user.companyId, id, this.include); }
  @Post() async create(@CurrentUser() user: any, @Body() dto: InvoiceDto) {
    const invoice = await this.resources.create(this.model, user.companyId, dto, this.include);
    await (this.resources as any).prisma.notification.create({
      data: { companyId: user.companyId, title: "Invoice pending", message: `${invoice.invoiceNumber} has pending amount ${invoice.pendingAmount}`, type: "ALERT" }
    });
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.CREATE_INVOICE, entityType: "Invoice", entityId: invoice.id, description: "Invoice created" });
    return invoice;
  }
  @Put(":id") async update(@CurrentUser() user: any, @Param("id") id: string, @Body() dto: UpdateInvoiceDto) {
    const invoice = await this.resources.update(this.model, user.companyId, id, dto, this.include);
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPDATE_INVOICE, entityType: "Invoice", entityId: id, description: "Invoice updated" });
    return invoice;
  }
  @Delete(":id") async remove(@CurrentUser() user: any, @Param("id") id: string) {
    const result = await this.resources.remove(this.model, user.companyId, id);
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.DELETE_RECORD, entityType: "Invoice", entityId: id, description: "Invoice archived" });
    return result;
  }
}
