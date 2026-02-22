'use client';

import { FC, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronRight, MapPin } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import {
    wholesaleInspectionStep1Schema,
} from '@/sharedvalidation/insepection-reports-schema';
import {
    FertilizerWholesaleInspectionReport,
    WholesaleInspectionReportData,
} from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { FertilizersInspectionReport } from '@/sharedinterfaces/seeds/seedsTypes';
import AddressComponents from '@/components/addressFields';
import { OptionsBlock } from '../../shared/QuestionBlock';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';
import { z } from 'zod';
import { FertilizersWholesaleFormData } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { OlmsFormInput } from '@/components/olmsInputField';
import { findLicenseFormById } from '@/actions/applicant/myLicense'
import { useParams } from 'next/navigation';
import { Form } from '@/sharedinterfaces/license/myLicense.interface'
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { Address } from "@/sharedinterfaces/address/address.interface";
import GeoLocation from '@/components/geolocations';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';
import { FertilizersWholesaleRenewalApplication } from "@/sharedinterfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface";
import { Type } from "@/sharedutilities/enum/type";
import { formattedDate } from '@/components/utils/helpers';
import { IndianStates } from '@/sharedutilities/enum/states';
///Users/anish/Desktop/OLMS/olms/web/src/actions/applicant/myLicense.ts
interface InspectionBlockProps {
    onNext: (data: Partial<FertilizerWholesaleInspectionReport>) => void;
    applicationData: ApplicationStatus;
}

const WholeSaleInspectionStepone: FC<InspectionBlockProps> = ({ onNext, applicationData }) => {

    const isRenewal = applicationData.application?.applicationForm?.type === Type.RENEWAL;
    const { id } = useParams<{ id: string }>();
    const addressDetails = (applicationData.verificationData as FertilizersInspectionReport)?.address;
    const wholesaleData = applicationData.application?.formData as FertilizersWholesaleFormData;
    const storageAddress = isRenewal ? (applicationData.application?.renewalData as FertilizersWholesaleRenewalApplication)?.renewalFormData?.praposedData?.storageAddress : (applicationData.application?.formData as FertilizersWholesaleFormData)?.storageAddress;
    const [licenseData, setLicenseData] = useState<Form | undefined>();
    const findId = applicationData.application?.existingLicenseId;
    const [isEncloseDetails, setIsEncloseDetails] = useState<boolean>(false);
    const [isOpenMap, setIsOpenMap] = useState(false);
    const [geoCoordinates, setGeoCoordinates] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const validationSchema = z.object({
        saleInspectionDetails: wholesaleInspectionStep1Schema(isEncloseDetails),
    });
    const [submitData, setSubmitData] = useState<Partial<FertilizerWholesaleInspectionReport> | undefined>(undefined)

    useEffect(() => {
        const fetchData = async () => {
            console.log('id', id)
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
    }, [id, applicationData]);

    const form = useForm<FertilizerWholesaleInspectionReport>({
        resolver: zodResolver(validationSchema),
        mode: 'all',
        defaultValues: {
            wholesaleFirmName: wholesaleData?.businessDetails?.nameOfConcern,
            existingLicenseType: licenseData?.number ? licenseData?.number : 'N/A',
            existingValidity: licenseData?.validity ? formattedDate(licenseData?.validity) : 'N/A',
            natureOfLicense: wholesaleData?.wholesaleLicenseType,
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
                isDisplayedLicenseCopy: undefined,
                isGodownSuitableForFertilizers: undefined,
                stockRegisterMaintainedDealer: undefined,
                businessFetilizersLicenseWithValidity: undefined,
                businessFertilizersNotifiedAuthority: undefined,
                isDealerInvoiceFormM: undefined,
                FormMLicenseNumber: undefined,
                encloseDetails: undefined,
                isDealerMaintainingFormN: undefined,
                isStocksUpdated: undefined,
                isStocksMaintainedGradeWise: undefined,
                dealerSourceAndInvoice: undefined,
                stocksRegisterCertified: undefined,
                notifiedAuthorityInstruction: '',
                siteLocation: '',
            },
        },
    });

    const { control, reset, watch, formState: { isValid },setValue } = form;

    const onSubmit = (data: Partial<FertilizerWholesaleInspectionReport>) => {
        console.log('submit', data);
    
        if (applicationData.application?.applicationForm?.type === "NEW") {
            setSubmitData(data);
            setIsModalOpen(true);
        } else {
            onNext(data);
        }
    };
    
    const onerror = (error: unknown) => {
        console.log('error', error);
    };
    const saleData = applicationData?.verificationData?.saleInspectionDetails as WholesaleInspectionReportData;
    const mockApplicationData = {
        verificationData: {
            wholesaleFirmName: wholesaleData?.businessDetails?.nameOfConcern,
            existingLicenseType: licenseData?.number ? licenseData?.number : 'N/A',
            existingValidity: licenseData?.validity ? formattedDate(licenseData.validity) : 'N/A',
            natureOfLicense: wholesaleData?.wholesaleLicenseType,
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
                isDisplayedLicenseCopy: saleData?.isDisplayedLicenseCopy,
                isGodownSuitableForFertilizers: saleData?.isGodownSuitableForFertilizers,
                stockRegisterMaintainedDealer: saleData?.stockRegisterMaintainedDealer,
                businessFetilizersLicenseWithValidity: saleData?.businessFetilizersLicenseWithValidity,
                businessFertilizersNotifiedAuthority: saleData?.businessFertilizersNotifiedAuthority,
                isDealerInvoiceFormM: saleData?.isDealerInvoiceFormM,
                FormMLicenseNumber: saleData?.FormMLicenseNumber,
                isDealerMaintainingFormN: saleData?.isDealerMaintainingFormN,
                isStocksUpdated: saleData?.isStocksUpdated,
                isStocksMaintainedGradeWise: saleData?.isStocksMaintainedGradeWise,
                dealerSourceAndInvoice: saleData?.dealerSourceAndInvoice,
                stocksRegisterCertified: saleData?.stocksRegisterCertified,
                encloseDetails: saleData?.encloseDetails,
                notifiedAuthorityInstruction: saleData?.notifiedAuthorityInstruction ?? '',
                siteLocation: saleData?.siteLocation,
            },
        },
    };
    const checkFormO = watch('saleInspectionDetails.businessFetilizersLicenseWithValidity');

    useEffect(() => {
        setIsEncloseDetails(checkFormO === false ? true : false);
    }, [checkFormO])

    useEffect(() => {
        reset(mockApplicationData.verificationData);
    }, [applicationData,licenseData, reset]);

    const handleCoordinates = () => {
        setIsOpenMap(true);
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
    const updateCoordinates = (coords: string | string[]) => {
        const coordinatesStr = Array.isArray(coords) ? coords.join(',') : coords;

        const formattedCoordinates = coordinatesStr
            .split(',')
            .map((coord) => parseFloat(coord).toFixed(6))
            .join(',  ');

        setValue(`saleInspectionDetails.siteLocation`, formattedCoordinates, { shouldValidate: true });
    };
    useEffect(() => {
        const coordinateValue = watch(`saleInspectionDetails.siteLocation`) as string;
        setGeoCoordinates(coordinateValue);
    }, [watch(`saleInspectionDetails.siteLocation`)]);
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
                            name="wholesaleFirmName"
                            label="Firm Name"
                            placeholder="Firm Name"
                            disable={true}
                        />
                        <OlmsFormInput
                            control={form.control}
                            name="existingLicenseType"
                            label="License Number"
                            placeholder="License Number"
                            disable={true}
                        />
                        <OlmsFormInput
                            control={form.control}
                            name="existingValidity"
                            label="validity"
                            placeholder="validity"
                            disable={true}
                        />
                        <OlmsFormInput
                            control={form.control}
                            name="natureOfLicense"
                            label="Nature of License"
                            placeholder="Nature of License"
                            disable={true}
                        />
                    </div>

                    <Text className="text-[#000000] text-lg font-semibold mb-2">Sale Address</Text>
                    <div className="mb-10 bg-white rounded-[10px] p-6">
                        <AddressComponents control={form.control} namePrefix="address" isGeolocation isState disable />
                    </div>
                    <div className="space-y-4 grid grid-cols-3">
                <OlmsFormInput
                    control={control}
                    name="saleInspectionDetails.siteLocation"
                    label="Inspection site location"
                    placeholder="Inspection site location"
                    icon={<MapPin className="w-5 h-5 text-gray-500" />}
                    onHandleClick={handleCoordinates}
                    readOnly={true}
                />
                <GeoLocation
                    isOpen={isOpenMap}
                    onClose={() => setIsOpenMap(false)}
                    onSelectCoordinates={updateCoordinates}
                    coordinates={geoCoordinates}
                />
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
                    <div className="mb-16 bg-white rounded-[10px] p-6 grid grid-cols-1 gap-y-8">
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.isDisplayedLicenseCopy`}
                            question="1. Whether Dealer displayed License copy (Form A2)?"
                        />
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.isGodownSuitableForFertilizers`}
                            question="2. Is the godown suitable for fertilisers storage?"
                        />
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.stockRegisterMaintainedDealer`}
                            question="3. Check stock registers maintained by the dealer?"
                        />
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.businessFetilizersLicenseWithValidity`}
                            question="4. Check all Form “O's” for which the dealer is carrying business of fertilizers are included in the License along with validity"
                        />

                        {checkFormO === false && (
                            <OlmsFormTextarea
                                control={control}
                                name={`saleInspectionDetails.encloseDetails`}
                                label="If no, enclose details"
                            />
                        )}
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.businessFertilizersNotifiedAuthority`}
                            question="5. Is the dealer is carrying business of fertilizers out of Notified Authority jurisdiction?"
                        />
                        <OlmsFormTextarea
                            control={form.control}
                            name={`saleInspectionDetails.notifiedAuthorityInstruction`}
                            label="Action Taken / Instructions Given"
                        />
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.isDealerInvoiceFormM`}
                            question="6. Is the dealer issuing invoice in Form “M”?"
                        />
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.FormMLicenseNumber`}
                            question="7. Is the Form “M” contains License Number?"
                        />
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.isDealerMaintainingFormN`}
                            question="8. Is the dealer maintaining Form N?"
                        />
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.isStocksUpdated`}
                            question="9. Are the stocks updated as on date?"
                        />
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.isStocksMaintainedGradeWise`}
                            question="10. Are the stocks are maintained grade wise, company wise in the Stock Register? "
                        />
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.dealerSourceAndInvoice`}
                            question="11. Is the dealer entering source and invoice number in Stock Register?"
                        />
                        <OptionsBlock
                            control={control}
                            name={`saleInspectionDetails.stocksRegisterCertified`}
                            question="12. Did the Stock Register certified?"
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

export default WholeSaleInspectionStepone;
