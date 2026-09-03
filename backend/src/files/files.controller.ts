import { Body, Controller, Delete, Get, Param, Post, Put, Query, Res, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { AuditAction, UserRole } from "@prisma/client";
import type { Response } from "express";
import { AuditLogService } from "../audit-logs/audit-log.service";
import { FileAssetDto, FileUploadTargetDto, UpdateFileAssetDto } from "../common/business.dto";
import { CurrentUser } from "../common/current-user.decorator";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
import { ResourceController } from "../common/resource.controller";
import { ListQuery, ResourceService } from "../common/resource.service";
import { Roles } from "../common/roles.decorator";
import { RolesGuard } from "../common/roles.guard";
import { FilesService } from "./files.service";

@Controller("files")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.STAFF, UserRole.SITE_SUPERVISOR)
export class FilesController extends ResourceController<FileAssetDto> {
  protected readonly model = "fileAsset";
  constructor(resources: ResourceService, private readonly files: FilesService, private readonly audit: AuditLogService) { super(resources); }

  @Get() findMany(@CurrentUser() user: any, @Query() query: ListQuery) { return this.resources.findMany(this.model, user.companyId, undefined, query); }
  @Get(":id") findOne(@CurrentUser() user: any, @Param("id") id: string) { return this.resources.findOne(this.model, user.companyId, id); }
  @Post() create(@CurrentUser() user: any, @Body() dto: FileAssetDto) { return this.resources.create(this.model, user.companyId, dto); }
  @Post("upload-target") createUploadTarget(@Body() dto: FileUploadTargetDto) {
    return this.files.describeUploadTarget(dto.fileName, dto.fileSizeBytes, dto.contentType);
  }
  @Post("upload")
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: 10 * 1024 * 1024 } }))
  async upload(@CurrentUser() user: any, @UploadedFile() file: any) {
    const asset = await this.files.uploadLocalFile(user.companyId, user.email || user.businessEmail || "System User", file);
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPLOAD_FILE, entityType: "FileAsset", entityId: asset.id, description: "File uploaded" });
    return asset;
  }
  @Get(":id/download")
  async download(@CurrentUser() user: any, @Param("id") id: string, @Res() res: Response) {
    const { asset, stream } = await this.files.getDownload(user.companyId, id);
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.DOWNLOAD_FILE, entityType: "FileAsset", entityId: id, description: "File downloaded" });
    res.setHeader("Content-Disposition", `attachment; filename="${asset.fileName.replace(/"/g, "")}"`);
    stream.pipe(res);
  }
  @Put(":id") update(@CurrentUser() user: any, @Param("id") id: string, @Body() dto: UpdateFileAssetDto) { return this.resources.update(this.model, user.companyId, id, dto); }
  @Delete(":id") async remove(@CurrentUser() user: any, @Param("id") id: string) {
    const result = await this.resources.remove(this.model, user.companyId, id);
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.DELETE_RECORD, entityType: "FileAsset", entityId: id, description: "File archived" });
    return result;
  }
}
