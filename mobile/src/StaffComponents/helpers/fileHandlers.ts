import { deleteDocument } from '../../api/staff/staffInspections';
import { ApplicationStatus } from '../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { Document } from '../../../shared/interfaces/document/document.interface';

type FormLike = {
  setValue: (name: string, value: unknown, options?: { shouldValidate?: boolean }) => void;
  clearErrors: (name?: string | string[]) => void;
};

/**
 * Remove a previously uploaded file and update a react-hook-form field, mirroring web's handleFileRemove.
 * - Deletes the file on the server
 * - Clears RHF errors for the field
 * - Resets the field to an empty Document
 */
export const handleFileRemoveForField = async (
  form: FormLike,
  fieldPath: string,
  docUrl: string,
  applicationId: string,
  applicationData?: ApplicationStatus,
  isStaff: boolean = false,
): Promise<void> => {
  try {
    if (!docUrl || !applicationId) return;
    await deleteDocument(docUrl, applicationId, applicationData);
  
  } catch (error) {
    // We still proceed to clear local state to keep UI in sync, consistent with web UX
    console.error('Error removing document:', error);
  } finally {
    form.clearErrors(fieldPath);
    form.setValue(fieldPath, {} as Document, { shouldValidate: true });
  }
};


