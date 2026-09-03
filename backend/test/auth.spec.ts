import assert from "node:assert/strict";
import * as bcrypt from "bcrypt";

const password = "Admin@12345";
async function main() {
  const hash = await bcrypt.hash(password, 12);

  assert.equal(await bcrypt.compare(password, hash), true);
  assert.equal(await bcrypt.compare("wrong-password", hash), false);

  console.log("auth.spec.ts passed");
}

main();
