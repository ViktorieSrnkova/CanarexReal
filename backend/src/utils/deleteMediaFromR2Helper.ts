import { DeleteObjectsCommand } from "@aws-sdk/client-s3";
import { r2 } from "../lib/r2.js";

export async function deleteMediaFromR2(storageKeys: string[]): Promise<void> {
  if (storageKeys.length === 0) {
    return;
  }

  const bucketName = process.env.R2_BUCKET_NAME;

  if (!bucketName) {
    throw new Error("R2_BUCKET_NAME is not configured");
  }

  const uniqueKeys = [...new Set(storageKeys)];
  const batchSize = 1000;

  for (let i = 0; i < uniqueKeys.length; i += batchSize) {
    const batch = uniqueKeys.slice(i, i + batchSize);

    const result = await r2.send(
      new DeleteObjectsCommand({
        Bucket: bucketName,
        Delete: {
          Objects: batch.map((Key) => ({ Key })),
        },
      }),
    );

    if (result.Errors?.length) {
      console.error("R2 delete errors:", result.Errors);

      throw new Error("Failed to delete some R2 objects");
    }
  }
}
