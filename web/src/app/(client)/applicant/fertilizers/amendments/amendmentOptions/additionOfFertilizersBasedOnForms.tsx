import React, { useEffect, useState, useCallback } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { useSearchParams } from 'next/navigation';
import { Text } from '@/components/ui/typography';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { OlmsFormInput } from '@/components/olmsInputField';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { FertilizerA2Type } from '@/sharedutilities/enum/fertilizers';
import { DatePickerViews } from '@/components/DatePicker';
import { useSession } from 'next-auth/react';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { FertilizerApplicationDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import {
    FertilizersManufacturingLicenseAmendments,
} from '@/sharedinterfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import { FertilizerFileUpload } from '@/components/utils/fertilizerFileUpload';
import { ImportedProductsForm } from './ImportedProducts';
import { FormA2DetailsForm } from '../../common/FormA2Details';
import { FertilizerRetailApplication } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { FertilizersWholesaleApplication } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { FertilizerManufacturingA2LicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { findAllFertilizersSubcategories } from '@/actions/fertilizers/products/fertilizersProducts';
import { FertilizersSubcategory } from '@/sharedinterfaces/fertilizers/products/fertilizersProducts.interface';
import LicenseSearchModal from '../../common/LicenseSearchModal';
import { SearchLicenseDetails } from '@/actions/legacy/fertilizers/fertilizersLegacyApplicationMapper';

interface DocumentState {
    formF?: Document[];
    formO?: Document[];
    importCertificate?: Document[];
    formA2?: Document[];
    billOfLading?: Document[];
    certificateOfOrigin?: Document[];
    commercialInvoice?: Document[];
    analyticalReport?: Document[];
}

export default function AdditionOfFertilizersBasedOnFormsforA2AndRetail({
    form,
    amendmentApplication,
    typesSelected,
    importedProductsAccordionStates
}: {
    form: UseFormReturn<any>;
    amendmentApplication: FertilizerApplicationDataType;
    typesSelected: (types: FertilizerA2Type[]) => void;
    importedProductsAccordionStates: { [key: number]: string[] }
}) {
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();
    const id = searchParams.get('applicationId') ?? '';
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();
    const [fertilizerCategories, setFertilizerCategories] = useState<FertilizersSubcategory[]>([]);
    const [openAccordions, setOpenAccordions] = useState<{ [key: number]: string[] }>(importedProductsAccordionStates);

    const {
        control,
        formState: { errors },
        watch,
        setValue,
        trigger,
    } = form;

    const [checkboxes, setCheckboxes] = useState({
        formF: false,
        importedProducts: false,
        formO: false,
        formA2: false,
    });

    const [types, setTypes] = useState<FertilizerA2Type[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
    const [isFertilizerModelOpen, setIsFertilizerModelOpen] = useState(false);
    const [isFertilizerModelOpenF, setIsFertilizerModelOpenF] = useState(false);

    const handleSelectedCategory = (value: string | undefined) => {
        setSelectedCategory(value);
    };

    const getInitialDocs = useCallback(
        (): DocumentState => ({
            formF:
                amendmentApplication?.amendmentData?.additionOfFertilizersBasedOnForms?.formFDetails?.flatMap(
                    (item) => item.uploadFormF || []
                ) || [],
            formO:
                amendmentApplication?.amendmentData?.additionOfFertilizersBasedOnForms?.formODetails?.flatMap(
                    (item) => item.uploadFormO || []
                ) || [],
            importCertificate:
                amendmentApplication?.amendmentData?.additionOfFertilizersBasedOnForms?.importedProducts?.flatMap(
                    (item) => item.uploadCopyOfImportCertificate || []
                ) || [],
            formA2:
                amendmentApplication?.amendmentData?.additionOfFertilizersBasedOnForms?.formA2Details?.flatMap(
                    (item) => item.uploadNotarizedFormA2 || []
                ) || [],
        }),
        [amendmentApplication]
    );

    const [uploadDocuments, setUploadDocuments] = useState<DocumentState>(() => getInitialDocs());

    useEffect(() => {
        const fetchFertilizerSubcategories = async () => {
            try {
                showLoading();
                const allCategories = await findAllFertilizersSubcategories();
                setFertilizerCategories(allCategories);
            } catch (error) {
                handleApiError(error);
            } finally {
                hideLoading();
            }
        };

        fetchFertilizerSubcategories();
    }, []);

    useEffect(() => {
        const amendmentData = amendmentApplication?.amendmentData as FertilizersManufacturingLicenseAmendments;
        const fertilizerTypes = amendmentData?.additionOfFertilizersBasedOnForms?.fertilizerType || [];
        setTypes(fertilizerTypes);
        typesSelected(fertilizerTypes);

        form.reset(
            {
                ...form.getValues(),
                additionOfFertilizersBasedOnForms: {
                    ...form.getValues('additionOfFertilizersBasedOnForms'),
                    fertilizerType: fertilizerTypes,
                    formFDetails: amendmentData?.additionOfFertilizersBasedOnForms?.formFDetails || [],
                    importedProducts: amendmentData?.additionOfFertilizersBasedOnForms?.importedProducts || [],
                    formODetails: amendmentData?.additionOfFertilizersBasedOnForms?.formODetails || [],
                    formA2Details: amendmentData?.additionOfFertilizersBasedOnForms?.formA2Details || [],
                    requiredDocs: amendmentData?.additionOfFertilizersBasedOnForms?.requiredDocs || {},
                },
            },
            { keepDirty: true }
        );

        setCheckboxes({
            formA2: fertilizerTypes.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2),
            formF: fertilizerTypes.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F),
            formO: fertilizerTypes.includes(FertilizerA2Type.WITHIN_AP_FORM_O),
            importedProducts: fertilizerTypes.includes(FertilizerA2Type.IMPORTED_PRODUCTS),
        });
        setUploadDocuments(getInitialDocs());
    }, [amendmentApplication?.amendmentData, form, getInitialDocs, typesSelected]);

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

    useEffect(() => {
        typesSelected(types);
        trigger('additionOfFertilizersBasedOnForms.fertilizerType');
        if (!types.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F)) {
            setValue('additionOfFertilizersBasedOnForms.formFDetails', [], { shouldValidate: true });
        }
        if (!types.includes(FertilizerA2Type.WITHIN_AP_FORM_O)) {
            setValue('additionOfFertilizersBasedOnForms.formODetails', [], { shouldValidate: true });
        }
        if (!types.includes(FertilizerA2Type.IMPORTED_PRODUCTS)) {
            setValue('additionOfFertilizersBasedOnForms.importedProducts', [], { shouldValidate: true });
        }
        if (!types.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2)) {
            setValue('additionOfFertilizersBasedOnForms.formA2Details', [], { shouldValidate: true });
        }
    }, [types, typesSelected, trigger]);

    const importedProductOptions = fertilizerCategories.map((category) => ({
        value: category.name,
        label: category.name,
        grades: category.grades,
    }));

    const handleOLicenseSelected = (license: SearchLicenseDetails, index: number) => {
        setValue(`additionOfFertilizersBasedOnForms.formODetails.${index}.formOIssuerLicenseNumber`, license.licenseNumber as string, {
            shouldValidate: true,
            shouldDirty: true,
        });
        setValue(`additionOfFertilizersBasedOnForms.formODetails.${index}.dateOfIssue`, license.licenseIssueDate, {
            shouldValidate: true,
            shouldDirty: true,
        });
        setValue(`additionOfFertilizersBasedOnForms.formODetails.${index}.dateOfValidity`, license.licenseValidity, {
            shouldValidate: true,
            shouldDirty: true,
        });
        setValue(`additionOfFertilizersBasedOnForms.formODetails.${index}.firmName`, license.firmName, {
            shouldValidate: true,
            shouldDirty: true,
        });
    };

    const handleFLicenseSelected = (license: SearchLicenseDetails, index: number) => {
        setValue(`additionOfFertilizersBasedOnForms.formFDetails.${index}.licensenumber`, license.licenseNumber as string, {
            shouldValidate: true,
            shouldDirty: true,
        });
        setValue(`additionOfFertilizersBasedOnForms.formFDetails.${index}.dateOfIssue`, license.licenseIssueDate, {
            shouldValidate: true,
            shouldDirty: true,
        });
        setValue(`additionOfFertilizersBasedOnForms.formFDetails.${index}.dateOfValidity`, license.licenseValidity, {
            shouldValidate: true,
            shouldDirty: true,
        });
        setValue(`additionOfFertilizersBasedOnForms.formFDetails.${index}.firmName`, license.firmName, {
            shouldValidate: true,
            shouldDirty: true,
        });
    };

    return (
        <div>
            <div className="mt-7 flex flex-row content-center items-center justify-between">
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">Fertiliser Details</Text>
            </div>
            <div className="mt-4 flex flex-row content-center items-center justify-between">
                <Text className="text-sm font-semibold text-[#000000]">Choose the fertiliser type</Text>
            </div>

            <div className="mt-4 mb-4">
                <label className="flex items-center">
                    <input
                        type="checkbox"
                        checked={checkboxes.formF}
                        onChange={(e) => {
                            const isChecked = e.target.checked;
                            const newTypes = isChecked
                                ? [...types, FertilizerA2Type.ADDITION_BASED_ON_FORM_F]
                                : types.filter((t) => t !== FertilizerA2Type.ADDITION_BASED_ON_FORM_F);
                            setTypes(newTypes);
                            setValue('additionOfFertilizersBasedOnForms.fertilizerType', newTypes, { shouldValidate: true });
                            setCheckboxes({ ...checkboxes, formF: isChecked });
                        }}
                        className="mr-2"
                    />
                    Addition of fertilisers based on self Form ‘F’
                </label>
                <label className="flex items-center">
                    <input
                        type="checkbox"
                        checked={checkboxes.importedProducts}
                        onChange={(e) => {
                            const isChecked = e.target.checked;
                            const newTypes = isChecked
                                ? [...types, FertilizerA2Type.IMPORTED_PRODUCTS]
                                : types.filter((t) => t !== FertilizerA2Type.IMPORTED_PRODUCTS);
                            setTypes(newTypes);
                            setValue('additionOfFertilizersBasedOnForms.fertilizerType', newTypes, { shouldValidate: true });
                            setCheckboxes({ ...checkboxes, importedProducts: isChecked });
                        }}
                        className="mr-2"
                    />
                    Imported products
                </label>
                <label className="flex items-center">
                    <input
                        type="checkbox"
                        checked={checkboxes.formO}
                        onChange={(e) => {
                            const isChecked = e.target.checked;
                            const newTypes = isChecked
                                ? [...types, FertilizerA2Type.WITHIN_AP_FORM_O]
                                : types.filter((t) => t !== FertilizerA2Type.WITHIN_AP_FORM_O);
                            setTypes(newTypes);
                            setValue('additionOfFertilizersBasedOnForms.fertilizerType', newTypes, { shouldValidate: true });
                            setCheckboxes({ ...checkboxes, formO: isChecked });
                        }}
                        className="mr-2"
                    />
                    Addition of fertilisers within AP state (Form 'O')
                </label>
                <label className="flex items-center">
                    <input
                        type="checkbox"
                        checked={checkboxes.formA2}
                        onChange={(e) => {
                            const isChecked = e.target.checked;
                            const newTypes = isChecked
                                ? [...types, FertilizerA2Type.OUTSIDE_AP_FORM_A2]
                                : types.filter((t) => t !== FertilizerA2Type.OUTSIDE_AP_FORM_A2);
                            setTypes(newTypes);
                            setValue('additionOfFertilizersBasedOnForms.fertilizerType', newTypes, { shouldValidate: true });
                            setCheckboxes({ ...checkboxes, formA2: isChecked });
                        }}
                        className="mr-2"
                    />
                    Addition of fertilisers by inclusion of Form O's of other states
                </label>
                {(errors.additionOfFertilizersBasedOnForms as any)?.fertilizerType && (
                    <Text className="text-red-500 mt-2 text-sm">
                        {(errors.additionOfFertilizersBasedOnForms as any)?.fertilizerType?.message as string}
                    </Text>
                )}
            </div>

            {checkboxes.formF && (
                <div className="mt-6">
                    <Text className="text-xl font-semibold text-[#0B5F72]">
                        Form F Details <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <DynamicArrayInput
                        form={form}
                        name="additionOfFertilizersBasedOnForms.formFDetails"
                        defaultValue={{
                            fertilizerA2Type: FertilizerA2Type.ADDITION_BASED_ON_FORM_F,
                            licensenumber: '',
                            firmName: '',
                            dateOfIssue: undefined,
                            dateOfValidity: undefined,
                            uploadFormF: [],
                            productDetails: [{ category: undefined, grades: [] }],
                        }}
                        addButton={<span className="text-white">+ Add Form F</span>}
                        title="Form F"
                    >
                        {(index: number) => {
                            const { handleFilesUpload, handleFilesRemove } = createHandlersForIndex(
                                `additionOfFertilizersBasedOnForms.formFDetails.${index}`
                            );
                            const dateOfIssue = watch(`additionOfFertilizersBasedOnForms.formFDetails.${index}.dateOfIssue`);
                            return (
                                <div className="mb-8 border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4]">
                                    <div className="mb-8">
                                        <Text>Form F {index + 1}</Text>
                                    </div>
                                    <div className="mt-4 grid grid-cols-2 gap-y-8 gap-x-8 mt-8">
                                        <OlmsFormInput
                                            control={control}
                                            name={`additionOfFertilizersBasedOnForms.formFDetails.${index}.licensenumber`}
                                            label="License Number"
                                            placeholder="License Number"
                                            readOnly={true}
                                            onHandleClick={() => setIsFertilizerModelOpenF(true)}
                                        />
                                        <OlmsFormInput
                                            control={form.control}
                                            name={`additionOfFertilizersBasedOnForms.formFDetails.${index}.firmName`}
                                            label="Firm name"
                                            placeholder="Firm name"
                                            disable
                                        />
                                        <LicenseSearchModal
                                            isOpen={isFertilizerModelOpenF}
                                            onContinue={() => setIsFertilizerModelOpenF(false)}
                                            onClose={() => setIsFertilizerModelOpenF(false)}
                                            onLicenseSelect={(licenseNumber) =>
                                                handleFLicenseSelected(licenseNumber, index)
                                            }
                                        />
                                        <DatePickerViews
                                            control={control}
                                            name={`additionOfFertilizersBasedOnForms.formFDetails.${index}.dateOfIssue`}
                                            label="Date of Issue"
                                            placeHolder="Date of Issue"
                                        />
                                        <DatePickerViews
                                            control={control}
                                            name={`additionOfFertilizersBasedOnForms.formFDetails.${index}.dateOfValidity`}
                                            label="Date of Validity"
                                            placeHolder="Date of Validity"
                                            startingDate={dateOfIssue}
                                            disabled={!dateOfIssue}
                                        />
                                        <FertilizerFileUpload
                                            control={control}
                                            name={`additionOfFertilizersBasedOnForms.formFDetails.${index}.uploadFormF`}
                                            label="uploadFormF"
                                            text="Upload Form F (PDF/Image, Max 10MB)"
                                            onFileUpload={(files) => handleFilesUpload(files, 'uploadFormF')}
                                            onRemove={(doc) =>
                                                handleFilesRemove(
                                                    doc,
                                                    'uploadFormF',
                                                    amendmentApplication?.id || '',
                                                    amendmentApplication
                                                )
                                            }
                                        />
                                    </div>
                                </div>
                            );
                        }}
                    </DynamicArrayInput>
                </div>
            )}

            {checkboxes.formO && (
                <div className="mt-6">
                    <Text className="text-xl font-semibold text-[#0B5F72]">
                        Form O Details <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <DynamicArrayInput
                        form={form}
                        name="additionOfFertilizersBasedOnForms.formODetails"
                        defaultValue={{
                            fertilizerA2Type: FertilizerA2Type.WITHIN_AP_FORM_O,
                            formOIssuerLicenseNumber: '',
                            firmName: '',
                            dateOfIssue: undefined,
                            dateOfValidity: undefined,
                            uploadFormO: [],
                        }}
                        addButton={<span className="text-white">+ Add another Form 'O'</span>}
                        title="Form O"
                    >
                        {(index: number) => {
                            const { handleFilesUpload, handleFilesRemove } = createHandlersForIndex(
                                `additionOfFertilizersBasedOnForms.formODetails.${index}`
                            );
                            const dateOfIssue = watch(`additionOfFertilizersBasedOnForms.formODetails.${index}.dateOfIssue`);
                            return (
                                <div className="mb-8 border-2 border-[#C1C1C1] rounded-lg py-8 px-6 w-full bg-[#F4F4F4] mt-4 grid grid-cols-2 gap-y-8 gap-x-8">
                                    <OlmsFormInput
                                        control={control}
                                        name={`additionOfFertilizersBasedOnForms.formODetails.${index}.formOIssuerLicenseNumber`}
                                        label="License Number"
                                        placeholder="License Number"
                                        readOnly={true}
                                        onHandleClick={() => setIsFertilizerModelOpen(true)}
                                    />
                                    <OlmsFormInput
                                        control={form.control}
                                        name={`additionOfFertilizersBasedOnForms.formODetails.${index}.firmName`}
                                        label="Firm name"
                                        placeholder="Firm name"
                                        disable
                                    />
                                    <LicenseSearchModal
                                        isOpen={isFertilizerModelOpen}
                                        onContinue={() => setIsFertilizerModelOpen(false)}
                                        onClose={() => setIsFertilizerModelOpen(false)}
                                        onLicenseSelect={(licenseNumber) =>
                                            handleOLicenseSelected(licenseNumber, index)
                                        }
                                    />
                                    <DatePickerViews
                                        control={control}
                                        name={`additionOfFertilizersBasedOnForms.formODetails.${index}.dateOfIssue`}
                                        label="Date of Issue"
                                        placeHolder="Date of Issue"
                                    />
                                    <DatePickerViews
                                        control={control}
                                        name={`additionOfFertilizersBasedOnForms.formODetails.${index}.dateOfValidity`}
                                        label="Date of Validity"
                                        placeHolder="Date of Validity"
                                        startingDate={dateOfIssue}
                                        disabled={!dateOfIssue}
                                    />
                                    <FertilizerFileUpload
                                        control={control}
                                        name={`additionOfFertilizersBasedOnForms.formODetails.${index}.uploadFormO`}
                                        label="uploadFormO"
                                        text="Upload Form O and A2"
                                        onFileUpload={(files) => handleFilesUpload(files, 'uploadFormO')}
                                        onRemove={(doc) =>
                                            handleFilesRemove(
                                                doc,
                                                'uploadFormO',
                                                amendmentApplication?.id || '',
                                                amendmentApplication
                                            )
                                        }
                                    />
                                </div>
                            );
                        }}
                    </DynamicArrayInput>
                </div>
            )}

            {checkboxes.importedProducts && (
                <div className="mt-6">
                    <Text className="text-xl font-semibold text-[#0B5F72] mb-4">
                        Imported Products <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <DynamicArrayInput
                        form={form}
                        name="additionOfFertilizersBasedOnForms.importedProducts"
                        defaultValue={{
                            fertilizerA2Type: FertilizerA2Type.IMPORTED_PRODUCTS,
                            importCategory: {
                                chooseFertilizerCategory: '',
                                gradeTypes: [],
                                fertilizerGrade: [],
                            },
                            certificateIssueDate: undefined,
                            uploadCopyOfImportCertificate: [],
                        }}
                        addButton={<span className="text-white">+ Add Imported Product</span>}
                        title="Imported Product"
                    >
                        {(index: number) => {
                            return (
                                <div className="mb-8 border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4]">
                                    <div className="mb-8">
                                        <Text>Imported Products {index + 1}</Text>
                                    </div>
                                    <ImportedProductsForm
                                        form={form}
                                        namePrefix={`additionOfFertilizersBasedOnForms.importedProducts.${index}`}
                                        amendmentApplication={amendmentApplication}
                                        onCategorySelected={handleSelectedCategory}
                                        id={id}
                                        gradeItems={importedProductOptions}
                                        openAccordions={openAccordions[index] || []}
                                        setOpenAccordions={(accordionKeys) =>
                                            setOpenAccordions((prev) => ({
                                                ...prev,
                                                [index]: accordionKeys,
                                            }))
                                        }
                                    />
                                </div>
                            );
                        }}
                    </DynamicArrayInput>
                </div>
            )}

            {checkboxes.formA2 && (
                <div className="mt-6">
                    <Text className="text-xl font-semibold text-[#0B5F72]">
                        Form A2 Details <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <DynamicArrayInput
                        form={form}
                        name="additionOfFertilizersBasedOnForms.formA2Details"
                        defaultValue={{
                            fertilizerA2Type: FertilizerA2Type.OUTSIDE_AP_FORM_A2,
                            selectState: '',
                            formA2License: '',
                            dateOfIssuance: undefined,
                            dateOfValidity: undefined,
                            uploadNotarizedFormA2: [],
                        }}
                        addButton={<span className="text-white">+ Add Form A2</span>}
                        title="Form A2"
                    >
                        {(index: number) => {
                            return (
                                <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-2 grid gap-y-8 gap-x-8">
                                    <FormA2DetailsForm
                                        form={form}
                                        namePrefix={`additionOfFertilizersBasedOnForms.formA2Details.${index}`}
                                        amendmentApplication={
                                            amendmentApplication as
                                            | FertilizerRetailApplication
                                            | FertilizersWholesaleApplication
                                            | FertilizerManufacturingA2LicenseApplication
                                        }
                                    />
                                </div>
                            );
                        }}
                    </DynamicArrayInput>
                </div>
            )}
        </div>
    );
}
