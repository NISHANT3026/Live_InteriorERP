import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from "@nestjs/common";
import { AuditAction, UserRole } from "@prisma/client";
import { AuditLogService } from "../audit-logs/audit-log.service";
import { ProjectDto, UpdateProjectDto } from "../common/business.dto";
import { CurrentUser } from "../common/current-user.decorator";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
import { ResourceController } from "../common/resource.controller";
import { ListQuery, ResourceService } from "../common/resource.service";
import { Roles } from "../common/roles.decorator";
import { RolesGuard } from "../common/roles.guard";

@Controller("projects")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SITE_SUPERVISOR)
export class ProjectsController extends ResourceController<ProjectDto> {
  protected readonly model = "project";
  protected readonly include = { client: { select: { fullName: true } } };
  constructor(resources: ResourceService, private readonly audit: AuditLogService) { super(resources); }

  @Get() findMany(@CurrentUser() user: any, @Query() query: ListQuery) { return this.resources.findMany(this.model, user.companyId, this.include, query); }
  @Get(":id") findOne(@CurrentUser() user: any, @Param("id") id: string) { return this.resources.findOne(this.model, user.companyId, id, this.include); }
  @Post() async create(@CurrentUser() user: any, @Body() dto: ProjectDto) {
    const project = await this.resources.create(this.model, user.companyId, dto, this.include);
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPDATE_PROJECT, entityType: "Project", entityId: project.id, description: "Project created" });
    return project;
  }
  @Put(":id") async update(@CurrentUser() user: any, @Param("id") id: string, @Body() dto: UpdateProjectDto) {
    const project = await this.resources.update(this.model, user.companyId, id, dto, this.include);
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPDATE_PROJECT, entityType: "Project", entityId: id, description: "Project updated" });
    return project;
  }
  @Delete(":id") async remove(@CurrentUser() user: any, @Param("id") id: string) {
    const result = await this.resources.remove(this.model, user.companyId, id);
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.DELETE_RECORD, entityType: "Project", entityId: id, description: "Project archived" });
    return result;
  }
}
