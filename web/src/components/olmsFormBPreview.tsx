'use client';

import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useLoading } from '@/hooks/use-loading';
import { FormType, SubCategory, Type } from '@/sharedutilities/enum/type';
import { getFileByUrl } from '@/actions/documents/uploadedImage';
import { getDocumentUrl } from '@/actions/license/downloadHistory';
import { Department } from '@/sharedutilities/enum/department';
import { FormStatus } from '@/sharedutilities/enum/formStatus';
import { Category } from '@/sharedutilities/enum/category';
import { Level } from '@/sharedutilities/enum/level';
import { useShowErrorToast } from '@/components/shared/toasts';
import { findLatestRenewalApplicationByLicenseId } from '@/actions/application/application';
import { SeedsRenewalApplication } from '@/sharedinterfaces/seeds/renewal/renewalAmendment';
import { findLicenseByID } from '@/actions/license/license';

// Form handler mapping object
interface PreviewModalProps {
    id: string;
    token: string;
    isOpen: boolean;
    onClose: () => void;
    type: FormType | Type;
    subCategory?: string;
    category: string;
    department: Department;
    level: Level;
    status?: string;
    isFormC?: boolean; // New prop to indicate Form C preview
    directUrl?: string; // New prop for direct URL
}

const OlmsFormBPreviewModal: React.FC<PreviewModalProps> = ({
    id,
    token,
    isOpen,
    department,
    subCategory,
    category,
    type,
    status,
    level,
    onClose,
    isFormC = false,
    directUrl,
}) => {
    const { showLoading, hideLoading } = useLoading();
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);
    const { showErrorToast } = useShowErrorToast();
    const [fileName, setFileName] = useState<string>('');
    useEffect(() => {
        const fetchPdfData = async () => {
            try {
                showLoading();

                let blobUrl: string | null = null;
                let fileName: string = '';

                if (directUrl) {
                    const targetUrl = directUrl.startsWith('http') ? `/api/files/fileByUrl/${encodeURIComponent(directUrl)}` : `/api/files/${directUrl}`;

                    const response = await fetch(targetUrl, {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        },
                    });

                    if (!response.ok) {
                        const errorData = await response.json().catch(() => ({}));
                        throw new Error(errorData.message || `HTTP error ${response.status}`);
                    }
                    const contentType = response.headers.get('content-type');
                    if (contentType && contentType.includes('application/json')) {
                        const data = await response.json();
                        if (data.base64 && data.contentType) {
                            const byteCharacters = atob(data.base64);
                            const byteNumbers = new Array(byteCharacters.length);
                            for (let i = 0; i < byteCharacters.length; i++) {
                                byteNumbers[i] = byteCharacters.charCodeAt(i);
                            }
                            const byteArray = new Uint8Array(byteNumbers);
                            const blob = new Blob([byteArray], { type: data.contentType });
                            blobUrl = URL.createObjectURL(blob);
                            fileName = 'License.pdf';
                        }
                    } else {
                        const pdfBlob = await response.blob();
                        blobUrl = URL.createObjectURL(pdfBlob);
                        fileName = 'License.pdf';
                    }

                } else if (isFormC) {
                    // Handle Form C preview
                    const application = await findLatestRenewalApplicationByLicenseId(id);
                    const renewalData = application?.renewalData as unknown as SeedsRenewalApplication;

                    // if (!renewalData) {
                    //     showErrorToast("Renewal data not found for this application.");
                    //     return;
                    // }

                    let url = renewalData?.snapShot?.url ?? null;
                    if (!url) {
                        const license = await findLicenseByID(id);
                        const licenseData = JSON.parse(JSON.stringify(license?.licenseData));
                        url = licenseData?.snapShot?.url;
                        if (!url) {
                            showErrorToast('PDF URL not found in license data.');
                            return;
                        }
                    }

                    fileName = 'FormC.pdf';
                    const response = await fetch(`/api/files/fileByUrl/${encodeURIComponent(url)}`, {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        },
                    });

                    if (!response.ok) {
                        const errorData = await response.json().catch(() => ({}));
                        throw new Error(errorData.message || `HTTP error ${response.status}`);
                    }

                    const pdfBlob = await response.blob();
                    blobUrl = URL.createObjectURL(pdfBlob);
                } else {
                    console.log('getDocumentUrl params:', {
                        licenseId: id,
                        applicationId: id,
                        accessToken: token,
                        status: status as FormStatus,
                        department,
                        category: category as Category,
                        level: level as Level,
                        subCategory: subCategory as SubCategory,
                        formType: type as FormType,
                    });

                    //  Handle Form B preview
                    const docUrl = await getDocumentUrl({
                        licenseId: id,
                        applicationId: id,
                        accessToken: token,
                        status: status as FormStatus,
                        department,
                        category: category as Category,
                        level: level as Level,
                        subCategory: subCategory as SubCategory,
                        formType: type as FormType,
                    });

                    console.log('Document URL:', docUrl);

                    const response = await fetch(`/api/files/${docUrl}`, {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        },
                    });

                    if (!response.ok) {
                        const errorData = await response.json().catch(() => ({}));
                        throw new Error(errorData.message || `HTTP error ${response.status}`);
                    }

                    const data = await response.json();
                    if (data.base64 && data.contentType) {
                        const byteCharacters = atob(data.base64);
                        const byteNumbers = new Array(byteCharacters.length);
                        for (let i = 0; i < byteCharacters.length; i++) {
                            byteNumbers[i] = byteCharacters.charCodeAt(i);
                        }
                        const byteArray = new Uint8Array(byteNumbers);
                        const blob = new Blob([byteArray], { type: data.contentType });
                        blobUrl = URL.createObjectURL(blob);
                        fileName = 'License.pdf';
                    } else {
                        showErrorToast('Invalid file response');
                        return;
                    }
                }

                if (blobUrl) {
                    setFileName(fileName);
                    setPdfUrl(blobUrl);
                }
            } catch (error) {
                showErrorToast('Failed to load file');
                console.error('Error fetching PDF:', error);
            } finally {
                hideLoading();
            }
        };

        if (isOpen) fetchPdfData();

        return () => {
            if (pdfUrl) {
                URL.revokeObjectURL(pdfUrl);
                setPdfUrl(null);
            }
        };
    }, [id, token, isOpen, isFormC, department, category, status, level, subCategory, directUrl]);

    const handleDownload = () => {
        if (!pdfUrl) {
            showErrorToast('Download Failed: No PDF available.');
            return;
        }

        try {
            const link = document.createElement('a');
            link.href = pdfUrl;
            link.download = isFormC ? 'Form C.pdf' : fileName || 'License.pdf';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            onClose();
        } catch (error) {
            showErrorToast('Download Failed: Could not save the PDF file.');
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="px-12 pb-10 pt-[50px]">
                {pdfUrl ? (
                    <iframe
                        src={pdfUrl + '#toolbar=0&navpanes=0&statusbar=0'}
                        width="100%"
                        height="550px"
                        title={isFormC ? 'Form C PDF' : 'Responsible Person PDF'}
                    ></iframe>
                ) : (
                    <p className="text-center">Loading PDF...</p>
                )}
                <DialogTitle></DialogTitle>
                <DialogFooter className="flex justify-between items-center mt-4">
                    <Button
                        onClick={onClose}
                        className="w-auto rounded-[5px] text-white shadow-md hover:opacity-90"
                        style={{
                            background:
                                'transparent linear-gradient(248deg, #4BBA5C 0%, #008F83 100%) 0% 0% no-repeat padding-box',
                        }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDownload}
                        disabled={!pdfUrl}
                        className="w-auto rounded-[5px] text-white shadow-md hover:opacity-90"
                        style={{
                            background:
                                'transparent linear-gradient(248deg, #4BBA5C 0%, #008F83 100%) 0% 0% no-repeat padding-box',
                        }}
                    >
                        Download
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default OlmsFormBPreviewModal;
