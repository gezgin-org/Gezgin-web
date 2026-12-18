import { v2 as cloudinary } from "cloudinary";

export function isCloudinaryConfigured(): boolean {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  return Boolean(
    cloudName &&
      apiKey &&
      apiSecret &&
      !cloudName.includes("your-cloud-name") &&
      !apiKey.includes("your-cloudinary")
  );
}

export function getCloudinary() {
  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return cloudinary;
}

export async function uploadImageToCloudinary(
  buffer: Buffer,
  folder = process.env.CLOUDINARY_UPLOAD_FOLDER || "gezgin"
): Promise<{ url: string; publicId: string }> {
  const cld = getCloudinary();

  return new Promise((resolve, reject) => {
    const stream = cld.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        format: "webp",
        transformation: [
          { quality: "auto:best" },
          { width: 1920, crop: "limit" },
        ],
      },
      (error, result) => {
        if (error || !result) {
          reject(error || new Error("Cloudinary upload failed"));
          return;
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(buffer);
  });
}

/**
 * Extracts Cloudinary public_id from a secure_url.
 * Example: https://res.cloudinary.com/demo/image/upload/v1797/gezgin/products/abc.webp
 * -> "gezgin/products/abc"
 */
export function extractCloudinaryPublicId(
  url?: string | null
): string | null {
  if (!url || !url.includes("res.cloudinary.com")) return null;
  try {
    const parsed = new URL(url);
    const uploadMarker = "/upload/";
    const idx = parsed.pathname.indexOf(uploadMarker);
    if (idx === -1) return null;

    let rest = parsed.pathname.slice(idx + uploadMarker.length);
    // Strip optional transformation segments before version (v1234567890/)
    const versionMatch = rest.match(/(?:^|\/)v\d+\/(.+)$/);
    if (versionMatch?.[1]) {
      rest = versionMatch[1];
    }
    // Remove file extension (.webp, .jpg, .png, etc.)
    const withoutExt = rest.replace(/\.[^/.]+$/, "");
    return decodeURIComponent(withoutExt) || null;
  } catch {
    return null;
  }
}

/**
 * Safely deletes one or more Cloudinary images by their URLs.
 * Silently ignores local (/images/...) or non-Cloudinary URLs.
 */
export async function deleteCloudinaryImages(
  urls: (string | null | undefined)[]
): Promise<void> {
  if (!isCloudinaryConfigured()) return;

  const publicIds = Array.from(
    new Set(
      urls
        .map((u) => extractCloudinaryPublicId(u))
        .filter((id): id is string => Boolean(id))
    )
  );

  if (publicIds.length === 0) return;

  const cld = getCloudinary();
  await Promise.allSettled(
    publicIds.map((publicId) =>
      cld.uploader.destroy(publicId, { resource_type: "image" })
    )
  );
}
