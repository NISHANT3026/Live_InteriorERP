import { Module } from "@nestjs/common";
import { AuditLogsModule } from "../audit-logs/audit-logs.module";
import { UsersController } from "./users.controller";

@Module({
  imports: [AuditLogsModule],
  controllers: [UsersController]
})
export class UsersModule {}
