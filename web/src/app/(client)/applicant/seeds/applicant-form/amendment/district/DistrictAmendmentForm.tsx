import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { DistrictAmendmentTypes } from '@/components/utils/dropdown-options';
import { DistrictAmendment } from '@/sharedutilities/enum/amendments';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import { InclusionOfStorage } from '../options/InclusionOfStorage';
import { ChangeOfFirmName } from '../options/ChangeOfFirmName';
import { useEffect, useState } from 'react';
import {
    DistrictAmendmentType,
    ChangeOfFirmName as FirmNameChange,
    ChangeOfFirmSaleAddress as SaleAddressChange,
    InclusionOfStorageUnitType,
    DeletionOfStorageUnit,
    CancelLicenseReqDocs,
    ChangeResponsiblePerson as ChangeResponsiblePersonI,
    PurchaseOfTheFirm,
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
    changeResponsiblePersonschema,
    deletionOfStorageUnitSchema,
    inclusionOfStorageUnitSchema,
    purchaseOfTheFirmSchema,
    requestCancellationOfLicenseSchema,
} from '@/sharedvalidation/amendments-schema';
import { SeedsDistrictApplication } from '@/sharedinterfaces/seeds/district/seedsDistrictApplication.interface';
import { IoArrowBackSharp } from 'react-icons/io5';
import ChangeResponsiblePerson from '../options/ChangeResponsiblePerson';
import { PurchaseOrTakeoverOfFirms } from '../options/PurchaseOrTakeoverOfFirm';

export default function DistrictAmendmentsForm({
    onNext,
    amendmentApplication,
    isCancellationOnly = false,
}: {
    onNext: (data: Partial<DistrictAmendmentType>, isReset?: boolean) => void;
    amendmentApplication: SeedsDistrictApplication;
    isCancellationOnly: boolean;
}) {
    const [selectedAmendment, setSelectedAmendment] = useState<string | null>(null);
    const [responsiblePerson, setResponsiblePerson] = useState<string>('');
    const [rented, setRented] = useState(false);
    const router = useRouter();

    const getAmendmentDropDown = () => {
        if (isCancellationOnly === true) {
            return DistrictAmendmentTypes.filter(item => item.value === DistrictAmendment.REQUEST_CANCELLATION_OF_LICENSE);
        }
        return DistrictAmendmentTypes;
    };

    const validationsSchema =
        selectedAmendment === DistrictAmendment.CHANGE_OF_FIRM_NAME
            ? changeOfFirmNameSchema
            : selectedAmendment === DistrictAmendment.INCLUSION_OF_STORAGE_UNIT
                ? inclusionOfStorageUnitSchema(rented)
                : selectedAmendment === DistrictAmendment.DELETION_OF_STORAGE_UNIT
                    ? deletionOfStorageUnitSchema
                    : selectedAmendment === DistrictAmendment.CHANGE_OF_FIRM_SALE_ADDRESS
                        ? changeOfFirmSaleAddressSchema(rented)
                         : selectedAmendment === DistrictAmendment.PURCHASE_OF_THE_FIRM
                           ? purchaseOfTheFirmSchema :
                        selectedAmendment === DistrictAmendment.REQUEST_CANCELLATION_OF_LICENSE
                            ? requestCancellationOfLicenseSchema
                            : selectedAmendment === DistrictAmendment.CHANGE_OF_PERSON_RESPONSIBLE
                                ? changeResponsiblePersonschema(responsiblePerson)
                                : amendmentDistrictSchema;

    const form = useForm({
        mode: 'all',
        resolver: zodResolver(validationsSchema as any),
    });
    const { handleSubmit, reset, setValue } = form;

    const onSubmit = (data: Partial<DistrictAmendmentType>) => {
        const firmType = data.firmType || selectedAmendment;

        const completeData = {
            firmType: firmType || '',
            changeOfFirmName: {},
            changeOfFirmSaleAddress: {},
            inclusionOfStorageUnit: {},
            deletionOfStorageUnit: {},
            // purchaseOfTheFirm: {},
            changeOfPersonResponsible: {},
            requestCancellationOfLicense: {},
            challanDetails: data.challanDetails || {},
        };

        switch (firmType) {
            case DistrictAmendment.CHANGE_OF_FIRM_NAME:
                completeData.changeOfFirmName = data.changeOfFirmName || ({} as FirmNameChange);
                break;
            case DistrictAmendment.CHANGE_OF_FIRM_SALE_ADDRESS:
                completeData.changeOfFirmSaleAddress = data.changeOfFirmSaleAddress || ({} as SaleAddressChange);
                break;
            case DistrictAmendment.INCLUSION_OF_STORAGE_UNIT:
                completeData.inclusionOfStorageUnit = data.inclusionOfStorageUnit || ({} as InclusionOfStorageUnitType);
                break;
            case DistrictAmendment.DELETION_OF_STORAGE_UNIT:
                completeData.deletionOfStorageUnit = data.deletionOfStorageUnit || ({} as DeletionOfStorageUnit);
                break;
            case DistrictAmendment.CHANGE_OF_PERSON_RESPONSIBLE:
                completeData.changeOfPersonResponsible = data.changeOfPersonResponsible || ({} as ChangeResponsiblePersonI);
                break;
            // case DistrictAmendment.PURCHASE_OF_THE_FIRM:
            //   completeData.purchaseOfTheFirm =
            //     data.purchaseOfTheFirm || ({} as PurchaseOfTheFirm);
            //   break;
            case DistrictAmendment.REQUEST_CANCELLATION_OF_LICENSE:
                completeData.requestCancellationOfLicense = data.requestCancellationOfLicense || ({} as CancelLicenseReqDocs);
                break;
            default:
                break;
        }

        if(firmType === DistrictAmendment.PURCHASE_OF_THE_FIRM) {
            return
        }
        
             onNext(completeData as DistrictAmendmentType);
         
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

    const handleResponsibleFor = (value: string) => {
        setResponsiblePerson(value);
    };

    const handleDropdownChange = (e: { target: { value: string } }) => {
        const value = e.target.value;
        setSelectedAmendment(value);
        setValue('firmType', value);
    };

    useEffect(() => {
        if (amendmentApplication?.amendmentData) {
            reset({
                firmType: amendmentApplication?.amendmentData.firmType,
                changeOfFirmName: amendmentApplication?.amendmentData.changeOfFirmName,
                changeOfFirmSaleAddress: amendmentApplication?.amendmentData.changeOfFirmSaleAddress,
                inclusionOfStorageUnit: amendmentApplication?.amendmentData.inclusionOfStorageUnit,
                deletionOfStorageUnit: amendmentApplication?.amendmentData.deletionOfStorageUnit,
                changeOfPersonResponsible: amendmentApplication?.amendmentData.changeOfPersonResponsible,
                purchaseOfTheFirm: amendmentApplication?.amendmentData.purchaseOfTheFirm,
                requestCancellationOfLicense: amendmentApplication?.amendmentData.requestCancellationOfLicense,
            });
            setValue('firmType', amendmentApplication?.amendmentData.firmType);
            setSelectedAmendment(amendmentApplication?.amendmentData.firmType);
        }
    }, [amendmentApplication?.amendmentData, reset]);

    return (
        <FormProvider {...form}>
            <form onSubmit={handleSubmit(onSubmit, handleErrors)}>
                <div className="container my-20">
                    <div className="mb-4 justify-start">
                        <Button className="shadow-none mr-4" onClick={() => router.push('/applicant/my-licence')}>
                            <IoArrowBackSharp /> Back
                        </Button>
                        <Text className="text-left text-[#0B5F72] text-2xl font-bold">Seed District License Amendment</Text>
                    </div>
                    <OlmsDropdownField
                        control={form.control}
                        name="firmType"
                        label="Amendment Type"
                        items={getAmendmentDropDown()}
                        placeholder="Choose Amendment"
                        onChange={handleDropdownChange}
                        disable={selectedAmendment && amendmentApplication.amendmentData?.firmType ? true : false}
                    />
                    {selectedAmendment === DistrictAmendment.CHANGE_OF_FIRM_NAME && (
                        <ChangeOfFirmName amendmentApplication={amendmentApplication} form={form} />
                    )}
                    {selectedAmendment === DistrictAmendment.CHANGE_OF_FIRM_SALE_ADDRESS && (
                        <ChangeOfFirmSaleAddress form={form} amendmentApplication={amendmentApplication} isRented={handleRented} />
                    )}
                    {selectedAmendment === DistrictAmendment.CHANGE_OF_PERSON_RESPONSIBLE && (
                        <ChangeResponsiblePerson form={form} amendmentApplication={amendmentApplication} responsibleFor={handleResponsibleFor}/>
                    )}
                    {selectedAmendment === DistrictAmendment.INCLUSION_OF_STORAGE_UNIT && (
                        <InclusionOfStorage form={form} amendmentApplication={amendmentApplication} isRented={handleRented} />
                    )}
                    {selectedAmendment === DistrictAmendment.DELETION_OF_STORAGE_UNIT &&
                        (amendmentApplication.formData.storageAddresses?.length === 1 ? (
                            <Text className="text-left text-[#FF0000] text-2xl flex-grow text-center gap-10 m-10 p-10">
                                This license has only one storage/processing unit and cannot be deleted
                            </Text>
                        ) : (
                            <DeletionOfStorageUnitForm amendmentApplication={amendmentApplication} form={form} />
                        ))}

                    {selectedAmendment === DistrictAmendment.PURCHASE_OF_THE_FIRM && (
                        <PurchaseOrTakeoverOfFirms
                        form={form}
                        amendmentApplication={amendmentApplication}
                        />
                    )}
                    {selectedAmendment === DistrictAmendment.REQUEST_CANCELLATION_OF_LICENSE && (
                        <RequestCancellationOfLicense form={form} amendmentApplication={amendmentApplication} />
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
                                className={`w-48 h-14 bg-olms-linear-gradient text-white text-xl mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none`}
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
