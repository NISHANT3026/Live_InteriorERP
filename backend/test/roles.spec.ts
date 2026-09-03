import assert from "node:assert/strict";
import { Reflector } from "@nestjs/core";
import { UserRole } from "@prisma/client";
import { RolesGuard } from "../src/common/roles.guard";

const reflector = {
  getAllAndOverride: () => [UserRole.ACCOUNTANT]
} as unknown as Reflector;

function makeContext(role: UserRole) {
  return {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ user: { role } })
    })
  } as any;
}

const guard = new RolesGuard(reflector);

assert.equal(guard.canActivate(makeContext(UserRole.ADMIN)), true);
assert.equal(guard.canActivate(makeContext(UserRole.ACCOUNTANT)), true);
assert.equal(guard.canActivate(makeContext(UserRole.STAFF)), false);

console.log("roles.spec.ts passed");
