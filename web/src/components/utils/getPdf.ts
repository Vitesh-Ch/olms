'use server';

import { writeFile, mkdir } from "fs/promises";
import { v4 as uuidv4 } from "uuid";
import { join } from "path";
import { Document } from "@/sharedinterfaces/document/document.interface";
import { format } from "date-fns";

// const appEnv = process.env.APP_ENV || "development";

// const uploadDir =
//   appEnv === "local"
//     ? process.env.UPLOAD_DIR_LOCAL || "/default/local/uploads"
//     : process.env.UPLOAD_DIR_DEV || "/default/dev/uploads";
const applicationsUploadDir = process.env.APPLICATION_UPLOAD_DIR || "/default/dev/uploads";

export const savePdf = async (pdf: Uint8Array, key: string, applicationId: string, label?: string, appLicenseId?: string): Promise<Document> => {
  const formattedDate = format(new Date(), "yyyyMMdd-HHmmss");
  let fileName: string;
  let applicationDir: string;
  let targetDir: string;
  let filepath: string;
  if (appLicenseId) {
    fileName = `${formattedDate}_${appLicenseId}_${'license'}_${key}.pdf`;
    applicationDir = join(applicationsUploadDir, appLicenseId);
    // Store in license subdirectory
    targetDir = join(applicationDir, "license");
    filepath = join(targetDir, fileName);
    await mkdir(targetDir, { recursive: true });
  } else {
    fileName = `${formattedDate}_${applicationId}_${'application'}_${key}.pdf`;
    applicationDir = join(applicationsUploadDir, applicationId);
    targetDir = applicationDir;
    filepath = join(targetDir, fileName);
    await mkdir(targetDir, { recursive: true });
  }

  // Overwrite the file if it exists
  await writeFile(filepath, pdf);

  const document: Document = {
    id: uuidv4(),
    name: key,
    url: fileName,
    label: label ? label : undefined,
    key: key,
  };

  return document;
};