
export async function uploadToS3(file: File) {
  // Request a presigned upload URL.
  const response = await fetch("/api/upload", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fileName: file.name,
      fileType: file.type,
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.error || "Failed to generate upload URL"
    );
  }

  const { uploadUrl, fileKey, fileName } = data;

  // Upload PDF directly to Tigris.
  const uploadResponse = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": file.type,
    },
    body: file,
  });

  if (!uploadResponse.ok) {
    const errorText = await uploadResponse.text();

    console.error("Tigris upload error:", errorText);

    throw new Error(
      `PDF upload failed: ${uploadResponse.status}`
    );
  }

  return {
    fileKey,
    fileName,
  };
}
