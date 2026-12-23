import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { UserError } from "./errors.js";
import { imageType } from "./image-type.js";

const LOCAL_DIR = path.join(process.cwd(), ".data", "uploads");
const MAX_BYTES = 4 * 1024 * 1024;
const KEY = /^(templates|avatars|undangan)\/[a-zA-Z0-9-]+\.(png|jpg|webp|gif)$/;
const TYPES = { png: "image/png", jpg: "image/jpeg", webp: "image/webp", gif: "image/gif" };

const useS3 = !!process.env.AWS_ENDPOINT_URL_S3;
const bucket = process.env.STORAGE_BUCKET || "ciptain";

let s3;
async function send(command, input) {
  const sdk = await import("@aws-sdk/client-s3");
  s3 ??= new sdk.S3Client({
    endpoint: process.env.AWS_ENDPOINT_URL_S3,
    region: process.env.AWS_REGION,
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  });
  return s3.send(new sdk[command]({ Bucket: bucket, ...input }));
}

/** Menyimpan gambar dan mengembalikan kuncinya, misalnya "templates/abc.png". */
export async function saveImage(folder, file) {
  if (!(file instanceof File) || file.size === 0) throw new UserError("Pilih gambar dulu.");
  if (file.size > MAX_BYTES) throw new UserError("Ukuran gambar maksimal 4 MB.");
  const body = Buffer.from(await file.arrayBuffer());
  const ext = imageType(body);
  if (!ext) throw new UserError("Gambar harus berformat JPG, PNG, WebP, atau GIF.");

  const key = `${folder}/${randomUUID()}.${ext}`;
  if (useS3) {
    await send("PutObjectCommand", { Key: key, Body: body, ContentType: TYPES[ext] });
  } else {
    if (process.env.VERCEL) throw new Error("AWS_ENDPOINT_URL_S3 belum diisi.");
    const target = path.join(LOCAL_DIR, key);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, body);
  }
  return key;
}

/** Isi dan jenis gambar, atau null kalau tidak ada. */
export async function readImage(key) {
  const match = KEY.exec(key);
  if (!match) return null;
  try {
    const body = useS3
      ? await (await send("GetObjectCommand", { Key: key })).Body.transformToByteArray()
      : await readFile(path.join(LOCAL_DIR, key));
    return { body, type: TYPES[match[2]] };
  } catch (err) {
    if (err.code === "ENOENT" || err.name === "NoSuchKey") return null;
    throw err;
  }
}

/** Kegagalan di sini hanya menyisakan file, jadi tidak menggagalkan proses. */
export async function removeImage(key) {
  if (!key || !KEY.test(key)) return;
  try {
    if (useS3) await send("DeleteObjectCommand", { Key: key });
    else await rm(path.join(LOCAL_DIR, key), { force: true });
  } catch (err) {
    console.warn("Gambar lama tidak terhapus:", err.message);
  }
}
