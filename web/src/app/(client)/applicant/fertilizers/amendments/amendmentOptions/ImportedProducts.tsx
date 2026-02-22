import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { OLMSMultiSelectDropdown } from "@/components/OLMSMultiSelectField";
import { DropdownItem, OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { useSession } from "next-auth/react";
import { useLoading } from "@/hooks/use-loading";
import { useApiErrorHandler } from "@/components/utils/error-handles";
import { DatePickerViews } from "@/components/DatePicker";
import { FertilizerFileUpload } from "@/components/utils/fertilizerFileUpload";
import { toTitle } from "@/components/utils/helpers";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { createDocumentHandlers } from "@/components/utils/document-utils";
import { FertilizerApplicationDataType } from "@/sharedinterfaces/seeds/seedsTypes";
import { Text } from "@/components/ui/typography";
import { Document } from "@/sharedinterfaces/document/document.interface";
import { OlmsFormInput } from "@/components/olmsInputField";
import { LegacyFertilizerDetails } from "@/sharedinterfaces/legacy/legacy.interface";

interface DocumentState {
    importCertificate?: Document[];
    formA2?: Document[];
    billOfLading?: Document[];
    certificateOfOrigin?: Document[];
    commercialInvoice?: Document[];
    analyticalReport?: Document[];
}

export function ImportedProductsForm({
    form,
    namePrefix,
    amendmentApplication,
    id,
    onCategorySelected,
    setOpenAccordions,
    openAccordions,
    gradeItems,
}: {
    form: UseFormReturn<any>;
    namePrefix: string;
    amendmentApplication: FertilizerApplicationDataType | LegacyFertilizerDetails;
    id: string;
    onCategorySelected?: (category: string | undefined) => void;
    setOpenAccordions?: (accordionKeys: string[]) => void;
    openAccordions?: string[];
    gradeItems?: DropdownItem[];
}) {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? "";
    const authHeader = `Bearer ${accessToken}`;

    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();

    const { watch, setValue, trigger } = form;

    const getInitialDocs = useCallback(
        (): DocumentState => ({
            importCertificate:
                (amendmentApplication as FertilizerApplicationDataType)?.amendmentData?.additionOfFertilizersBasedOnForms?.importedProducts?.flatMap(
                    (item) => item.uploadCopyOfImportCertificate || []
                ) || [],
        }),
        [amendmentApplication]
    );

    const [uploadDocuments, setUploadDocuments] = useState<DocumentState>(() => getInitialDocs());

    const createHandlersForIndex = (fieldPrefix: string) => {
        return createDocumentHandlers<any>({
            form,
            setUploadDocuments,
            id,
            authHeader,
            showLoading,
            hideLoading,
            handleApiError,
            fieldPrefix,
        });
    };

    const category = watch(`${namePrefix}.importCategory.chooseFertilizerCategory`);
    const selectedGrades: string[] = watch(`${namePrefix}.importCategory.gradeTypes`) || [];
    const fertilizerGrade = watch(`${namePrefix}.importCategory.fertilizerGrade`) || [];

    const selectedCategory = useMemo(() => {
        if (!gradeItems) return undefined;
        return (gradeItems as DropdownItem[])
            .map((item) => ({
                id: item.value,
                name: item.label,
                grades: (item as any).grades || [],
            }))
            .find((cat) => cat.id === category);
    }, [gradeItems, category]);

    const gradeOptions = selectedCategory
        ? selectedCategory.grades.map((grade: any) => ({
            label: grade.name,
            value: grade.id,
        }))
        : [];
    const allGradeItems =
        selectedCategory?.name === "AP mixtures of micronutrients" && gradeOptions.length > 0
            ? [{ label: "All", value: "All" }, ...gradeOptions]
            : gradeOptions;

    const isInitialRender = useRef(true);
    const prevCategoryRef = useRef<string | undefined>(category);

    useEffect(() => {
        const newFertilizerGrade = selectedGrades.map((gradeId, index) => {
            // Retain existing fertilizerGrade entry if it exists, otherwise create a new one
            const existingEntry = fertilizerGrade[index] || {};
            return {
                grade: gradeId,
                uploadBillOfLading: existingEntry.uploadBillOfLading || [],
                uploadCertificateOfOrigin: existingEntry.uploadCertificateOfOrigin || [],
                uploadCommercialInvoice: existingEntry.uploadCommercialInvoice || [],
                uploadAnalyticalReportFromRFQCL: existingEntry.uploadAnalyticalReportFromRFQCL || [],
            };
        });

        setValue(`${namePrefix}.importCategory.fertilizerGrade`, newFertilizerGrade);

        if (setOpenAccordions) {
            const accordionKeys = selectedGrades.map((_, i) => `grade-${i}`);
            setOpenAccordions(accordionKeys);
        }
    }, [selectedGrades]);

    // useEffect(() => {
    //     if (isInitialRender.current) {
    //         isInitialRender.current = false;
    //         prevCategoryRef.current = category;
    //         return;
    //     }
    //     if (category && category !== prevCategoryRef.current) {
    //         const currentGradeTypes = watch(`${namePrefix}.importCategory.gradeTypes`) || [];
    //         const currentFertilizerGrade = watch(`${namePrefix}.importCategory.fertilizerGrade`) || [];

    //         if (currentGradeTypes.length > 0) {
    //             console.log('calling if currentGradeTypes')
    //             setValue(`${namePrefix}.importCategory.gradeTypes`, [], { shouldValidate: false });
    //         }
    //         if (currentFertilizerGrade.length > 0) {
    //             console.log('calling if currentFertilizerGrade')
    //             setValue(`${namePrefix}.importCategory.fertilizerGrade`, [], { shouldValidate: false });
    //         }

    //         if (onCategorySelected) {
    //             if (category === '100% Water Soluble Mixture Fertilizers') {
    //                 onCategorySelected(category);
    //             } else {
    //                 onCategorySelected(undefined);
    //             }
    //         }
    //     }
    //     prevCategoryRef.current = category;
    // }, [category, onCategorySelected]);

    useEffect(() => {
        if (isInitialRender.current) {
            isInitialRender.current = false;
            prevCategoryRef.current = category;
            return;
        }
    
        const prev = prevCategoryRef.current;
        const hasPreviousValue = prev !== undefined && prev !== null && prev !== "";
        const hasCurrentValue = category !== undefined && category !== null && category !== "";
        const isActualChange = hasPreviousValue && hasCurrentValue && category !== prev;
    
        if (isActualChange) {
            setValue(`${namePrefix}.importCategory.gradeTypes`, [], { shouldValidate: true });
            setValue(`${namePrefix}.importCategory.fertilizerGrade`, [], { shouldValidate: true });
    
            if (onCategorySelected) {
                if (category === '100% Water Soluble Mixture Fertilizers') {
                    onCategorySelected(category);
                } else {
                    onCategorySelected(undefined);
                }
            }
        }
    
        prevCategoryRef.current = category;
    }, [category, onCategorySelected, setValue, namePrefix]);

    const handleGradeSelection = (values: string[]) => {
        if (!selectedCategory) {
            setValue(`${namePrefix}.importCategory.gradeTypes`, [], { shouldValidate: true });
            setValue(`${namePrefix}.importCategory.fertilizerGrade`, [], { shouldValidate: true });
            return;
        }

        const allOptions = selectedCategory.grades.map((grade: any) => grade.id);
        let newGrades: string[] = [];

        if (values.includes("All")) {
            const allSelected = allOptions.every((option: string) => selectedGrades.includes(option));
            newGrades = allSelected ? [] : allOptions;
        } else {
            newGrades = values;
        }

        setValue(`${namePrefix}.importCategory.gradeTypes`, newGrades, { shouldValidate: true });
    };

    const allImportedProducts = watch("additionOfFertilizersBasedOnForms.importedProducts") || [];
    const filteredCategories = useMemo(() => {
        const selectedCategories = allImportedProducts
            .map((product: any) => product?.importCategory?.chooseFertilizerCategory)
            .filter((categoryValue: string) => categoryValue && categoryValue !== category);
        return gradeItems ? gradeItems.filter((item) => !selectedCategories.includes(item.value)) : [];
    }, [allImportedProducts, category, gradeItems]);

    return (
        <>
            <div className="mt-6 grid grid-cols-2 gap-y-8 gap-x-8">
                <OlmsDropdownField
                    control={form.control}
                    name={`${namePrefix}.importCategory.chooseFertilizerCategory`}
                    label="Fertilizer Category"
                    items={filteredCategories}
                    placeholder="Select Category"
                />
                <OLMSMultiSelectDropdown
                    control={form.control}
                    name={`${namePrefix}.importCategory.gradeTypes`}
                    label="Grade & Composition"
                    items={allGradeItems}
                    placeholder="Select Grades"
                    onChange={handleGradeSelection}
                />
            </div>

            {selectedGrades.length > 0 && (
                <div className="mt-4 w-full rounded-lg border border-[#2F4859] bg-white pl-3 pr-3 opacity-100">
                    <Accordion type="multiple" value={openAccordions} onValueChange={setOpenAccordions}>
                        {selectedGrades.map((grade, i) => {
                            const gradeName = selectedCategory ? selectedCategory.grades.find((g: any) => g.id === grade)?.name : grade;
                            return (
                                <AccordionItem key={i} value={`grade-${i}`}>
                                    <AccordionTrigger>{toTitle(gradeName)}</AccordionTrigger>
                                    <AccordionContent className="p-4">
                                        <div className="grid grid-cols-2 gap-x-8 gap-y-8">
                                            <FertilizerFileUpload
                                                control={form.control}
                                                name={`${namePrefix}.importCategory.fertilizerGrade.${i}.uploadBillOfLading`}
                                                label="uploadBillOfLading"
                                                text="Upload Bill of Lading"
                                                onFileUpload={(files) => {
                                                    const { handleFilesUpload } = createHandlersForIndex(
                                                        `${namePrefix}.importCategory.fertilizerGrade.${i}`
                                                    );
                                                    handleFilesUpload(files, "uploadBillOfLading");
                                                }}
                                                onRemove={(doc) => {
                                                    const { handleFilesRemove } = createHandlersForIndex(
                                                        `${namePrefix}.importCategory.fertilizerGrade.${i}`
                                                    );
                                                    handleFilesRemove(
                                                        doc,
                                                        "uploadBillOfLading",
                                                        amendmentApplication?.id || "",
                                                        amendmentApplication
                                                    );
                                                }}
                                            />
                                            <FertilizerFileUpload
                                                control={form.control}
                                                name={`${namePrefix}.importCategory.fertilizerGrade.${i}.uploadCertificateOfOrigin`}
                                                label="uploadCertificateOfOrigin"
                                                text="Upload Certificate of Origin"
                                                onFileUpload={(files) => {
                                                    const { handleFilesUpload } = createHandlersForIndex(
                                                        `${namePrefix}.importCategory.fertilizerGrade.${i}`
                                                    );
                                                    handleFilesUpload(files, "uploadCertificateOfOrigin");
                                                }}
                                                onRemove={(doc) => {
                                                    const { handleFilesRemove } = createHandlersForIndex(
                                                        `${namePrefix}.importCategory.fertilizerGrade.${i}`
                                                    );
                                                    handleFilesRemove(
                                                        doc,
                                                        "uploadCertificateOfOrigin",
                                                        amendmentApplication?.id || "",
                                                        amendmentApplication
                                                    );
                                                }}
                                            />
                                            <FertilizerFileUpload
                                                control={form.control}
                                                name={`${namePrefix}.importCategory.fertilizerGrade.${i}.uploadCommercialInvoice`}
                                                label="uploadCommercialInvoice"
                                                text="Upload Commercial Invoice"
                                                onFileUpload={(files) => {
                                                    const { handleFilesUpload } = createHandlersForIndex(
                                                        `${namePrefix}.importCategory.fertilizerGrade.${i}`
                                                    );
                                                    handleFilesUpload(files, "uploadCommercialInvoice");
                                                }}
                                                onRemove={(doc) => {
                                                    const { handleFilesRemove } = createHandlersForIndex(
                                                        `${namePrefix}.importCategory.fertilizerGrade.${i}`
                                                    );
                                                    handleFilesRemove(
                                                        doc,
                                                        "uploadCommercialInvoice",
                                                        amendmentApplication?.id || "",
                                                        amendmentApplication
                                                    );
                                                }}
                                            />
                                            <FertilizerFileUpload
                                                control={form.control}
                                                name={`${namePrefix}.importCategory.fertilizerGrade.${i}.uploadAnalyticalReportFromRFQCL`}
                                                label="uploadAnalyticalReportFromRFQCL"
                                                text="Upload Analytical Report"
                                                onFileUpload={(files) => {
                                                    const { handleFilesUpload } = createHandlersForIndex(
                                                        `${namePrefix}.importCategory.fertilizerGrade.${i}`
                                                    );
                                                    handleFilesUpload(files, "uploadAnalyticalReportFromRFQCL");
                                                }}
                                                onRemove={(doc) => {
                                                    const { handleFilesRemove } = createHandlersForIndex(
                                                        `${namePrefix}.importCategory.fertilizerGrade.${i}`
                                                    );
                                                    handleFilesRemove(
                                                        doc,
                                                        "uploadAnalyticalReportFromRFQCL",
                                                        amendmentApplication?.id || "",
                                                        amendmentApplication
                                                    );
                                                }}
                                            />
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                            );
                        })}
                    </Accordion>
                </div>
            )}

            <Text className="text-xl font-semibold text-[#0B5F72] mt-8">
                Import & Export Certificate details <span className="text-olms-secondary-red">*</span>
            </Text>
            <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-8">
                <DatePickerViews
                    control={form.control}
                    name={`${namePrefix}.certificateIssueDate`}
                    label="Certificate Issue Date"
                    placeHolder="Certificate Issue Date"
                    hideFutureDates={true}
                />
                <FertilizerFileUpload
                    control={form.control}
                    name={`${namePrefix}.uploadCopyOfImportCertificate`}
                    label="uploadCopyOfImportCertificate"
                    text="Upload Copy Of Import Certificate"
                    onFileUpload={(files) => {
                        const { handleFilesUpload } = createHandlersForIndex(`${namePrefix}`);
                        handleFilesUpload(files, "uploadCopyOfImportCertificate");
                    }}
                    onRemove={(doc) => {
                        const { handleFilesRemove } = createHandlersForIndex(`${namePrefix}`);
                        handleFilesRemove(
                            doc,
                            "uploadCopyOfImportCertificate",
                            amendmentApplication?.id || "",
                            amendmentApplication
                        );
                    }}
                />
            </div>
        </>
    );
}