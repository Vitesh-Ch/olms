import { FormControl, FormItem } from "@/components/ui/form";
import { Upload } from "@/sharedinterfaces/document/document.interface";
import { Label } from "@radix-ui/react-label";
import imageCompression from "browser-image-compression";
import { Trash } from "lucide-react";
import Image from "next/image";
import { PDFDocument } from "pdf-lib";
import { useEffect, useRef, useState } from "react";
import { Controller, FieldValues, Path, useFormContext, UseFormReturn } from "react-hook-form";
import { useApiErrorHandler } from "./utils/error-handles";
import { Dialog, DialogContent, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";
import { useLoading } from "@/hooks/use-loading";

export interface FileDocument {
  id?: string;
  name: string;
  url?: string;
  file?: File;
}

interface FormInputProps<T extends FieldValues> {
  control: UseFormReturn<T>["control"];
  name: Path<T>;
  label: string;
  text: string;
  onFileUpload: (files: Upload) => void;
  selectedFiles?: string[];
  onRemove: (docUrl: string, label: string) => void;
  customText?: string;
}

export function OlmsFileUpload<T extends FieldValues>({
  control,
  name,
  label,
  text,
  selectedFiles,
  onFileUpload,
  onRemove,
  customText,
}: FormInputProps<T>) {
  const { setError, clearErrors, watch } = useFormContext();
  const [documents, setDocuments] = useState<FileDocument[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const handleApiError = useApiErrorHandler();
  const formValue = watch(name);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? "";
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [selectedDocName, setSelectedDocName] = useState<string>("");
  
  const { showLoading, hideLoading } = useLoading();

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
      setErrorMessage(null);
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
        type: "application/pdf",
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

  const hasDoubleExtension = (fileName: string): boolean => {
    const parts = fileName.split('.');
    // Check if there are multiple extensions (more than one dot after the last valid extension)
    return parts.length > 2 && parts[parts.length - 1].toLowerCase() === 'pdf' && parts[parts.length - 2].toLowerCase() === 'pdf';
  };

  const handleFileUpload = async (
    validFiles: {
      name: string;
      file: File;
      text: string;
    }[]
  ) => {
    const maxFileSize = 10 * 1024 * 1024;
    const oversizedFiles = validFiles.filter((file) => file.file.size > maxFileSize);
    const doubleExtensionFiles = validFiles.filter((file) => hasDoubleExtension(file.name));

    if (oversizedFiles.length > 0) {
      setErrorMessage("The file exceeds the 10 MB size limit. Please upload a file smaller than 10 MB.");
      setError(name, {
        type: "manual",
        message: "The file exceeds the 10 MB size limit. Please upload a file smaller than 10 MB.",
      });
      return;
    }

    if (doubleExtensionFiles.length > 0) {
      setErrorMessage("Files with double extensions (e.g., .pdf.pdf) are not allowed. Please rename the file.");
      setError(name, {
        type: "manual",
        message: "Files with double extensions (e.g., .pdf.pdf) are not allowed. Please rename the file.",
      });
      return;
    }

    setErrorMessage(null);
    clearErrors(name);

    const newDocuments = await Promise.all(
      validFiles.map(async (file) => {
        let processedFile = file.file as File;

        if (file.file) {
          if (["image/jpeg", "image/png"].includes(file.file.type)) {
            const options = {
              maxSizeMB: 0.5,
              maxWidthOrHeight: 800,
              useWebWorker: true,
            };
            processedFile = await imageCompression(file.file, options);
          } else if (file.file.type === "application/pdf") {
            processedFile = await compressPdf(file.file);
          }
        }

        const base64String = await fileToBase64(processedFile);

        return { name: file.name ?? "Unknown", base64: base64String, text: file.text };
      })
    );

    const validDocuments = newDocuments.filter(
      (doc) => doc !== null
    ) as Upload[string];

    if (validDocuments.length === 0) return;

    const labeledDocuments = { [label]: validDocuments };
    onFileUpload(labeledDocuments);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDeleteDocument = (docUrl: string) => {
    onRemove(docUrl, label);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setErrorMessage(null);
  };

  const handlePreview = async (docUrl: string, docName: string) => {
    try {
      showLoading();
      const response = await fetch(`/api/files/${docUrl}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      if (data.base64 && data.contentType) {
        const byteCharacters = atob(data.base64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: data.contentType });
        const fileUrl = URL.createObjectURL(blob);
        
        setPreviewUrl(fileUrl);
        setSelectedDocName(docName);
        setPreviewOpen(true);
      }
    } catch (error) {
      console.error("Error fetching PDF for preview:", error);
    } finally {
      hideLoading();
    }
  };

  const handleDownload = () => {
    if (!previewUrl || !selectedDocName) return;

    const link = document.createElement("a");
    link.href = previewUrl;
    link.download = selectedDocName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FormItem>
          <FormControl>
            <div
              className={`file-upload-container w-full bg-olms-primary-white border-olms-primary-argent rounded-lg border p-4 ${
                fieldState.error || errorMessage ? "border-olms-secondary-red" : ""
              }`}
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
                <div className="flex-none flex flex-col items-end">
                  <input
                    type="file"
                    id={name}
                    name={name}
                    accept=".pdf"
                    className="hidden"
                    multiple
                    ref={fileInputRef}
                    onChange={async (e) => {
                      const files = e.target.files
                        ? Array.from(e.target.files)
                        : [];
                      const allowedTypes = ["application/pdf"];

                      const validFiles = files
                        .filter((file) => allowedTypes.includes(file.type))
                        .map((file) => ({ name: file.name, file, text: customText ? customText : text }));
                      if (validFiles.length > 0) {
                        try {
                          await handleFileUpload(validFiles);
                        } catch (error) {
                          setErrorMessage("Upload failed");
                          setError(name, {
                            type: "manual",
                            message: "Upload failed",
                          });
                        }
                      } else {
                        setErrorMessage("Only PDF files allowed");
                        setError(name, {
                          type: "manual",
                          message: "Only PDF files allowed",
                        });
                      }
                    }}
                  />
                  <label htmlFor={name} className="cursor-pointer">
                    <Image
                      src={`/api/image?name=uploadButtondown.png`}
                      alt="Upload File"
                      width={26}
                      height={34}
                      priority
                    />
                  </label>
                </div>
              </div>
              {documents.length > 0 ? (
                <div className="mt-4">
                  {documents.map((doc, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center bg-gray-200 p-2 rounded-md mt-4"
                    >
                      <span>{doc.name ?? "Untitled Document"}</span>
                      <div className="flex items-center">
                        <Image
                          src="/api/image?name=white-eye.svg"
                          alt="Preview"
                          width={20}
                          height={20}
                          className="cursor-pointer mr-2"
                          onClick={() => doc.url && handlePreview(doc.url, doc.name)}
                        />
                        <button
                          type="button"
                          className="text-red-500"
                          onClick={() => doc.url && handleDeleteDocument(doc.url)}
                        >
                          <Trash width={20} height={20} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
              {fieldState.error?.message && (
                <p className="mt-1 ml-12 text-sm text-red-500">
                  {fieldState.error.message}
                </p>
              )}
            </div>
          </FormControl>
          {previewOpen && (
            <div className="flex justify-center">
              <div className="w-[100%] h-[500px]">
                {previewUrl && (
                  <Dialog open={previewOpen} onOpenChange={() => setPreviewOpen(false)}>
                    <DialogContent className="px-12 pt-[30px]">
                      {previewUrl ? (
                        <iframe
                          src={previewUrl + "#toolbar=0&navpanes=0&statusbar=0"}
                          width="100%"
                          height="550px"
                          title="Document Preview"
                        ></iframe>
                      ) : (
                        <p className="text-center">Loading PDF...</p>
                      )}
                      <DialogTitle></DialogTitle>
                      <DialogFooter className="flex justify-between items-center">
                        <Button
                          onClick={() => setPreviewOpen(false)}
                          className="w-auto rounded-[5px] text-white shadow-md hover:opacity-90"
                          style={{
                            background:
                              "transparent linear-gradient(248deg, #4BBA5C 0%, #008F83 100%) 0% 0% no-repeat padding-box",
                          }}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleDownload}
                          className="w-auto rounded-[5px] text-white shadow-md hover:opacity-90"
                          style={{
                            background:
                              "transparent linear-gradient(248deg, #4BBA5C 0%, #008F83 100%) 0% 0% no-repeat padding-box",
                          }}
                          disabled={!previewUrl || !selectedDocName}
                        >
                          Download
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}
              </div>
            </div>
          )}
        </FormItem>
      )}
    />
  );
}