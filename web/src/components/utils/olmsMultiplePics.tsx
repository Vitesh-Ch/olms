import { FormControl, FormItem } from '@/components/ui/form';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import { Label } from '@radix-ui/react-label';
import imageCompression from 'browser-image-compression';
import { Trash } from 'lucide-react';
import Image from 'next/image';
import { PDFDocument } from 'pdf-lib';
import { useApiErrorHandler } from './error-handles';
import { useEffect, useRef, useState } from 'react';
import { Controller, FieldValues, Path, useFormContext, UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/typography';
import { useLoading } from "@/hooks/use-loading";
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogFooter,
  } from "@/components/ui/dialog";
  import { useSession } from "next-auth/react";

export interface FileDocument {
    id?: string;
    name: string;
    url?: string;
    file?: File;
    base64Url?: string;
    label?: string;
  }

interface FormInputProps<T extends FieldValues> {
    control: UseFormReturn<T>['control'];
    name: Path<T>;
    label: string;
    text?: string;
    subLabel?: string;
    customText?: string;
    isFertilizers?: boolean;
    isPDFAllowed?: boolean;
    onFileUpload: (files: Upload) => void;
    selectedFiles?: string[];
onRemove: (
    doc: string,
    label: string,
    event: React.MouseEvent<HTMLButtonElement>
  ) => Promise<void>;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export function OlmsMultiplePics<T extends FieldValues>({
    control,
    name,
    label,
    text,
    customText,
    subLabel = text,
    isFertilizers = false,
    isPDFAllowed = true,
    selectedFiles,
    onFileUpload,
    onRemove,
}: FormInputProps<T>) {
    const { setError, clearErrors, watch } = useFormContext();
    const [documents, setDocuments] = useState<FileDocument[]>([]);
    const handleApiError = useApiErrorHandler();
    const { showLoading, hideLoading } = useLoading();
    const formValue = watch(name);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [signedPdfUrl, setSignedPdfUrl] = useState<string | null>(null);
    const [open, setOpen] = useState(false);
    const { data: session } = useSession();

    const accessToken = session?.accessToken ?? "";
    const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);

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
        const newDocuments = await Promise.all(
            validFiles.map(async (file) => {
                let processedFile = file.file as File;

                if (file.file) {
                    if (['image/jpeg', 'image/png'].includes(file.file.type)) {
                        const options = {
                            maxSizeMB: 0.5,
                            maxWidthOrHeight: 800,
                            useWebWorker: true,
                        };
                        processedFile = await imageCompression(file.file, options);
                    } else if (file.file.type === 'application/pdf') {
                        processedFile = await compressPdf(file.file);
                    }
                }

                const base64String = await fileToBase64(processedFile);

                return { name: file.name ?? 'Unknown', base64: base64String, text: file.text };
            })
        );

        const validDocuments = newDocuments.filter((doc) => doc !== null) as Upload[string];

        if (validDocuments.length === 0) return;

        const labeledDocuments = { [label]: validDocuments };
        onFileUpload(labeledDocuments);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleDeleteDocument = (docUrl: string) => {
        onRemove(docUrl, label);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const inputId = `file-upload-${name}`;

    const getMimeType = (filename: string) => {
        const extension = filename.split(".").pop()?.toLowerCase();
        switch (extension) {
          case "png":
            return "image/png";
          case "jpg":
          case "jpeg":
            return "image/jpeg";
          case "pdf":
            return "application/pdf";
          default:
            return "application/octet-stream";
        }
      };

      const handleDownload = () => {
        if (!documents?.name) return;
    
        const fileUrl = signedPdfUrl || imageUrl;
        if (!fileUrl) return;
    
        const link = document.createElement("a");
        link.href = fileUrl;
        link.download = documents.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      };

      useEffect(() => {
        if (Array.isArray(formValue) && formValue.length > 0) {
          const fetchImages = async () => {
            try {
              showLoading();
    
              const imagePromises = formValue.map(async (file: any) => {
                if (!file?.id || !file?.url) return null;
    
                const constructedUrl = `/api/files/${file.url}`;
                const response = await fetch(constructedUrl, {
                  method: "GET",
                  headers: {
                    Authorization: `Bearer ${accessToken}`,
                    "Content-Type": "application/json",
                  },
                });
    
                const data = await response.json();
                if (data?.base64 && data?.contentType) {
                  return `data:${data.contentType};base64,${data.base64}`;
                }
                return null;
              });
    
              const base64Images = (await Promise.all(imagePromises)).filter(Boolean);
              setImageUrl(base64Images);
            } catch (error) {
              console.error("Error fetching images:", error);
            } finally {
              hideLoading();
            }
          };
          fetchImages();
        } else {
          setImageUrl(undefined);
          hideLoading();
        }
      }, [formValue, accessToken]);
    

      const onPreview = async (index: number) => {
        try {
          showLoading();
    
          const selectedFile = formValue[index];
          if (!selectedFile) {
            console.error("No file found for index:", index);
            return;
          }
    
          const selectedBase64 = imageUrl?.[index];
          let fileUrl: string | null = null;
    
          if (selectedBase64) {
            const contentType = getMimeType(selectedFile.name || "file");
            const base64Data = selectedBase64.split(",")[1];
            const byteCharacters = atob(base64Data);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
              byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: contentType });
            fileUrl = URL.createObjectURL(blob);
          } else {
            const response = await fetch(selectedFile.url);
            const blob = await response.blob();
            fileUrl = URL.createObjectURL(blob);
          }
          setSignedPdfUrl(fileUrl);
          setOpen(true);
        } catch (error) {
          console.error("Error generating blob URL:", error);
        } finally {
          hideLoading();
        }
      };    
      
    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <FormItem>
                    <FormControl>
                        <div className="space-y-4">
                            <div
                                className={`relative flex flex-col rounded border-2 border-dashed ${
                                    isFertilizers ? 'border-[#DB2D50]' : 'border-[#008F83]'
                                } bg-white p-4`}
                            >
                                <input
                                    id={inputId}
                                    type="file"
                                    className="hidden"
                                    accept={isPDFAllowed ? '.pdf' : '.jpeg,.jpg,.png'}
                                    multiple
                                    ref={fileInputRef}
                                    onChange={async (e) => {
                                        const files = e.target.files ? Array.from(e.target.files) : [];
                                        const allowedTypes = isPDFAllowed ? ['application/pdf'] : ['image/png', 'image/jpeg'];

                                        const validFiles = files
                                            .filter((file) => allowedTypes.includes(file.type))
                                            .filter((file) => file.size <= MAX_FILE_SIZE)
                                            .map((file) => ({ name: file.name, file, text: subLabel || '' }));

                                        if (files.length > validFiles.length) {
                                            setError(name, {
                                                type: 'manual',
                                                message: files.some((file) => !allowedTypes.includes(file.type))
                                                    ? isPDFAllowed
                                                        ? 'Only PDF files are allowed.'
                                                        : 'Only PNG, JPG, and JPEG files are allowed.'
                                                    : 'File size must not exceed 10 MB.',
                                            });
                                            return;
                                        }

                                        if (validFiles.length === 0) {
                                            setError(name, {
                                                type: 'manual',
                                                message: isPDFAllowed
                                                    ? 'Only PDF files are allowed.'
                                                    : 'Only PNG, JPG, and JPEG files are allowed.',
                                            });
                                            return;
                                        }

                                        try {
                                            await handleFileUpload(validFiles);
                                            clearErrors(name);
                                        } catch (error) {
                                            setError(name, {
                                                type: 'manual',
                                                message: 'Upload failed',
                                            });
                                        }
                                    }}
                                />
                                <div
                                    className="flex flex-col items-center justify-center cursor-pointer"
                                    onClick={() => document.getElementById(inputId)?.click()}
                                >
                                    <Image
                                        src={isFertilizers ? '/api/image?name=FertilizersDocumentUploadLogo.svg' : '/api/image?name=Layer 29.svg'}
                                        alt="Upload"
                                        width={40}
                                        height={40}
                                        className="mb-2"
                                    />
                                    <Label className="text-md mb-1 font-medium text-black text-center break-words">
                                        {subLabel}
                                        </Label>
                                        <Label className="text-md mb-1 font-medium text-black">
                                        {isPDFAllowed ? "Choose files to upload" : customText}
                                        </Label>
                                        <Text className="text-sm text-gray-500">
                                        Supported formats:{" "}
                                        {isPDFAllowed ? ".PDF" : ".jpeg, .jpg, .png"}
                                        </Text>
                                </div>
                                {documents.length > 0 && (
                                    <div className="mt-4 space-y-2">
                                        {documents.map((doc, index) => (
                                            <div
                                            key={index}
                                            className="flex justify-between items-center bg-gray-200 p-2 rounded-md mt-4"
                                          >
                                            <span className="text-sm truncate max-w-[70%]">
                                              {doc.name ?? 'Untitled Document'}
                                            </span>
                                          
                                            <div className="flex items-center gap-2">
                                              <Image
                                                src="/api/image?name=white-eye.svg"
                                                alt="Preview"
                                                width={30}
                                                height={35}
                                                priority
                                                className="cursor-pointer"
                                                onClick={() => onPreview(index)}
                                              />
                                              <Button
                                                className="cursor-pointer border border-red-500 text-red-500 hover:bg-red-50"
                                                type="button"
                                                size="sm"
                                                onClick={() => doc.url && handleDeleteDocument(doc.url)}
                                              >
                                                <Trash className="h-4 w-4 text-red-500" />
                                              </Button>
                                            </div>
                                          </div>                                          
                                        ))}
                                    </div>
                                )}
                            </div>
                            {fieldState.error?.message && <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>}
                        </div>
                    </FormControl>
                    {open && (
                        <div className="flex justify-center">
                        <div className="w-[100%] h-[600px]">
                            {signedPdfUrl && (
                            <div>
                                <Dialog open={open} onOpenChange={() => setOpen(false)}>
                                <DialogContent className="px-12 pt-[30px]">
                                    {signedPdfUrl ? (
                                    getMimeType(documents?.name || "").startsWith("image/") ? (
                                        <Image
                                        src={signedPdfUrl}
                                        alt="Document Preview"
                                        width={500}
                                        height={550}
                                        className="w-full h-[550px] object-contain"
                                        />
                                    ) : (
                                        <iframe
                                        src={
                                            signedPdfUrl + "#toolbar=0&navpanes=0&statusbar=0"
                                        }
                                        width="100%"
                                        height="550px"
                                        title="Responsible Person PDF"
                                        ></iframe>
                                    )
                                    ) : (
                                    <p className="text-center">Loading document...</p>
                                    )}
                                    <DialogTitle></DialogTitle>
                                    <DialogFooter className="flex justify-between items-center">
                                    </DialogFooter>
                                </DialogContent>
                                </Dialog>
                            </div>
                            )}
                        </div>
                        </div>
                    )}
                </FormItem>
            )}
        />
    );
}
