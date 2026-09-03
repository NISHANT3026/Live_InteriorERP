import assert from "node:assert/strict";
import * as bcrypt from "bcrypt";
import { AuthService } from "../src/auth/auth.service";

async function main() {
  const rawToken = "local-reset-token";
  const tokenHash = await bcrypt.hash(rawToken, 4);
  let updatedPasswordHash = "";
  let tokenUsed = false;

  const prisma = {
    passwordResetToken: {
      findMany: async () => [
        {
          id: "reset-1",
          companyId: "company-1",
          userId: "user-1",
          tokenHash,
          user: { id: "user-1" }
        }
      ],
      update: ({ data }: any) => {
        tokenUsed = Boolean(data.usedAt);
        return Promise.resolve({});
      }
    },
    user: {
      update: ({ data }: any) => {
        updatedPasswordHash = data.passwordHash;
        return Promise.resolve({});
      }
    },
    auditLog: {
      create: async () => ({})
    },
    $transaction: async (operations: Promise<unknown>[]) => Promise.all(operations)
  };

  const auth = new AuthService(prisma as any, {} as any, { get: () => "test" } as any);
  const result = await auth.resetPassword({ token: rawToken, newPassword: "Admin@99999" });

  assert.equal(result.success, true);
  assert.equal(tokenUsed, true);
  assert.equal(await bcrypt.compare("Admin@99999", updatedPasswordHash), true);
  console.log("password-reset.spec.ts passed");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
