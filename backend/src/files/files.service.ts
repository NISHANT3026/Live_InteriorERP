import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createReadStream, existsSync, mkdirSync, writeFileSync } from "fs";
import { extname, join } from "path";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class FilesService {
  private readonly allowedTypes = new Set(["application/pdf", "image/png", "image/jpeg", "image/webp"]);
  private readonly maxBytes = 10 * 1024 * 1024;

  constructor(private readonly config: ConfigService, private readonly prisma: PrismaService) {}

  getStorageMode() {
    const bucket = this.config.get<string>("AWS_S3_BUCKET");
    const region = this.config.get<string>("AWS_REGION");
    return bucket && region ? "s3-ready" : "local-metadata";
  }

  describeUploadTarget(fileName: string, fileSizeBytes: number, contentType: string) {
    this.validateFile(fileName, fileSizeBytes, contentType);

    const mode = this.getStorageMode();
    if (mode === "s3-ready") {
      return {
        mode,
        bucket: this.config.get<string>("AWS_S3_BUCKET"),
        region: this.config.get<string>("AWS_REGION"),
        key: `uploads/${Date.now()}-${fileName}`
      };
    }

    return {
      mode,
      key: `local-dev/${Date.now()}-${fileName}`
    };
  }

  async uploadLocalFile(companyId: string, uploadedBy: string, file?: { originalname: string; size: number; mimetype: string; buffer: Buffer }) {
    if (!file) throw new BadRequestException("File is required");
    this.validateFile(file.originalname, file.size, file.mimetype);

    const uploadRoot = join(process.cwd(), "uploads", companyId);
    if (!existsSync(uploadRoot)) mkdirSync(uploadRoot, { recursive: true });

    const extension = extname(file.originalname).toLowerCase();
    const safeBase = file.originalname
      .replace(extension, "")
      .replace(/[^a-z0-9-_]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "interiorerp-file";
    const storedName = `${Date.now()}-${safeBase}${extension}`;
    const diskPath = join(uploadRoot, storedName);
    writeFileSync(diskPath, file.buffer);

    return this.prisma.fileAsset.create({
      data: {
        companyId,
        fileName: file.originalname,
        fileSize: this.formatBytes(file.size),
        fileUrl: `/uploads/${companyId}/${storedName}`,
        uploadedBy
      }
    });
  }

  async getDownload(companyId: string, id: string) {
    const asset = await this.prisma.fileAsset.findFirst({
      where: { id, companyId, isDeleted: false }
    });
    if (!asset) throw new NotFoundException("File not found");
    const relativePath = asset.fileUrl.replace(/^\/uploads\//, "");
    const diskPath = join(process.cwd(), "uploads", relativePath);
    if (!existsSync(diskPath)) throw new NotFoundException("Local file is missing from disk");
    return {
      asset,
      stream: createReadStream(diskPath)
    };
  }

  validateFile(fileName: string, fileSizeBytes: number, contentType: string) {
    const extension = extname(fileName).toLowerCase();
    const acceptedExtension = [".pdf", ".png", ".jpg", ".jpeg", ".webp"].includes(extension);
    if (!this.allowedTypes.has(contentType) || !acceptedExtension) {
      throw new BadRequestException("Unsupported file type. Upload PDF, PNG, JPG, JPEG, or WEBP files.");
    }
    if (fileSizeBytes > this.maxBytes) {
      throw new BadRequestException("File size exceeds 10MB limit");
    }
  }

  private formatBytes(bytes: number) {
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
}
