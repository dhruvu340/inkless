
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { s3 } from "./s3";
import fs from "fs";
import path from "path";

export async function downloadFromS3(fileKey: string) {
  try {
    const command = new GetObjectCommand({
      Bucket: process.env.TIGRIS_BUCKET_NAME!,
      Key: fileKey,
    });

    const response = await s3.send(command);

    if (!response.Body) {
      throw new Error("Empty response from Tigris");
    }

    const tmpDir = "/tmp";

    if (!fs.existsSync(tmpDir)) {
      fs.mkdirSync(tmpDir, { recursive: true });
    }

    const filePath = path.join(
      tmpDir,
      `${Date.now()}.pdf`
    );

    const byteArray = await response.Body.transformToByteArray();

    fs.writeFileSync(filePath, Buffer.from(byteArray));

    return filePath;

  } catch (error) {
    console.error("TIGRIS DOWNLOAD ERROR:", error);
    throw error;
  }
}
