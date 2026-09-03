import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from "@nestjs/common";
import { AuditAction, UserRole } from "@prisma/client";
import { AuditLogService } from "../audit-logs/audit-log.service";
import { NotificationDto, UpdateNotificationDto } from "../common/business.dto";
import { CurrentUser } from "../common/current-user.decorator";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
import { ResourceController } from "../common/resource.controller";
import { ListQuery, ResourceService } from "../common/resource.service";
import { Roles } from "../common/roles.decorator";
import { RolesGuard } from "../common/roles.guard";

@Controller("notifications")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.STAFF, UserRole.ACCOUNTANT, UserRole.SITE_SUPERVISOR, UserRole.LABOUR_MANAGER)
export class NotificationsController extends ResourceController<NotificationDto> {
  protected readonly model = "notification";
  constructor(resources: ResourceService, private readonly audit: AuditLogService) { super(resources); }

  @Get() findMany(@CurrentUser() user: any, @Query() query: ListQuery) { return this.resources.findMany(this.model, user.companyId, undefined, query); }
  @Get(":id") findOne(@CurrentUser() user: any, @Param("id") id: string) { return this.resources.findOne(this.model, user.companyId, id); }
  @Post() create(@CurrentUser() user: any, @Body() dto: NotificationDto) { return this.resources.create(this.model, user.companyId, dto); }
  @Put(":id") update(@CurrentUser() user: any, @Param("id") id: string, @Body() dto: UpdateNotificationDto) { return this.resources.update(this.model, user.companyId, id, dto); }
  @Delete(":id") remove(@CurrentUser() user: any, @Param("id") id: string) { return this.resources.remove(this.model, user.companyId, id); }

  @Put("mark-all/read")
  async markAllRead(@CurrentUser() user: any) {
    await (this.resources as any).prisma.notification.updateMany({
      where: { companyId: user.companyId, isRead: false, isDeleted: false },
      data: { isRead: true }
    });
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.READ_NOTIFICATION, entityType: "Notification", description: "All notifications marked read" });
    return { success: true };
  }

  @Put(":id/read")
  async markRead(@CurrentUser() user: any, @Param("id") id: string) {
    const notification = await this.resources.update("notification", user.companyId, id, { isRead: true });
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.READ_NOTIFICATION, entityType: "Notification", entityId: id, description: "Notification marked read" });
    return notification;
  }
}
