'use server';

import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { promises as fs } from 'fs';
import path from 'path';
import { PDFDocument } from 'pdf-lib';
import { format } from 'date-fns';
import { Document, DocumentUpload, Upload } from '@/sharedinterfaces/document/document.interface';
import type { DocumentHub } from '@/sharedinterfaces/document/documentHub.interface';
import { ApplicationType } from '@/sharedinterfaces/seeds/seedsTypes';
import { preAuthorizeApplicant } from '../applicant/authorizeApplicant';
import { preAuthorizeStaff } from '../staff/authorizeStaff';
import { updateApplication, updateVerificationData } from '../application/application';
import { preAuthorizeAdmin } from '../admin/authorizeAdmin';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { getServerSession } from 'next-auth';
import jwt from 'jsonwebtoken';
import { unlink, readFile } from 'fs/promises';
import { Application } from '@prisma/client';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';

// Environment configuration
const appEnv = process.env.APP_ENV || 'development';
// const uploadDir =
//   appEnv === "local" ? process.env.UPLOAD_DIR_LOCAL : "";
const legacyUploadDir = process.env.LEGACY_UPLOAD_DIR || '/default/dev/uploads';
const applicationsUploadDir = process.env.APPLICATION_UPLOAD_DIR || '/default/dev/uploads';

enum DocumentType {
    LEGACY = 'legacy',
    APPLICATION = 'application',
    LICENSE = 'license',
}

class DocumentHubImplementation implements DocumentHub {
    /**
     * Get session data for the given token
     * @param token - The authorization token (accessToken)
     * @returns The session object or null if not authenticated
     */
    private async getSession(token: string) {
        // Since getServerSession typically requires a request context, we may need headers
        // For simplicity, assume token is the accessToken, and verify it via session
        const session = await getServerSession(authOptions);
        if (session?.accessToken === token) {
            return session;
        }
        return null;
    }

    async uploadDocuments(applicationId: string, documents: Upload, token: string): Promise<DocumentUpload> {
        const decoded: any = jwt.decode(token);
        if (!decoded || !decoded.role) {
            throw new Error('Invalid token');
        }
        await this.authorize(token, decoded.role);
        try {
            const uploadedDocuments: DocumentUpload = {};

            const keys = Object.keys(documents);
            if (keys.length === 0) {
                throw new Error('No documents provided');
            }
            for (const key of keys) {
                const files = documents[key];

                for (const file of files) {
                    let buffer: Buffer;
                    try {
                        buffer = Buffer.from(file.base64, 'base64');
                    } catch (error) {
                        throw new Error(`Corrupted file detected: ${file.name}`);
                    }
                    const maxSizeInBytes = 10 * 1024 * 1024;
                    if (buffer.length > maxSizeInBytes) {
                        throw new Error(`"${file.name}" is too large. Maximum file size allowed is 10MB.`);
                    }

                    const allowedTypes = ['pdf', 'png', 'jpg', 'jpeg'];
                    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
                    if (!allowedTypes.includes(extension)) {
                        throw new Error(`Unsupported file type: ${extension} for ${file.name}`);
                    }
                }
            }

            const key = keys[0];
            uploadedDocuments[key] = await this.processDocuments(applicationId, documents, key, DocumentType.APPLICATION);

            return uploadedDocuments;
        } catch (error) {
            console.error('Upload error:', error);
            throw new Error('Failed to upload documents');
        }
    }

    async deleteDocuments(
        filePath: string,
        applicationId: string,
        applicationData: ApplicationType | ApplicationStatus,
        isStaff: boolean,
        token: string
    ): Promise<void> {
        try {
            const decoded: any = jwt.decode(token);
            if (!decoded || !decoded.role) {
                throw new Error('Invalid token');
            }
            await this.authorize(token, decoded.role);
            const fileLocation = path.join(applicationsUploadDir, applicationId, filePath);
            await fs.unlink(fileLocation);
            if (isStaff) {
                await updateVerificationData(
                    applicationId,
                    JSON.parse(JSON.stringify(applicationData as unknown as ApplicationStatus))
                );
            } else {
                await updateApplication(applicationId, JSON.parse(JSON.stringify(applicationData as unknown as Application)));
            }
        } catch (error: unknown) {
            if (error instanceof Error && 'code' in error && (error as any).code === 'ENOENT') {
                throw new Error(`File not found with this id: ${filePath}`);
            } else {
                console.error('Delete error:', error);
                throw new Error('Failed to delete file');
            }
        }
    }

    async legacyUploadDocuments(id: string, documents: Upload, token: string): Promise<DocumentUpload> {
        try {
            const decoded: any = jwt.decode(token);
            if (!decoded || !decoded.role) {
                throw new Error('Invalid token');
            }
            await this.authorize(token, decoded.role);
            const uploadedDocuments: DocumentUpload = {};
            const keys = Object.keys(documents);

            if (keys.length === 0) {
                throw new Error('No documents provided');
            }

            // Step 1: Validate all documents first (only corrupted and unknown type check)
            for (const key of keys) {
                const files = documents[key];

                for (const file of files) {
                    let buffer: Buffer;
                    try {
                        buffer = Buffer.from(file.base64, 'base64');
                    } catch (error) {
                        throw new Error(`Corrupted file detected: ${file.name}`);
                    }
                    const maxSizeInBytes = 10 * 1024 * 1024;
                    if (buffer.length > maxSizeInBytes) {
                        throw new Error(`"${file.name}" is too large. Maximum file size allowed is 10MB.`);
                    }

                    const allowedTypes = ['pdf', 'png', 'jpg', 'jpeg'];
                    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
                    if (!allowedTypes.includes(extension)) {
                        throw new Error(`Unsupported file type: ${extension} for ${file.name}`);
                    }
                }
            }

            // Step 2: All documents are validated → now process
            for (const [key, fileGroup] of Object.entries(documents)) {
                uploadedDocuments[key] = await this.processDocuments(id, { [key]: fileGroup }, key, DocumentType.LEGACY);
            }
            return uploadedDocuments;
        } catch (error) {
            console.error('Staff legacy upload error:', error);
            throw new Error('Failed to upload documents due to corrupted or unsupported file(s).');
        }
    }

    async legacyDeleteDocuments(filePath: string, token: string): Promise<void> {
        try {
            const decoded: any = jwt.decode(token);
            if (!decoded || !decoded.role) {
                throw new Error('Invalid token');
            }
            await this.authorize(token, decoded.role);
            const fileLocation = path.join(legacyUploadDir, filePath);
            await fs.unlink(fileLocation);
        } catch (error: unknown) {
            if (error instanceof Error && 'code' in error && (error as any).code === 'ENOENT') {
                throw new Error(`File not found with this id: ${filePath}`);
            } else {
                console.error('Legacy delete error:', error);
                throw new Error('Failed to delete file');
            }
        }
    }

    /**
     * Process documents and save them to the file system
     * @param applicationId - The ID of the application
     * @param documents - The documents to upload
     * @param key - The key for the documents
     * @returns The processed documents
     */
    private async processDocuments(
        applicationId: string,
        documents: Upload,
        key: string,
        documentType: DocumentType
    ): Promise<Document[]> {
        const processedDocs: Document[] = [];
        const fileList = documents[key];
        // Set the base directory based on document type
        const baseDir = documentType === DocumentType.LEGACY ? legacyUploadDir : join(applicationsUploadDir, applicationId);
        try {
            // Create the directory if it doesn't exist
            await fs.mkdir(baseDir, { recursive: true });

            for (const file of fileList) {
                if (!file.base64) continue;

                const base64Data = file.base64.split(',')[1];
                if (!base64Data) {
                    console.error('Invalid Base64 data in file:', file.name);
                    continue;
                }
                const formattedDate = format(new Date(), 'yyyyMMdd-HHmmss');
                let fileName: string;
                if (documentType === DocumentType.LEGACY) {
                    fileName = `${formattedDate}_${applicationId}_${file.name}`;
                } else {
                    fileName = `${formattedDate}_${applicationId}_${documentType}_${file.name}`;
                }
                const filepath = join(baseDir, fileName);
                const buffer = Buffer.from(base64Data, 'base64');
                await fs.writeFile(filepath, buffer);
                console.log('Written file to:', filepath);
                const malicious = await isPdfMalicious(filepath);
                console.log(`File ${file.name} malicious check:`, malicious);
                if (malicious) {
                    throw new Error(`${file.name} appears to contain potentially dangerous content and cannot be uploaded.`);
                }
                const document: Document = {
                    id: uuidv4(),
                    name: file.name,
                    url: fileName,
                    base64Url: base64Data,
                    label: file.text,
                };

                processedDocs.push(document);
            }

            return processedDocs;
        } catch (error) {
            console.error('Error processing documents:', error);
            throw new Error('Failed to process documents');
        }
    }

    /**
     * Authorize based on the provided type
     * @param token - The authorization token
     * @param authType - The type of authorization to perform
     */
    private async authorize(token: string, authType: string): Promise<void> {
        switch (authType) {
            case 'applicant':
                await preAuthorizeApplicant(token);
                break;
            case 'staff':
                await preAuthorizeStaff(token);
                break;
            case 'admin':
                await preAuthorizeAdmin(token);
                break;
            default:
                throw new Error(`Unsupported authorization type: ${authType}`);
        }
    }
}

const dangerousPatterns = [
    //JavaScript/i,
    //JS/i,
    //AA/i,
    //OpenAction/i,
    /app.alert/i,
    /Launch/i,
    /SubmitForm/i,
];

// export async function isPdfMalicious(buffer: Buffer): Promise<boolean> {
//   try {
//     const text = buffer.toString('utf-8');
//     return dangerousPatterns.some(pattern => pattern.test(text));
//   } catch {
//     return true;
//   }
// }
//
//

export async function scanPdfFileForXSS(filePath: string): Promise<boolean> {
  try {
    const buffer = await readFile(filePath);

    const text = buffer.toString('latin1');

    const dangerousPatterns = [
      /\/JavaScript/i,
    //   /\/JS/i,
      /\/OpenAction/i,
      /app\.alert/i,
      /doc\.getField/i,
      /event\.target/i,
      /\/AcroForm/i,
      /\/RichMedia/i,
      /\/Launch/i,
      /\/EmbeddedFile/i,
      /\/Names/i,
      /\/SubmitForm/i,
      /\/GoToE/i,
      /\/URI/i,
      /\/Action/i,
      /\/S\s*\/JavaScript/i,
      /\/S\s*\/Launch/i,
      /\/S\s*\/URI/i,
      /\/S\s*\/GoToE/i
    ];
    const match = dangerousPatterns.find(p => p.test(text));
    if (match) {
      return true;
    }

    return false;
  } catch (err) {
    return true; // Fail-safe
  }
}

export async function isPdfMalicious(filePath: string): Promise<boolean> {
    try {
        // Run pdfcpu validation
        //const result = spawnSync("/home/olms/pdfcpu/pdfcpu_0.11.0_Linux_x86_64/pdfcpu", ['validate', filePath], {
        //  encoding: 'utf-8'
        //});

        //if (result.status !== 0) {
        // console.error('pdfcpu validation failed:', result.stderr);
        //await unlink(filePath).catch(() => {});
        //  return true;
        // }
        console.log('Running XSS scan on PDF:', filePath);
        if (await scanPdfFileForXSS(filePath)) {
            console.error('Found XSS Content');
            await unlink(filePath).catch(() => {});
            return true;
        }

        return false;
    } catch (err) {
        console.error('Validation error:', err);
        await unlink(filePath).catch(() => {});
        return true;
    }
}

export default DocumentHubImplementation;
