import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from "@nestjs/common";
import { AuditAction, UserRole } from "@prisma/client";
import { AuditLogService } from "../audit-logs/audit-log.service";
import { ClientDto, CommunicationNoteDto, UpdateClientDto } from "../common/business.dto";
import { CurrentUser } from "../common/current-user.decorator";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
import { ResourceController } from "../common/resource.controller";
import { ListQuery, ResourceService } from "../common/resource.service";
import { Roles } from "../common/roles.decorator";
import { RolesGuard } from "../common/roles.guard";

@Controller("clients")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.STAFF)
export class ClientsController extends ResourceController<ClientDto> {
  protected readonly model = "client";
  constructor(resources: ResourceService, private readonly audit: AuditLogService) { super(resources); }

  @Get() findMany(@CurrentUser() user: any, @Query() query: ListQuery) { return this.resources.findMany(this.model, user.companyId, undefined, query); }
  @Get(":id") findOne(@CurrentUser() user: any, @Param("id") id: string) { return this.resources.findOne(this.model, user.companyId, id); }
  @Post() async create(@CurrentUser() user: any, @Body() dto: ClientDto) {
    const client = await this.resources.create(this.model, user.companyId, dto);
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPDATE_CLIENT, entityType: "Client", entityId: client.id, description: "Client created" });
    return client;
  }
  @Put(":id") async update(@CurrentUser() user: any, @Param("id") id: string, @Body() dto: UpdateClientDto) {
    const client = await this.resources.update(this.model, user.companyId, id, dto);
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPDATE_CLIENT, entityType: "Client", entityId: id, description: "Client updated" });
    return client;
  }
  @Get(":id/projects") projectHistory(@CurrentUser() user: any, @Param("id") id: string) {
    return (this.resources as any).prisma.project.findMany({ where: { companyId: user.companyId, clientId: id, isDeleted: false }, orderBy: { createdAt: "desc" } });
  }
  @Post(":id/notes") addNote(@CurrentUser() user: any, @Param("id") id: string, @Body() dto: CommunicationNoteDto) {
    return (this.resources as any).prisma.communicationNote.create({
      data: { companyId: user.companyId, clientId: id, note: dto.note, createdBy: user.userId || user.sub }
    });
  }
  @Delete(":id") async remove(@CurrentUser() user: any, @Param("id") id: string) {
    const result = await this.resources.remove(this.model, user.companyId, id);
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.DELETE_RECORD, entityType: "Client", entityId: id, description: "Client archived" });
    return result;
  }
}
