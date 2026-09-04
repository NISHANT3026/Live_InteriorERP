import { ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { json, urlencoded } from "express";
import helmet from "helmet";
import { AppModule } from "./app.module";
import { ApiExceptionFilter } from "./common/http-exception.filter";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.use(helmet());
  app.use(
    json({
      limit: "1mb",
      verify: (req: any, _res, buf) => {
        req.rawBody = Buffer.from(buf);
      }
    })
  );
  app.use(urlencoded({ extended: true, limit: "1mb" }));
  app.useGlobalFilters(new ApiExceptionFilter());

  const configuredOrigins = (
    config.get<string>("CORS_ORIGIN") ||
    "http://localhost:3000,http://127.0.0.1:3000"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (error: Error | null, allow?: boolean) => void
    ) => {
      // Requests without an Origin header (health checks, server-to-server calls)
      // are allowed. Browser requests must be from an allowed frontend origin.
      if (!origin || configuredOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true
    })
  );

  const documentConfig = new DocumentBuilder()
    .setTitle("InteriorERP API")
    .setDescription("InteriorERP SaaS MVP API documentation")
    .setVersion("1.0")
    .addBearerAuth()
    .build();

  SwaggerModule.setup(
    "api/docs",
    app,
    SwaggerModule.createDocument(app, documentConfig)
  );

  await app.listen(config.get<number>("PORT") || 3001);
}

bootstrap();