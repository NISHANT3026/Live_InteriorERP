import { ForbiddenException, ServiceUnavailableException, Controller, Get } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma/prisma.service";

@Controller("health")
export class HealthController {
  constructor(private readonly prisma: PrismaService, private readonly config: ConfigService) {}

  @Get()
  async health() {
    await this.prisma.$queryRaw`SELECT 1`;
    return {
      status: "ok",
      database: "ok",
      timestamp: new Date().toISOString()
    };
  }

  @Get("sentry-test")
  async sentryTest() {
    const enabled = this.config.get<string>("ENABLE_SENTRY_TEST_ENDPOINT") === "true";
    const isProduction = this.config.get<string>("NODE_ENV") === "production";
    if (isProduction && !enabled) {
      throw new ForbiddenException("Sentry test endpoint is disabled in production.");
    }
    if (!enabled) {
      throw new ForbiddenException("Set ENABLE_SENTRY_TEST_ENDPOINT=true in local/staging to use this endpoint.");
    }

    const dsn = this.config.get<string>("SENTRY_DSN");
    if (!dsn) {
      throw new ServiceUnavailableException("SENTRY_DSN is missing.");
    }

    return {
      status: "ready",
      message: "Use npm run verify:sentry to send a safe Sentry verification event.",
      environment: this.config.get<string>("SENTRY_ENVIRONMENT") || "development",
      release: this.config.get<string>("SENTRY_RELEASE") || "not-set"
    };
  }
}
