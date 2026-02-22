import React, { useEffect, useState } from "react";
import { Text } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import {
  Controller,
  FieldValues,
  UseFormReturn,
  Path,
  useFormContext,
} from "react-hook-form";
import { FormControl, FormItem, FormMessage } from "@/components/ui/form";
import Image from "next/image";
import { Label } from "./ui/label";
import { Upload } from "@/sharedinterfaces/document/document.interface";
import { Trash } from "lucide-react";
import { useLoading } from "@/hooks/use-loading";
import { useSession } from "next-auth/react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export interface FileDocument {
  id?: string;
  name: string;
  url?: string;
  file?: File;
  base64Url?: string;
  label?: string;
}

interface FormInputProps<T extends FieldValues> {
  control: UseFormReturn<T>["control"];
  name: Path<T>;
  label: string;
  subLabel?: string;
  isDisabled?: boolean;
  onFileUpload: (files: Upload) => void;
  selectedFiles?: string[];
  isPDFAllowed: boolean;
  customText?: string;
  isFertilizers?: boolean;
  viewURL?: string;
  isView?: boolean;
  onRemove: (
    doc: string,
    label: string,
    event: React.MouseEvent<HTMLButtonElement>
  ) => Promise<void>;
}

export function OlmsDocsUpload<T extends FieldValues>({
  control,
  name,
  label,
  subLabel,
  onFileUpload,
  selectedFiles,
  isDisabled,
  onRemove,
  isPDFAllowed,
  customText,
  isFertilizers,
  viewURL,
  isView,
}: FormInputProps<T>) {
  const { setError, clearErrors, watch } = useFormContext();
  const [documents, setDocuments] = useState<FileDocument | null>(null);
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const { showLoading, hideLoading } = useLoading();
  const { data: session } = useSession();

  const accessToken = session?.accessToken ?? "";
  const [fileName, setFileName] = useState("");
  const [signedPdfUrl, setSignedPdfUrl] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const formValue = watch(name);

  const url = process.env.BASE_URL;

  useEffect(() => {
    if (formValue?.id && formValue?.url) {
      const constructedUrl = `/api/files/${formValue.url}`;
      fetch(constructedUrl, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      })
        .then((res) => res.json())
        .then((data) => {
          showLoading();
          if (data.base64 && data.contentType) {
            const base64Image = `data:${data.contentType};base64,${data.base64}`;
            setImageUrl(base64Image);
          }
          hideLoading();
        })
        .catch((error) => console.error("Error fetching image:", error));

      setDocuments({
        id: formValue.id,
        name: formValue.name,
        url: formValue.url,
      });
      hideLoading();
    } else {
      hideLoading();
      setImageUrl(undefined);
      setDocuments(null);
    }
  }, [formValue, accessToken]);
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const validateFileExtension = (fileName: string): boolean => {
    const validExtensions = isPDFAllowed ? ["pdf"] : ["jpeg", "jpg", "png"];
    const extension = fileName.split(".").pop()?.toLowerCase();
    const hasDoubleExtension = fileName.match(/\.([a-z]+)\.[a-z]+$/i);

    // Check for double extensions
    if (hasDoubleExtension) {
      return false;
    }

    // Check if the extension is valid
    return extension ? validExtensions.includes(extension) : false;
  };

  const handleFileUpload = async (
    validFiles: { name: string; file: File; text: string }[]
  ) => {
    const newDocuments = await Promise.all(
      validFiles.map(async (file) => {
        const base64String = await fileToBase64(file.file);
        return { name: file.name, base64: base64String, text: file.text };
      })
    );

    const labeledDocuments = { [label]: newDocuments };
    onFileUpload(labeledDocuments);
  };

  const handleDeleteDocument = (
    docUrl: string,
    label: string,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.stopPropagation();
    onRemove(docUrl, label, event);
  };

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

  const inputId = `file-upload-${name.replace(/\./g, "-")}`;
  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB in bytes

  // const onPreview = async () => {
  //     try {
  //       showLoading();
  //       if (viewURL) {
  //         const response = await fetch(`/api/files/${viewURL}`, {
  //           method: "GET",
  //           headers: {
  //             Authorization: `Bearer ${accessToken}`,
  //             "Content-Type": "application/json",
  //           },
  //         });
  //         const data = await response.json();
          
  //         // Convert base64 to Blob
  //         const byteCharacters = atob(data.base64); // Decode base64 string
  //         const byteNumbers = new Array(byteCharacters.length);
  //         for (let i = 0; i < byteCharacters.length; i++) {
  //           byteNumbers[i] = byteCharacters.charCodeAt(i);
  //         }
  //         const byteArray = new Uint8Array(byteNumbers);
  //         const blob = new Blob([byteArray], { type: data.contentType });
          
  //         // Create a URL for the Blob
  //         const fileUrl = URL.createObjectURL(blob);
          
  //         setOpen(true);
  //         setSignedPdfUrl(fileUrl);
  //       }
  //     } catch (error) {
  //       console.error("Error fetching PDF:", error);
  //     } finally {
  //       hideLoading();
  //     }
  //   };

  const onPreview = async () => {
    try {
      showLoading();
      if (imageUrl) {
        const contentType = getMimeType(documents?.name || "file");
        const base64Data = imageUrl.split(",")[1];
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: contentType });
        const fileUrl = URL.createObjectURL(blob);
        
        setSignedPdfUrl(fileUrl);
        setOpen(true);
      }
    } catch (error) {
      console.error("Error fetching PDF:", error);
    } finally {
      hideLoading();
    }
  };

  return (
    <Controller
      name={name}
      control={control}
      render={({ fieldState }) => (
        <FormItem>
          <FormControl>
            <div className="space-y-4">
              {!documents?.id ? (
                <div
                  className={`relative flex h-50 cursor-pointer flex-col items-center justify-center rounded border-2 border-dashed ${isFertilizers ? "border-[#DB2D50]" : "border-[#008F83]"} bg-white p-4`}
                  onClick={() => document.getElementById(inputId)?.click()}
                >
                  <input
                    id={inputId}
                    type="file"
                    className="hidden"
                    accept={isPDFAllowed ? ".pdf" : ".jpeg,.jpg,.png"}
                    onChange={async (e) => {
                      const files = e.target.files
                        ? Array.from(e.target.files)
                        : [];
                      if (files.length === 0) return;

                      const allowedTypes = isPDFAllowed
                        ? ["application/pdf"]
                        : ["image/png", "image/jpeg"];

                      const validFiles = files
                        .filter((file) => {
                          const isValidType = allowedTypes.includes(file.type);
                          const isValidExtension = validateFileExtension(
                            file.name
                          );
                          const isValidSize = file.size <= MAX_FILE_SIZE;

                          return isValidType && isValidExtension && isValidSize;
                        })
                        .map((file) => ({
                          name: file.name,
                          file,
                          text: subLabel || "",
                        }));

                      if (files.length > validFiles.length) {
                        const invalidFiles = files.filter(
                          (file) =>
                            !allowedTypes.includes(file.type) ||
                            !validateFileExtension(file.name) ||
                            file.size > MAX_FILE_SIZE
                        );

                        const errorMessage = invalidFiles.some(
                          (file) => !validateFileExtension(file.name)
                        )
                          ? "Files with double extensions (e.g., .pdf.pdf, .pdf.js, .js.pdf) are not allowed."
                          : invalidFiles.some(
                              (file) => !allowedTypes.includes(file.type)
                            )
                          ? isPDFAllowed
                            ? "Only PDF files are allowed."
                            : "Only PNG, JPG, and JPEG files are allowed."
                          : "File size must not exceed 10 MB.";

                        setError(name, {
                          type: "manual",
                          message: errorMessage,
                        });
                        return;
                      }

                      if (validFiles.length === 0) {
                        setError(name, {
                          type: "manual",
                          message: isPDFAllowed
                            ? "Only PDF files are allowed."
                            : "Only PNG, JPG, and JPEG files are allowed.",
                        });
                        return;
                      }

                      try {
                        await handleFileUpload(validFiles);
                        clearErrors(name);
                      } catch (error) {
                        setError(name, {
                          type: "manual",
                          message: "Upload failed",
                        });
                      }
                    }}
                  />
                  <div className="flex flex-col items-center justify-center">
                    <Image
                      src={
                        isFertilizers
                          ? "/api/image?name=FertilizersDocumentUploadLogo.svg"
                          : "/api/image?name=Layer 29.svg"
                      }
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
                </div>
              ) : (
                <div className="relative rounded border p-2 bg-white border-[#005F56]">
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-center">
                      {documents.url &&
                        getMimeType(documents.name).startsWith("image/") &&
                        imageUrl ? (
                        <Image
                          src={imageUrl}
                          alt={documents.name}
                          width={150}
                          height={150}
                          className="h-40 w-60 object-contain shadow"
                          onError={(e) => console.error("Image load error:", e)}
                        />
                      ) : (
                        <div className="m-2 flex h-12 w-12 items-center justify-center">
                          <Image
                            src="/api/image?name=UploadGreenImage.svg"
                            alt="Upload"
                            width={40}
                            height={40}
                            className="mb-2"
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-center m-2">
                      <span className="text-sm mr-2">{documents.name}</span>
                      <Image
                        src="/api/image?name=white-eye.svg"
                        alt="Preview"
                        width={30}
                        height={35}
                        priority
                        onClick={() => onPreview()}
                      />
                      {!isDisabled && (
                        <Button
                          className="cursor-pointer ml-4 border border-red-500 text-red-500 hover:bg-red-50"
                          type="button"
                          size="sm"
                          onClick={(event) =>
                            documents.url &&
                            handleDeleteDocument(documents.url, label, event)
                          }
                        >
                          <Trash className="text-red-500" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </FormControl>
          {fieldState.error && (
            <FormMessage className="text-red-500">
              {fieldState.error.message}
            </FormMessage>
          )}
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
                          <Button
                            onClick={() => setOpen(false)}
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
                            disabled={
                              !documents?.name || (!signedPdfUrl && !imageUrl)
                            }
                          >
                            Download
                          </Button>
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