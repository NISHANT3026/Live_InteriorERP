import { Module } from "@nestjs/common";
import { AuditLogsModule } from "../audit-logs/audit-logs.module";
import { PaymentsController, PaymentsWebhookController } from "./payments.controller";

@Module({ imports: [AuditLogsModule], controllers: [PaymentsController, PaymentsWebhookController] })
export class PaymentsModule {}
