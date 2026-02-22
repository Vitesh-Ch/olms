import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { Document, Upload } from '@/sharedinterfaces/document/document.interface';
import { useSession } from 'next-auth/react';
import { PesticidesApplication, RenewalApplicationType, SeedsApplicationType } from '@/sharedinterfaces/seeds/seedsTypes';
import { updateNestedObject } from './document-utils';
import { UseFormReturn } from 'react-hook-form';
import { PesticidesLeaveLicenseApplcation } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface';
import { PesticidesFumigationApplication } from '@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationApplication';
import { FertilizerManufacturingA2LicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { FertilizersManufacturingFLicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface'; // Import ApplicationStatus
import { FertilizersWholesaleApplication } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { FertilizersRetailFormData } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { FertilizerRetailApplication } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface';

export const useFileHandlers = () => {
    const { showLoading, hideLoading } = useLoading();
    const { data: session } = useSession();
    const accesstoken = session?.accessToken;
    const handleApiError = useApiErrorHandler();

    type AllApplicationTypes =
        | SeedsApplicationType
        | PesticidesApplication
        | RenewalApplicationType
        | PesticidesLeaveLicenseApplcation
        | PesticidesFumigationApplication
        | FertilizerManufacturingA2LicenseApplication
        | FertilizersManufacturingFLicenseApplication
        | FertilizersWholesaleApplication | LegacyFertilizerDetails | FertilizersRetailFormData | FertilizerRetailApplication
        | ApplicationStatus;

    const handleFileUpload = async (files: Upload, fieldName: string, id: string): Promise<Document | null> => {
        try {
            showLoading();
            const response = await fetch(`/api/documents/${id}`, {
                method: 'PUT',
                body: JSON.stringify(files),
                headers: {
                    Authorization: `Bearer ${accesstoken}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `Upload failed with status ${response.status}`);
            }

            const result = (await response.json()) as { [key: string]: Document[] };

            if (result && result[fieldName] && result[fieldName][0]) {
                const doc = result[fieldName][0];
                const uploadedText = files[fieldName][0].text || '';
                const previewDocuments = {
                    name: doc.name || 'Unnamed Document',
                    id: doc.id || '',
                    url: doc.url || '',
                    label: doc.label || uploadedText,
                    key: fieldName,
                    // label: uploadedText,
                };

                return previewDocuments;
            } else {
                handleApiError('Invalid document response structure:');
                return null;
            }
        } catch (error) {
            handleApiError(error);
            return null;
        } finally {
            hideLoading();
        }
    };

    const updateNestedObjectStaff = (obj: any, path: string, value: any): void => {
        const keys = path.split('.');
        let current = obj;
        for (let i = 0; i < keys.length - 1; i++) {
            current = current[keys[i]] = current[keys[i]] || {};
        }
        current[keys[keys.length - 1]] = value;
    };
    
    const handleFileRemove = async (
        form: UseFormReturn<any, undefined>,
        fieldPrefix: string,
        docUrl: string,
        applicationId?: string,
        applicationData?: AllApplicationTypes,
        isStaff: boolean = false
    ): Promise<void> => {
        if (!docUrl || !accesstoken) {
            console.warn("No docUrl or accesstoken provided, aborting file removal");
            return;
        }
        try {
            showLoading();
            const fieldName = `${fieldPrefix}` as const;
            const currentValue = form?.getValues(fieldName);    
                let updatedValue: Document | Document[] | undefined;
                let documentFound = false;
                // Handle array of documents
                if (Array.isArray(currentValue)) {
                    if (currentValue.some(doc => doc.url === docUrl)) {
                        documentFound = true;
                        updatedValue = currentValue.filter(doc => doc.url !== docUrl);
                        form?.setValue(fieldName, updatedValue);
                    }
                }
                // Handle single document
                else if (currentValue && currentValue.url === docUrl) {
                    documentFound = true;
                    updatedValue = {} as Document;
                    form?.setValue(fieldName, updatedValue);
                }
                if (!documentFound) {
                    console.warn(`No matching document found for URL: ${docUrl} in field: ${fieldName}`);
                    return;
                }
            // Update applicationData if provided
            if (applicationData && isStaff) {
                if ('application' in applicationData && applicationData?.verificationData) {
                    updateNestedObjectStaff(applicationData.verificationData, fieldName, updatedValue);
                } else if ('formData' in applicationData) {
                    updateNestedObject(applicationData.formData, fieldName, updatedValue);
                }
            }
            // Perform the API call to delete the document
            const apiEndpoint = `/api/documents/${docUrl}`;
            const response = await fetch(apiEndpoint, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${accesstoken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    applicationId,
                    applicationData,
                    isStaff
                }),
            });
    
            if (!response.ok) {
                throw new Error(`Failed to delete document: ${response.statusText}`);
            }
        } catch (error) {
            console.error(`Error removing document with URL: ${docUrl}`, error);
            handleApiError(error);
        } finally {
            hideLoading();
        }
    };
    const handleStaffFileRemove = async (
        form: UseFormReturn<any, undefined>,
        fieldPrefix: string,
        docUrl: string
    ): Promise<void> => {
        if (!docUrl || !accesstoken) return;

        try {
            showLoading();
            const fieldName = `${fieldPrefix}` as const;
            const currentValue = form?.getValues(fieldName);

            if (currentValue && currentValue.url === docUrl) {
                form?.setValue(fieldName, {} as Document);

                const response = await fetch(`/api/legacyDocuments/${docUrl}`, {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${accesstoken}`,
                        'Content-Type': 'application/json',
                    },
                });

                if (!response.ok) throw new Error('Failed to delete staff document');
            } else {
                handleApiError(`No matching document found for URL: ${docUrl} in field: ${fieldName}`);
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    };

    const handleLegacyFileUpload = async (files: Upload, fieldName: string, id: string): Promise<Document | null> => {
        try {
            showLoading();
            const response = await fetch(`/api/legacyDocuments/${id}`, {
                method: 'PUT',
                body: JSON.stringify(files),
                headers: {
                    Authorization: `Bearer ${accesstoken}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `Upload failed with status ${response.status}`);
            }
            const result = (await response.json()) as { [key: string]: Document[] };

            if (result && result[fieldName] && result[fieldName][0]) {
                const doc = result[fieldName][0];
                const previewDocuments = {
                    name: doc.name || 'Unnamed Document',
                    id: doc.id || '',
                    url: doc.url || '',
                };

                return previewDocuments;
            } else {
                handleApiError('Invalid document response structure:');
                return null;
            }
        } catch (error) {
            handleApiError(error);
            return null;
        } finally {
            hideLoading();
        }
    };

    return {
        handleFileUpload,
        handleFileRemove,
        handleStaffFileRemove,
        handleLegacyFileUpload,
    };
};