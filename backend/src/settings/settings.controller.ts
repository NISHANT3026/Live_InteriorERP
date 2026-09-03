import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from "@nestjs/common";
import { UserRole } from "@prisma/client";
import { SettingDto, UpdateSettingDto } from "../common/business.dto";
import { CurrentUser } from "../common/current-user.decorator";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
import { Roles } from "../common/roles.decorator";
import { RolesGuard } from "../common/roles.guard";
import { PrismaService } from "../prisma/prisma.service";

@Controller("settings")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class SettingsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  findMany(@CurrentUser() user: any) {
    return this.prisma.companySetting.findMany({
      where: { companyId: user.companyId },
      orderBy: { key: "asc" }
    });
  }

  @Post()
  upsert(@CurrentUser() user: any, @Body() dto: SettingDto) {
    return this.prisma.companySetting.upsert({
      where: { companyId_key: { companyId: user.companyId, key: dto.key } },
      create: { companyId: user.companyId, key: dto.key, value: dto.value },
      update: { value: dto.value }
    });
  }

  @Put(":key")
  update(@CurrentUser() user: any, @Param("key") key: string, @Body() dto: UpdateSettingDto) {
    return this.prisma.companySetting.update({
      where: { companyId_key: { companyId: user.companyId, key } },
      data: { value: dto.value }
    });
  }

  @Delete(":key")
  async remove(@CurrentUser() user: any, @Param("key") key: string) {
    await this.prisma.companySetting.delete({ where: { companyId_key: { companyId: user.companyId, key } } });
    return { success: true };
  }
}
