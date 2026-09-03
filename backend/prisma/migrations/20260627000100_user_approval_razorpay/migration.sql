-- User approval workflow
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'EMPLOYEE';

DO $$ BEGIN
  CREATE TYPE "UserApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "department" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "isApproved" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "approvalStatus" "UserApprovalStatus" NOT NULL DEFAULT 'PENDING';
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "approvedBy" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "approvedAt" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "rejectedBy" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "rejectedAt" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "rejectionReason" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "createdByAdmin" BOOLEAN NOT NULL DEFAULT false;

UPDATE "User"
SET "isApproved" = true,
    "approvalStatus" = 'APPROVED',
    "createdByAdmin" = true,
    "approvedAt" = COALESCE("approvedAt", "createdAt")
WHERE "role" <> 'EMPLOYEE';

CREATE INDEX IF NOT EXISTS "User_approvalStatus_idx" ON "User"("approvalStatus");

-- Payment status and Razorpay fields
ALTER TYPE "PaymentStatus" ADD VALUE IF NOT EXISTS 'PAID';
ALTER TYPE "PaymentStatus" ADD VALUE IF NOT EXISTS 'REFUNDED';

ALTER TABLE "Payment" ADD COLUMN IF NOT EXISTS "paymentId" TEXT;
ALTER TABLE "Payment" ADD COLUMN IF NOT EXISTS "razorpayOrderId" TEXT;
ALTER TABLE "Payment" ADD COLUMN IF NOT EXISTS "razorpayPaymentId" TEXT;
ALTER TABLE "Payment" ADD COLUMN IF NOT EXISTS "razorpaySignature" TEXT;
ALTER TABLE "Payment" ADD COLUMN IF NOT EXISTS "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PAID';
ALTER TABLE "Payment" ADD COLUMN IF NOT EXISTS "paymentMethod" TEXT;

UPDATE "Payment"
SET "paymentStatus" = CASE
  WHEN "status"::text = 'COMPLETED' THEN 'PAID'::"PaymentStatus"
  ELSE "status"
END;

CREATE INDEX IF NOT EXISTS "Payment_paymentStatus_idx" ON "Payment"("paymentStatus");
CREATE INDEX IF NOT EXISTS "Payment_razorpayOrderId_idx" ON "Payment"("razorpayOrderId");
CREATE INDEX IF NOT EXISTS "Payment_razorpayPaymentId_idx" ON "Payment"("razorpayPaymentId");

-- Audit actions used by approval workflow
ALTER TYPE "AuditAction" ADD VALUE IF NOT EXISTS 'USER_REGISTERED';
ALTER TYPE "AuditAction" ADD VALUE IF NOT EXISTS 'USER_APPROVED';
ALTER TYPE "AuditAction" ADD VALUE IF NOT EXISTS 'USER_REJECTED';
ALTER TYPE "AuditAction" ADD VALUE IF NOT EXISTS 'USER_CREATED_BY_ADMIN';
