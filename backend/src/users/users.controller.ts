import { BadRequestException, Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { IsEmail, IsEnum, IsOptional, IsString, Matches, MinLength } from "class-validator";
import * as bcrypt from "bcrypt";
import { AuditAction, UserApprovalStatus, UserRole } from "@prisma/client";
import { AuditLogService } from "../audit-logs/audit-log.service";
import { CurrentUser } from "../common/current-user.decorator";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
import { Roles } from "../common/roles.decorator";
import { RolesGuard } from "../common/roles.guard";
import { PrismaService } from "../prisma/prisma.service";

const strongPasswordMessage = "Password must be at least 8 characters and include uppercase, lowercase, number, and symbol.";

class RejectUserDto {
  @IsString() rejectionReason!: string;
}

class CreateUserByAdminDto {
  @IsString() fullName!: string;
  @IsEmail() businessEmail!: string;
  @IsOptional() @IsString() mobileNumber?: string;
  @IsOptional() @IsString() department?: string;
  @IsEnum(UserRole) role!: UserRole;
  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/, { message: strongPasswordMessage })
  password!: string;
}

@Controller("users")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class UsersController {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditLogService) {}

  private readonly safeSelect = {
    id: true,
    companyId: true,
    fullName: true,
    businessEmail: true,
    mobileNumber: true,
    department: true,
    role: true,
    isApproved: true,
    approvalStatus: true,
    approvedBy: true,
    approvedAt: true,
    rejectedBy: true,
    rejectedAt: true,
    rejectionReason: true,
    createdByAdmin: true,
    createdAt: true,
    company: { select: { name: true } }
  };

  @Get()
  findCompanyUsers(@CurrentUser() user: any) {
    return this.prisma.user.findMany({
      where: { companyId: user.companyId },
      select: this.safeSelect,
      orderBy: { createdAt: "desc" }
    });
  }

  @Get("approvals/pending")
  pendingApprovals() {
    return this.prisma.user.findMany({
      where: { approvalStatus: UserApprovalStatus.PENDING, createdByAdmin: false },
      select: this.safeSelect,
      orderBy: { createdAt: "asc" }
    });
  }

  @Post("approvals/:id/approve")
  async approve(@CurrentUser() admin: any, @Param("id") id: string) {
    const target = await this.prisma.user.findUnique({ where: { id } });
    if (!target) throw new BadRequestException("User request not found");
    if (target.approvalStatus !== UserApprovalStatus.PENDING) {
      throw new BadRequestException("Only pending requests can be approved");
    }

    const approved = await this.prisma.user.update({
      where: { id },
      data: {
        approvalStatus: UserApprovalStatus.APPROVED,
        isApproved: true,
        approvedBy: admin.userId || admin.sub,
        approvedAt: new Date(),
        rejectedBy: null,
        rejectedAt: null,
        rejectionReason: null
      },
      select: this.safeSelect
    });

    await this.prisma.notification.create({
      data: {
        companyId: approved.companyId,
        title: "Account Approved",
        message: `${approved.fullName}'s account has been approved.`,
        type: "SUCCESS"
      }
    });
    await this.audit.record({
      companyId: approved.companyId,
      userId: admin.userId || admin.sub,
      action: AuditAction.USER_APPROVED,
      entityType: "User",
      entityId: approved.id,
      description: "User approved by administrator"
    });
    return approved;
  }

  @Post("approvals/:id/reject")
  async reject(@CurrentUser() admin: any, @Param("id") id: string, @Body() dto: RejectUserDto) {
    const target = await this.prisma.user.findUnique({ where: { id } });
    if (!target) throw new BadRequestException("User request not found");
    if (target.approvalStatus !== UserApprovalStatus.PENDING) {
      throw new BadRequestException("Only pending requests can be rejected");
    }

    const rejected = await this.prisma.user.update({
      where: { id },
      data: {
        approvalStatus: UserApprovalStatus.REJECTED,
        isApproved: false,
        rejectedBy: admin.userId || admin.sub,
        rejectedAt: new Date(),
        rejectionReason: dto.rejectionReason,
        refreshTokenHash: null,
        refreshTokenVersion: { increment: 1 }
      },
      select: this.safeSelect
    });

    await this.prisma.notification.create({
      data: {
        companyId: rejected.companyId,
        title: "Account Rejected",
        message: `${rejected.fullName}'s account request was rejected.`,
        type: "ALERT"
      }
    });
    await this.audit.record({
      companyId: rejected.companyId,
      userId: admin.userId || admin.sub,
      action: AuditAction.USER_REJECTED,
      entityType: "User",
      entityId: rejected.id,
      description: "User rejected by administrator",
      metadata: { rejectionReason: dto.rejectionReason }
    });
    return rejected;
  }

  @Post()
  async createByAdmin(@CurrentUser() admin: any, @Body() dto: CreateUserByAdminDto) {
    const existing = await this.prisma.user.findUnique({ where: { businessEmail: dto.businessEmail } });
    if (existing) throw new BadRequestException("Business email is already registered");

    const user = await this.prisma.user.create({
      data: {
        companyId: admin.companyId,
        fullName: dto.fullName,
        businessEmail: dto.businessEmail,
        mobileNumber: dto.mobileNumber,
        department: dto.department,
        role: dto.role,
        passwordHash: await bcrypt.hash(dto.password, 12),
        approvalStatus: UserApprovalStatus.APPROVED,
        isApproved: true,
        approvedBy: admin.userId || admin.sub,
        approvedAt: new Date(),
        createdByAdmin: true
      },
      select: this.safeSelect
    });

    await this.prisma.notification.create({
      data: {
        companyId: user.companyId,
        title: "Account Created",
        message: `${user.fullName}'s account was created by an administrator.`,
        type: "SUCCESS"
      }
    });
    await this.audit.record({
      companyId: user.companyId,
      userId: admin.userId || admin.sub,
      action: AuditAction.USER_CREATED_BY_ADMIN,
      entityType: "User",
      entityId: user.id,
      description: "User created directly by administrator"
    });
    return user;
  }
}
