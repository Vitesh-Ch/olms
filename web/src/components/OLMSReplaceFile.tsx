import { FormControl, FormItem } from "@/components/ui/form";
import {
  Document,
  Upload,
} from "@/sharedinterfaces/document/document.interface";
import { Label } from "@radix-ui/react-label";
import imageCompression from "browser-image-compression";
import { TbReplaceFilled } from "react-icons/tb";
import Image from "next/image";
import { PDFDocument } from "pdf-lib";
import { useEffect, useRef, useState } from "react";
import {
  Controller,
  FieldValues,
  Path,
  useFormContext,
  UseFormReturn,
} from "react-hook-form";
import { useApiErrorHandler } from "./utils/error-handles";
import { useFileHandlers } from "./utils/file-handlers";
import { useParams } from "next/navigation";

interface FormInputProps<T extends FieldValues> {
  form: UseFormReturn<any>;
  name: Path<T>;
  label: string;
  text: string;
}

export function OLMSReplaceFile<T extends FieldValues>({
  form,
  name,
  label,
  text,
}: FormInputProps<T>) {
  const { setError, clearErrors, watch } = useFormContext();
  const [documents, setDocuments] = useState<Document[]>([]);
  const handleApiError = useApiErrorHandler();
  const formValue = watch(name);
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const { id } = useParams<{ id: string }>();

  useEffect(() => {
    if (formValue && Array.isArray(formValue)) {
      setDocuments(
        formValue.map((doc: Document) => ({
          id: doc.id,
          name: doc.name,
          url: doc.url,
        }))
      );
      // Initialize refs array to match the number of documents
      fileInputRefs.current = Array(formValue.length).fill(null);
      clearErrors(name);
    } else {
      setDocuments([]);
      fileInputRefs.current = [];
    }
  }, [formValue, name, clearErrors]);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileReplace = async (
    validFiles: { name: string; file: File }[]
  ) => {
    console.log(validFiles, "calling replace by button");
    const newDocuments = await Promise.all(
      validFiles.map(async (file) => {
        const base64String = await fileToBase64(file.file);
        return { name: file.name, base64: base64String };
      })
    );

    const labeledDocuments = { [label]: newDocuments };
    handleFileUploadWrapper(labeledDocuments, name);
  };

  const { handleFileUpload } = useFileHandlers();

  const handleFileUploadWrapper = async (files: Upload, fieldName: Path<T>) => {
    const uploadedDoc = await handleFileUpload(files, fieldName, id);
    if (uploadedDoc) {
      form.clearErrors(name);
      form.setValue(name as Path<T>, uploadedDoc as any);
    }
  };

  return (
    <Controller
      name={name}
      control={form.control}
      render={({ field, fieldState }) => (
        <FormItem>
          <FormControl>
            <div
              className={`file-upload-container w-full bg-olms-primary-white border-olms-primary-argent rounded-lg border p-4 ${
                fieldState.error ? "border-olms-secondary-red" : ""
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
              </div>
              {documents.map((doc, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center bg-gray-100 p-2 rounded-md mb-3"
                >
                  <span className="truncate">
                    {doc.name ?? "Untitled Document"}
                  </span>
                  <div className="flex items-center">
                    <input
                      type="file"
                      className="hidden"
                      accept=".pdf"
                      ref={(el) => {
                        fileInputRefs.current[index] = el;
                      }}
                      onChange={async (e) => {
                        const files = e.target.files
                          ? Array.from(e.target.files)
                          : [];
                        if (files.length === 0) return;

                        const allowedTypes = ["application/pdf"];
                        const validFiles = files
                          .filter((file) => allowedTypes.includes(file.type))
                          .map((file) => ({ name: file.name, file }));

                        if (files.length > validFiles.length) {
                          setError(name, {
                            type: "manual",
                            message: files.some(
                              (file) => !allowedTypes.includes(file.type)
                            )
                              ? "Only PDF files are allowed."
                              : "File size must not exceed 10 MB.",
                          });
                          return;
                        }

                        if (validFiles.length === 0) {
                          setError(name, {
                            type: "manual",
                            message: "Only PDF files are allowed.",
                          });
                          return;
                        }

                        try {
                          await handleFileReplace(validFiles);
                          clearErrors(name);
                        } catch (error) {
                          setError(name, {
                            type: "manual",
                            message: "Upload failed",
                          });
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRefs.current[index]?.click()}
                      className="text-blue-500 ml-2"
                      title="Replace Document"
                    >
                      <TbReplaceFilled size={20} />
                    </button>
                  </div>
                </div>
              ))}
              {fieldState.error?.message && (
                <p className="mt-1 ml-12 text-sm text-red-500">
                  {fieldState.error.message}
                </p>
              )}
            </div>
          </FormControl>
        </FormItem>
      )}
    />
  );
}
