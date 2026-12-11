
import { loadS3IntoPinecone } from "@/lib/pinecone";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { chats } from "@/lib/db/schema";
import { auth } from "@clerk/nextjs/server";

export async function POST(req: NextRequest) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();

    const { fileKey, fileName } = body;

    if (!fileKey) {
      return NextResponse.json(
        { error: "fileKey is required" },
        { status: 400 }
      );
    }

    if (!fileName) {
      return NextResponse.json(
        { error: "fileName is required" },
        { status: 400 }
      );
    }

    // Download PDF from private Tigris storage
    // and ingest it into Pinecone.
    await loadS3IntoPinecone(fileKey);

    // Save chat metadata.
    const result = await db
      .insert(chats)
      .values({
        fileKey,
        pdfName: fileName,

        // Temporary placeholder.
        // We'll configure private PDF retrieval next.
        pdfUrl: "",

        userId,
      })
      .returning({
        insertedId: chats.id,
      });

    const chat_id = result[0].insertedId;

    return NextResponse.json(
      {
        success: true,
        chat_id,
      },
      { status: 201 }
    );

  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Unknown error occurred";

    console.error("CREATE CHAT ERROR:", error);

    return NextResponse.json(
      {
        message: "Internal Server Error",
        error: errorMessage,
        success: false,
      },
      { status: 500 }
    );
  }
}
