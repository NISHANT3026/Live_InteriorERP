import { Module } from "@nestjs/common";
import { LabourController } from "./labour.controller";

@Module({ controllers: [LabourController] })
export class LabourModule {}
