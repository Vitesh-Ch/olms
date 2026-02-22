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
import { Document } from '@/sharedinterfaces/document/document.interface';
import {
    FertilizersManufacturingA2LicenseFormData,
    FormA2Details,
    FormFDetails,
    FormODetails,
} from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizerA2Type } from '@/sharedutilities/enum/fertilizers';
import { IndianStates } from '@/sharedutilities/enum/states';
import { FertilizersManufacturingA2StepFourSchema } from '@/sharedvalidation/fertilizers-license-schemas';
import { DatePickerViews } from '@/components/DatePicker';
import { useSession } from 'next-auth/react';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { FertilizerFileUpload } from '@/components/utils/fertilizerFileUpload';
import LicenseSearchModal from '../../../../common/LicenseSearchModal';
import { FormA2DetailsForm } from '../../../../common/FormA2Details';
import { ImportedProductsForm } from '../../../../amendments/amendmentOptions/ImportedProducts';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { findAllFertilizersSubcategories } from '@/actions/fertilizers/products/fertilizersProducts';
import { FertilizersSubcategory } from '@/sharedinterfaces/fertilizers/products/fertilizersProducts.interface';
import { SearchLicenseDetails } from '@/actions/legacy/fertilizers/fertilizersLegacyApplicationMapper';
import { FormF } from '../../../../amendments/amendmentOptions/FormF';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';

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
}: {
    onNext: (data: Partial<FertilizersManufacturingA2LicenseFormData>) => void;
    onPrevious: () => void;
    applicationData: LegacyFertilizerDetails;
}) {
    const addressOfManufacturingUnit = (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.addressOfManufacturingUnit || {};
    const storageAddress = (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.storageAddress ?? [];

    const [checkboxes, setCheckboxes] = useState({
        formF: false,
        importedProducts: false,
        formO: false,
        formA2: false,
    });
    const [types, setTypes] = useState<FertilizerA2Type[]>((applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.fertilizersType || []);
    const [importedProductsAccordionStates, setImportedProductsAccordionStates] = useState<{ [key: number]: string[] }>({});
    const [fertilizerCategories, setFertilizerCategories] = useState<FertilizersSubcategory[]>([]);

    const { id } = useParams<{ id: string }>();
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const accessToken = session?.accessToken ?? '';
    const authHeader = `Bearer ${accessToken}`;

    const form = useForm<Partial<FertilizersManufacturingA2LicenseFormData>>({
        resolver: zodResolver(FertilizersManufacturingA2StepFourSchema(types)),
        mode: 'onChange',
        shouldFocusError: false,
    });

    const {
        control,
        handleSubmit,
        formState: { errors, isValid },
        reset,
        watch,
        setValue,
        trigger,
    } = form;

    const getInitialDocs = useCallback(
        (): DocumentState => ({
            formF: (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.formFDetails?.flatMap((item) => item.uploadFormF || []) || [],
            formO: (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.formODetails?.flatMap((item) => item.uploadFormO || []) || [],
            formA2: (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.formA2Details?.flatMap((item) => item.uploadNotarizedFormA2 || []) || [],
            importCertificate: (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.importedProducts?.flatMap((item) => item.uploadCopyOfImportCertificate || []) || [],
        }),
        [applicationData]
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
        console.log('applicationDataapplicationData', applicationData)
        reset({
            fertilizersType: (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.fertilizersType || [],
            formFDetails: (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.formFDetails || [],
            importedProducts: (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.importedProducts || [],
            formODetails: (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.formODetails || [],
            formA2Details: (applicationData?.formData as FertilizersManufacturingA2LicenseFormData)?.formA2Details || [],
            addressOfManufacturingUnit: {
                ...addressOfManufacturingUnit,
                doorNo: addressOfManufacturingUnit.doorNo || '',
                location: addressOfManufacturingUnit.location || '',
                district: addressOfManufacturingUnit.district || '',
                subDivision: addressOfManufacturingUnit.subDivision || '',
                mmc: addressOfManufacturingUnit.mmc || '',
                vtc: addressOfManufacturingUnit.vtc || '',
                state: addressOfManufacturingUnit.state || IndianStates.ANDHRA_PRADESH,
                pinCode: addressOfManufacturingUnit.pinCode || '',
                coordinates: addressOfManufacturingUnit.coordinates || '',
            },
            storageAddress: storageAddress.length > 0 ? storageAddress : [{
                doorNo: '',
                location: '',
                district: '',
                subDivision: '',
                mmc: '',
                vtc: '',
                state: IndianStates.ANDHRA_PRADESH,
                pinCode: '',
                coordinates: '',
            }],
        });
        const formData = applicationData.formData as FertilizersManufacturingA2LicenseFormData;
        const formA2Value = formData?.fertilizersType?.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2) ?? false;
        const formFValue = formData?.fertilizersType?.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F) ?? false;
        const formOValue = formData?.fertilizersType?.includes(FertilizerA2Type.WITHIN_AP_FORM_O) ?? false;
        const importedProductsValue = formData?.fertilizersType?.includes(FertilizerA2Type.IMPORTED_PRODUCTS) === true ||
            (Array.isArray(formData?.importedProducts) && formData.importedProducts.length > 0);

        setCheckboxes({
            formA2: formA2Value,
            formF: formFValue,
            formO: formOValue,
            importedProducts: importedProductsValue,
        });
        let types: FertilizerA2Type[] = [];
        if (formA2Value) {
            types.push(FertilizerA2Type.OUTSIDE_AP_FORM_A2)
        }
        if (formFValue) {
            types.push(FertilizerA2Type.ADDITION_BASED_ON_FORM_F)
        }
        if (formOValue) {
            types.push(FertilizerA2Type.WITHIN_AP_FORM_O)
        }
        if (importedProductsValue) {
            types.push(FertilizerA2Type.IMPORTED_PRODUCTS)
        }
        setTypes(types);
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
        console.log('calling types useEffect', types)
        if (!types.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F)) {
            setValue('formFDetails', [], { shouldValidate: true });
        }
        if (!types.includes(FertilizerA2Type.WITHIN_AP_FORM_O)) {
            setValue('formODetails', [], { shouldValidate: true });
        }
        if (!types.includes(FertilizerA2Type.IMPORTED_PRODUCTS)) {
            console.log('ghdsfgdsfkjasgfkjsdhfkjsdhfkjsdhfkjsdfh')
            setValue('importedProducts', [], { shouldValidate: true });
        }
        if (!types.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2)) {
            setValue('formA2Details', [], { shouldValidate: true });
        }
    }, [types]);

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

    const onSubmit = async (data: Partial<FertilizersManufacturingA2LicenseFormData>) => {
        data.fertilizersType = types;
        const formA2Value = types.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2) ?? false;
        const formFValue = types.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F) ?? false;
        const formOValue = types.includes(FertilizerA2Type.WITHIN_AP_FORM_O) ?? false;
        const importedProductsValue = types.includes(FertilizerA2Type.IMPORTED_PRODUCTS) ?? false;

        // Process importedProducts to include only categories unless grades are specified
        if (importedProductsValue && data.importedProducts) {
            data.importedProducts = data.importedProducts.map((product) => ({
                ...product,
                importCategory: {
                    chooseFertilizerCategory: product.importCategory?.chooseFertilizerCategory || '',
                    gradeTypes: product.importCategory?.gradeTypes || [],
                    fertilizerGrade: product.importCategory?.gradeTypes?.length > 0 ? product.importCategory?.fertilizerGrade : [],
                },
                certificateIssueDate: product.certificateIssueDate,
                uploadCopyOfImportCertificate: product.uploadCopyOfImportCertificate || [],
            }));
        } else {
            data.importedProducts = [];
        }

        data.formA2Details = formA2Value ? data.formA2Details : ([] as FormA2Details[]);
        data.formFDetails = formFValue ? data.formFDetails : ([] as FormFDetails[]);
        data.formODetails = formOValue ? data.formODetails : ([] as FormODetails[]);
        console.log('data:-', data);
        onNext(data);
    };

    const watchedStorage = watch('storageAddress') || [];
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
    };

    const premises = watch('addressOfManufacturingUnit') || ({} as Address);

    const isPremisesEntryValid =
        premises.doorNo?.trim() &&
        premises.location?.trim() &&
        premises.vtc?.trim() &&
        premises.mmc?.trim() &&
        premises.district?.trim() &&
        premises.coordinates?.trim() &&
        premises.pinCode?.length === 6;

    const handleCopyPremisesAddress = () => {
        if (premises) {
            setValue('storageAddress.0.state', premises?.state);
            setValue('storageAddress.0.district', premises.district);
            setValue('storageAddress.0.subDivision', premises.subDivision);
            setValue('storageAddress.0.mmc', premises.mmc);
            setValue('storageAddress.0.vtc', premises.vtc);
            setValue('storageAddress.0.location', premises.location);
            setValue('storageAddress.0.doorNo', premises.doorNo);
            setValue('storageAddress.0.pinCode', premises.pinCode);
            setValue('storageAddress.0.coordinates', premises.coordinates);
        }
        trigger('storageAddress.0');
    };

    const importedProductOptions = fertilizerCategories.map((category) => ({
        value: category.name,
        label: category.name,
        grades: category.grades,
    }));

    const formA2Details = watch('formA2Details') || [];
    const lastFormA2Index = formA2Details.length - 1;
    const lastFormA2Entry = formA2Details[lastFormA2Index] || {};

    const isFormA2EntryValid = formA2Details.length === 0 || (
        lastFormA2Entry.formA2License?.trim() &&
        lastFormA2Entry.firmName?.trim() &&
        lastFormA2Entry.selectState?.trim() &&
        lastFormA2Entry.dateOfIssuance &&
        lastFormA2Entry.dateOfValidity &&
        lastFormA2Entry.uploadNotarizedFormA2?.length > 0
    );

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
                                    setValue('fertilizersType', newTypes, { shouldValidate: true });
                                    setCheckboxes({ ...checkboxes, formF: isChecked });
                                }}
                                className="mr-2"
                            />
                            Addition of fertilisers based on self Form ‘F’
                        </label>
                        {/* <label className="flex items-center">
                            <input
                                type="checkbox"
                                checked={checkboxes.importedProducts}
                                onChange={(e) => {
                                    const isChecked = e.target.checked;
                                    const newTypes = isChecked
                                        ? [...types, FertilizerA2Type.IMPORTED_PRODUCTS]
                                        : types.filter((t) => t !== FertilizerA2Type.IMPORTED_PRODUCTS);
                                        console.log('newTypes', newTypes)
                                    setTypes(newTypes);
                                    setValue('fertilizersType', newTypes, { shouldValidate: true });
                                    setCheckboxes({ ...checkboxes, importedProducts: isChecked });
                                }}
                                className="mr-2"
                            />
                            Imported products
                        </label> */}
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
                                    setValue('fertilizersType', newTypes, { shouldValidate: true });
                                    setCheckboxes({ ...checkboxes, formO: isChecked });
                                }}
                                className="mr-2"
                            />
                            Addition of fertilisers within AP state (Form -'O')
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
                                    setValue('fertilizersType', newTypes, { shouldValidate: true });
                                    setCheckboxes({ ...checkboxes, formA2: isChecked });
                                }}
                                className="mr-2"
                            />
                            Addition of fertilisers by inclusion of Form O's of other states
                        </label>
                        {errors?.fertilizersType && (
                            <Text className="text-red-500 mt-2 text-sm">{errors?.fertilizersType?.message as string}</Text>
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
                                    dateOfIssue: undefined,
                                    dateOfValidity: undefined,
                                    uploadFormF: [],
                                    productDetails: [{ category: undefined, gradeAndComposition: [] }],
                                }}
                                addButton={<span className="text-white">+ Add Form - F</span>}
                                title="Form - F"
                            >
                                {(index: number) => {
                                    const { handleFilesUpload, handleFilesRemove } = createHandlersForIndex(
                                        `formFDetails.${index}`
                                    );
                                    const dateOfIssue = watch(`formFDetails.${index}.dateOfIssue`);
                                    return (
                                        <div className="mb-8 border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4]">
                                            <div className="mb-8">
                                                <Text>Form - F {index + 1}</Text>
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
                                                    name={`formFDetails.${index}.dateOfIssue`}
                                                    label="Date of Issue"
                                                    placeHolder="Date of Issue"
                                                    hideFutureDates={true}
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
                                                    text="Upload Form - F (PDF/Image, Max 10MB)"
                                                    selectedFiles={uploadDocuments.formF?.map((doc) => doc.name) || []}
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
                                            {/* <div className="col-span-3 mt-8">
                                                <DynamicArrayInput
                                                    form={form}
                                                    name={`formFDetails.${index}.productDetails`}
                                                    defaultValue={{ category: undefined, gradeAndComposition: [] }}
                                                    addButton={<span className="text-white">+ Add Category</span>}
                                                    title="Category"
                                                >
                                                    {(productIndex: number) => {
                                                        return (
                                                            <div>
                                                                <div className="mb-8">
                                                                    <Text>Category {productIndex + 1}</Text>
                                                                </div>
                                                                <FormF form={form} namePrefix={`formFDetails.${index}.productDetails.${productIndex}`} fertilizerCategories={fertilizerCategories} />
                                                            </div>
                                                        );
                                                    }}
                                                </DynamicArrayInput>
                                            </div> */}
                                        </div>
                                    );
                                }}
                            </DynamicArrayInput>
                        </div>
                    )}

                    {checkboxes.formO && (
                        <div className="mt-6">
                            <Text className="text-xl font-semibold text-[#0B5F72]">
                                Form - O Details <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <DynamicArrayInput
                                form={form}
                                name="formODetails"
                                defaultValue={{
                                    fertilizerA2Type: FertilizerA2Type.WITHIN_AP_FORM_O,
                                    formOIssuerLicenseNumber: '',
                                    dateOfIssue: undefined,
                                    dateOfValidity: undefined,
                                    uploadFormO: [],
                                }}
                                addButton={<span className="text-white">+ Add another Form - 'O'</span>}
                                title="Form - O"
                            >
                                {(index: number) => {
                                    const { handleFilesUpload, handleFilesRemove } = createHandlersForIndex(
                                        `formODetails.${index}`
                                    );
                                    const dateOfIssue = watch(`formODetails.${index}.dateOfIssue`);
                                    return (
                                        <div className="mb-8 border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4]">
                                            <div className="mb-8">
                                                <Text>Form - O {index + 1}</Text>
                                            </div>
                                            <div className="mt-4 grid grid-cols-2 gap-y-8 gap-x-8 mt-8">
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`formODetails.${index}.formOIssuerLicenseNumber`}
                                                    label="License Number"
                                                    placeholder="License Number"
                                                    readOnly={true}
                                                    onHandleClick={() => setIsFertilizerModelOpen(true)}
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
                                                    hideFutureDates={true}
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
                                                    selectedFiles={uploadDocuments.formO?.map((doc) => doc.name) || []}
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
                                                amendmentApplication={applicationData}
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
                                Form A2 Details of Other States  <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <DynamicArrayInput
                                form={form}
                                name="formA2Details"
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
                                disable={!isFormA2EntryValid}
                            >
                                {(index: number) => {
                                    return (
                                        <div className="mb-8 border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#FFFFFF]">
                                            <div className="mb-8">
                                                <Text>Form A2 {index + 1}</Text>
                                            </div>
                                            <FormA2DetailsForm
                                                form={form}
                                                namePrefix={`formA2Details.${index}`}
                                                amendmentApplication={applicationData}
                                                isFirmName
                                            />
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
                                namePrefix="addressOfManufacturingUnit"
                                isGeolocation={true}
                                isState={true}
                                isStateDisabled
                                disable
                                selectedType={'LegacyMapping'}
                            />
                        </div>
                    </div>

                    <div>
                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                            Godown Address
                            <span className="text-olms-secondary-red"> *</span>
                        </Text>
                        <div className="bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
                            <DynamicArrayInput
                                form={form}
                                name="storageAddress"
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
                                    <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-2 p-8">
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
                                            namePrefix={`storageAddress.${index}`}
                                            isGeolocation={true}
                                            isState={true}
                                            isStateDisabled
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
