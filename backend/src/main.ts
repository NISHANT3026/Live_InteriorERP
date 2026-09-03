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
  app.use(json({ limit: "1mb", verify: (req: any, _res, buf) => { req.rawBody = Buffer.from(buf); } }));
  app.use(urlencoded({ extended: true, limit: "1mb" }));
  app.useGlobalFilters(new ApiExceptionFilter());

  const configuredOrigins = (config.get<string>("FRONTEND_URL") || "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (config.get<string>("NODE_ENV") !== "production") {
    configuredOrigins.push("http://localhost:3000", "http://127.0.0.1:3000");
  }

  app.enableCors({
    origin: Array.from(new Set(configuredOrigins)),
    credentials: true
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
  SwaggerModule.setup("api/docs", app, SwaggerModule.createDocument(app, documentConfig));

  await app.listen(config.get<number>("PORT") || 3001);
}

bootstrap();
