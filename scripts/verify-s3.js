const { GetObjectCommand, PutObjectCommand, S3Client, DeleteObjectCommand } = require("@aws-sdk/client-s3");
const { loadLocalEnv, missingVars, printResult, result } = require("./verify-utils");

async function streamToString(stream) {
  const chunks = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks).toString("utf8");
}

async function verify() {
  loadLocalEnv();
  const required = ["AWS_REGION", "AWS_S3_BUCKET", "AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY"];
  const missing = missingVars(required);
  if (missing.length) {
    return result(
      "AWS S3",
      "Config Missing",
      `Missing env vars: ${missing.join(", ")}`,
      "Set STORAGE_DRIVER=s3 plus AWS_REGION, AWS_S3_BUCKET, AWS_ACCESS_KEY_ID, and AWS_SECRET_ACCESS_KEY, then run npm run verify:s3."
    );
  }

  const key = `interiorerp-verification/${Date.now()}-${Math.random().toString(16).slice(2)}.txt`;
  const body = `InteriorERP S3 verification ${new Date().toISOString()}`;
  const client = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
  });

  try {
    await client.send(new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET,
      Key: key,
      Body: body,
      ContentType: "text/plain"
    }));
    const read = await client.send(new GetObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: key }));
    const downloaded = await streamToString(read.Body);
    if (downloaded !== body) throw new Error("Downloaded S3 object content did not match uploaded content.");
    await client.send(new DeleteObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: key }));
    return result("AWS S3", "Verified", "Uploaded, downloaded, validated, and deleted a test object.", "Use the same bucket credentials for staging/live file verification.", { bucket: process.env.AWS_S3_BUCKET, region: process.env.AWS_REGION, key });
  } catch (error) {
    return result("AWS S3", "Failed", error.message, "Check IAM permissions for s3:PutObject, s3:GetObject, and s3:DeleteObject on the configured bucket.");
  }
}

if (require.main === module) {
  verify().then((item) => {
    printResult(item);
    process.exit(item.status === "Failed" ? 1 : 0);
  });
}

module.exports = { verify };
