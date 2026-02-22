import { Upload } from '../../../../shared/interfaces/document/document.interface';
import { SeedsReportsApplication } from '../../../../shared/interfaces/seeds/reports/SeedsReportsApplication.interface';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import { UseFormSetValue, UseFormWatch } from 'react-hook-form';
import { PesticidesReportApplication } from '../../../../shared/interfaces/pesticides/reports/pesticidesReportApplication.interface';

interface DocumentHandlersProps {
    application: SeedsReportsApplication;
    fileUpload: (id: string, file: Upload) => Promise<any>;
    deleteUploadFile: (url: string, id: string, updatedApplication: SeedsReportsApplication) => Promise<any>;
    showLoading: () => void;
    hideLoading: () => void;
    setValue: UseFormSetValue<any>;
    watch: UseFormWatch<any>;
}

interface PesticideDocumentHandlersProps {
    application: PesticidesReportApplication;
    fileUpload: (id: string, file: Upload) => Promise<any>;
    deleteUploadFile: (url: string, id: string, updatedApplication: PesticidesReportApplication) => Promise<any>;
    showLoading: () => void;
    hideLoading: () => void;
    setValue: UseFormSetValue<any>;
    watch: UseFormWatch<any>;
}

export const handleDocumentUpload = async (
    file: Upload,
    { application, fileUpload, showLoading, hideLoading, setValue, watch }: DocumentHandlersProps
) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
        const res = await fileUpload(application.id, file);
        if (res && Array.isArray(res['uploadSignedFormD'])) {
            const newDocs = res['uploadSignedFormD'].map(({ name, id, url, type }) => ({
                name: name || 'Unnamed',
                id,
                url,
                type: type || 'application/pdf',
            }));

            const existingDocs = watch('uploadSignedFormD') || [];
            const updatedDocs = [...existingDocs, ...newDocs].filter(
                (doc, index, self) => index === self.findIndex((d) => d.id === doc.id)
            );

            setValue('uploadSignedFormD', updatedDocs, { shouldValidate: true });
        }
    } catch (error) {
        console.error('Upload error:', error);
    } finally {
        hideLoading();
    }
};

export const handleRemove = async (
    fileName: string,
    { application, deleteUploadFile, showLoading, hideLoading, setValue, watch }: DocumentHandlersProps
) => {
    try {
        showLoading();

        const fieldPath = 'uploadSignedFormD';
        const docs: Document[] = watch(fieldPath) || [];
        const docToRemove = docs.find((doc) => doc.name === fileName);

        if (docToRemove && application.id) {
            const updatedApplication: SeedsReportsApplication = {
                ...application,
                reportsData: {
                    ...application.reportsData,
                    uploadSignedFormD: docs.filter((doc) => doc.name !== fileName),
                },
            };

            await deleteUploadFile(docToRemove.url, application.id, updatedApplication);
        } else {
            console.warn('Document not found for deletion:', fileName);
        }

        const updatedDocs = docs.filter((doc) => doc.name !== fileName);
        setValue(fieldPath, updatedDocs, { shouldValidate: true });
    } catch (error) {
        console.error('Error removing document:', error);
    } finally {
        hideLoading();
    }
};

export const handlePesticideDocumentUpload = async (
    file: Upload,
    { application, fileUpload, showLoading, hideLoading, setValue, watch }: PesticideDocumentHandlersProps
) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
        const res = await fileUpload(application.id, file);
        if (res && Array.isArray(res['uploadSignedDoc'])) {
            const newDocs = res['uploadSignedDoc'].map(({ name, id, url, type }) => ({
                name: name || 'Unnamed',
                id,
                url,
                type: type || 'application/pdf',
            }));

            const existingDocs = watch('uploadSignedDoc') || [];
            const updatedDocs = [...existingDocs, ...newDocs].filter(
                (doc, index, self) => index === self.findIndex((d) => d.id === doc.id)
            );

            setValue('uploadSignedDoc', updatedDocs, { shouldValidate: true });
        }
    } catch (error) {
        console.error('Upload error:', error);
    } finally {
        hideLoading();
    }
};

export const handlePesticideDocumentRemove = async (
    fileName: string,
    { application, deleteUploadFile, showLoading, hideLoading, setValue, watch }: PesticideDocumentHandlersProps
) => {
    try {
        showLoading();

        const fieldPath = 'uploadSignedDoc';
        const docs: Document[] = watch(fieldPath) || [];
        const docToRemove = docs.find((doc) => doc.name === fileName);

        if (docToRemove && application.id) {
            const updatedApplication: PesticidesReportApplication = {
                ...application,
                reportsData: {
                    ...application.reportsData,
                    insecticideDetails: application.reportsData.insecticideDetails,
                    uploadSignedDoc: docs.filter((doc) => doc.name !== fileName),
                },
            };

            await deleteUploadFile(docToRemove.url, application.id, updatedApplication);
        } else {
            console.warn('Document not found for deletion:', fileName);
        }

        const updatedDocs = docs.filter((doc) => doc.name !== fileName);
        setValue(fieldPath, updatedDocs, { shouldValidate: true });
    } catch (error) {
        console.error('Error removing document:', error);
    } finally {
        hideLoading();
    }
};