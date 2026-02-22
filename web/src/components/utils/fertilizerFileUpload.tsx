import { Controller, useFormContext } from 'react-hook-form';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Trash } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import imageCompression from 'browser-image-compression';
import { FormControl, FormItem } from '@/components/ui/form';
import { Label } from '@/components/ui/label';
import { useApiErrorHandler } from './error-handles';
import { useLoading } from '@/hooks/use-loading';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useSession } from 'next-auth/react';

export interface FileDocument {
    id?: string;
    name: string;
    url?: string;
    file?: File;
}

interface FormInputProps<T extends Record<string, any>> {
    control: any;
    name: string;
    label: string;
    text: string;
    onFileUpload: (files: Record<string, { name: string; base64: string }[]>) => void;
    selectedFiles?: string[];
    onRemove: (docUrl: string, label: string) => void;
    count?: number;
    onBeforeFileSelect?: () => Promise<boolean>;
    singleFile?: boolean;
}

export function FertilizerFileUpload<T extends Record<string, any>>({
    control,
    name,
    label,
    text,
    onFileUpload,
    onRemove,
    count,
    onBeforeFileSelect,
    singleFile = false,
}: FormInputProps<T>) {
    const { setError, clearErrors, watch, formState } = useFormContext();
    const [documents, setDocuments] = useState<FileDocument[]>([]);
    const handleApiError = useApiErrorHandler();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const formValue = watch(name);
    const { showLoading, hideLoading } = useLoading();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDocUrl, setSelectedDocUrl] = useState<string | null>(null);
    const [selectedDocName, setSelectedDocName] = useState<string | null>(null);
    const [previewError, setPreviewError] = useState<string | null>(null);
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';

    useEffect(() => {
        if (formValue && Array.isArray(formValue)) {
            setDocuments(
                formValue.map((doc: FileDocument) => ({
                    id: doc.id,
                    name: doc.name,
                    url: doc.url,
                }))
            );
            clearErrors(name);
        } else {
            setDocuments([]);
        }
    }, [formValue, name, clearErrors]);

    // Clean up object URLs when modal closes or component unmounts
    useEffect(() => {
        return () => {
            if (selectedDocUrl && selectedDocUrl.startsWith('blob:')) {
                URL.revokeObjectURL(selectedDocUrl);
            }
        };
    }, [selectedDocUrl]);

    const compressPdf = async (file: File): Promise<File> => {
        try {
            const pdfBytes = await file.arrayBuffer();
            const pdfDoc = await PDFDocument.load(pdfBytes);
            const compressedPdfBytes = await pdfDoc.save({ useObjectStreams: true });
            return new File([compressedPdfBytes], file.name, {
                type: 'application/pdf',
            });
        } catch (error) {
            handleApiError(error);
            return file;
        }
    };

    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = (error) => reject(error);
        });
    };

    const handleFileUpload = async (
        validFiles: {
            name: string;
            file: File;
            text: string;
        }[]
    ) => {
        try {
            showLoading();
            const filesToProcess = singleFile ? validFiles.slice(0, 1) : validFiles;
            const newDocuments = await Promise.all(
                filesToProcess.map(async (file) => {
                    let processedFile = file.file;

                    if (file.file.type === 'application/pdf') {
                        processedFile = await compressPdf(file.file);
                    } else if (['image/jpeg', 'image/png'].includes(file.file.type)) {
                        processedFile = await imageCompression(file.file, {
                            maxSizeMB: 0.5,
                            maxWidthOrHeight: 800,
                            useWebWorker: true,
                        });
                    }

                    const base64String = await fileToBase64(processedFile);

                    return { name: file.name ?? 'Unknown', base64: base64String, text: file.text };
                })
            );

            const validDocuments = newDocuments.filter(Boolean);

            if (validDocuments.length === 0) return;

            const labeledDocuments = { [label]: validDocuments };
            onFileUpload(labeledDocuments);

            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        } catch (error: unknown) {
            console.error(error);
            setError(name, {
                type: 'manual',
                message: 'Upload failed',
            });
        } finally {
            hideLoading();
        }
    };

    const handleDeleteDocument = (docUrl: string) => {
        onRemove(docUrl, label);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    const handleContainerClick = async (e: React.MouseEvent<HTMLElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (onBeforeFileSelect) {
            const proceed = await onBeforeFileSelect();
            if (proceed) {
                triggerFileInput();
            }
        } else {
            triggerFileInput();
        }
    };

    const handlePreview = async (doc: FileDocument) => {
        if (doc.url) {
            try {
                showLoading();
                setPreviewError(null);
                const response = await fetch(`/api/files/${doc.url}`, {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'application/json',
                    },
                });

                if (!response.ok) {
                    throw new Error(`Failed to fetch file: ${response.statusText}`);
                }

                const data = await response.json();
                if (!data.base64 || !data.contentType) {
                    throw new Error('Invalid file data received from server');
                }

                // Convert base64 to blob
                const byteCharacters = atob(data.base64);
                const byteNumbers = new Array(byteCharacters.length);
                for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                const byteArray = new Uint8Array(byteNumbers);
                const blob = new Blob([byteArray], { type: data.contentType });

                // Create object URL
                const fileUrl = URL.createObjectURL(blob);

                setSelectedDocUrl(fileUrl);
                setSelectedDocName(doc.name);
                setIsModalOpen(true);
            } catch (error: any) {
                console.error('Error fetching PDF:', error);
                setPreviewError('Failed to load the document. Please try again.');
            } finally {
                hideLoading();
            }
        } else {
            setPreviewError('No document URL available.');
        }
    };

    const isCountSatisfied = count ? documents.length >= count : documents.length >= (singleFile ? 1 : 1);

    return (
        <>
            <Controller
                name={name}
                control={control}
                render={({ field, fieldState }) => (
                    <FormItem>
                        <FormControl>
                            <div
                                className={`file-upload-container w-full bg-olms-primary-white border-olms-primary-argent rounded-lg border p-4 cursor-pointer ${fieldState.error ? 'border-olms-secondary-red' : ''
                                    }`}
                                onClick={handleContainerClick}
                            >
                                <div className="flex flex-row items-center">
                                    <div className="flex-none">
                                        <Image
                                            src="/api/image?name=formIcon.png"
                                            alt="Logo"
                                            width={26}
                                            height={34}
                                            priority
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0 mx-5">
                                        <Label
                                            htmlFor={name}
                                            className="text-lg break-words whitespace-normal line-clamp-8 font-normal"
                                        >
                                            {text}
                                        </Label>
                                    </div>
                                    <div className="flex-none">
                                        <input
                                            type="file"
                                            id={name}
                                            name={name}
                                            accept=".pdf"
                                            className="hidden"
                                            multiple={!singleFile}
                                            ref={fileInputRef}
                                            onClick={(e) => e.stopPropagation()}
                                            onChange={async (e) => {
                                                const files = e.target.files ? Array.from(e.target.files) : [];
                                                const allowedTypes = ['application/pdf'];
                                                const maxSizeBytes = 10 * 1024 * 1024; // 10MB

                                                const validFiles = files
                                                    .filter((file) => allowedTypes.includes(file.type))
                                                    .filter((file) => file.size <= maxSizeBytes)
                                                    .map((file) => ({ name: file.name, file, text }));

                                                // If singleFile is true, take only the first valid file
                                                const filesToUpload = singleFile ? validFiles.slice(0, 1) : validFiles;

                                                if (files.length > 0 && filesToUpload.length === 0) {
                                                    setError(name, {
                                                        type: 'manual',
                                                        message: 'Only PDF files up to 10 MB are allowed',
                                                    });
                                                    return;
                                                }

                                                if (filesToUpload.length > 0) {
                                                    try {
                                                        // If singleFile is true and there are existing documents, clear them
                                                        if (singleFile && documents.length > 0) {
                                                            documents.forEach((doc) => {
                                                                if (doc.url) {
                                                                    onRemove(doc.url, label);
                                                                }
                                                            });
                                                        }
                                                        await handleFileUpload(filesToUpload);
                                                        clearErrors(name);
                                                    } catch (error) {
                                                        setError(name, {
                                                            type: 'manual',
                                                            message: 'Upload failed',
                                                        });
                                                    }
                                                } else {
                                                    setError(name, {
                                                        type: 'manual',
                                                        message: 'Only PDF files up to 10MB are allowed',
                                                    });
                                                }
                                            }}
                                        />
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                handleContainerClick(e);
                                            }}
                                        >
                                            <Image
                                                src={
                                                    isCountSatisfied
                                                        ? '/api/image?name=uploadButtondown.png'
                                                        : '/api/image?name=uploadButtondownRed.svg'
                                                }
                                                alt="Upload File"
                                                width={26}
                                                height={34}
                                                priority
                                            />
                                        </button>
                                    </div>
                                </div>
                                {documents.length > 0 ? (
                                    <div className="mt-4">
                                        {documents.map((doc, index) => (
                                            <div
                                                key={index}
                                                className="flex justify-between items-center bg-gray-200 p-2 rounded-md mt-4"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <span className="flex-1 truncate">{doc.name ?? 'Untitled Document'}</span>
                                                <div className="flex items-center space-x-2">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            handlePreview(doc);
                                                        }}
                                                    >
                                                        <Image
                                                            src="/api/image?name=white-eye.svg"
                                                            alt="Preview"
                                                            width={25}
                                                            height={30}
                                                            priority
                                                        />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="text-red-500"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            doc.url && handleDeleteDocument(doc.url);
                                                        }}
                                                    >
                                                        <Trash width={20} height={20} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : null}
                                {fieldState.error?.message && (
                                    <p className="mt-1 ml-12 text-sm text-red-500">{fieldState.error.message}</p>
                                )}
                            </div>
                        </FormControl>
                    </FormItem>
                )}
            />
            <Dialog open={isModalOpen} onOpenChange={(open) => {
                setIsModalOpen(open);
                if (!open && selectedDocUrl && selectedDocUrl.startsWith('blob:')) {
                    URL.revokeObjectURL(selectedDocUrl);
                    setSelectedDocUrl(null);
                }
                setPreviewError(null);
            }}>
                <DialogContent className="px-12 pb-10 pt-[50px] max-w-3xl">
                    <DialogTitle>{selectedDocName ?? 'Document Preview'}</DialogTitle>
                    {previewError ? (
                        <p className="text-center text-red-500">{previewError}</p>
                    ) : selectedDocUrl ? (
                        <iframe
                            src={selectedDocUrl + '#toolbar=0&navpanes=0&statusbar=0'}
                            width="100%"
                            height="550px"
                            title={`${selectedDocName ?? 'Document'} PDF`}
                            className="border-0"
                        ></iframe>
                    ) : (
                        <p className="text-center">Loading PDF...</p>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}