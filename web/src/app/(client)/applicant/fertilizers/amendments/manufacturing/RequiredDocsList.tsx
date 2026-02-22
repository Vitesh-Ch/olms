import { FormProvider, useForm } from 'react-hook-form';
import { useCallback, useEffect, useState, useMemo } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { Text } from '@/components/ui/typography';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { FertilizerApplicationDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import {
    AdditionOfA2Products,
    AdditionOfFertilizer,
    AdditionOfStorageUnit,
    CancellationOfLicense,
    ChangeInAddressOfManufacturingDetails,
    ChangeInChemistDetails,
    ChangeInNameOfManufacturingUnit,
    ChangeInResponsiblePerson,
    DeletionOfStorageUnit,
    FertilizersManufacturingLicenseAmendments,
    RequiredAmendmentDocs,
    RequiredDocsForNameOfManufacturingUnit,
} from '@/sharedinterfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import { SubCategory } from '@/sharedutilities/enum/type';
import { Category } from '@/sharedutilities/enum/category';
import { FertilizerFileUpload } from '@/components/utils/fertilizerFileUpload';
import { zodResolver } from '@hookform/resolvers/zod';
import { requiredAmendmentsDocsSchema } from '@/sharedvalidation/fertilizersAmendmentSchemas';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ChallanDetails } from '@/sharedinterfaces/additionalInterfaces/challanDetails.interface';
import { FertilizerA2Type } from '@/sharedutilities/enum/fertilizers';

export function RequiredDocsList({
    amendmentApplication,
    subCategory,
    category,
    onNext,
    onPrevious,
}: {
    amendmentApplication: FertilizerApplicationDataType;
    subCategory: SubCategory;
    category: Category;
    onNext: (data: FertilizersManufacturingLicenseAmendments) => void;
    onPrevious: () => void;
}) {
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();
    const id = searchParams.get('applicationId') ?? '';
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();

    const requiredDocs = amendmentApplication.amendmentData?.requiredAmendmentDocs;

    const _defaultValues: Partial<FertilizersManufacturingLicenseAmendments> = {
        requiredAmendmentDocs: {
            requestLetter: requiredDocs?.requestLetter ?? [],
            existingFormF: requiredDocs?.existingFormF ?? [],
            existingFormA2: requiredDocs?.existingFormA2 ?? [],
            person: requiredDocs?.person ?? [],
            chemistDetails: requiredDocs?.chemistDetails ?? [],
            chemistsAppointment: requiredDocs?.chemistsAppointment ?? [],
            proofOfLeaseDeed: requiredDocs?.proofOfLeaseDeed ?? [],
            proofOfLeaseDeedGodown: requiredDocs?.proofOfLeaseDeedGodown ?? [],
            deletionOfGodown: requiredDocs?.deletionOfGodown ?? [],
            registerOfCompanies: requiredDocs?.registerOfCompanies ?? [],
            selfAffidiviat: requiredDocs?.selfAffidiviat ?? [],
            copyOfMSME: requiredDocs?.copyOfMSME ?? [],
            listofLabEquipment: requiredDocs?.listofLabEquipment ?? [],
            listOfProductsToBeManufactured: requiredDocs?.listOfProductsToBeManufactured ?? [],
            sourceOfRawMaterial: requiredDocs?.sourceOfRawMaterial ?? [],
            listOfProducts: requiredDocs?.listOfProducts ?? [],
            listOfLabEquipment: requiredDocs?.listOfLabEquipment ?? [],
            copyOfSSI: requiredDocs?.copyOfSSI ?? [],
            formF: requiredDocs?.formF ?? [],
            formOLicenseCopy: requiredDocs?.formOLicenseCopy ?? [],
            formOFirmOfAp: requiredDocs?.formOFirmOfAp ?? [],
            copyOfFirmOfFormA2: requiredDocs?.copyOfFirmOfFormA2 ?? [],
            formOFirmOfOtherAp: requiredDocs?.formOFirmOfOtherAp ?? [],
            //water soluble mixture
            intimationLetterToAllDAO: requiredDocs?.intimationLetterToAllDAO ?? [],
            intimationLetterToSecretary: requiredDocs?.intimationLetterToSecretary ?? [],
            intimationLetterToDirector: requiredDocs?.intimationLetterToDirector ?? [],
            intimationLetterToSecretaryIntegratedNutrient: requiredDocs?.intimationLetterToSecretaryIntegratedNutrient ?? [],
            intimationLetterToDepartmentOfFertilizers: requiredDocs?.intimationLetterToDepartmentOfFertilizers ?? [],
            intimationLetterToCentralfertilizerQualityControl:
                requiredDocs?.intimationLetterToCentralfertilizerQualityControl ?? [],
            advertisementInTwoLocal: requiredDocs?.advertisementInTwoLocal ?? [],
            // formA1Signed: requiredDocs?.formA1Signed ?? [],
            additionalDocs: requiredDocs?.additionalDocs ?? [],
        },
    };

    const importedProducts = amendmentApplication.amendmentData?.additionOfFertilizersBasedOnForms?.importedProducts;
    const additionOfA2Products = amendmentApplication.amendmentData?.additionOfA2Products?.productDetails;
    const hasWaterSoluble =
        (importedProducts &&
            importedProducts.length > 0 &&
            importedProducts.some(
                (product) => product.importCategory.chooseFertilizerCategory === '100% Water Soluble Mixture Fertilizers'
            )) ||
        (additionOfA2Products &&
            additionOfA2Products.length > 0 &&
            additionOfA2Products.some((product) => product.nameOfProduct === '100% Water Soluble Mixture Fertilizers'));
    const selectedFertilizerType =
        amendmentApplication.amendmentData?.additionOfFertilizersBasedOnForms?.fertilizerType ?? ([] as FertilizerA2Type[]);
    const storageAddressLength = amendmentApplication.amendmentData?.additionOfStorageUnit?.storageAddress?.length ?? 0;
    const formDataStorage = amendmentApplication.formData?.storageAddress?.length ?? 0;

    const form = useForm({
        resolver: zodResolver(
            requiredAmendmentsDocsSchema(
                (amendmentApplication.amendmentData?.firmType ?? []) as string[],
                hasWaterSoluble,
                category,
                subCategory,
                selectedFertilizerType,
                storageAddressLength,
                formDataStorage,
            )
        ),
        mode: 'all',
        defaultValues: _defaultValues,
    });

    const {
        control,
        handleSubmit,
        formState: { isValid },
        reset,
    } = form;

    type RequiredDocsField = keyof RequiredAmendmentDocs;

    const fieldToEnumMap: Record<RequiredDocsField, string> = {
        requestLetter: 'Request Letter of the Applicant',
        existingFormF: 'Existing Form F',
        existingFormA2: 'Existing Form A2',
        person: 'Details of the Person responsible in the Format',
        chemistDetails: 'Chemist details as per FCO, 1985.',
        chemistsAppointment: 'Chemist Appointment, Willingness, Biodata and Qualification certificate',
        proofOfLeaseDeed:
            category === Category.WHOLESALE || category === Category.RETAIL
                ? 'Proof of Lease deed/ sale deed/ rental agreement of the New Sale Point'
                : 'Proof of Lease deed/sale deed/rental agreement of the Manufacturing unit',
        proofOfLeaseDeedGodown: 'Proof of Lease deed/sale deed/rental agreement of the Godown',
        deletionOfGodown: 'Godowns details that are to be deleted in the Existing A2',
        registerOfCompanies: 'Certificate from the Registrar of Companies',
        selfAffidiviat: 'Self Affidavit declaring change in name of the firm',
        copyOfMSME: 'Copy of MSME Certificate',
        listOfProducts: 'List of Products to be manufactured',
        sourceOfRawMaterial: 'Source of Raw Material',
        listOfLabEquipment: 'List of Lab Equipment',
        copyOfSSI: 'Copy of SSI Certificate',
        intimationLetterToAllDAO: 'Intimation letters to All DAOs, District collectors',
        intimationLetterToSecretary: 'Intimation letter to Secretary Agriculture or Horticulture of the concerned State',
        intimationLetterToDirector: 'Intimation letter to Director of Agriculture or Horticulture of the Concerned State',
        intimationLetterToSecretaryIntegratedNutrient:
            'Intimation letter to Joint Secretary Integrated Nutrient Management, Department of Agriculture, Cooperation and Farmers Welfare, Ministry of Agriculture and Farmers welfare, Krishi Bhavan, New Delhi',
        intimationLetterToDepartmentOfFertilizers:
            'Intimation letter to Joint Secretary, Department of Fertilizers, Ministry of Chemicals and Fertilizers, Krishi Bhavan, New Delhi',
        intimationLetterToCentralfertilizerQualityControl:
            'Intimation letter to Director, Central fertilizer Quality Control and Training Institute, Faridabad',
        advertisementInTwoLocal: 'Advertisement in Two local widely circulated news papers',
        listofLabEquipment: 'List of Lab Equipment',
        listOfProductsToBeManufactured: 'List of Products to be manufactured',
        formF: `Manufacturing License Form "F" of the Firm`,
        formOLicenseCopy: 'License copy of the firm',
        formOFirmOfAp: 'Form O of the firm',
        copyOfFirmOfFormA2: 'Notorized Authorization Letter copy of the Firm',
        formOFirmOfOtherAp: 'Form A2 of the Firm',
        additionalDocs: 'Additional documents like Aadhar of the applicant (optional)',
    };

    const requiredDocsFields: RequiredDocsField[] = useMemo(() => {
        const firmType = (amendmentApplication.amendmentData?.firmType as string[]) || [];
        let docs: RequiredDocsField[] = ['requestLetter'];

        docs.push(subCategory === SubCategory.MANUFACTURING_F_LICENSE ? 'existingFormF' : 'existingFormA2');
        if (firmType.includes('Change in Chemist Details')) {
            docs.push('chemistDetails', 'chemistsAppointment');
        }
        if (firmType.includes('Change in Responsible Person')) {
            docs.push('person');
        }
        if (firmType.includes('Change in Address of Manufacturing Details') || firmType.includes('Change in Address of Sale Unit Details')) {
            docs.push('proofOfLeaseDeed');
        }
        if (firmType.includes('Change in Name of Manufacturing Unit')) {
            docs.push('registerOfCompanies', 'selfAffidiviat', 'copyOfMSME');
        }
        if (firmType.includes('Change of Sale Unit Name')) {
            docs.push('selfAffidiviat');
        }
        if (firmType.includes('Addition of Fertilizers') && category === Category.MANUFACTURING) {
            docs.push('listofLabEquipment', 'listOfProductsToBeManufactured', 'sourceOfRawMaterial');
        }
        if (firmType.includes('Addition of Fertilizers Based on Forms') || (category !== Category.MANUFACTURING && firmType.includes('Addition of Fertilizers'))) {
            if (selectedFertilizerType.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F)) {
                docs.push('formF');
            }
            if (selectedFertilizerType.includes(FertilizerA2Type.WITHIN_AP_FORM_O)) {
                docs.push('formOLicenseCopy', 'formOFirmOfAp');
            }
            if (selectedFertilizerType.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2)) {
                docs.push('copyOfFirmOfFormA2', 'formOFirmOfOtherAp');
            }
        }
        if (firmType.includes('Addition of Fertilizers (Products)')) {
            docs.push(
                'listOfProducts',
                'sourceOfRawMaterial',
                'listOfLabEquipment',
                'chemistDetails',
                'chemistsAppointment',
                'copyOfSSI'
            );
        }
        if (firmType.includes('Addition of Storage Unit')) {
            docs.push('proofOfLeaseDeedGodown');
        }
        if (firmType.includes('Deletion of Storage Unit') && amendmentApplication.formData?.storageAddress?.length > 1) {
            docs.push('deletionOfGodown');
        }
        if (hasWaterSoluble) {
            docs.push(
                'intimationLetterToAllDAO',
                'intimationLetterToSecretary',
                'intimationLetterToDirector',
                'intimationLetterToSecretaryIntegratedNutrient',
                'intimationLetterToDepartmentOfFertilizers',
                'intimationLetterToCentralfertilizerQualityControl',
                'advertisementInTwoLocal'
            );
        }

        // Remove duplicates using Set
        return [...new Set(docs), 'additionalDocs'];
    }, [amendmentApplication, category]);

    const getInitialDocs = useCallback(
        (data?: FertilizersManufacturingLicenseAmendments): RequiredAmendmentDocs => ({
            requestLetter: data?.requiredAmendmentDocs?.requestLetter || [],
            existingFormF: data?.requiredAmendmentDocs?.existingFormF || [],
            existingFormA2: data?.requiredAmendmentDocs?.existingFormA2 || [],
            person: data?.requiredAmendmentDocs?.person || [],
            chemistDetails: data?.requiredAmendmentDocs?.chemistDetails || [],
            chemistsAppointment: data?.requiredAmendmentDocs?.chemistsAppointment || [],
            proofOfLeaseDeed: data?.requiredAmendmentDocs?.proofOfLeaseDeed || [],
            proofOfLeaseDeedGodown: data?.requiredAmendmentDocs?.proofOfLeaseDeedGodown || [],
            deletionOfGodown: data?.requiredAmendmentDocs?.deletionOfGodown || [],
            registerOfCompanies: data?.requiredAmendmentDocs?.registerOfCompanies || [],
            selfAffidiviat: data?.requiredAmendmentDocs?.selfAffidiviat || [],
            copyOfMSME: data?.requiredAmendmentDocs?.copyOfMSME || [],
            listofLabEquipment: data?.requiredAmendmentDocs?.listofLabEquipment || [],
            listOfProductsToBeManufactured: data?.requiredAmendmentDocs?.listOfProductsToBeManufactured || [],
            sourceOfRawMaterial: data?.requiredAmendmentDocs?.sourceOfRawMaterial || [],
            listOfProducts: data?.requiredAmendmentDocs?.listOfProducts || [],
            listOfLabEquipment: data?.requiredAmendmentDocs?.listOfLabEquipment || [],
            copyOfSSI: data?.requiredAmendmentDocs?.copyOfSSI || [],
            formF: data?.requiredAmendmentDocs?.formF || [],
            formOLicenseCopy: data?.requiredAmendmentDocs?.formOLicenseCopy || [],
            formOFirmOfAp: data?.requiredAmendmentDocs?.formOFirmOfAp || [],
            copyOfFirmOfFormA2: data?.requiredAmendmentDocs?.copyOfFirmOfFormA2 || [],
            formOFirmOfOtherAp: data?.requiredAmendmentDocs?.formOFirmOfOtherAp || [],
            intimationLetterToAllDAO: data?.requiredAmendmentDocs?.intimationLetterToAllDAO || [],
            intimationLetterToSecretary: data?.requiredAmendmentDocs?.intimationLetterToSecretary || [],
            intimationLetterToDirector: data?.requiredAmendmentDocs?.intimationLetterToDirector || [],
            intimationLetterToSecretaryIntegratedNutrient:
                data?.requiredAmendmentDocs?.intimationLetterToSecretaryIntegratedNutrient || [],
            intimationLetterToDepartmentOfFertilizers:
                data?.requiredAmendmentDocs?.intimationLetterToDepartmentOfFertilizers || [],
            intimationLetterToCentralfertilizerQualityControl:
                data?.requiredAmendmentDocs?.intimationLetterToCentralfertilizerQualityControl || [],
            advertisementInTwoLocal: data?.requiredAmendmentDocs?.advertisementInTwoLocal || [],
            // formA1Signed: data?.requiredAmendmentDocs?.formA1Signed || [],
            additionalDocs: data?.requiredAmendmentDocs?.additionalDocs || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForNameOfManufacturingUnit>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );

    useEffect(() => {
        console.log('amendmentApplication', amendmentApplication);
        setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));
        reset(_defaultValues);
    }, [amendmentApplication?.amendmentData, getInitialDocs]);

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'requiredAmendmentDocs',
    });

    const onSubmit = async (data: Partial<FertilizersManufacturingLicenseAmendments>) => {
        console.log('data in submit step two', data);
        const completeData: FertilizersManufacturingLicenseAmendments = {
            ...amendmentApplication.amendmentData,
            firmType: data.firmType ?? amendmentApplication.amendmentData?.firmType ?? [],
            changeInResponsiblePerson:
                data.changeInResponsiblePerson ??
                amendmentApplication.amendmentData?.changeInResponsiblePerson ??
                ({} as ChangeInResponsiblePerson),
            changeInChemistDetails:
                data.changeInChemistDetails ??
                amendmentApplication.amendmentData?.changeInChemistDetails ??
                ({} as ChangeInChemistDetails),
            changeInAddressOfManufacturingDetails:
                data.changeInAddressOfManufacturingDetails ??
                amendmentApplication.amendmentData?.changeInAddressOfManufacturingDetails ??
                ({} as ChangeInAddressOfManufacturingDetails),
            changeInNameOfManufacturingUnit:
                data.changeInNameOfManufacturingUnit ??
                amendmentApplication.amendmentData?.changeInNameOfManufacturingUnit ??
                ({} as ChangeInNameOfManufacturingUnit),
            additionOfStorageUnit:
                data.additionOfStorageUnit ??
                amendmentApplication.amendmentData?.additionOfStorageUnit ??
                ({} as AdditionOfStorageUnit),
            deletionOfStorageUnit:
                data.deletionOfStorageUnit ??
                amendmentApplication.amendmentData?.deletionOfStorageUnit ??
                ({} as DeletionOfStorageUnit),
            additionOfFertilizers:
                data.additionOfFertilizers ??
                amendmentApplication.amendmentData?.additionOfFertilizers ??
                ({} as AdditionOfFertilizer),
            cancellationOfLicense:
                data.cancellationOfLicense !== undefined
                    ? data.cancellationOfLicense
                    : (amendmentApplication.amendmentData?.cancellationOfLicense ?? ({} as CancellationOfLicense)),
            additionOfFertilizersBasedOnForms: {
                ...amendmentApplication.amendmentData?.additionOfFertilizersBasedOnForms,
                ...data.additionOfFertilizersBasedOnForms,
                fertilizerType:
                    data.additionOfFertilizersBasedOnForms?.fertilizerType ??
                    amendmentApplication.amendmentData?.additionOfFertilizersBasedOnForms?.fertilizerType ??
                    [], // Ensure types are included
            },
            additionOfA2Products:
                data.additionOfA2Products ??
                amendmentApplication.amendmentData?.additionOfA2Products ??
                ({} as AdditionOfA2Products),
            requiredAmendmentDocs:
                data.requiredAmendmentDocs ??
                amendmentApplication.amendmentData?.requiredAmendmentDocs ??
                ({} as RequiredAmendmentDocs),
            challanDetails: data.challanDetails ?? amendmentApplication.amendmentData?.challanDetails ?? ({} as ChallanDetails),
        };
        onNext(completeData);
    };

    const handleErrors = (errors: unknown) => {
        console.log('amendment errors', errors);
    };

    return (
        <div className="container my-10">
            <div className="mb-4 mt-4">
                <FormProvider {...form}>
                    <form onSubmit={handleSubmit(onSubmit, handleErrors)}>
                        <div>
                            <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                                List of Required Documents <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <Text className="text-sm font-semibold text-olms-primary-dark-blue my-4">
                                You can upload multiple files in each field (up to 10 MB per file)
                            </Text>
                            <div className="grid gap-x-20 gap-y-6 mt-2">
                                {requiredDocsFields.map((field) => (
                                    <FertilizerFileUpload
                                        key={field}
                                        control={control}
                                        name={`requiredAmendmentDocs.${field}`}
                                        label={field}
                                        text={fieldToEnumMap[field]}
                                        onFileUpload={(files) => handleFilesUpload(files, field)}
                                        onRemove={(doc) => handleFilesRemove(doc, field, id, amendmentApplication)}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="mb-52 flex justify-between">
                            <Button
                                onClick={onPrevious}
                                type="button"
                                className="mr-5 mt-7 flex h-14 w-48 items-center justify-between rounded-lg border-2 border-olms-primary-green bg-olms-primary-white px-4 py-5 text-xl text-olms-primary-green hover:opacity-90 focus:outline-none"
                            >
                                <ChevronLeft style={{ width: '30px', height: '30px' }} />
                                <span className="flex-grow text-center">Prev</span>
                            </Button>

                            <Button
                                type="submit"
                                className="mt-7 h-14 w-48 rounded-md bg-olms-linear-gradient px-4 py-4 text-xl text-white hover:opacity-90 focus:outline-none"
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
        </div>
    );
}
