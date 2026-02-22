import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { StateAmendmentTypes } from '@/components/utils/dropdown-options';
import { StateAmendment } from '@/sharedutilities/enum/amendments';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import { InclusionOfStorage } from '../options/InclusionOfStorage';
import { useEffect, useState } from 'react';
import {
    InclusionOfBothNotifiedNonNotifiedVarities,
    InclusionOfNonNotifiedVarietiesForSale,
    InclusionOfNotifiedVarietiesForSale,
    ProcessingUnitInclusion,
    StateAmendmentType,
} from '@/sharedinterfaces/seeds/amendment/amendment.interface';
import { Text } from '@/components/ui/typography';
import { redirect, useRouter } from 'next/navigation';
import { ChangeOfFirmSaleAddress } from '../options/ChangeOfFirmSaleAddress';
import { DeletionOfStorageUnitForm } from '../options/DeletionOfStorageUnit';
import { RequestCancellationOfLicense } from '../options/RequestCancellationOfLicense';
import {
    amendmentDistrictSchema,
    changeOfFirmNameSchema,
    changeOfFirmSaleAddressSchema,
    deletionOfStorageUnitSchema,
    inclusionOfStorageUnitSchema,
    purchaseOfTheFirmSchema,
    requestCancellationOfLicenseSchema,
    inclusionOfNotifiedVarietiesSchema,
    inclusionOfNonNotifiedVarietiesSchema,
    changeResponsiblePersonschema,
    inclusionOfNewlyImportedVarietiesForSaleSchema,
    inclusionOfProcessingUnitSchema,
    inclusionOfBothVarietiesSchema,
} from '@/sharedvalidation/amendments-schema';
import {
    ChangeOfFirmName as FirmNameChange,
    ChangeOfFirmSaleAddress as SaleAddressChange,
    InclusionOfStorageUnitType,
    DeletionOfStorageUnit,
    PurchaseOfTheFirm,
    CancelLicenseReqDocs,
    InclusionOfNewlyImportedVarieties as NewlyImportedVarieties,
    ChangeResponsiblePerson as ChangeOfResponsiblePerson,
} from '@/sharedinterfaces/seeds/amendment/amendment.interface';
import InclusionOfNotifiedVarieties from '../options/InclusionOfNotifiedVarieties';
import InclusionOfNonNotifiedVarieties from '../options/InclusionOfNonNotifiedvarieties';
import ChangeResponsiblePerson from '../options/ChangeResponsiblePerson';
import { InclusionOfNewlyImportedVarieties } from '../options/InclusionOfNewlyImportedVarieties';
import { SeedsStateApplicationType } from '@/sharedinterfaces/seeds/seedsTypes';
import { InclusionOfProcessingUnit } from '../options/InclusionOfProcessingUnit';
import InclusionOfBothVarieties from '../options/InclusionOfBothVarieties';
import { ChangeOfFirmName } from '../options/ChangeOfFirmName';
import { ProcessingAddressDetails } from '@/sharedinterfaces/additionalInterfaces/seedsShared.interface';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { IoArrowBackSharp } from 'react-icons/io5';
import { PurchaseOrTakeoverOfFirms } from '../options/PurchaseOrTakeoverOfFirm';

export default function StateAmendmentsForm({
    onNext,
    amendmentApplication,
    isCancellationOnly = false,
}: {
    onNext: (data: Partial<StateAmendmentType>, isReset?: boolean) => void;
    amendmentApplication: SeedsStateApplicationType;
    isCancellationOnly: boolean;
}) {
    const [selectedAmendment, setSelectedAmendment] = useState<string | null>(null);
    const [responsiblePerson, setResponsiblePerson] = useState<string | null>(null);
    const [rented, setRented] = useState(false);
    const router = useRouter();

    const getAmendmentDropDown = () => {
        if (isCancellationOnly === true) {
            return StateAmendmentTypes.filter(item => item.value === StateAmendment.REQUEST_CANCELLATION_OF_LICENSE);
        }
        return StateAmendmentTypes;
    };

    const validationsSchema =
        selectedAmendment === StateAmendment.CHANGE_OF_FIRM_NAME
            ? changeOfFirmNameSchema
            : selectedAmendment === StateAmendment.INCLUSION_OF_STORAGE_UNIT
              ? inclusionOfStorageUnitSchema(rented)
              : selectedAmendment === StateAmendment.DELETION_OF_STORAGE_UNIT
                ? deletionOfStorageUnitSchema(amendmentApplication.formData.storageAddresses?.length)
                : selectedAmendment === StateAmendment.CHANGE_OF_FIRM_SALE_ADDRESS
                  ? changeOfFirmSaleAddressSchema(rented)
                  : selectedAmendment === StateAmendment.PURCHASE_OF_THE_FIRM
                    ? purchaseOfTheFirmSchema
                    : selectedAmendment === StateAmendment.REQUEST_CANCELLATION_OF_LICENSE
                      ? requestCancellationOfLicenseSchema
                      : selectedAmendment === StateAmendment.INCLUSION_OF_NOTIFIED_VARIETIES
                        ? inclusionOfNotifiedVarietiesSchema
                        : selectedAmendment === StateAmendment.INCLUSION_OF_NON_NOTIFIED_VARIETIES
                          ? inclusionOfNonNotifiedVarietiesSchema
                          : selectedAmendment === StateAmendment.CHANGE_OF_PERSON_RESPONSIBLE
                            ? changeResponsiblePersonschema(responsiblePerson ?? '')
                            : selectedAmendment === StateAmendment.INCLUSION_OF_NEWLY_IMPORTED_VARIETIES_FOR_SALE
                              ? inclusionOfNewlyImportedVarietiesForSaleSchema(true)
                              : selectedAmendment === StateAmendment.INCLUSION_OF_PROCESSING_UNIT
                                ? inclusionOfProcessingUnitSchema
                                : selectedAmendment === StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES
                                  ? inclusionOfBothVarietiesSchema
                                  : amendmentDistrictSchema;

    const form = useForm({
        mode: 'all',
        resolver: zodResolver(validationsSchema),
    });
    const { handleSubmit, reset, setValue } = form;

    const onSubmit = (data: Partial<StateAmendmentType>) => {
        const firmType = data.firmType || selectedAmendment; // Use selectedAmendment as fallback

        if (firmType === StateAmendment.INCLUSION_OF_PROCESSING_UNIT) {
            data.inclusionOfProcessingUnit?.addresses?.map((addressObj: ProcessingAddressDetails) => {
                if (addressObj.address.isOutsideAp === true) {
                    addressObj.address = {
                        doorNo: '',
                        location: '',
                        vtc: '',
                        mmc: '',
                        district: '',
                        pinCode: '',
                        coordinates: '',
                        subDivision: '',
                        state: undefined,
                        isOutsideAp: true,
                    } as Address;
                    addressObj.processingTypeDetails.apsscaNumber = '';
                    addressObj.processingTypeDetails.validityDate = undefined;
                }
            });
        }
        // Create a complete StateAmendmentType object with all fields
        const completeData = {
            firmType: firmType || '',
            changeOfFirmName: {},
            changeOfFirmSaleAddress: {},
            inclusionOfStorageUnit: {},
            deletionOfStorageUnit: {},
            // purchaseOfTheFirm: {},
            requestCancellationOfLicense: {},
            inclusionOfNotifiedVarietiesForSale: {},
            inclusionOfNonNotifiedVarietiesForSale: {},
            changeOfPersonResponsible: {},
            inclusionOfNewlyImportedVarieties: {},
            inclusionOfProcessingUnit: {},
            inclusionOfBothNotifiedNonNotifiedVarieties: {},
            challanDetails: data.challanDetails || {}, // Preserve challanDetails if present
        };

        // Assign the relevant amendment data from the form based on firmType
        switch (firmType) {
            case StateAmendment.CHANGE_OF_FIRM_NAME:
                completeData.changeOfFirmName = data.changeOfFirmName || ({} as FirmNameChange);
                break;
            case StateAmendment.CHANGE_OF_FIRM_SALE_ADDRESS:
                completeData.changeOfFirmSaleAddress = data.changeOfFirmSaleAddress || ({} as SaleAddressChange);
                break;
            case StateAmendment.INCLUSION_OF_STORAGE_UNIT:
                completeData.inclusionOfStorageUnit = data.inclusionOfStorageUnit || ({} as InclusionOfStorageUnitType);
                break;
            case StateAmendment.DELETION_OF_STORAGE_UNIT:
                completeData.deletionOfStorageUnit = data.deletionOfStorageUnit || ({} as DeletionOfStorageUnit);
                break;
            // case StateAmendment.PURCHASE_OF_THE_FIRM:
            //     completeData.purchaseOfTheFirm = data.purchaseOfTheFirm || ({} as PurchaseOfTheFirm);
            //     break;
            case StateAmendment.REQUEST_CANCELLATION_OF_LICENSE:
                completeData.requestCancellationOfLicense = data.requestCancellationOfLicense || ({} as CancelLicenseReqDocs);
                break;
            case StateAmendment.INCLUSION_OF_NOTIFIED_VARIETIES:
                completeData.inclusionOfNotifiedVarietiesForSale =
                    data.inclusionOfNotifiedVarietiesForSale || ({} as InclusionOfNotifiedVarietiesForSale);
                break;
            case StateAmendment.INCLUSION_OF_NON_NOTIFIED_VARIETIES:
                completeData.inclusionOfNonNotifiedVarietiesForSale =
                    data.inclusionOfNonNotifiedVarietiesForSale || ({} as InclusionOfNonNotifiedVarietiesForSale);
                break;
            case StateAmendment.CHANGE_OF_PERSON_RESPONSIBLE:
                completeData.changeOfPersonResponsible = data.changeOfPersonResponsible || ({} as ChangeOfResponsiblePerson);
                break;
            case StateAmendment.INCLUSION_OF_NEWLY_IMPORTED_VARIETIES_FOR_SALE:
                completeData.inclusionOfNewlyImportedVarieties =
                    data.inclusionOfNewlyImportedVarieties || ({} as NewlyImportedVarieties);
                break;
            case StateAmendment.INCLUSION_OF_PROCESSING_UNIT:
                completeData.inclusionOfProcessingUnit = data.inclusionOfProcessingUnit || ({} as ProcessingUnitInclusion);
                break;
            case StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES:
                completeData.inclusionOfBothNotifiedNonNotifiedVarieties =
                    data.inclusionOfBothNotifiedNonNotifiedVarieties || ({} as InclusionOfBothNotifiedNonNotifiedVarities);
                break;
            default:
                break;
        }

        if(firmType === StateAmendment.PURCHASE_OF_THE_FIRM) {
            return
        }
        
        onNext(completeData as StateAmendmentType);
    };

    const handleResponsibleFor = (value: string) => {
        setResponsiblePerson(value);
    };

    const handleErrors = (errors: unknown) => {
        console.log('ERRORVALIDATION', errors);
    };

    const handleRented = (isRented: boolean) => {
        if (isRented) {
            setRented(true);
        } else {
            setRented(false);
        }
    };
    const handleDropdownChange = (e: { target: { value: string } }) => {
        const value = e.target.value;
        setSelectedAmendment(value);
        setValue('firmType', value);
    };

    useEffect(() => {
        if (amendmentApplication?.amendmentData) {
            reset({
                firmType: amendmentApplication?.amendmentData?.firmType,
                inclusionOfNewlyImportedVarieties: amendmentApplication?.amendmentData?.inclusionOfNewlyImportedVarieties,
                inclusionOfNonNotifiedVarietiesForSale:
                    amendmentApplication?.amendmentData?.inclusionOfNonNotifiedVarietiesForSale,
                inclusionOfNotifiedVarietiesForSale: amendmentApplication?.amendmentData?.inclusionOfNotifiedVarietiesForSale,
                inclusionOfBothNotifiedNonNotifiedVarieties:
                    amendmentApplication?.amendmentData?.inclusionOfBothNotifiedNonNotifiedVarieties,
                inclusionOfProcessingUnit: amendmentApplication?.amendmentData?.inclusionOfProcessingUnit,
                changeOfPersonResponsible: amendmentApplication?.amendmentData?.changeOfPersonResponsible,
                changeOfFirmName: amendmentApplication?.amendmentData?.changeOfFirmName,
                changeOfFirmSaleAddress: amendmentApplication?.amendmentData?.changeOfFirmSaleAddress,
                inclusionOfStorageUnit: amendmentApplication?.amendmentData?.inclusionOfStorageUnit,
                deletionOfStorageUnit: amendmentApplication?.amendmentData?.deletionOfStorageUnit,
                purchaseOfTheFirm: amendmentApplication?.amendmentData?.purchaseOfTheFirm,
                requestCancellationOfLicense: amendmentApplication?.amendmentData?.requestCancellationOfLicense,
                InclusionOfNotifiedVarieties: amendmentApplication?.amendmentData?.inclusionOfNotifiedVarietiesForSale,
                InclusionOfNonNotifiedVarieties: amendmentApplication?.amendmentData?.inclusionOfNonNotifiedVarietiesForSale,
                InclusionOfProcessingUnit: amendmentApplication?.amendmentData?.inclusionOfProcessingUnit,
            });
            setValue('firmType', amendmentApplication?.amendmentData.firmType);
            setSelectedAmendment(amendmentApplication?.amendmentData.firmType);
        }
    }, [amendmentApplication?.amendmentData, reset]);
    return (
        <FormProvider {...form}>
            <form onSubmit={handleSubmit(onSubmit, handleErrors)}>
                <div className="container my-10">
                    <div className="mb-4">
                        <Button className="shadow-none mr-4" onClick={() => router.push('/applicant/my-licence')}>
                            <IoArrowBackSharp /> Back
                        </Button>
                        <Text className="text-left text-[#0B5F72] text-2xl font-bold">Seed State License Amendment</Text>
                    </div>
                    <OlmsDropdownField
                        control={form.control}
                        name="firmType"
                        label="Amendment Type"
                        items={getAmendmentDropDown()}
                        placeholder="Choose Amendment"
                        onChange={handleDropdownChange}
                    />

                    {selectedAmendment === StateAmendment.CHANGE_OF_FIRM_NAME && (
                        <ChangeOfFirmName amendmentApplication={amendmentApplication} form={form} />
                    )}
                    {selectedAmendment === StateAmendment.CHANGE_OF_FIRM_SALE_ADDRESS && (
                        <ChangeOfFirmSaleAddress
                            form={form}
                            amendmentApplication={amendmentApplication}
                            isRented={handleRented}
                        />
                    )}
                    {selectedAmendment === StateAmendment.INCLUSION_OF_STORAGE_UNIT && (
                        <InclusionOfStorage amendmentApplication={amendmentApplication} form={form} isRented={handleRented} />
                    )}
                    {selectedAmendment === StateAmendment.DELETION_OF_STORAGE_UNIT &&
                        (amendmentApplication.formData.storageAddresses?.length === 1 ? (
                            <Text className="text-left text-[#FF0000] text-2xl flex-grow text-center gap-10 m-10 p-10">
                                This license has only one storage/processing unit and cannot be deleted
                            </Text>
                        ) : (
                            <DeletionOfStorageUnitForm amendmentApplication={amendmentApplication} form={form} />
                        ))}

                    {selectedAmendment === StateAmendment.PURCHASE_OF_THE_FIRM && (
                        <PurchaseOrTakeoverOfFirms form={form} amendmentApplication={amendmentApplication} />
                    )}
                    {selectedAmendment === StateAmendment.REQUEST_CANCELLATION_OF_LICENSE && (
                        <RequestCancellationOfLicense form={form} amendmentApplication={amendmentApplication} />
                    )}
                    {selectedAmendment === StateAmendment.INCLUSION_OF_NOTIFIED_VARIETIES && (
                        <InclusionOfNotifiedVarieties form={form} amendmentApplication={amendmentApplication} />
                    )}
                    {selectedAmendment === StateAmendment.INCLUSION_OF_NON_NOTIFIED_VARIETIES && (
                        <InclusionOfNonNotifiedVarieties form={form} amendmentApplication={amendmentApplication} />
                    )}
                    {selectedAmendment === StateAmendment.CHANGE_OF_PERSON_RESPONSIBLE && (
                        <ChangeResponsiblePerson
                            form={form}
                            amendmentApplication={amendmentApplication}
                            responsibleFor={handleResponsibleFor}
                        />
                    )}
                    {selectedAmendment === StateAmendment.INCLUSION_OF_NEWLY_IMPORTED_VARIETIES_FOR_SALE && (
                        <InclusionOfNewlyImportedVarieties form={form} amendmentApplication={amendmentApplication} />
                    )}
                    {selectedAmendment === StateAmendment.INCLUSION_OF_PROCESSING_UNIT && (
                        <InclusionOfProcessingUnit form={form} amendmentApplication={amendmentApplication} />
                    )}
                    {selectedAmendment === StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES && (
                        <InclusionOfBothVarieties form={form} amendmentApplication={amendmentApplication} />
                    )}

                    <div className="flex justify-between mb-52 items-center w-full">
                        <Button
                            type="button"
                            onClick={() => redirect('/applicant/my-licence')}
                            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                            style={{
                                background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                            }}
                        >
                            <span className="flex-grow text-center">Back</span>
                        </Button>

                        {selectedAmendment && selectedAmendment?.length > 0 && (
                            <Button
                                type="submit"
                                className="w-48 h-14 bg-olms-linear-gradient text-white text-xl mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                                style={{
                                    background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                                }}
                            >
                                <span className="flex-grow text-center">Next</span>
                                <ChevronRight style={{ width: '30px', height: '30px' }} />
                            </Button>
                        )}
                    </div>
                </div>
            </form>
        </FormProvider>
    );
}
