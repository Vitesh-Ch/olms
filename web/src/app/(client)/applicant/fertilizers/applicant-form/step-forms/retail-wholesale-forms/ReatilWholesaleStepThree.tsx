import { useEffect, useState, useCallback } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useParams } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/typography';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { OlmsFormInput } from '@/components/olmsInputField';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { FertilizerA2Type } from '@/sharedutilities/enum/fertilizers';
import { retailStepThreeValidationSchema } from '@/sharedvalidation/fertilizers-license-schemas';
import { DatePickerViews } from '@/components/DatePicker';
import { useSession } from 'next-auth/react';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { FertilizersRetailFormData } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { FertilizerRetailApplication } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import {
    FormA2Details,
    FormFDetails,
    FormODetails,
    ImportedProducts,
} from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizersWholesaleFormData } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { FertilizersWholesaleApplication } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { FertilizersFormDataTypeForRetailAndWholesale } from '@/sharedinterfaces/seeds/seedsTypes';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { FertilizerFileUpload } from '@/components/utils/fertilizerFileUpload';
import LicenseSearchModal from '../../../common/LicenseSearchModal';
import { FormA2DetailsForm } from '../../../common/FormA2Details';
import { ImportedProductsForm } from '../../../amendments/amendmentOptions/ImportedProducts';
import { findAllFertilizersSubcategories } from '@/actions/fertilizers/products/fertilizersProducts';
import { FertilizersSubcategory } from '@/sharedinterfaces/fertilizers/products/fertilizersProducts.interface';
import { SearchLicenseDetails } from '@/actions/legacy/fertilizers/fertilizersLegacyApplicationMapper';
import { FormF } from '../../../amendments/amendmentOptions/FormF';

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

export default function RetailWholesaleStepThree({
    onNext,
    applicationData,
    onPrevious,
    isLegacy = false,
}: {
    onNext: (data: Partial<FertilizersRetailFormData> | Partial<FertilizersWholesaleFormData>) => void;
    onPrevious: () => void;
    applicationData: FertilizerRetailApplication | FertilizersWholesaleApplication | LegacyFertilizerDetails;
    isLegacy?: boolean;
}) {
    const [checkboxes, setCheckboxes] = useState({
        formF: false,
        importedProducts: false,
        formO: false,
        formA2: false,
    });
    const [types, setTypes] = useState<FertilizerA2Type[]>(
        (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.fertilizerType || []
    );

    const { id } = useParams<{ id: string }>();
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const accessToken = session?.accessToken ?? '';
    const authHeader = `Bearer ${accessToken}`;

    const [importedProductsAccordionStates, setImportedProductsAccordionStates] = useState<{ [key: number]: string[] }>({});
    const [fertilizerCategories, setFertilizerCategories] = useState<FertilizersSubcategory[]>([]);

    const form = useForm({
        resolver: zodResolver(retailStepThreeValidationSchema(types)),
        mode: 'all',
        defaultValues: {
            fertilizerType:
                (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.fertilizerType ||
                ([] as FertilizerA2Type[]),
            formFDetails:
                (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formFDetails ||
                ([] as FormFDetails[]),
            importedProducts:
                (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.importedProducts ||
                ([] as ImportedProducts[]),
            formODetails:
                (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formODetails ||
                ([] as FormODetails[]),
            formA2Details:
                (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formA2Details ||
                ([] as FormA2Details[]),
        },
    });

    const {
        control,
        handleSubmit,
        formState: { isValid, errors },
        reset,
        watch,
        setValue,
    } = form;

    // const getInitialDocs = useCallback(
    //     (): DocumentState => ({
    //         formF:
    //             (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formFDetails?.flatMap(
    //                 (item: FormFDetails) => item.uploadFormF || []
    //             ) || [],
    //         formO:
    //             (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formODetails?.flatMap(
    //                 (item: FormODetails) => item.uploadFormO || []
    //             ) || [],
    //         formA2:
    //             (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formA2Details?.flatMap(
    //                 (item: FormA2Details) => item.uploadNotarizedFormA2 || []
    //             ) || [],
    //     }),
    //     [applicationData]
    // );

    const [uploadDocuments, setUploadDocuments] = useState<DocumentState>({});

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
        reset({
            fertilizerType: (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.fertilizerType || [],
            formFDetails: (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formFDetails || [],
            importedProducts: (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.importedProducts || [],
            formODetails: (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formODetails || [],
            formA2Details: (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.formA2Details || [],
        });
        const formA2Value =
            (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.fertilizerType?.includes(
                FertilizerA2Type.OUTSIDE_AP_FORM_A2
            ) ?? false;
        const formFValue =
            (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.fertilizerType?.includes(
                FertilizerA2Type.ADDITION_BASED_ON_FORM_F
            ) ?? false;
        const formOValue =
            (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.fertilizerType?.includes(
                FertilizerA2Type.WITHIN_AP_FORM_O
            ) ?? false;
        const importedProductsValue =
            (applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.fertilizerType?.includes(
                FertilizerA2Type.IMPORTED_PRODUCTS
            ) ?? false;
        setCheckboxes({
            formA2: formA2Value,
            formF: formFValue,
            formO: formOValue,
            importedProducts: importedProductsValue,
        });
        setTypes((applicationData?.formData as FertilizersFormDataTypeForRetailAndWholesale)?.fertilizerType || []);
        // setUploadDocuments(getInitialDocs());
    }, [applicationData, reset]);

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
        if (!types.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F)) {
            setValue('formFDetails', [], { shouldValidate: true });
        }
        if (!types.includes(FertilizerA2Type.WITHIN_AP_FORM_O)) {
            setValue('formODetails', [], { shouldValidate: true });
        }
        if (!types.includes(FertilizerA2Type.IMPORTED_PRODUCTS)) {
            setValue('importedProducts', [], { shouldValidate: true });
        }
        if (!types.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2)) {
            setValue('formA2Details', [], { shouldValidate: true });
        }
    }, [types]);

    const onSubmit = async (data: Partial<FertilizersRetailFormData> | Partial<FertilizersWholesaleFormData>) => {
        data.fertilizerType = types;
        const formA2Value = types.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2) ?? false;
        const formFValue = types.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F) ?? false;
        const formOValue = types.includes(FertilizerA2Type.WITHIN_AP_FORM_O) ?? false;
        const importedProductsValue = types.includes(FertilizerA2Type.IMPORTED_PRODUCTS) ?? false;
        data.formA2Details = formA2Value ? data.formA2Details : ([] as FormA2Details[]);
        data.formFDetails = formFValue ? data.formFDetails : ([] as FormFDetails[]);
        data.formODetails = formOValue ? data.formODetails : ([] as FormODetails[]);
        data.importedProducts = importedProductsValue ? data.importedProducts : undefined;
        onNext(data);
    };

    const onErrors = (errors: any) => {
        console.log('errors', errors);
        if (errors.importedProducts) {
            const newAccordionStates: { [key: number]: string[] } = {};
            errors.importedProducts.forEach((productError: any, index: number) => {
                if (productError?.importCategory?.fertilizerGrade) {
                    const gradeErrors = productError.importCategory.fertilizerGrade;
                    const accordionKeys = Object.keys(gradeErrors || {}).map((key, index) => `grade-${index}`);
                    newAccordionStates[index] = accordionKeys;
                }
            });
            setImportedProductsAccordionStates(newAccordionStates);
        }
    };


    useEffect(() => {
        form.trigger('fertilizerType');
    }, [types, form]);

    const [isFertilizerModelOpen, setIsFertilizerModelOpen] = useState(false);
    const [isFertilizerModelOpenF, setIsFertilizerModelOpenF] = useState(false);

    const handleOLicenseSelected = (license: SearchLicenseDetails, index: number) => {
        setValue(`formODetails.${index}.formOIssuerLicenseNumber`, license.licenseNumber as string, {
            shouldValidate: true,
            shouldDirty: true,
        });
        setValue(`formODetails.${index}.dateOfIssue`, license.licenseIssueDate, {
            shouldValidate: true,
            shouldDirty: true,
        });
        setValue(`formODetails.${index}.dateOfValidity`, license.licenseValidity, {
            shouldValidate: true,
            shouldDirty: true,
        });
        setValue(`formODetails.${index}.firmName`, license.firmName, {
            shouldValidate: true,
            shouldDirty: true,
        })
    };

    const handleFLicenseSelected = (license: SearchLicenseDetails, index: number) => {
        setValue(`formFDetails.${index}.licensenumber`, license.licenseNumber as string, {
            shouldValidate: true,
            shouldDirty: true,
        });
        setValue(`formFDetails.${index}.dateOfIssue`, license.licenseIssueDate, {
            shouldValidate: true,
            shouldDirty: true,
        });
        setValue(`formFDetails.${index}.dateOfValidity`, license.licenseValidity, {
            shouldValidate: true,
            shouldDirty: true,
        });
        setValue(`formFDetails.${index}.firmName`, license.firmName, {
            shouldValidate: true,
            shouldDirty: true,
        })
    };

    const importedProductOptions = fertilizerCategories.map((category) => ({
        value: category.name,
        label: category.name,
        grades: category.grades,
    }));

    return (
        <div>
            <div className="mt-7 flex flex-row content-center items-center justify-between">
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">Addition of Fertilisers</Text>
            </div>
            <div className="mt-4 flex flex-row content-center items-center justify-between">
                <Text className="text-sm font-semibold text-[#000000]">Choose the fertiliser type</Text>
            </div>
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, onErrors)}>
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
                                    setValue('fertilizerType', newTypes, { shouldValidate: true });
                                    setCheckboxes({ ...checkboxes, formF: isChecked });
                                }}
                                className="mr-2"
                            />
                            Addition of fertilisers based on self Form ‘F’
                        </label>
                        {!isLegacy && (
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
                                        setValue('fertilizerType', newTypes, { shouldValidate: true });
                                        setCheckboxes({ ...checkboxes, importedProducts: isChecked });
                                    }}
                                    className="mr-2"
                                />
                                Imported products
                            </label>
                        )}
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
                                    setValue('fertilizerType', newTypes, { shouldValidate: true });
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
                                    setValue('fertilizerType', newTypes, { shouldValidate: true });
                                    setCheckboxes({ ...checkboxes, formA2: isChecked });
                                }}
                                className="mr-2"
                            />
                            Addition of fertilisers by inclusion of Form O's of other states
                        </label>
                        {errors.fertilizerType?.message && (
                            <Text className="text-olms-secondary-red text-sm mt-2">{errors.fertilizerType.message}</Text>
                        )}
                    </div>

                    {checkboxes.formF && (
                        <div className="mt-6">
                            <Text className="text-xl font-semibold text-[#0B5F72]">
                                Form F Details <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <DynamicArrayInput
                                form={form}
                                name="formFDetails"
                                defaultValue={{
                                    fertilizerA2Type: FertilizerA2Type.ADDITION_BASED_ON_FORM_F,
                                    licensenumber: '',
                                    firmName: '',
                                    dateOfIssue: undefined,
                                    dateOfValidity: undefined,
                                    uploadFormF: [],
                                    productDetails: [{ category: undefined, gradeAndComposition: [] }],
                                }}
                                addButton={<span className="text-white">+ Add Form F</span>}
                                title="Form F"
                            >
                                {(index: number) => {
                                    const { handleFilesUpload, handleFilesRemove } = createHandlersForIndex(
                                        `formFDetails.${index}`
                                    );
                                    const dateOfIssue = watch(`formFDetails.${index}.dateOfIssue`);
                                    return (
                                        <div className="mb-8 border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4]">
                                            <div className="mb-8">
                                                <Text>Form F {index + 1}</Text>
                                            </div>
                                            <div className="mt-4 grid grid-cols-2 gap-y-8 gap-x-8 mt-8">
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`formFDetails.${index}.licensenumber`}
                                                    label="License Number"
                                                    placeholder="License Number"
                                                    readOnly={true}
                                                    onHandleClick={() => setIsFertilizerModelOpenF(true)}
                                                />
                                                <OlmsFormInput
                                                    control={form.control}
                                                    name={`formFDetails.${index}.firmName`}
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
                                                    name={`formFDetails.${index}.dateOfIssue`}
                                                    label="Date of Issue"
                                                    placeHolder="Date of Issue"
                                                />
                                                <DatePickerViews
                                                    control={control}
                                                    name={`formFDetails.${index}.dateOfValidity`}
                                                    label="Date of Validity"
                                                    placeHolder="Date of Validity"
                                                    startingDate={dateOfIssue}
                                                    disabled={!dateOfIssue}
                                                />
                                                <FertilizerFileUpload
                                                    control={control}
                                                    name={`formFDetails.${index}.uploadFormF`}
                                                    label="uploadFormF"
                                                    text="Upload Form F (PDF/Image, Max 10MB)"
                                                    onFileUpload={(files) => handleFilesUpload(files, 'uploadFormF')}
                                                    onRemove={(doc) =>
                                                        handleFilesRemove(
                                                            doc,
                                                            'uploadFormF',
                                                            applicationData?.id || '',
                                                            applicationData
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
                                AP State Form O Details <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <DynamicArrayInput
                                form={form}
                                name="formODetails"
                                defaultValue={{
                                    fertilizerA2Type: FertilizerA2Type.WITHIN_AP_FORM_O,
                                    formOIssuerLicenseNumber: '',
                                    dateOfIssue: undefined,
                                    dateOfValidity: undefined,
                                    firmName: '',
                                    uploadFormO: [],
                                }}
                                addButton={<span className="text-white">+ Add another Form 'O'</span>}
                                title="Form O"
                            >
                                {(index: number) => {
                                    const { handleFilesUpload, handleFilesRemove } = createHandlersForIndex(
                                        `formODetails.${index}`
                                    );
                                    const dateOfIssue = watch(`formODetails.${index}.dateOfIssue`);
                                    return (
                                        <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                                            <Text className="font-semibold text-md text-black text-left mb-4">
                                                Form - O {index + 1}
                                            </Text>
                                            <div className="grid grid-cols-2 gap-y-8 gap-x-8">
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`formODetails.${index}.formOIssuerLicenseNumber`}
                                                    label="License Number"
                                                    placeholder="License Number"
                                                    readOnly={true}
                                                    onHandleClick={() => setIsFertilizerModelOpen(true)}
                                                />

                                                <OlmsFormInput
                                                    control={form.control}
                                                    name={`formODetails.${index}.firmName`}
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
                                                    name={`formODetails.${index}.dateOfIssue`}
                                                    label="Date of Issue"
                                                    placeHolder="Date of Issue"
                                                />
                                                <DatePickerViews
                                                    control={control}
                                                    name={`formODetails.${index}.dateOfValidity`}
                                                    label="Date of Validity"
                                                    placeHolder="Date of Validity"
                                                    startingDate={dateOfIssue}
                                                    disabled={!dateOfIssue}
                                                />
                                                <FertilizerFileUpload
                                                    control={control}
                                                    name={`formODetails.${index}.uploadFormO`}
                                                    label="uploadFormO"
                                                    text="Upload Form O and A2"
                                                    onFileUpload={(files) => handleFilesUpload(files, 'uploadFormO')}
                                                    onRemove={(doc) =>
                                                        handleFilesRemove(
                                                            doc,
                                                            'uploadFormO',
                                                            applicationData?.id || '',
                                                            applicationData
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

                    {checkboxes.importedProducts && (
                        <div className="mt-6">
                            <Text className="text-xl font-semibold text-[#0B5F72] mb-4">
                                Imported Products <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <DynamicArrayInput
                                form={form}
                                name="importedProducts"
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
                                        <div className="mb-8 border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#FFFFFF]">
                                            <div className="mb-8">
                                                <Text>Imported Products {index + 1}</Text>
                                            </div>
                                            <ImportedProductsForm
                                                form={form}
                                                namePrefix={`importedProducts.${index}`}
                                                amendmentApplication={applicationData as (FertilizerRetailApplication | FertilizersWholesaleApplication)}
                                                id={id}
                                                setOpenAccordions={(accordionKeys) =>
                                                    setImportedProductsAccordionStates((prev) => ({
                                                        ...prev,
                                                        [index]: accordionKeys,
                                                    }))
                                                }
                                                gradeItems={importedProductOptions}
                                                openAccordions={importedProductsAccordionStates[index] || []}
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
                                Other State Form A2 Details <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <DynamicArrayInput
                                form={form}
                                name="formA2Details"
                                defaultValue={{
                                    fertilizerA2Type: FertilizerA2Type.OUTSIDE_AP_FORM_A2,
                                    selectState: undefined,
                                    formA2License: '',
                                    dateOfIssuance: undefined,
                                    dateOfValidity: undefined,
                                    uploadNotarizedFormA2: [],
                                    firmName: '',
                                }}
                                addButton={<span className="text-white">+ Add Form A2</span>}
                                title="Form A2"
                            >
                                {(index: number) => {
                                    return (
                                        <div className="mb-8 border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#FFFFFF]">
                                            <div className="mb-8">
                                                <Text>Form A2 {index + 1}</Text>
                                            </div>
                                            <FormA2DetailsForm form={form} namePrefix={`formA2Details.${index}`} amendmentApplication={applicationData} isFirmName />
                                        </div>
                                    );
                                }}
                            </DynamicArrayInput>
                        </div>
                    )}

                    <div className="flex flex-row items-center justify-between mt-20">
                        <Button
                            onClick={onPrevious}
                            type="button"
                            className="h-14 w-48 rounded-md border-2 border-olms-primary-green bg-olms-primary-white px-4 py-4 text-xl text-olms-primary-green hover:opacity-90 focus:outline-none"
                        >
                            <ChevronLeft style={{ width: '30px', height: '30px' }} />
                            <span className="flex-grow text-center">Prev</span>
                        </Button>

                        <Button
                            type="submit"
                            className="h-14 w-48 bg-olms-linear-gradient px-4 py-4 rounded-md text-xl text-white hover:opacity-90 focus:outline-none"
                            style={{
                                backgroundColor: isValid ? '#4BBA5C' : '#D9534F',
                            }}
                        >
                            <span className="flex-grow text-center">Next</span>
                            <ChevronRight style={{ width: '30px', height: '30px' }} />
                        </Button>
                    </div>
                </form>
            </FormProvider>
        </div>
    );
}
