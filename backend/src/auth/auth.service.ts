import { BadRequestException, HttpException, HttpStatus, Injectable, NotImplementedException, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { AuditAction, UserApprovalStatus, UserRole } from "@prisma/client";
import * as bcrypt from "bcrypt";
import { randomBytes } from "crypto";
import { PrismaService } from "../prisma/prisma.service";
import { ForgotPasswordDto, GoogleAuthDto, LoginDto, RefreshDto, ResetPasswordDto, SignupDto } from "./dto";

@Injectable()
export class AuthService {
  private readonly loginFailures = new Map<string, { count: number; blockedUntil?: number }>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService
  ) {}

  async signup(dto: SignupDto) {
    const existing = await this.prisma.user.findUnique({ where: { businessEmail: dto.businessEmail } });
    if (existing) throw new BadRequestException("Business email is already registered");

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const company = await this.prisma.company.create({
      data: {
        name: dto.companyName,
        users: {
          create: {
            fullName: dto.fullName,
            businessEmail: dto.businessEmail,
            mobileNumber: dto.mobileNumber,
            department: dto.department,
            passwordHash,
            role: UserRole.EMPLOYEE,
            approvalStatus: UserApprovalStatus.PENDING,
            isApproved: false,
            createdByAdmin: false
          }
        }
      },
      include: { users: true }
    });

    const createdUser = company.users[0];
    await this.prisma.auditLog.create({
      data: {
        companyId: createdUser.companyId,
        userId: createdUser.id,
        action: AuditAction.USER_REGISTERED,
        entityType: "User",
        entityId: createdUser.id,
        description: "User registration request created and queued for administrator approval"
      }
    });
    await this.prisma.notification.create({
      data: {
        companyId: createdUser.companyId,
        title: "Account Pending Approval",
        message: `${createdUser.fullName} requested access and is pending administrator approval.`,
        type: "ALERT"
      }
    });
    return {
      success: true,
      approvalStatus: createdUser.approvalStatus,
      message: "Your account is pending administrator approval."
    };
  }

  async login(dto: LoginDto) {
    this.assertLoginAllowed(dto.businessEmail);
    const user = await this.prisma.user.findUnique({ where: { businessEmail: dto.businessEmail } });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      await this.recordFailedLogin(dto.businessEmail);
      throw new UnauthorizedException("Invalid credentials");
    }
    if (user.approvalStatus === UserApprovalStatus.REJECTED) {
      throw new UnauthorizedException("Your registration request was rejected.");
    }
    if (user.approvalStatus !== UserApprovalStatus.APPROVED || !user.isApproved) {
      throw new UnauthorizedException("Your account is pending administrator approval.");
    }
    this.loginFailures.delete(dto.businessEmail.toLowerCase());
    const result = await this.issueTokens(user);
    await this.prisma.auditLog.create({
      data: {
        companyId: user.companyId,
        userId: user.id,
        action: AuditAction.LOGIN,
        entityType: "User",
        entityId: user.id,
        description: "User logged in"
      }
    });
    return result;
  }

  async refresh(dto: RefreshDto) {
    try {
      const payload = await this.jwt.verifyAsync(dto.refreshToken, {
        secret: this.config.get<string>("JWT_REFRESH_SECRET")
      });
      const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user?.refreshTokenHash || user.refreshTokenVersion !== payload.tokenVersion) {
        throw new UnauthorizedException("Invalid refresh token");
      }
      const matches = await bcrypt.compare(dto.refreshToken, user.refreshTokenHash);
      if (!matches) throw new UnauthorizedException("Invalid refresh token");
      return this.issueTokens(user);
    } catch {
      throw new UnauthorizedException("Invalid refresh token");
    }
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        companyId: true,
        fullName: true,
        businessEmail: true,
        mobileNumber: true,
        role: true,
        department: true,
        isApproved: true,
        approvalStatus: true,
        createdAt: true,
        company: { select: { id: true, name: true } }
      }
    });
    if (!user) throw new UnauthorizedException();
    return user;
  }

  async logout(userId: string) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { refreshTokenHash: null, refreshTokenVersion: { increment: 1 } }
    });
    await this.prisma.auditLog.create({
      data: {
        companyId: user.companyId,
        userId: user.id,
        action: AuditAction.LOGOUT,
        entityType: "User",
        entityId: user.id,
        description: "User logged out"
      }
    });
    return { success: true };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { businessEmail: dto.businessEmail } });
    let devResetToken: string | undefined;
    if (user) {
      const token = randomBytes(32).toString("hex");
      devResetToken = token;
      await this.prisma.passwordResetToken.create({
        data: {
          companyId: user.companyId,
          userId: user.id,
          tokenHash: await bcrypt.hash(token, 12),
          expiresAt: new Date(Date.now() + 1000 * 60 * 30)
        }
      });
    }
    const response: Record<string, unknown> = {
      success: true,
      message: "If this business email exists, password reset instructions will be sent."
    };
    if (this.config.get<string>("NODE_ENV") !== "production" && devResetToken) {
      response.devResetToken = devResetToken;
      response.message = "Password reset token created for local development. Email delivery is not configured.";
    }
    return response;
  }

  async resetPassword(dto: ResetPasswordDto) {
    const tokens = await this.prisma.passwordResetToken.findMany({
      where: { usedAt: null, expiresAt: { gt: new Date() } },
      include: { user: true },
      orderBy: { createdAt: "desc" },
      take: 20
    });

    for (const resetToken of tokens) {
      if (await bcrypt.compare(dto.token, resetToken.tokenHash)) {
        await this.prisma.$transaction([
          this.prisma.user.update({
            where: { id: resetToken.userId },
            data: {
              passwordHash: await bcrypt.hash(dto.newPassword, 12),
              refreshTokenHash: null,
              refreshTokenVersion: { increment: 1 }
            }
          }),
          this.prisma.passwordResetToken.update({
            where: { id: resetToken.id },
            data: { usedAt: new Date() }
          })
        ]);
        await this.prisma.auditLog.create({
          data: {
            companyId: resetToken.companyId,
            userId: resetToken.userId,
            action: AuditAction.PASSWORD_RESET,
            entityType: "User",
            entityId: resetToken.userId,
            description: "Password reset completed"
          }
        });
        return { success: true, message: "Password has been reset. Please sign in again." };
      }
    }

    throw new BadRequestException("Invalid or expired reset token");
  }

  google(_dto: GoogleAuthDto) {
    throw new NotImplementedException("Google login is not configured for this deployment.");
  }

  private assertLoginAllowed(email: string) {
    const state = this.loginFailures.get(email.toLowerCase());
    if (state?.blockedUntil && state.blockedUntil > Date.now()) {
      throw new HttpException("Too many failed login attempts. Please wait before trying again.", HttpStatus.TOO_MANY_REQUESTS);
    }
  }

  private async recordFailedLogin(email: string) {
    await new Promise((resolve) => setTimeout(resolve, 350));
    const key = email.toLowerCase();
    const state = this.loginFailures.get(key) || { count: 0 };
    const count = state.count + 1;
    this.loginFailures.set(key, {
      count,
      blockedUntil: count >= 5 ? Date.now() + 5 * 60 * 1000 : undefined
    });
  }

  private async issueTokens(user: { id: string; companyId: string; role: UserRole; businessEmail: string; fullName: string; mobileNumber?: string | null; department?: string | null; isApproved?: boolean; approvalStatus?: UserApprovalStatus; createdAt: Date }) {
    const payload = { sub: user.id, userId: user.id, companyId: user.companyId, role: user.role, email: user.businessEmail };
    const refreshed = await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshTokenVersion: { increment: 1 } }
    });

    const accessToken = await this.jwt.signAsync(payload, {
      secret: this.config.get<string>("JWT_ACCESS_SECRET"),
      expiresIn: this.config.get<string>("JWT_ACCESS_EXPIRES_IN") || "15m"
    });
    const refreshToken = await this.jwt.signAsync(
      { ...payload, tokenVersion: refreshed.refreshTokenVersion },
      {
        secret: this.config.get<string>("JWT_REFRESH_SECRET"),
        expiresIn: this.config.get<string>("JWT_REFRESH_EXPIRES_IN") || "7d"
      }
    );

    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshTokenHash: await bcrypt.hash(refreshToken, 12) }
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        companyId: user.companyId,
        fullName: user.fullName,
        businessEmail: user.businessEmail,
        mobileNumber: user.mobileNumber,
        department: user.department,
        role: user.role,
        isApproved: user.isApproved,
        approvalStatus: user.approvalStatus,
        createdAt: user.createdAt
      }
    };
  }
}
