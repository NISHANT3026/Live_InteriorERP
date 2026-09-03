import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from "@nestjs/common";
import { AuditAction, UserRole } from "@prisma/client";
import { AuditLogService } from "../audit-logs/audit-log.service";
import { TaskDto, UpdateTaskDto } from "../common/business.dto";
import { CurrentUser } from "../common/current-user.decorator";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
import { ResourceController } from "../common/resource.controller";
import { ListQuery, ResourceService } from "../common/resource.service";
import { Roles } from "../common/roles.decorator";
import { RolesGuard } from "../common/roles.guard";

@Controller("tasks")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SITE_SUPERVISOR)
export class TasksController extends ResourceController<TaskDto> {
  protected readonly model = "task";
  protected readonly include = { project: { select: { name: true } } };
  constructor(resources: ResourceService, private readonly audit: AuditLogService) { super(resources); }

  @Get() findMany(@CurrentUser() user: any, @Query() query: ListQuery) { return this.resources.findMany(this.model, user.companyId, this.include, query); }
  @Get(":id") findOne(@CurrentUser() user: any, @Param("id") id: string) { return this.resources.findOne(this.model, user.companyId, id, this.include); }
  @Post() async create(@CurrentUser() user: any, @Body() dto: TaskDto) {
    const task = await this.resources.create(this.model, user.companyId, dto, this.include);
    await (this.resources as any).prisma.notification.create({
      data: { companyId: user.companyId, title: "Task created", message: task.title, type: "TASK" }
    });
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPDATE_TASK, entityType: "Task", entityId: task.id, description: "Task created" });
    return task;
  }
  @Put(":id") async update(@CurrentUser() user: any, @Param("id") id: string, @Body() dto: UpdateTaskDto) {
    const task = await this.resources.update(this.model, user.companyId, id, dto, this.include);
    await (this.resources as any).prisma.notification.create({
      data: { companyId: user.companyId, title: "Task updated", message: task.title, type: "TASK" }
    });
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPDATE_TASK, entityType: "Task", entityId: id, description: "Task updated" });
    return task;
  }
  @Delete(":id") async remove(@CurrentUser() user: any, @Param("id") id: string) {
    const result = await this.resources.remove(this.model, user.companyId, id);
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.DELETE_RECORD, entityType: "Task", entityId: id, description: "Task archived" });
    return result;
  }
}
