
import { NextRequest, NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3 } from "@/lib/s3";

export async function POST(req: NextRequest) {
  try {
    const { fileName, fileType } = await req.json();

    if (!fileName || !fileType) {
      return NextResponse.json(
        { error: "File name and file type are required" },
        { status: 400 }
      );
    }

    const bucket = process.env.TIGRIS_BUCKET_NAME;

    if (!bucket) {
      throw new Error("TIGRIS_BUCKET_NAME is missing");
    }

    const safeFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const key = `uploads/${Date.now()}-${safeFileName}`;

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: fileType,
    });

    const uploadUrl = await getSignedUrl(s3, command, {
      expiresIn: 300,
    });

    return NextResponse.json({
      success: true,
      uploadUrl,
      fileUrl: null,
      fileKey: key,
      fileName,
    });

  } catch (error) {
    console.error("TIGRIS UPLOAD URL ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to generate upload URL",
      },
      { status: 500 }
    );
  }
}
