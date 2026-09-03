import { BadRequestException, Body, Controller, Delete, Get, Headers, Param, Post, Put, Query, Req, UseGuards } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { AuditAction, InvoiceStatus, PaymentMode, PaymentStatus, Prisma, UserRole } from "@prisma/client";
import { createHmac } from "crypto";
import { Request } from "express";
import { AuditLogService } from "../audit-logs/audit-log.service";
import { PaymentDto, RazorpayCreateOrderDto, RazorpayRefundDto, RazorpayVerifyDto, UpdatePaymentDto } from "../common/business.dto";
import { CurrentUser } from "../common/current-user.decorator";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
import { ListQuery } from "../common/resource.service";
import { Roles } from "../common/roles.decorator";
import { RolesGuard } from "../common/roles.guard";
import { calculateInvoicePaymentState } from "../common/calculations";
import { PrismaService } from "../prisma/prisma.service";

function hmacSha256(message: string, secret: string) {
  return createHmac("sha256", secret).update(message).digest("hex");
}

async function recalculateInvoice(tx: Prisma.TransactionClient, companyId: string, invoiceId: string) {
  const invoice = await tx.invoice.findFirstOrThrow({ where: { id: invoiceId, companyId } });
  const paid = await tx.payment.aggregate({
    where: { invoiceId, companyId, isDeleted: false, paymentStatus: PaymentStatus.PAID },
    _sum: { amount: true }
  });

  const paidAmount = paid._sum.amount || new Prisma.Decimal(0);
  const { pendingAmount, status } = calculateInvoicePaymentState({
    invoiceAmount: invoice.amount,
    paidAmount,
    dueDate: invoice.dueDate
  });

  await tx.invoice.update({ where: { id: invoiceId }, data: { paidAmount, pendingAmount, status } });
}

async function assertNoOverpayment(tx: Prisma.TransactionClient, companyId: string, invoiceId: string, incomingAmount: Prisma.Decimal, excludePaymentId?: string) {
  const invoice = await tx.invoice.findFirstOrThrow({ where: { id: invoiceId, companyId } });
  const existingPaid = await tx.payment.aggregate({
    where: {
      invoiceId,
      companyId,
      isDeleted: false,
      paymentStatus: PaymentStatus.PAID,
      ...(excludePaymentId ? { id: { not: excludePaymentId } } : {})
    },
    _sum: { amount: true }
  });
  const totalAfterPayment = (existingPaid._sum.amount || new Prisma.Decimal(0)).plus(incomingAmount);
  if (totalAfterPayment.gt(invoice.amount)) {
    throw new BadRequestException("Payment cannot exceed invoice outstanding balance");
  }
}

@Controller("payments")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ACCOUNTANT)
export class PaymentsController {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditLogService, private readonly config: ConfigService) {}

  @Get()
  async findMany(@CurrentUser() user: any, @Query() query: ListQuery) {
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(query.limit || 25)));
    const where: any = {
      companyId: user.companyId,
      isDeleted: false,
      ...(query.status ? { paymentStatus: query.status } : {}),
      ...(query.search
        ? {
            OR: [
              { transactionRef: { contains: query.search, mode: "insensitive" } },
              { razorpayOrderId: { contains: query.search, mode: "insensitive" } },
              { razorpayPaymentId: { contains: query.search, mode: "insensitive" } }
            ]
          }
        : {})
    };
    const sortBy = ["createdAt", "updatedAt", "paymentDate", "amount"].includes(String(query.sortBy)) ? String(query.sortBy) : "createdAt";
    const [data, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        include: { invoice: { select: { invoiceNumber: true } } },
        orderBy: { [sortBy]: query.sortOrder === "asc" ? "asc" : "desc" },
        skip: (page - 1) * limit,
        take: limit
      }),
      this.prisma.payment.count({ where })
    ]);
    return { data, meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
  }

  @Get("history")
  history(@CurrentUser() user: any, @Query() query: ListQuery) {
    return this.findMany(user, query);
  }

  @Get(":id")
  findOne(@CurrentUser() user: any, @Param("id") id: string) {
    return this.prisma.payment.findFirstOrThrow({
      where: { id, companyId: user.companyId, isDeleted: false },
      include: { invoice: { select: { invoiceNumber: true } } }
    });
  }

  @Post()
  async create(@CurrentUser() user: any, @Body() dto: PaymentDto) {
    return this.prisma.$transaction(async (tx) => {
      await tx.invoice.findFirstOrThrow({ where: { id: dto.invoiceId, companyId: user.companyId } });
      const status = dto.status || PaymentStatus.PAID;
      if (status === PaymentStatus.PAID) await assertNoOverpayment(tx, user.companyId, dto.invoiceId, new Prisma.Decimal(dto.amount));

      const payment = await tx.payment.create({
        data: {
          companyId: user.companyId,
          invoiceId: dto.invoiceId,
          amount: new Prisma.Decimal(dto.amount),
          paymentMode: dto.paymentMode,
          paymentDate: dto.paymentDate ? new Date(dto.paymentDate) : new Date(),
          transactionRef: dto.transactionRef,
          paymentStatus: status,
          status,
          paymentMethod: dto.paymentMode
        },
        include: { invoice: { select: { invoiceNumber: true } } }
      });

      await recalculateInvoice(tx, user.companyId, dto.invoiceId);
      await tx.notification.create({
        data: { companyId: user.companyId, title: "Payment received", message: `Payment recorded for ${payment.invoice.invoiceNumber}`, type: "SUCCESS" }
      });
      await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.ADD_PAYMENT, entityType: "Payment", entityId: payment.id, description: "Payment added" });
      return payment;
    });
  }

  @Post("create-order")
  async createOrder(@CurrentUser() user: any, @Body() dto: RazorpayCreateOrderDto) {
    const keyId = this.config.get<string>("RAZORPAY_KEY_ID");
    const keySecret = this.config.get<string>("RAZORPAY_KEY_SECRET");
    const publicKey = this.config.get<string>("NEXT_PUBLIC_RAZORPAY_KEY_ID") || keyId;
    if (!keyId || !keySecret) throw new BadRequestException("Razorpay credentials are not configured");

    const invoice = await this.prisma.invoice.findFirstOrThrow({ where: { id: dto.invoiceId, companyId: user.companyId, isDeleted: false } });
    if (invoice.status === InvoiceStatus.PAID) throw new BadRequestException("Invoice is already paid");
    await this.prisma.$transaction((tx) => assertNoOverpayment(tx, user.companyId, dto.invoiceId, new Prisma.Decimal(dto.amount)));

    const receipt = `inv_${invoice.invoiceNumber}_${Date.now()}`.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 40);
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ amount: Math.round(Number(dto.amount) * 100), currency: "INR", receipt, notes: { invoiceId: invoice.id, companyId: user.companyId } })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.id) throw new BadRequestException(data.error?.description || "Razorpay order creation failed");

    const payment = await this.prisma.payment.create({
      data: {
        companyId: user.companyId,
        invoiceId: invoice.id,
        amount: new Prisma.Decimal(dto.amount),
        paymentMode: PaymentMode.ONLINE,
        paymentStatus: PaymentStatus.PENDING,
        status: PaymentStatus.PENDING,
        paymentMethod: "razorpay",
        razorpayOrderId: data.id,
        transactionRef: data.receipt || receipt
      }
    });
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.ADD_PAYMENT, entityType: "Payment", entityId: payment.id, description: "Razorpay order created", metadata: { razorpayOrderId: data.id } });
    return { orderId: data.id, amount: data.amount, currency: data.currency, key: publicKey, paymentId: payment.id };
  }

  @Post("verify")
  async verify(@CurrentUser() user: any, @Body() dto: RazorpayVerifyDto) {
    const keySecret = this.config.get<string>("RAZORPAY_KEY_SECRET");
    if (!keySecret) throw new BadRequestException("Razorpay secret is not configured");
    const expected = hmacSha256(`${dto.razorpay_order_id}|${dto.razorpay_payment_id}`, keySecret);
    if (expected !== dto.razorpay_signature) throw new BadRequestException("Invalid Razorpay payment signature");

    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.payment.findFirstOrThrow({ where: { companyId: user.companyId, razorpayOrderId: dto.razorpay_order_id, isDeleted: false } });
      if (existing.paymentStatus === PaymentStatus.PAID) return existing;
      await assertNoOverpayment(tx, user.companyId, existing.invoiceId, existing.amount, existing.id);
      const payment = await tx.payment.update({
        where: { id: existing.id },
        data: {
          paymentStatus: PaymentStatus.PAID,
          status: PaymentStatus.PAID,
          razorpayPaymentId: dto.razorpay_payment_id,
          razorpaySignature: dto.razorpay_signature,
          paymentId: dto.razorpay_payment_id,
          paymentDate: new Date()
        },
        include: { invoice: { select: { invoiceNumber: true } } }
      });
      await recalculateInvoice(tx, user.companyId, existing.invoiceId);
      await tx.notification.create({ data: { companyId: user.companyId, title: "Razorpay payment captured", message: `Payment verified for ${payment.invoice.invoiceNumber}`, type: "SUCCESS" } });
      await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPDATE_PAYMENT, entityType: "Payment", entityId: payment.id, description: "Razorpay payment verified", metadata: { razorpayOrderId: dto.razorpay_order_id, razorpayPaymentId: dto.razorpay_payment_id } });
      return payment;
    });
  }

  @Post("refund")
  async refund(@CurrentUser() user: any, @Body() dto: RazorpayRefundDto) {
    const keyId = this.config.get<string>("RAZORPAY_KEY_ID");
    const keySecret = this.config.get<string>("RAZORPAY_KEY_SECRET");
    if (!keyId || !keySecret) throw new BadRequestException("Razorpay credentials are not configured");
    const payment = await this.prisma.payment.findFirstOrThrow({ where: { id: dto.paymentId, companyId: user.companyId, isDeleted: false } });
    if (!payment.razorpayPaymentId) throw new BadRequestException("Only Razorpay payments can be refunded through this endpoint");

    const refundAmount = dto.amount ? Math.round(dto.amount * 100) : undefined;
    const response = await fetch(`https://api.razorpay.com/v1/payments/${payment.razorpayPaymentId}/refund`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(refundAmount ? { amount: refundAmount } : {})
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new BadRequestException(data.error?.description || "Razorpay refund failed");

    const updated = await this.prisma.payment.update({ where: { id: payment.id }, data: { paymentStatus: PaymentStatus.REFUNDED, status: PaymentStatus.REFUNDED } });
    await this.prisma.$transaction((tx) => recalculateInvoice(tx, user.companyId, payment.invoiceId));
    await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPDATE_PAYMENT, entityType: "Payment", entityId: payment.id, description: "Razorpay refund processed", metadata: { refundId: data.id } });
    return { success: true, refund: data, payment: updated };
  }

  @Put(":id")
  async update(@CurrentUser() user: any, @Param("id") id: string, @Body() dto: UpdatePaymentDto) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.payment.findFirstOrThrow({ where: { id, companyId: user.companyId, isDeleted: false } });
      const targetInvoiceId = dto.invoiceId || existing.invoiceId;
      if (dto.invoiceId) await tx.invoice.findFirstOrThrow({ where: { id: dto.invoiceId, companyId: user.companyId } });
      const nextStatus = dto.status || existing.paymentStatus;
      if (nextStatus === PaymentStatus.PAID && (dto.amount !== undefined || dto.invoiceId || existing.paymentStatus !== PaymentStatus.PAID)) {
        await assertNoOverpayment(tx, user.companyId, targetInvoiceId, dto.amount === undefined ? existing.amount : new Prisma.Decimal(dto.amount), id);
      }

      const payment = await tx.payment.update({
        where: { id },
        data: {
          invoiceId: dto.invoiceId,
          amount: dto.amount === undefined ? undefined : new Prisma.Decimal(dto.amount),
          paymentMode: dto.paymentMode,
          paymentDate: dto.paymentDate ? new Date(dto.paymentDate) : undefined,
          transactionRef: dto.transactionRef,
          paymentStatus: dto.status,
          status: dto.status,
          paymentMethod: dto.paymentMode
        },
        include: { invoice: { select: { invoiceNumber: true } } }
      });

      await recalculateInvoice(tx, user.companyId, existing.invoiceId);
      if (dto.invoiceId && dto.invoiceId !== existing.invoiceId) await recalculateInvoice(tx, user.companyId, dto.invoiceId);
      await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.UPDATE_PAYMENT, entityType: "Payment", entityId: id, description: "Payment updated" });
      return payment;
    });
  }

  @Delete(":id")
  async remove(@CurrentUser() user: any, @Param("id") id: string) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.payment.findFirstOrThrow({ where: { id, companyId: user.companyId, isDeleted: false } });
      await tx.payment.update({ where: { id }, data: { isDeleted: true, deletedAt: new Date() } });
      await recalculateInvoice(tx, user.companyId, existing.invoiceId);
      await this.audit.record({ companyId: user.companyId, userId: user.userId || user.sub, action: AuditAction.DELETE_RECORD, entityType: "Payment", entityId: id, description: "Payment archived and invoice recalculated" });
      return { success: true };
    });
  }
}

@Controller("payments")
export class PaymentsWebhookController {
  constructor(private readonly prisma: PrismaService, private readonly config: ConfigService, private readonly audit: AuditLogService) {}

  @Post("webhook")
  async webhook(@Req() req: Request & { rawBody?: Buffer }, @Headers("x-razorpay-signature") signature?: string) {
    const secret = this.config.get<string>("RAZORPAY_WEBHOOK_SECRET");
    if (!secret) throw new BadRequestException("Razorpay webhook secret is not configured");
    const raw = req.rawBody?.toString("utf8") || JSON.stringify(req.body);
    if (!signature || hmacSha256(raw, secret) !== signature) throw new BadRequestException("Invalid Razorpay webhook signature");

    const event = req.body?.event;
    const paymentEntity = req.body?.payload?.payment?.entity;
    const refundEntity = req.body?.payload?.refund?.entity;

    if (event === "payment.captured" && paymentEntity?.order_id) {
      const payment = await this.prisma.payment.findFirst({ where: { razorpayOrderId: paymentEntity.order_id, isDeleted: false } });
      if (payment && payment.paymentStatus !== PaymentStatus.PAID) {
        await this.prisma.$transaction(async (tx) => {
          await assertNoOverpayment(tx, payment.companyId, payment.invoiceId, payment.amount, payment.id);
          await tx.payment.update({ where: { id: payment.id }, data: { paymentStatus: PaymentStatus.PAID, status: PaymentStatus.PAID, razorpayPaymentId: paymentEntity.id, paymentId: paymentEntity.id, paymentMethod: paymentEntity.method || "razorpay", paymentDate: new Date() } });
          await recalculateInvoice(tx, payment.companyId, payment.invoiceId);
        });
        await this.audit.record({ companyId: payment.companyId, action: AuditAction.UPDATE_PAYMENT, entityType: "Payment", entityId: payment.id, description: "Razorpay webhook captured payment", metadata: { event, razorpayPaymentId: paymentEntity.id } });
      }
    }

    if (event === "payment.failed" && paymentEntity?.order_id) {
      await this.prisma.payment.updateMany({ where: { razorpayOrderId: paymentEntity.order_id, paymentStatus: PaymentStatus.PENDING }, data: { paymentStatus: PaymentStatus.FAILED, status: PaymentStatus.FAILED, razorpayPaymentId: paymentEntity.id } });
    }

    if (event === "refund.processed" && refundEntity?.payment_id) {
      const payment = await this.prisma.payment.findFirst({ where: { razorpayPaymentId: refundEntity.payment_id, isDeleted: false } });
      if (payment) {
        await this.prisma.payment.update({ where: { id: payment.id }, data: { paymentStatus: PaymentStatus.REFUNDED, status: PaymentStatus.REFUNDED } });
        await this.prisma.$transaction((tx) => recalculateInvoice(tx, payment.companyId, payment.invoiceId));
      }
    }

    return { received: true };
  }
}
