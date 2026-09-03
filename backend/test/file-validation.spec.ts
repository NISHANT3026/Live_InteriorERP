import assert from "node:assert/strict";
import { BadRequestException } from "@nestjs/common";
import { FilesService } from "../src/files/files.service";

const service = new FilesService(
  { get: () => undefined } as any,
  {} as any
);

service.validateFile("plan.pdf", 1024, "application/pdf");
service.validateFile("render.webp", 1024, "image/webp");

assert.throws(
  () => service.validateFile("malware.exe", 1024, "application/octet-stream"),
  BadRequestException
);

assert.throws(
  () => service.validateFile("large.pdf", 11 * 1024 * 1024, "application/pdf"),
  BadRequestException
);

console.log("file-validation.spec.ts passed");
