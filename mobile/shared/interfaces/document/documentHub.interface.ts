// interfaces/ documentHub.ts
import { ApplicationType } from '../seeds/seedsTypes';
import { DocumentUpload, Upload } from './document.interface';
export interface DocumentHub {
  uploadDocuments(applicationId: string, documents: Upload, token: string): Promise<DocumentUpload>; 
  deleteDocuments(filePathId: string, applicationId: string, applicationData: ApplicationType, isStaff:boolean, token: string) : Promise<void>;
  legacyUploadDocuments(id: string, documents: Upload, token: string): Promise<DocumentUpload>; 
  legacyDeleteDocuments(filePathId: string, token: string) : Promise<void>;
}