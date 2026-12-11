
import { S3Client } from "@aws-sdk/client-s3";

export const s3 = new S3Client({
  region: "auto",
  endpoint: process.env.TIGRIS_ENDPOINT || "https://t3.storage.dev",

  credentials: {
    accessKeyId: process.env.TIGRIS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.TIGRIS_SECRET_ACCESS_KEY!,
  },

  // Prevent incompatible default checksums on presigned uploads
  requestChecksumCalculation: "WHEN_REQUIRED",
});
