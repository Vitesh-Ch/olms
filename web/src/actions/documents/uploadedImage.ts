"use server";
import { resolve, basename, join } from "path";
import { readFile } from "fs/promises";
import { stat } from "fs/promises";
import { preAuthorizeForDocUpload } from "../admin/authorizeAdmin";
import { is } from "date-fns/locale";

const appEnv = process.env.APP_ENV || "development";

// const uploadDir =
//   appEnv === "local"
//     ? process.env.UPLOAD_DIR_LOCAL || "/default/local/uploads"
//     : process.env.UPLOAD_DIR_DEV || "/default/dev/uploads";
const applicationsUploadDir = process.env.APPLICATION_UPLOAD_DIR || "/default/dev/uploads";
const legacyUploadDir = process.env.LEGACY_UPLOAD_DIR || "/default/dev/uploads";


export async function getContentType(filename: string): Promise<string> {
  const ext = filename.split(".").pop()?.toLowerCase();
  return ext === "png"
    ? "image/png"
    : ext === "jpg" || ext === "jpeg"
      ? "image/jpeg"
      : ext === "pdf"
        ? "application/pdf"
        : "application/octet-stream";
}

function extractApplicationId(filename: string): string | null {
  const parts = filename.split("_");
  if (parts.length < 2) return null;

  const possibleUUID = parts[1];
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  return uuidRegex.test(possibleUUID) ? possibleUUID : null;
}

/**
 * Returns the safe path to the file inside the application's directory.
 */
export async function getSafeFilePath(filename: string): Promise<string> {
  const baseName = basename(filename);
  const applicationId = extractApplicationId(baseName);
  if (!applicationId) {
    throw new Error("Invalid filename format. Cannot extract applicationId.");
  }
  const isApplication = baseName.includes("_application");
  const isLicense = baseName.includes("_license");
  const isInspection = baseName.includes("_inspection");
  const isFormC = baseName.includes("signed_formC");
  if (isApplication) {
    return join(applicationsUploadDir, applicationId, baseName);
  }

  if (isLicense) {
    console.log("inside isLicense", baseName);
    return join(applicationsUploadDir, applicationId, "license", baseName);
  }
  if (isInspection) {
    return join(applicationsUploadDir, applicationId, "inspection", baseName);
  }
  if (isFormC) {
    return join(applicationsUploadDir, applicationId, 'renewal', baseName);

  }
  return join(legacyUploadDir, baseName);

}



export async function getFileByUrl(fileName: string, token?: string, isBlob?: boolean) {
  if (token) {
    await preAuthorizeForDocUpload(token);
  }
  try {
    if (!fileName) {
      throw new Error("File name is required");
    }
    let fileBuffer: Buffer | null = null;
    try {
      const safeFilePath = await getSafeFilePath(fileName);
      await stat(safeFilePath);
      fileBuffer = await readFile(safeFilePath);
    } catch (err) { //try old file path for backward compatibility
      const oldUploadDir = process.env.OLD_UPLOAD_DIR;
      if (oldUploadDir) {
        const fallbackPath = join(oldUploadDir, fileName);
        await stat(fallbackPath);
        fileBuffer = await readFile(fallbackPath);
      } else {
        throw err;
      }
    }

    const contentType = await getContentType(fileName);
    if (isBlob) {
      // Convert Buffer to ArrayBuffer (serializable)
      const arrayBuffer = fileBuffer.buffer.slice(
        fileBuffer.byteOffset,
        fileBuffer.byteOffset + fileBuffer.byteLength
      );

      return {
        arrayBuffer,
        contentType,
      };
    }
    // Convert file buffer to Base64
    const base64Data = fileBuffer.toString("base64");

    return {
      base64: base64Data,
      contentType,
    };
  } catch (error) {
    console.error("Error reading file:", error);
    throw new Error("File not found or unable to read");
  }
}
