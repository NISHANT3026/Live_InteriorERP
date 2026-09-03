import { Controller, Get, UseGuards } from "@nestjs/common";
import { UserRole } from "@prisma/client";
import { CurrentUser } from "../common/current-user.decorator";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
import { Roles } from "../common/roles.decorator";
import { RolesGuard } from "../common/roles.guard";
import { PrismaService } from "../prisma/prisma.service";

@Controller("companies")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class CompaniesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("me")
  getCompany(@CurrentUser() user: any) {
    return this.prisma.company.findUnique({
      where: { id: user.companyId },
      select: { id: true, name: true, createdAt: true, updatedAt: true }
    });
  }
}
