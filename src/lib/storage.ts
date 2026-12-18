import { randomBytes } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const ALLOWED: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_BYTES = 4 * 1024 * 1024;

export const cloudinaryEnabled = Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_UPLOAD_PRESET);

/** Stores an image in Cloudinary (if configured) or in /public/uploads for local development. */
export async function uploadImage(file: File): Promise<string> {
  const ext = ALLOWED[file.type];
  if (!ext) throw new Error("Only JPG, PNG or WebP images are allowed.");
  if (file.size > MAX_BYTES) throw new Error("Image must be smaller than 4 MB.");
  const bytes = Buffer.from(await file.arrayBuffer());
  // Verify magic bytes so a renamed file can't sneak through.
  const sig = bytes.subarray(0, 12).toString("hex");
  const ok = sig.startsWith("ffd8ff") || sig.startsWith("89504e47") || (sig.startsWith("52494646") && bytes.subarray(8, 12).toString() === "WEBP");
  if (!ok) throw new Error("The file does not look like a valid image.");

  if (cloudinaryEnabled) {
    const fd = new FormData();
    fd.append("file", new Blob([bytes], { type: file.type }));
    fd.append("upload_preset", process.env.CLOUDINARY_UPLOAD_PRESET!);
    fd.append("folder", "dukan");
    const r = await fetch(`https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`, { method: "POST", body: fd });
    if (!r.ok) throw new Error("Image upload failed. Please try again.");
    const d = await r.json();
    return d.secure_url as string;
  }

  const name = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), bytes);
  return `/uploads/${name}`;
}
