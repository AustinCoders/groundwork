export const IMAGE_TYPES = ["image/webp", "image/jpeg", "image/png"] as const;
export const IMAGE_MAX_SIDE = 1600;
export const IMAGE_MAX_BYTES = 1024 * 1024;

export function fitSize(width: number, height: number, maxSide: number): { width: number; height: number } {
  const scale = Math.min(1, maxSide / Math.max(width, height, 1));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function shrinkImage(file: Blob): Promise<Blob | null> {
  if (!IMAGE_TYPES.includes(file.type as (typeof IMAGE_TYPES)[number])) return null;
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return null;
  }
  let side = IMAGE_MAX_SIDE;
  try {
    for (let attempt = 0; attempt < 4; attempt++) {
      const size = fitSize(bitmap.width, bitmap.height, side);
      const canvas = document.createElement("canvas");
      canvas.width = size.width;
      canvas.height = size.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(bitmap, 0, 0, size.width, size.height);
      const quality = attempt === 0 ? 0.82 : 0.72;
      const webp = await toBlob(canvas, "image/webp", quality);
      const blob = webp && webp.type === "image/webp" ? webp : await toBlob(canvas, "image/jpeg", quality);
      if (blob && blob.size <= IMAGE_MAX_BYTES) return blob;
      side = Math.round(side * 0.75);
    }
    return null;
  } finally {
    bitmap.close();
  }
}
