import assert from "node:assert/strict";
import { BadRequestException, NotFoundException } from "@nestjs/common";
import { validate } from "class-validator";
import { AttendanceStatus } from "@prisma/client";
import { AttendanceDto } from "../src/common/business.dto";
import { LabourController } from "../src/labour/labour.controller";

const user = { companyId: "company_1", userId: "user_1" };
const labour = { id: "labour_1", companyId: "company_1", fullName: "Ramesh Kumar", isDeleted: false };

function createController(findLabour = labour) {
  const upserts: any[] = [];
  const prisma = {
    labour: {
      findFirst: async () => findLabour
    },
    labourAttendance: {
      upsert: async (input: any) => {
        upserts.push(input);
        return {
          id: "attendance_1",
          ...input.create,
          ...input.update,
          labour: { fullName: "Ramesh Kumar" }
        };
      }
    }
  } as any;
  const audit = { record: async () => ({ id: "audit_1" }) } as any;
  const resources = {} as any;
  return { controller: new LabourController(resources, audit, prisma), upserts };
}

async function main() {
  const { controller, upserts } = createController();

  const present = await controller.markAttendance(user, {
    labourId: "labour_1",
    date: "2026-06-14",
    isPresent: true,
    note: "Reached site"
  });

  assert.equal(present.isPresent, true);
  assert.equal(present.status, AttendanceStatus.PRESENT);
  assert.deepEqual(upserts[0].where.companyId_labourId_date, {
    companyId: "company_1",
    labourId: "labour_1",
    date: new Date("2026-06-14T00:00:00.000Z")
  });
  assert.equal(upserts[0].create.remarks, "Reached site");

  const absent = await controller.markAttendance(user, {
    labourId: "labour_1",
    date: "2026-06-14",
    isPresent: false
  });

  assert.equal(absent.isPresent, false);
  assert.equal(absent.status, AttendanceStatus.ABSENT);
  assert.equal(upserts.length, 2);
  assert.equal(upserts[1].update.status, AttendanceStatus.ABSENT);

  const crossCompany = createController(null);
  await assert.rejects(
    () => crossCompany.controller.markAttendance(user, { labourId: "labour_other", date: "2026-06-14", isPresent: true }),
    NotFoundException
  );

  await assert.rejects(
    () => controller.markAttendance(user, { labourId: "labour_1", date: "not-a-date", isPresent: true }),
    BadRequestException
  );

  const invalidPayload = Object.assign(new AttendanceDto(), {
    labourId: "labour_1",
    date: "not-a-date",
    isPresent: "yes"
  });
  const validationErrors = await validate(invalidPayload);
  assert.ok(validationErrors.length >= 1);

  console.log("labour-attendance.spec.ts passed");
}

main();
