import { useEffect, useState, useCallback } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useParams } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/typography';
import AddressComponents from '@/components/addressFields';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { FertilizerManufacturingA2LicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { FertilizerA2Type } from '@/sharedutilities/enum/fertilizers';
import { IndianStates } from '@/sharedutilities/enum/states';
import {
    FormA2DetailsSchema,
    FormFDetailsSchema,
    FormODetailsSchema,
    ImportedProductsSchema,
} from '@/sharedvalidation/fertilizers-license-schemas';
import { DatePickerViews } from '@/components/DatePicker';
import { useSession } from 'next-auth/react';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { ManufacturingA2RenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import { Checkbox } from '@/components/ui/checkbox';
import { addressValidation } from '@/sharedvalidation/validation-schema';
import { z } from 'zod';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import LicenseSearchModal from '../../../common/LicenseSearchModal';
import { FormA2DetailsForm } from '../../../common/FormA2Details';
import { findAllFertilizersSubcategories } from '@/actions/fertilizers/products/fertilizersProducts';
import { FertilizersSubcategory } from '@/sharedinterfaces/fertilizers/products/fertilizersProducts.interface';
import { SearchLicenseDetails } from '@/actions/legacy/fertilizers/fertilizersLegacyApplicationMapper';
import { ImportedProductsForm } from '../../../amendments/amendmentOptions/ImportedProducts';
import { FormF } from '../../../amendments/amendmentOptions/FormF';
import { Address } from '@/sharedinterfaces/address/address.interface';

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

export default function A2LicenseStepThree({
    onNext,
    applicationData,
    onPrevious,
    isFromLegacy,
}: {
    onNext: (data: Partial<ManufacturingA2RenewalFormData>) => void;
    onPrevious: () => void;
    applicationData: FertilizerManufacturingA2LicenseApplication | LegacyFertilizerDetails;
    isFromLegacy?: boolean;
}) {
    const FertilizersManufacturingA2RenewalStepThreeSchema = (types: FertilizerA2Type[]) =>
        z
            .object({
                fertilizerType: z.array(z.nativeEnum(FertilizerA2Type)).optional(),

                formODetails: types.includes(FertilizerA2Type.WITHIN_AP_FORM_O)
                    ? z.array(FormODetailsSchema)
                    : z.array(z.any()).optional(),

                formFDetails: types.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F)
                    ? z.array(FormFDetailsSchema)
                    : z.array(z.any()).optional(),

                importedProducts: types.includes(FertilizerA2Type.IMPORTED_PRODUCTS)
                    ? z.array(ImportedProductsSchema)
                    : z.any().optional(),

                formA2Details: types.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2)
                    ? z.array(FormA2DetailsSchema)
                    : z.array(z.any()).optional(),

                isManfactureAddressChanged: z.boolean(),

                addressOfManufacturingUnit: z.any(),

                storageAddress: z
                    .array(addressValidation(true, true, true, true, false, true))
                    .min(1, 'At least one Godown address is required'),
            })
            .superRefine((data, ctx) => {
                if (data.isManfactureAddressChanged) {
                    const result = addressValidation(true, true, true, true, false, true).safeParse(
                        data.addressOfManufacturingUnit
                    );

                    if (!result.success) {
                        result.error.issues.forEach((issue) => {
                            ctx.addIssue({
                                path: ['addressOfManufacturingUnit', ...issue.path],
                                code: z.ZodIssueCode.custom,
                                message: issue.message,
                            });
                        });
                    }
                }
            });

    const [checkboxes, setCheckboxes] = useState({
        formF: false,
        importedProducts: false,
        formO: false,
        formA2: false,
    });
    const [types, setTypes] = useState<FertilizerA2Type[]>([]);
    const [importedProductsAccordionStates, setImportedProductsAccordionStates] = useState<{ [key: number]: string[] }>({});
    const [sameAddress, addressChange] = useState(false);

    const { id } = useParams<{ id: string }>();
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const accessToken = session?.accessToken ?? '';
    const authHeader = `Bearer ${accessToken}`;
    const [fertilizerCategories, setFertilizerCategories] = useState<FertilizersSubcategory[]>([]);
    const [isFertilizerModelOpenF, setIsFertilizerModelOpenF] = useState(false);

    const validationSchema = z.object({
        praposedData: FertilizersManufacturingA2RenewalStepThreeSchema(types),
    });

    const form = useForm<Partial<ManufacturingA2RenewalFormData>>({
        resolver: zodResolver(validationSchema),
        mode: 'all',
    });

    const { control, handleSubmit, formState, reset, watch, setValue, trigger } = form;

    const getInitialDocs = useCallback(
        (): DocumentState => ({
            formF:
                (
                    applicationData as FertilizerManufacturingA2LicenseApplication
                )?.renewalData?.renewalFormData?.praposedData?.formFDetails?.flatMap((item) => item.uploadFormF || []) || [],
            formO:
                (
                    applicationData as FertilizerManufacturingA2LicenseApplication
                )?.renewalData?.renewalFormData?.praposedData?.formODetails?.flatMap((item) => item.uploadFormO || []) || [],
            formA2:
                (
                    applicationData as FertilizerManufacturingA2LicenseApplication
                )?.renewalData?.renewalFormData?.praposedData?.formA2Details?.flatMap(
                    (item) => item.uploadNotarizedFormA2 || []
                ) || [],
        }),
        [applicationData]
    );

    const [uploadDocuments, setUploadDocuments] = useState<DocumentState>(() => getInitialDocs());

    const existingManufacturingUnit =
        (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.addressOfManufacturingUnit || {};
    const newManufacturingUnit =
        (applicationData as FertilizerManufacturingA2LicenseApplication)?.renewalData?.renewalFormData?.praposedData
            ?.addressOfManufacturingUnit || {};

    useEffect(() => {
        const fetchFertilizerSubcategories = async () => {
            try {
                showLoading();
                const allCategories = await findAllFertilizersSubcategories();
                setFertilizerCategories(allCategories);
                console.log('allCategories', allCategories);
            } catch (error) {
                handleApiError(error);
            } finally {
                hideLoading();
            }
        };

        fetchFertilizerSubcategories();
    }, []);

    useEffect(() => {
        console.log('applicationData in step three', applicationData);
        const isChanged =
            (applicationData as FertilizerManufacturingA2LicenseApplication)?.renewalData?.renewalFormData?.praposedData
                ?.isManfactureAddressChanged ?? false;
        reset({
            exsistingData: {
                addressOfManufacturingUnit: {
                    ...existingManufacturingUnit,
                    doorNo: existingManufacturingUnit.doorNo || '',
                    location: existingManufacturingUnit.location || '',
                    district: existingManufacturingUnit.district || '',
                    subDivision: existingManufacturingUnit.subDivision || '',
                    mmc: existingManufacturingUnit.mmc || '',
                    vtc: existingManufacturingUnit.vtc || '',
                    state: existingManufacturingUnit.state || IndianStates.ANDHRA_PRADESH,
                    pinCode: existingManufacturingUnit.pinCode || '',
                    coordinates: existingManufacturingUnit.coordinates || '',
                },
            },
            praposedData: {
                fertilizerType: (applicationData as FertilizerManufacturingA2LicenseApplication)?.renewalData?.renewalFormData?.praposedData?.fertilizerType,
                formFDetails:
                    (applicationData as FertilizerManufacturingA2LicenseApplication)?.renewalData?.renewalFormData?.praposedData
                        ?.formFDetails || [],
                importedProducts:
                    ((applicationData as FertilizerManufacturingA2LicenseApplication)?.renewalData?.renewalFormData?.praposedData
                        ?.importedProducts || [])?.map((item: any) => ({
                            ...item,
                            importCategory: {
                                ...(item.importCategory || {}),
                                gradeTypes: item.importCategory?.gradeTypes || item.gradeTypes || [],
                            },
                        })),
                formODetails:
                    (applicationData as FertilizerManufacturingA2LicenseApplication)?.renewalData?.renewalFormData?.praposedData
                        ?.formODetails || [],
                formA2Details:
                    (applicationData as FertilizerManufacturingA2LicenseApplication)?.renewalData?.renewalFormData?.praposedData
                        ?.formA2Details || [],
                addressOfManufacturingUnit: newManufacturingUnit,
                storageAddress: (applicationData as FertilizerManufacturingA2LicenseApplication)?.renewalData?.renewalFormData?.praposedData?.storageAddress ?? [{
                    doorNo: '',
                    location: '',
                    state: IndianStates.ANDHRA_PRADESH,
                    pinCode: '',
                    district: '',
                    mmc: '',
                    vtc: '',
                    subDivision: '',
                }],
                isManfactureAddressChanged: isChanged,
            },
        });
        addressChange(isChanged);
        const formA2Value =
            (applicationData as FertilizerManufacturingA2LicenseApplication)?.renewalData?.renewalFormData?.praposedData?.fertilizerType?.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2) ?? false;
        const formFValue =
            (applicationData as FertilizerManufacturingA2LicenseApplication)?.renewalData?.renewalFormData?.praposedData?.fertilizerType?.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F) ?? false;
        const formOValue =
            (applicationData as FertilizerManufacturingA2LicenseApplication)?.renewalData?.renewalFormData?.praposedData?.fertilizerType?.includes(FertilizerA2Type.WITHIN_AP_FORM_O) ?? false;
        const importedProductsValue =
            (applicationData as FertilizerManufacturingA2LicenseApplication)?.renewalData?.renewalFormData?.praposedData?.fertilizerType?.includes(FertilizerA2Type.IMPORTED_PRODUCTS) ?? false;
        setCheckboxes({
            formA2: formA2Value,
            formF: formFValue,
            formO: formOValue,
            importedProducts: importedProductsValue,
        });
        setTypes(
            (applicationData as FertilizerManufacturingA2LicenseApplication)?.renewalData?.renewalFormData?.praposedData
                ?.fertilizerType || []
        );
        setUploadDocuments(getInitialDocs());
    }, [applicationData, reset, getInitialDocs]);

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
            setValue('praposedData.formFDetails', [], { shouldValidate: true });
        }
        if (!types.includes(FertilizerA2Type.WITHIN_AP_FORM_O)) {
            setValue('praposedData.formODetails', [], { shouldValidate: true });
        }
        if (!types.includes(FertilizerA2Type.IMPORTED_PRODUCTS)) {
            setValue('praposedData.importedProducts', [], { shouldValidate: true });
        }
        if (!types.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2)) {
            setValue('praposedData.formA2Details', [], { shouldValidate: true });
        }
    }, [types]);

    const manufacturingUnit = watch('exsistingData.addressOfManufacturingUnit');
    const onSubmit = async (data: Partial<ManufacturingA2RenewalFormData>) => {
        if (data.praposedData) {
            data.praposedData.fertilizerType = types;
        }
        const updatedData: Partial<ManufacturingA2RenewalFormData> = {
            ...data,
            exsistingData: {
                ...data.exsistingData,
                addressOfManufacturingUnit: {
                    ...(data.exsistingData?.addressOfManufacturingUnit || {}),
                    doorNo: manufacturingUnit?.doorNo ?? '',
                    coordinates: manufacturingUnit?.coordinates ?? '',
                },
            },
            praposedData: {
                ...data.praposedData,
                fertilizerType: data.praposedData?.fertilizerType
            }
        };

        console.log('updates data', updatedData)

        onNext(updatedData);
    };

    const watchedStorage = watch('praposedData.storageAddress') || [];

    const lastStorageIndex = watchedStorage.length - 1;
    const lastStorageEntry = watchedStorage[lastStorageIndex] || {};

    const isLastStorageEntryValid =
        lastStorageEntry.doorNo?.trim() &&
        lastStorageEntry.location?.trim() &&
        lastStorageEntry.vtc?.trim() &&
        lastStorageEntry.mmc?.trim() &&
        lastStorageEntry.district?.trim() &&
        lastStorageEntry.coordinates?.trim() &&
        lastStorageEntry.pinCode?.length === 6;

    const [isFertilizerModelOpen, setIsFertilizerModelOpen] = useState(false);

    const handleOLicenseSelected = (license: SearchLicenseDetails, index: number) => {
        setValue(`praposedData.formODetails.${index}.formOIssuerLicenseNumber`, license.licenseNumber as string, {
            shouldValidate: true,
            shouldDirty: true,
        });
        setValue(`praposedData.formODetails.${index}.dateOfIssue`, license.licenseIssueDate, {
            shouldValidate: true,
            shouldDirty: true,
        });
        setValue(`praposedData.formODetails.${index}.dateOfValidity`, license.licenseValidity, {
            shouldValidate: true,
            shouldDirty: true,
        });
        setValue(`praposedData.formODetails.${index}.firmName`, license.firmName, {
            shouldValidate: true,
            shouldDirty: true,
        })
    };

    const handleFLicenseSelected = (license: SearchLicenseDetails, index: number) => {
        setValue(`praposedData.formFDetails.${index}.licensenumber`, license.licenseNumber as string, {
            shouldValidate: true,
            shouldDirty: true,
        });
        setValue(`praposedData.formFDetails.${index}.dateOfIssue`, license.licenseIssueDate, {
            shouldValidate: true,
            shouldDirty: true,
        });
        setValue(`praposedData.formFDetails.${index}.dateOfValidity`, license.licenseValidity, {
            shouldValidate: true,
            shouldDirty: true,
        });
        setValue(`praposedData.formFDetails.${index}.firmName`, license.firmName, {
            shouldValidate: true,
            shouldDirty: true,
        });
    };

    const onErrors = (errors: any) => {
        console.log('errors in renewal step theree', errors)
        if (errors.praposedData?.importedProducts) {
            const newAccordionStates: { [key: number]: string[] } = {};
            errors.praposedData?.importedProducts?.forEach((productError: any, index: number) => {
                if (productError?.importCategory?.fertilizerGrade) {
                    const gradeErrors = productError.importCategory.fertilizerGrade;
                    const accordionKeys = Object.keys(gradeErrors || {}).map((key, index) => `grade-${index}`);
                    newAccordionStates[index] = accordionKeys;
                }
            });
            setImportedProductsAccordionStates(newAccordionStates);
        }
    }

    const importedProductOptions = fertilizerCategories.map((category) => ({
        value: category.name,
        label: category.name,
        grades: category.grades,
    }));

    const proposedManufacturingAddress = watch('praposedData.addressOfManufacturingUnit') || ({} as Address);

    const isPremisesEntryValid = sameAddress ? (
        proposedManufacturingAddress?.doorNo?.trim() &&
        proposedManufacturingAddress?.location?.trim() &&
        proposedManufacturingAddress?.vtc?.trim() &&
        proposedManufacturingAddress?.mmc?.trim() &&
        proposedManufacturingAddress?.district?.trim() &&
        proposedManufacturingAddress?.coordinates?.trim() &&
        proposedManufacturingAddress?.pinCode?.length === 6) : (
        manufacturingUnit?.doorNo?.trim() &&
        manufacturingUnit?.location?.trim() &&
        manufacturingUnit?.vtc?.trim() &&
        manufacturingUnit?.mmc?.trim() &&
        manufacturingUnit?.district?.trim() &&
        manufacturingUnit?.coordinates?.trim() &&
        manufacturingUnit?.pinCode?.length === 6
    );

    const handleCopyPremisesAddress = () => {
        if (sameAddress && proposedManufacturingAddress) {
            setValue('praposedData.storageAddress.0.state', proposedManufacturingAddress?.state);
            setValue('praposedData.storageAddress.0.district', proposedManufacturingAddress.district);
            setValue('praposedData.storageAddress.0.subDivision', proposedManufacturingAddress.subDivision);
            setValue('praposedData.storageAddress.0.mmc', proposedManufacturingAddress.mmc);
            setValue('praposedData.storageAddress.0.vtc', proposedManufacturingAddress.vtc);
            setValue('praposedData.storageAddress.0.location', proposedManufacturingAddress.location);
            setValue('praposedData.storageAddress.0.doorNo', proposedManufacturingAddress.doorNo);
            setValue('praposedData.storageAddress.0.pinCode', proposedManufacturingAddress.pinCode);
            setValue('praposedData.storageAddress.0.coordinates', proposedManufacturingAddress.coordinates);
        } else {
            setValue('praposedData.storageAddress.0.state', manufacturingUnit?.state);
            setValue('praposedData.storageAddress.0.district', manufacturingUnit?.district);
            setValue('praposedData.storageAddress.0.subDivision', manufacturingUnit?.subDivision);
            setValue('praposedData.storageAddress.0.mmc', manufacturingUnit?.mmc);
            setValue('praposedData.storageAddress.0.vtc', manufacturingUnit?.vtc);
            setValue('praposedData.storageAddress.0.location', manufacturingUnit?.location);
            setValue('praposedData.storageAddress.0.doorNo', manufacturingUnit?.doorNo);
            setValue('praposedData.storageAddress.0.pinCode', manufacturingUnit?.pinCode);
            setValue('praposedData.storageAddress.0.coordinates', manufacturingUnit?.coordinates);
        }
        trigger('praposedData.storageAddress.0');
    };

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
                                    setValue('praposedData.fertilizerType', newTypes, { shouldValidate: true });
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
                                    setValue('praposedData.fertilizerType', newTypes, { shouldValidate: true });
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
                                    setValue('praposedData.fertilizerType', newTypes, { shouldValidate: true });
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
                                    setValue('praposedData.fertilizerType', newTypes, { shouldValidate: true });
                                    setCheckboxes({ ...checkboxes, formA2: isChecked });
                                }}
                                className="mr-2"
                            />
                            Addition of fertilisers by inclusion of Form O's of other states
                        </label>
                    </div>

                    {checkboxes.formF && (
                        <div className="mt-6">
                            <Text className="text-xl font-semibold text-[#0B5F72]">
                                Form F Details <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <DynamicArrayInput
                                form={form}
                                name="praposedData.formFDetails"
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
                                        `praposedData.formFDetails.${index}`
                                    );
                                    return (
                                        <div className="mb-8 border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4]">
                                            <div className="mb-8">
                                                <Text>Form F {index + 1}</Text>
                                            </div>
                                            <div className="mt-4 grid grid-cols-2 gap-y-8 gap-x-8 mt-8">
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`praposedData.formFDetails.${index}.licensenumber`}
                                                    label="License Number"
                                                    placeholder="License Number"
                                                    readOnly={true}
                                                    onHandleClick={() => setIsFertilizerModelOpenF(true)}
                                                />
                                                <OlmsFormInput
                                                    control={form.control}
                                                    name={`praposedData.formFDetails.${index}.firmName`}
                                                    label="Firm name"
                                                    placeholder="Firm name"
                                                    disable
                                                />
                                                <LicenseSearchModal
                                                    isOpen={isFertilizerModelOpenF}
                                                    onContinue={() => setIsFertilizerModelOpenF(false)}
                                                    onClose={() => setIsFertilizerModelOpenF(false)}
                                                    onLicenseSelect={(license) =>
                                                        handleFLicenseSelected(license, index)
                                                    }
                                                />
                                                <DatePickerViews
                                                    control={control}
                                                    name={`praposedData.formFDetails.${index}.dateOfIssue`}
                                                    label="Date of Issue"
                                                    placeHolder="Date of Issue"
                                                />
                                                <DatePickerViews
                                                    control={control}
                                                    name={`praposedData.formFDetails.${index}.dateOfValidity`}
                                                    label="Date of Validity"
                                                    placeHolder="Date of Validity"
                                                />
                                                <OlmsFileUpload
                                                    control={control}
                                                    name={`praposedData.formFDetails.${index}.uploadFormF`}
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
                                name="praposedData.formODetails"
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
                                        `praposedData.formODetails.${index}`
                                    );
                                    return (
                                        <div className="mb-8 border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4 grid grid-cols-3 gap-y-8 gap-x-8">
                                            <OlmsFormInput
                                                control={control}
                                                name={`praposedData.formODetails.${index}.formOIssuerLicenseNumber`}
                                                label="License Number"
                                                placeholder="License Number"
                                                readOnly={true}
                                                onHandleClick={() => setIsFertilizerModelOpen(true)}
                                            />
                                            <OlmsFormInput
                                                control={form.control}
                                                name={`praposedData.formODetails.${index}.firmName`}
                                                label="Firm name"
                                                placeholder="Firm name"
                                                disable
                                            />
                                            <LicenseSearchModal
                                                isOpen={isFertilizerModelOpen}
                                                onContinue={() => setIsFertilizerModelOpen(false)}
                                                onClose={() => setIsFertilizerModelOpen(false)}
                                                onLicenseSelect={(licenseNumber) => handleOLicenseSelected(licenseNumber, index)}
                                            />

                                            <DatePickerViews
                                                control={control}
                                                name={`praposedData.formODetails.${index}.dateOfIssue`}
                                                label="Date of Issue"
                                                placeHolder="Date of Issue"
                                            />
                                            <DatePickerViews
                                                control={control}
                                                name={`praposedData.formODetails.${index}.dateOfValidity`}
                                                label="Date of Validity"
                                                placeHolder="Date of Validity"
                                            />
                                            <OlmsFileUpload
                                                control={control}
                                                name={`praposedData.formODetails.${index}.uploadFormO`}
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
                                name="praposedData.importedProducts"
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
                                                namePrefix={`praposedData.importedProducts.${index}`}
                                                amendmentApplication={applicationData as FertilizerManufacturingA2LicenseApplication}
                                                id={id}
                                                setOpenAccordions={(accordionKeys) =>
                                                    setImportedProductsAccordionStates((prev) => ({
                                                        ...prev,
                                                        [index]: accordionKeys,
                                                    }))
                                                }
                                                openAccordions={importedProductsAccordionStates[index] || []}
                                                gradeItems={importedProductOptions}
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
                                name="praposedData.formA2Details"
                                defaultValue={{
                                    fertilizerA2Type: FertilizerA2Type.OUTSIDE_AP_FORM_A2,
                                    selectState: '',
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
                                            <FormA2DetailsForm form={form} namePrefix={`praposedData.formA2Details.${index}`} amendmentApplication={applicationData} isFirmName={true} />
                                        </div>
                                    );
                                }}
                            </DynamicArrayInput>
                        </div>
                    )}

                    <div className="mt-6">
                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                            Address of Manufacturing Unit
                            <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <div className="mb-16 mt-8 w-full">
                            <AddressComponents
                                control={control}
                                namePrefix="exsistingData.addressOfManufacturingUnit"
                                isGeolocation={true}
                                isState={true}
                                disable={true}
                                selectedType={isFromLegacy ? 'LegacyMapping' : ''}
                            />
                        </div>
                    </div>

                    <div>
                        <div className="mt-4 flex items-center space-x-2 mb-4">
                            <Checkbox
                                id="sameAddress"
                                checked={sameAddress}
                                name="praposedData.isManfactureAddressChanged"
                                className="h-5 w-5"
                                onCheckedChange={(checked) => {
                                    const isChecked = checked === true;
                                    addressChange(isChecked);
                                    setValue('praposedData.isManfactureAddressChanged', isChecked);
                                }}
                            />
                            <Text className="text-sm font-semibold text-olms-primary-dark-blue">
                                Would you like to change the manufacturing unit address?
                            </Text>
                        </div>
                        {sameAddress && (
                            <div className="mb-16 mt-8 w-full">
                                <AddressComponents
                                    control={control}
                                    namePrefix="praposedData.addressOfManufacturingUnit"
                                    isGeolocation={true}
                                    isState={true}
                                />
                            </div>
                        )}
                    </div>

                    <div>
                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                            Godown Address
                            <span className="text-olms-secondary-red"> *</span>
                        </Text>
                        <div className="bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
                            <DynamicArrayInput
                                form={form}
                                name="praposedData.storageAddress"
                                defaultValue={{
                                    doorNo: '',
                                    location: '',
                                    state: IndianStates.ANDHRA_PRADESH,
                                    pinCode: '',
                                    district: '',
                                    mmc: '',
                                    vtc: '',
                                    subDivision: '',
                                }}
                                addButton={<span className="text-white">+ Add Godown address</span>}
                                disable={!isLastStorageEntryValid}
                                title="Godown address"
                            >
                                {(index: number) => (
                                    <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                                        <div className="flex justify-between items-center mb-4 mt-2">
                                            <Text className="font-semibold text-md text-black text-left mb-4">
                                                Godown Address {index + 1}
                                            </Text>
                                            {index === 0 && (
                                                <Button
                                                    type="button"
                                                    className="rounded-[5px] px-4 py-2 text-sm text-white hover:opacity-90 focus:outline-none"
                                                    style={{
                                                        background: 'linear-gradient(244deg, #4BBA5C 0%, #008F83 100%)',
                                                    }}
                                                    onClick={handleCopyPremisesAddress}
                                                    disabled={!isPremisesEntryValid}
                                                >
                                                    Same as Manufacturing Unit Address
                                                </Button>
                                            )}
                                        </div>
                                        <AddressComponents
                                            control={control}
                                            namePrefix={`praposedData.storageAddress.${index}`}
                                            isGeolocation={true}
                                            isState={true}
                                            isStateDisabled={true}
                                        />
                                    </div>
                                )}
                            </DynamicArrayInput>
                        </div>
                    </div>

                    <div className="flex flex-row items-center justify-between">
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
                                backgroundColor: formState.isValid ? '#4BBA5C' : '#D9534F',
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
