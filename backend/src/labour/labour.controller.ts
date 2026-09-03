import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, Post, Put, Query, UseGuards } from "@nestjs/common";
import { AttendanceStatus, AuditAction, UserRole } from "@prisma/client";
import { AuditLogService } from "../audit-logs/audit-log.service";
import { AttendanceDto, LabourDto, UpdateLabourDto } from "../common/business.dto";
import { CurrentUser } from "../common/current-user.decorator";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
import { ResourceController } from "../common/resource.controller";
import { ListQuery, ResourceService } from "../common/resource.service";
import { Roles } from "../common/roles.decorator";
import { RolesGuard } from "../common/roles.guard";
import { PrismaService } from "../prisma/prisma.service";

@Controller("labour")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.LABOUR_MANAGER)
export class LabourController extends ResourceController<LabourDto> {
  protected readonly model = "labour";
  constructor(resources: ResourceService, private readonly audit: AuditLogService, private readonly prisma: PrismaService) { super(resources); }

  @Get() findMany(@CurrentUser() user: any, @Query() query: ListQuery) { return this.resources.findMany(this.model, user.companyId, undefined, query); }

  @Get("attendance")
  attendance(@CurrentUser() user: any, @Query() query: ListQuery) {
    return this.resources.findMany("labourAttendance", user.companyId, { labour: { select: { fullName: true } } }, query);
  }

  @Post("attendance")
  async markAttendance(@CurrentUser() user: any, @Body() dto: AttendanceDto) {
    const date = this.normalizeAttendanceDate(dto.date);
    const labour = await this.prisma.labour.findFirst({
      where: { id: dto.labourId, companyId: user.companyId, isDeleted: false }
    });
    if (!labour) throw new NotFoundException("Labour record not found");

    const status = dto.status ?? (dto.isPresent ? AttendanceStatus.PRESENT : AttendanceStatus.ABSENT);
    const remarks = (dto.remarks ?? dto.note)?.trim() || undefined;
    const attendance = await this.prisma.labourAttendance.upsert({
      where: {
        companyId_labourId_date: {
          companyId: user.companyId,
          labourId: dto.labourId,
          date
        }
      },
      create: {
        companyId: user.companyId,
        labourId: dto.labourId,
        date,
        isPresent: dto.isPresent,
        status,
        remarks
      },
      update: {
        isPresent: dto.isPresent,
        status,
        remarks
      },
      include: { labour: { select: { fullName: true } } }
    });
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPDATE_ATTENDANCE, entityType: "LabourAttendance", entityId: attendance.id, description: "Attendance marked" });
    return attendance;
  }

  private normalizeAttendanceDate(value: string) {
    const dateOnly = value?.slice(0, 10);
    const parsed = new Date(`${dateOnly}T00:00:00.000Z`);
    if (!dateOnly || Number.isNaN(parsed.getTime())) {
      throw new BadRequestException("Invalid attendance date");
    }
    return parsed;
  }

  @Get(":id") findOne(@CurrentUser() user: any, @Param("id") id: string) { return this.resources.findOne(this.model, user.companyId, id); }
  @Post() async create(@CurrentUser() user: any, @Body() dto: LabourDto) {
    const labour = await this.resources.create(this.model, user.companyId, dto);
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPDATE_LABOUR, entityType: "Labour", entityId: labour.id, description: "Labour created" });
    return labour;
  }
  @Put(":id") async update(@CurrentUser() user: any, @Param("id") id: string, @Body() dto: UpdateLabourDto) {
    const labour = await this.resources.update(this.model, user.companyId, id, dto);
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPDATE_LABOUR, entityType: "Labour", entityId: id, description: "Labour updated" });
    return labour;
  }
  @Delete(":id") async remove(@CurrentUser() user: any, @Param("id") id: string) {
    const result = await this.resources.remove(this.model, user.companyId, id);
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.DELETE_RECORD, entityType: "Labour", entityId: id, description: "Labour archived" });
    return result;
  }
}
