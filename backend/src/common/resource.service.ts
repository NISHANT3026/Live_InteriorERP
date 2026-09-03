import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

type ModelName =
  | "lead"
  | "client"
  | "quotation"
  | "project"
  | "task"
  | "invoice"
  | "payment"
  | "labour"
  | "labourAttendance"
  | "fileAsset"
  | "notification";

export type ListQuery = {
  page?: string | number;
  limit?: string | number;
  search?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
};

@Injectable()
export class ResourceService {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(model: ModelName, companyId: string, include?: any, query: ListQuery = {}) {
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(query.limit || 25)));
    const where = this.buildWhere(model, companyId, query);
    const orderBy = this.buildOrderBy(model, query);
    const [data, total] = await Promise.all([
      (this.prisma[model] as any).findMany({
        where,
        include,
        orderBy,
        skip: (page - 1) * limit,
        take: limit
      }),
      (this.prisma[model] as any).count({ where })
    ]);

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit))
      }
    };
  }

  async findOne(model: ModelName, companyId: string, id: string, include?: any) {
    const item = await (this.prisma[model] as any).findFirst({
      where: { id, companyId, ...(this.supportsSoftDelete(model) ? { isDeleted: false } : {}) },
      include
    });
    if (!item) throw new NotFoundException("Record not found");
    return item;
  }

  async create(model: ModelName, companyId: string, data: any, include?: any) {
    await this.assertRelatedRecordsBelongToCompany(model, companyId, data);
    return (this.prisma[model] as any).create({
      data: this.prepareData(model, companyId, data),
      include
    });
  }

  async update(model: ModelName, companyId: string, id: string, data: any, include?: any) {
    await this.findOne(model, companyId, id);
    await this.assertRelatedRecordsBelongToCompany(model, companyId, data);
    return (this.prisma[model] as any).update({
      where: { id },
      data: this.prepareUpdateData(model, data),
      include
    });
  }

  async remove(model: ModelName, companyId: string, id: string) {
    await this.findOne(model, companyId, id);
    if (this.supportsSoftDelete(model)) {
      await (this.prisma[model] as any).update({
        where: { id },
        data: { isDeleted: true, deletedAt: new Date() }
      });
      return { success: true };
    }
    await (this.prisma[model] as any).delete({ where: { id } });
    return { success: true };
  }

  private prepareData(model: ModelName, companyId: string, data: any) {
    if ("companyId" in data) throw new BadRequestException("companyId is derived from authentication");
    const normalized = this.normalizeDates(model, { ...data, companyId });
    if (model === "quotation") {
      return { ...normalized, items: { create: data.items || [] } };
    }
    if (model === "invoice") {
      return {
        ...normalized,
        invoiceNumber: normalized.invoiceNumber || `INV-${Date.now()}`,
        pendingAmount: normalized.pendingAmount ?? normalized.amount
      };
    }
    if (model === "labourAttendance") {
      return normalized;
    }
    return normalized;
  }

  private prepareUpdateData(model: ModelName, data: any) {
    if ("companyId" in data) throw new BadRequestException("companyId is derived from authentication");
    const clean = this.normalizeDates(model, { ...data });
    delete clean.items;
    return clean;
  }

  private normalizeDates(model: ModelName, data: any) {
    for (const key of ["followUpDate", "startDate", "endDate", "dueDate", "paymentDate", "date"]) {
      if (data[key]) data[key] = new Date(data[key]);
    }
    if (model === "quotation" && Array.isArray(data.items)) {
      data.items = data.items.map((item: any) => ({ ...item }));
    }
    return data;
  }

  private async assertRelatedRecordsBelongToCompany(model: ModelName, companyId: string, data: any) {
    const checks: Array<[ModelName, string | undefined]> = [];
    if (["quotation", "project"].includes(model)) checks.push(["client", data.clientId]);
    if (model === "project") checks.push(["quotation", data.quotationId]);
    if (["task", "invoice"].includes(model)) checks.push(["project", data.projectId]);
    if (model === "payment") checks.push(["invoice", data.invoiceId]);
    if (model === "labourAttendance") checks.push(["labour", data.labourId]);

    for (const [relatedModel, id] of checks) {
      if (!id) continue;
      const related = await (this.prisma[relatedModel] as any).findFirst({
        where: { id, companyId, ...(this.supportsSoftDelete(relatedModel) ? { isDeleted: false } : {}) }
      });
      if (!related) throw new BadRequestException("Related record does not belong to this company");
    }
  }

  private supportsSoftDelete(model: ModelName) {
    return !["labourAttendance"].includes(model);
  }

  private buildWhere(model: ModelName, companyId: string, query: ListQuery) {
    const where: any = { companyId, ...(this.supportsSoftDelete(model) ? { isDeleted: false } : {}) };
    if (query.status) where.status = query.status;
    if (query.search) {
      const fields = this.searchFields(model);
      if (fields.length) {
        where.OR = fields.map((field) => ({
          [field]: { contains: query.search, mode: "insensitive" }
        }));
      }
    }
    return where;
  }

  private buildOrderBy(model: ModelName, query: ListQuery) {
    const allowed = new Set(["createdAt", "updatedAt", "dueDate", "date", "paymentDate", "followUpDate", "leadName", "fullName", "name", "title", "invoiceNumber", "fileName"]);
    const fallback = model === "labourAttendance" ? "date" : "createdAt";
    const sortBy = query.sortBy && allowed.has(String(query.sortBy)) ? String(query.sortBy) : fallback;
    return { [sortBy]: query.sortOrder === "asc" ? "asc" : "desc" };
  }

  private searchFields(model: ModelName) {
    const map: Record<ModelName, string[]> = {
      lead: ["leadName", "email", "phone", "projectName", "projectScope", "source"],
      client: ["fullName", "email", "phone", "companyName", "address"],
      quotation: ["quotationNumber", "projectScope"],
      project: ["name", "siteStatus", "assignedSupervisor"],
      task: ["title", "description", "assignedTo"],
      invoice: ["invoiceNumber"],
      payment: ["transactionRef"],
      labour: ["fullName", "skillType", "mobile"],
      labourAttendance: ["remarks"],
      fileAsset: ["fileName", "uploadedBy"],
      notification: ["title", "message"]
    };
    return map[model];
  }
}
