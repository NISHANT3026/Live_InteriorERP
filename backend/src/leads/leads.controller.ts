import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from "@nestjs/common";
import { AuditAction, LeadStatus, UserRole } from "@prisma/client";
import { CommunicationNoteDto, LeadDto, UpdateLeadDto } from "../common/business.dto";
import { AuditLogService } from "../audit-logs/audit-log.service";
import { CurrentUser } from "../common/current-user.decorator";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
import { ResourceController } from "../common/resource.controller";
import { ListQuery, ResourceService } from "../common/resource.service";
import { Roles } from "../common/roles.decorator";
import { RolesGuard } from "../common/roles.guard";
import { PrismaService } from "../prisma/prisma.service";

@Controller("leads")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.STAFF)
export class LeadsController extends ResourceController<LeadDto> {
  protected readonly model = "lead";
  constructor(resources: ResourceService, private readonly audit: AuditLogService, private readonly prisma: PrismaService) { super(resources); }

  @Get() findMany(@CurrentUser() user: any, @Query() query: ListQuery) { return this.resources.findMany(this.model, user.companyId, undefined, query); }
  @Get(":id") findOne(@CurrentUser() user: any, @Param("id") id: string) { return this.resources.findOne(this.model, user.companyId, id); }
  @Post() async create(@CurrentUser() user: any, @Body() dto: LeadDto) {
    const lead = await this.resources.create(this.model, user.companyId, dto);
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.CREATE_LEAD, entityType: "Lead", entityId: lead.id, description: "Lead created" });
    return lead;
  }
  @Put(":id") async update(@CurrentUser() user: any, @Param("id") id: string, @Body() dto: UpdateLeadDto) {
    const lead = await this.resources.update(this.model, user.companyId, id, dto);
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPDATE_LEAD, entityType: "Lead", entityId: id, description: "Lead updated" });
    return lead;
  }
  @Post(":id/convert-to-client") async convertToClient(@CurrentUser() user: any, @Param("id") id: string) {
    const lead = await this.prisma.lead.findFirstOrThrow({ where: { id, companyId: user.companyId, isDeleted: false } });
    const email = lead.email || `${lead.id}@interiorerp.local`;
    const client = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.client.findFirst({
        where: { companyId: user.companyId, email, isDeleted: false }
      });
      const convertedClient = existing || await tx.client.create({
        data: {
          companyId: user.companyId,
          fullName: lead.leadName,
          email,
          phone: lead.phone || "Not provided",
          companyName: lead.projectName,
          address: ""
        }
      });
      await tx.lead.update({ where: { id }, data: { status: LeadStatus.WON } });
      await tx.notification.create({
        data: {
          companyId: user.companyId,
          title: "Lead converted to client",
          message: `${lead.leadName} is now available in CRM clients.`,
          type: "SUCCESS"
        }
      });
      return convertedClient;
    });
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPDATE_LEAD, entityType: "Lead", entityId: id, description: "Lead converted to client" });
    return client;
  }
  @Post(":id/notes") addNote(@CurrentUser() user: any, @Param("id") id: string, @Body() dto: CommunicationNoteDto) {
    return (this.resources as any).prisma.communicationNote.create({
      data: { companyId: user.companyId, leadId: id, note: dto.note, createdBy: user.userId || user.sub }
    });
  }
  @Delete(":id") async remove(@CurrentUser() user: any, @Param("id") id: string) {
    const result = await this.resources.remove(this.model, user.companyId, id);
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.DELETE_RECORD, entityType: "Lead", entityId: id, description: "Lead archived" });
    return result;
  }
}
