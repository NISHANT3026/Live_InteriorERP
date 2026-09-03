import { IsArray, IsBoolean, IsDateString, IsEmail, IsEnum, IsInt, IsNumber, IsOptional, IsPositive, IsString, Max, Min, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { PartialType } from "@nestjs/mapped-types";
import { AttendanceStatus, InvoiceStatus, LabourStatus, LeadStatus, NotificationType, PaymentMode, PaymentStatus, ProjectStatus, QuotationStatus, TaskPriority, TaskStatus } from "@prisma/client";

export class LeadDto {
  @IsString() leadName!: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() projectName?: string;
  @IsString() projectScope!: string;
  @IsNumber() @Min(0) estimatedValue!: number;
  @IsString() source!: string;
  @IsOptional() @IsEnum(LeadStatus) status?: LeadStatus;
  @IsOptional() @IsDateString() followUpDate?: string;
}

export class CommunicationNoteDto {
  @IsOptional() @IsString() leadId?: string;
  @IsOptional() @IsString() clientId?: string;
  @IsString() note!: string;
}

export class ClientDto {
  @IsString() fullName!: string;
  @IsEmail() email!: string;
  @IsString() phone!: string;
  @IsOptional() @IsString() companyName?: string;
  @IsOptional() @IsString() address?: string;
}

export class QuotationItemDto {
  @IsString() description!: string;
  @IsNumber() @IsPositive() quantity!: number;
  @IsNumber() @Min(0) rate!: number;
  @IsOptional() @IsNumber() @Min(0) amount?: number;
}

export class QuotationDto {
  @IsString() clientId!: string;
  @IsString() projectScope!: string;
  @IsOptional() @IsEnum(QuotationStatus) status?: QuotationStatus;
  @IsOptional() @IsNumber() subTotal?: number;
  @IsNumber() @Min(0) @Max(100) taxPercent!: number;
  @IsOptional() @IsNumber() taxAmount?: number;
  @IsNumber() @Min(0) discountAmount!: number;
  @IsOptional() @IsNumber() grandTotal?: number;
  @IsArray() @ValidateNested({ each: true }) @Type(() => QuotationItemDto) items!: QuotationItemDto[];
}

export class ProjectDto {
  @IsString() clientId!: string;
  @IsOptional() @IsString() quotationId?: string;
  @IsString() name!: string;
  @IsOptional() @IsEnum(ProjectStatus) status?: ProjectStatus;
  @IsOptional() @IsString() siteStatus?: string;
  @IsOptional() @IsInt() @Min(0) @Max(100) progressPercentage?: number;
  @IsOptional() @IsString() assignedSupervisor?: string;
  @IsOptional() @IsDateString() startDate?: string;
  @IsOptional() @IsDateString() endDate?: string;
  @IsOptional() @IsDateString() deadline?: string;
  @IsNumber() @Min(0) budget!: number;
}

export class TaskDto {
  @IsString() projectId!: string;
  @IsString() title!: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsEnum(TaskStatus) status?: TaskStatus;
  @IsOptional() @IsEnum(TaskPriority) priority?: TaskPriority;
  @IsOptional() @IsString() assignedTo?: string;
  @IsOptional() @IsDateString() dueDate?: string;
}

export class InvoiceDto {
  @IsString() projectId!: string;
  @IsOptional() @IsString() invoiceNumber?: string;
  @IsNumber() @IsPositive() amount!: number;
  @IsOptional() @IsNumber() @Min(0) paidAmount?: number;
  @IsOptional() @IsNumber() @Min(0) pendingAmount?: number;
  @IsOptional() @IsEnum(InvoiceStatus) status?: InvoiceStatus;
  @IsDateString() dueDate!: string;
}

export class PaymentDto {
  @IsString() invoiceId!: string;
  @IsNumber() @IsPositive() amount!: number;
  @IsEnum(PaymentMode) paymentMode!: PaymentMode;
  @IsOptional() @IsDateString() paymentDate?: string;
  @IsOptional() @IsString() transactionRef?: string;
  @IsOptional() @IsEnum(PaymentStatus) status?: PaymentStatus;
}

export class RazorpayCreateOrderDto {
  @IsString() invoiceId!: string;
  @IsNumber() @IsPositive() amount!: number;
}

export class RazorpayVerifyDto {
  @IsString() razorpay_order_id!: string;
  @IsString() razorpay_payment_id!: string;
  @IsString() razorpay_signature!: string;
}

export class RazorpayRefundDto {
  @IsString() paymentId!: string;
  @IsOptional() @IsNumber() @IsPositive() amount?: number;
}

export class LabourDto {
  @IsString() fullName!: string;
  @IsOptional() @IsString() projectId?: string;
  @IsString() skillType!: string;
  @IsNumber() @Min(0) dailyWage!: number;
  @IsOptional() @IsEnum(LabourStatus) status?: LabourStatus;
  @IsString() mobile!: string;
}

export class AttendanceDto {
  @IsString() labourId!: string;
  @IsDateString() date!: string;
  @IsBoolean() isPresent!: boolean;
  @IsOptional() @IsEnum(AttendanceStatus) status?: AttendanceStatus;
  @IsOptional() @IsString() remarks?: string;
  @IsOptional() @IsString() note?: string;
}

export class FileAssetDto {
  @IsString() fileName!: string;
  @IsString() fileSize!: string;
  @IsString() fileUrl!: string;
  @IsString() uploadedBy!: string;
}

export class FileUploadTargetDto {
  @IsString() fileName!: string;
  @IsNumber() @IsPositive() fileSizeBytes!: number;
  @IsString() contentType!: string;
}

export class NotificationDto {
  @IsString() title!: string;
  @IsString() message!: string;
  @IsOptional() @IsEnum(NotificationType) type?: NotificationType;
  @IsOptional() @IsBoolean() isRead?: boolean;
}

export class SettingDto {
  @IsString() key!: string;
  @IsString() value!: string;
}

export class UpdateLeadDto extends PartialType(LeadDto) {}
export class UpdateCommunicationNoteDto extends PartialType(CommunicationNoteDto) {}
export class UpdateClientDto extends PartialType(ClientDto) {}
export class UpdateQuotationDto extends PartialType(QuotationDto) {}
export class UpdateProjectDto extends PartialType(ProjectDto) {}
export class UpdateTaskDto extends PartialType(TaskDto) {}
export class UpdateInvoiceDto extends PartialType(InvoiceDto) {}
export class UpdatePaymentDto extends PartialType(PaymentDto) {}
export class UpdateLabourDto extends PartialType(LabourDto) {}
export class UpdateFileAssetDto extends PartialType(FileAssetDto) {}
export class UpdateNotificationDto extends PartialType(NotificationDto) {}
export class UpdateSettingDto extends PartialType(SettingDto) {}
