'use client';

import { FC, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { OlmsFormInput } from '@/components/olmsInputField';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { fertilizerRetailInspectionReportSchema1 } from '@/sharedvalidation/insepection-reports-schema';
import { FertilizerRetailInspectionReport, RetailInspectionReportData } from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { OptionsBlock } from '../../../shared/QuestionBlock';
import { FertilizersInspectionReport } from '@/sharedinterfaces/seeds/seedsTypes';
import AddressComponents from '@/components/addressFields';
import { FertilizersRetailFormData } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { Form } from '@/sharedinterfaces/license/myLicense.interface';
import { useParams } from 'next/navigation';
import { findLicenseFormById } from '@/actions/applicant/myLicense';
import { Address } from "@/sharedinterfaces/address/address.interface";
import { Type } from "@/sharedutilities/enum/type";
import { FertilizersRetailRenewalApplication } from "@/sharedinterfaces/fertilizers/renewal/fertilizersRetailRenewal.interface";
import { formattedDate } from '@/components/utils/helpers';
import { IndianStates } from '@/sharedutilities/enum/states';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';

interface InspectionBlockProps {
    onNext: (data: Partial<FertilizerRetailInspectionReport>) => void;
    applicationData: ApplicationStatus;
}

const RetailInspectionFormStep1: FC<InspectionBlockProps> = ({ onNext, applicationData }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitData, setSubmitData] = useState<Partial<FertilizerRetailInspectionReport> | undefined>(undefined);

    const isRenewal = applicationData.application?.applicationForm?.type === Type.RENEWAL;
    const addressDetails = (applicationData.verificationData as FertilizersInspectionReport)?.address;
    const saleData = applicationData?.verificationData?.saleInspectionDetails as RetailInspectionReportData;
    const formData = applicationData.application?.formData as FertilizersRetailFormData;
    const storageAddress = isRenewal ? (applicationData.application?.renewalData as FertilizersRetailRenewalApplication)?.renewalFormData?.praposedData?.storageAddress : (applicationData.application?.formData as FertilizersRetailFormData)?.storageAddress;
    const findId = applicationData.application?.existingLicenseId;
    const applicant = applicationData.applicant;
    const renewalData = (applicationData.application?.renewalData as FertilizersRetailRenewalApplication)?.renewalFormData;

    const [licenseData, setLicenseData] = useState<Form | undefined>();
    const { id } = useParams<{ id: string }>();

    useEffect(() => {
        const fetchData = async () => {
            try {
                if (findId) {
                    const license = await findLicenseFormById(findId);
                    setLicenseData(license); // Update state
                }
            } catch (err) {
                console.error(err);
            }
        };
        fetchData();
    }, [id, findId]);

    const form = useForm<FertilizerRetailInspectionReport>({
        resolver: zodResolver(fertilizerRetailInspectionReportSchema1),
        mode: 'all',
        defaultValues: {
            firmName:
            renewalData?.praposedData?.businessDetails?.nameOfConcern ||
            renewalData?.exsistingData?.businessDetails?.nameOfConcern ||
            formData?.businessDetails?.nameOfConcern,
            licenseNumber: licenseData?.number ? licenseData?.number : 'N/A',
            validity: licenseData?.validity ? formattedDate(licenseData?.validity) : 'N/A',
            address: {
                doorNo: addressDetails ? addressDetails.doorNo : '',
                district: addressDetails ? addressDetails.district : '',
                subDivision: addressDetails ? addressDetails.subDivision : '',
                mmc: addressDetails ? addressDetails.mmc : '',
                vtc: addressDetails ? addressDetails.vtc : '',
                state: addressDetails ? addressDetails.state : IndianStates.ANDHRA_PRADESH,
                location: addressDetails ? addressDetails.location : '',
                pinCode: addressDetails ? addressDetails.pinCode : '',
                coordinates: addressDetails ? addressDetails.coordinates : '',
            },
            storageAddress: storageAddress ?? [] as Address[],
            saleInspectionDetails: {
                isDisplayedFAndA2Certificate: saleData?.isDisplayedFAndA2Certificate || undefined,
                isDealerExhibitedPrice: saleData?.isDealerExhibitedPrice || undefined,
                isGodownSuitable: saleData?.isGodownSuitable || undefined,
                isNonStandardStocksAvailable: saleData?.isNonStandardStocksAvailable || undefined,
                weightBag: saleData?.weightBag || undefined,
                isDealerIssuingFormM: saleData?.isDealerIssuingFormM || undefined,
                isBillBookCertified: saleData?.isBillBookCertified || undefined,
                isBillsPurchaseSigned: saleData?.isBillsPurchaseSigned || undefined,
                isDealerMaintainStoksInFormN: saleData?.isDealerMaintainStoksInFormN || undefined,
                isStocksUpdated: saleData?.isStocksUpdated || undefined,
                isStocksMaintainedGradeWise: saleData?.isStocksMaintainedGradeWise || undefined,
                isDealerStockRegister: saleData?.isDealerStockRegister || undefined,
                isStockRegisterCertified: saleData?.isStockRegisterCertified || undefined,
            },
        },
    });

    const { control, reset, formState: { isValid }, watch } = form;

    const mockApplicationData = {
        verificationData: {
            firmName:
            renewalData?.praposedData?.businessDetails?.nameOfConcern ||
            renewalData?.exsistingData?.businessDetails?.nameOfConcern ||
            formData?.businessDetails?.nameOfConcern,
            licenseNumber: licenseData?.number ? licenseData?.number : 'N/A',
            validity: licenseData?.validity ? formattedDate(licenseData?.validity) : 'N/A',
            address: {
                doorNo: addressDetails ? addressDetails.doorNo : '',
                district: addressDetails ? addressDetails.district : '',
                subDivision: addressDetails ? addressDetails.subDivision : '',
                mmc: addressDetails ? addressDetails.mmc : '',
                vtc: addressDetails ? addressDetails.vtc : '',
                state: addressDetails ? addressDetails.state : IndianStates.ANDHRA_PRADESH,
                location: addressDetails ? addressDetails.location : '',
                pinCode: addressDetails ? addressDetails.pinCode : '',
                coordinates: addressDetails ? addressDetails.coordinates : '',
            },
            storageAddress: storageAddress ?? [] as Address[],
            saleInspectionDetails: {
                isDisplayedFAndA2Certificate: saleData?.isDisplayedFAndA2Certificate,
                isDealerExhibitedPrice: saleData?.isDealerExhibitedPrice,
                isGodownSuitable: saleData?.isGodownSuitable,
                isNonStandardStocksAvailable: saleData?.isNonStandardStocksAvailable,
                weightBag: saleData?.weightBag,
                isDealerIssuingFormM: saleData?.isDealerIssuingFormM,
                isBillBookCertified: saleData?.isBillBookCertified,
                isBillsPurchaseSigned: saleData?.isBillsPurchaseSigned,
                isDealerMaintainStoksInFormN: saleData?.isDealerMaintainStoksInFormN,
                isStocksUpdated: saleData?.isStocksUpdated,
                isStocksMaintainedGradeWise: saleData?.isStocksMaintainedGradeWise,
                isDealerStockRegister: saleData?.isDealerStockRegister,
                isStockRegisterCertified: saleData?.isStockRegisterCertified,
            },
        },
    };
    useEffect(() => {
        console.log('mockApplicationData', mockApplicationData);
        reset(mockApplicationData.verificationData);
    }, [applicationData, licenseData, reset]);

    const watchedWeightBag = watch('saleInspectionDetails.weightBag') || [];

    const lastWeightBagIndex = watchedWeightBag.length - 1;
    const lastWeightBagEntry = watchedWeightBag[lastWeightBagIndex] || {};

    const isLastWeightBagEntryValid =
        lastWeightBagEntry.avgWeight?.trim() &&
        lastWeightBagEntry.nameOfWeightBag?.trim();

    const onSubmit = (data: Partial<FertilizerRetailInspectionReport>) => {
        console.log('data', data)
        if (applicationData.application?.applicationForm?.type === Type.NEW) {
            setSubmitData(data);
            setIsModalOpen(true);
        } else {
            onNext(data);
        }
    };

    const cancelRenewalDialoge = () => {
        setIsModalOpen(false);
    };

    const confirmOk = () => {
        setIsModalOpen(false);
        if (submitData) {
            onNext(submitData);
        }
    };
    
    const onerror = (error: unknown) => {
        console.log('error', error);
    };

    return (
        <div className="h-auto mb-16 gap-x-4">
            <ConfirmDialog
                open={isModalOpen}
                onOpenChange={setIsModalOpen}
                onConfirm={confirmOk}
                onCancel={cancelRenewalDialoge}
                message={`Once submitted, you cannot make any changes to the report`}
                confirmText="Confirm"
                cancelText="Cancel"
            />
            <FormProvider {...form}>
                <form onSubmit={form.handleSubmit(onSubmit, onerror)}>
                    <Text className="text-[#000000] text-lg font-semibold mb-2">Firm Details</Text>
                    <div className="grid grid-cols-3 gap-x-2 gap-y-2 py-2">
                        <OlmsFormInput
                            control={form.control}
                            name="firmName"
                            label="Firm Name"
                            placeholder="Firm Name"
                            disable
                        />
                        <OlmsFormInput
                            control={form.control}
                            name="licenseNumber"
                            label="License Number"
                            placeholder="License Number"
                            disable
                        />
                        <OlmsFormInput
                            control={form.control}
                            name="validity"
                            label="validity"
                            placeholder="validity"
                            disable
                        />
                    </div>

                    <Text className="text-[#000000] text-lg font-semibold mb-2 mt-4">Sale Address</Text>
                    <div className="mb-10 bg-white rounded-[10px] p-6">
                        <AddressComponents control={control} namePrefix='address' isGeolocation isState disable />
                    </div>
                    <div className="bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
                        <Text className="font-semibold text-md text-black text-left">Godown Address</Text>
                        <DynamicArrayInput
                            form={form}
                            name="storageAddress"
                            defaultValue={{
                                doorNo: '',
                                location: '',
                                vtc: '',
                                mmc: '',
                                district: '',
                                pinCode: '',
                                coordinates: '',
                            }}
                            title="Godown address"
                            isIcon="storage"
                        >
                            {(index: number) => (
                                <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                                    <div className="flex justify-between items-center mb-4">
                                        <Text className="font-semibold text-md text-black text-left">
                                           Godown {index + 1}
                                        </Text>
                                    </div>
                                    <AddressComponents
                                        control={control}
                                        namePrefix={`storageAddress.${index}`}
                                        isGeolocation={true}
                                        disable
                                    />
                                </div>
                            )}
                        </DynamicArrayInput>
                    </div>
                    <div className="bg-white rounded-[10px] p-6 grid grid-cols-1 gap-y-4">
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.isDisplayedFAndA2Certificate`}
                            question="1. Whether Dealer displayed License copy (Form A2)?"
                        />
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.isDealerExhibitedPrice`}
                            question="2. Whether Dealer exhibited price & stock board?"
                        />

                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.isGodownSuitable`}
                            question="3. Is the godown suitable for fertilisers storage?"
                        />
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.isNonStandardStocksAvailable`}
                            question="4. Furnish information regarding Non standard stocks available if any?"
                        />
                        <div className="mt-4">
                            <Text className="text-[#000000] text-lg font-semibold mb-2">
                                5. Check under weight bags if any (verify randomly and enter the weight of bags)
                            </Text>
                            <div className="rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke">
                                <DynamicArrayInput
                                    form={form}
                                    name={`saleInspectionDetails.weightBag`}
                                    defaultValue={{
                                        nameOfWeightBag: '',
                                        avgWeight: '',
                                    }}
                                    addButton={<span className="text-white">+ Add bag</span>}
                                    title={'Weight Bag'}
                                    disable={!isLastWeightBagEntryValid}
                                >
                                    {(index: number) => (
                                        <div>
                                            <Text className="text-[#000000] text-lg font-semibold mb-4">
                                                Weight bag {index + 1}
                                            </Text>
                                            <div className="mt-4 w-full p-6 bg-olms-white-smoke gap-x-8 grid grid-cols-2">
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.weightBag.${index}.nameOfWeightBag`}
                                                    label="Name of the weight bag"
                                                    placeholder="Name of the weight bag"
                                                />
                                                <OlmsFormInput
                                                    control={control}
                                                    name={`saleInspectionDetails.weightBag.${index}.avgWeight`}
                                                    label="Weight of Bags"
                                                    placeholder="Average weight"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </DynamicArrayInput>
                            </div>
                        </div>
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.isDealerIssuingFormM`}
                            question="6. Is the dealer issuing invoice in Form “M”?"
                        />
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.isBillBookCertified`}
                            question="7. Is the bill book certified?"
                        />
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.isBillsPurchaseSigned`}
                            question="8. Are the bills contains purchaser signature?"
                        />
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.isDealerMaintainStoksInFormN`}
                            question="9. Is the dealer maintaining stocks in Form N?"
                        />
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.isStocksUpdated`}
                            question="10. Are the stocks updated as on date?"
                        />
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.isStocksMaintainedGradeWise`}
                            question="11. Are the stocks are maintained grade wise, company wise in the Stock Register?"
                        />
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.isDealerStockRegister`}
                            question="12. Is the dealer entering source and invoice number in Stock Register?"
                        />
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.isStockRegisterCertified`}
                            question="13. Did the Stock Register certified?"
                        />
                    </div>
                    <div className="flex flex-row items-center justify-end">
                        <Button
                            type="submit"
                            className="mt-7 h-14 w-48 rounded-md bg-olms-linear-gradient px-4 py-4 text-xl text-white hover:opacity-90 focus:outline-none"
                            style={{ backgroundColor: isValid ? '#4BBA5C' : '#D9534F' }}
                        >
                            <span className="flex-grow text-center">Next</span>
                            <ChevronRight style={{ width: '30px', height: '30px' }} />
                        </Button>
                    </div>
                </form>
            </FormProvider>
        </div>
    );
};

export default RetailInspectionFormStep1;