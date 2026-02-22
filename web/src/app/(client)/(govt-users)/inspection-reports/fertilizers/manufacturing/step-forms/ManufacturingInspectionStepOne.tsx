import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/typography';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronRight, MapPin } from 'lucide-react';
import { useEffect, FC, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import {
    FandA2InspectionReportData,
    FertilizerFandA2InspectionReport,
} from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { FertilizersInspectionReport, FertillizersRenewalApplicationType } from '@/sharedinterfaces/seeds/seedsTypes';
import { OptionsBlock } from '../../../shared/QuestionBlock';
import { fertilizerManufacturingReportSchema1 } from '@/sharedvalidation/insepection-reports-schema';
import AddressComponents from '@/components/addressFields';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { Document, Upload } from '@/sharedinterfaces/document/document.interface';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizersManufacturingFLicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { OlmsFormInput } from '@/components/olmsInputField';
import { Form } from '@/sharedinterfaces/license/myLicense.interface';
import { useParams } from 'next/navigation';
import { findLicenseFormById } from '@/actions/applicant/myLicense';
import { DatePickerViews } from '@/components/DatePicker';
import { Address } from '@/sharedinterfaces/address/address.interface';
import GeoLocation from '@/components/geolocations';
import { SubCategory, Type } from '@/sharedutilities/enum/type';
import { ConfirmDialog } from '@/components/shared/models/ConfirmDialog';
import { FertilizerManufacturingFLicenseRenewalApplication } from '@/sharedinterfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';
import { ManufacturingA2LicenseRenewalApplication } from '@/sharedinterfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import { LegacyDocUpload } from '@/app/(client)/(govt-users)/legacy-data/legacy-fertilizers/legacyDocUpload';
import { formattedDate } from '@/components/utils/helpers';
import { IndianStates } from '@/sharedutilities/enum/states';

interface InspectionBlockProps {
    onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
    applicationData: ApplicationStatus;
}

const ManufacturingInspcectionStepOne: FC<InspectionBlockProps> = ({ onNext, applicationData }) => {
    const addressDetails = (applicationData.verificationData as FertilizersInspectionReport)?.address;
    const A2FstorageAddress = (applicationData.application?.formData as any)?.storageAddress;
    const a2FormData = applicationData.application?.formData as FertilizersManufacturingA2LicenseFormData;
    const fFormData = applicationData.application?.formData as FertilizersManufacturingFLicenseFormData;
    const saleData = applicationData?.verificationData?.saleInspectionDetails as FandA2InspectionReportData;
    const renewalStorageData = (applicationData.application?.renewalData as FertillizersRenewalApplicationType)?.renewalFormData
        ?.praposedData?.storageAddress;

    const [licenseData, setLicenseData] = useState<Form | undefined>();
    const [isOpenMap, setIsOpenMap] = useState(false);
    const [geoCoordinates, setGeoCoordinates] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [submitData, setSubmitData] = useState<Partial<FertilizerFandA2InspectionReport> | undefined>(undefined);
    let manufacturingFirmName = '';

    if (
        applicationData?.application?.renewalData &&
        (applicationData?.application?.renewalData as unknown as FertilizerManufacturingFLicenseRenewalApplication)
            ?.renewalFormData?.praposedData?.manufacturingUnitName
    ) {
        manufacturingFirmName =
            (applicationData?.application?.renewalData as unknown as FertilizerManufacturingFLicenseRenewalApplication)
                ?.renewalFormData?.praposedData?.manufacturingUnitName ?? '';
    } else if (
        applicationData?.application?.renewalData &&
        (applicationData?.application?.renewalData as unknown as ManufacturingA2LicenseRenewalApplication)?.renewalFormData
            ?.praposedData?.businessDetails?.nameOfConcern
    ) {
        manufacturingFirmName =
            (applicationData?.application?.renewalData as unknown as ManufacturingA2LicenseRenewalApplication)
                ?.renewalFormData?.praposedData?.businessDetails?.nameOfConcern ?? '';
    } else {
        manufacturingFirmName = fFormData?.firmName ?? fFormData?.firmDetails?.firmName ?? '';
    }

    const { id } = useParams<{ id: string }>();

    useEffect(() => {
        console.log('applicationData', applicationData);
        const fetchData = async () => {
            try {
                if (applicationData.application?.existingLicenseId) {
                    const license = await findLicenseFormById(applicationData.application?.existingLicenseId);
                    setLicenseData(license);
                }
            } catch (err) {
                console.error(err);
            }
        };
        fetchData();
    }, [id, applicationData]);

    const form = useForm<FertilizerFandA2InspectionReport>({
        resolver: zodResolver(fertilizerManufacturingReportSchema1),
        mode: 'all',
        defaultValues: {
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
            storageAddress:
                applicationData.application?.applicationForm?.type === Type.RENEWAL && renewalStorageData
                    ? renewalStorageData
                    : (A2FstorageAddress ?? ([] as Address[])),
            manufacturingFirmName:
                manufacturingFirmName !== '' ? manufacturingFirmName : (a2FormData?.businessDetails?.nameOfConcern ?? ''),
            manufacturingLicenseNumber: licenseData?.number || 'N/A',
            validity: licenseData?.validity ? formattedDate(licenseData?.validity) : 'N/A',
            marketingLicenseNumber:
                (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.marketingLicenseNumber || '',
            marketingValidity:
                (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.marketingValidity || undefined,
            saleInspectionDetails: {
                siteLocation: saleData?.siteLocation,
                isDisplayedFAndA2Certificate: saleData?.isDisplayedFAndA2Certificate,
                isFirmGrades: saleData?.isFirmGrades,
                isListOfProducts: saleData?.isListOfProducts,
                isDetailsRawMaterial: saleData?.isDetailsRawMaterial,
                externalPhoto: saleData?.externalPhoto,
                internalPhoto: saleData?.internalPhoto,
                isManufacturerLabAnalysisRegister: saleData?.isManufacturerLabAnalysisRegister,
                isRawMaterialRegister: saleData?.isRawMaterialRegister,
                isManufacturerGoodsRegister: saleData?.isManufacturerGoodsRegister,
                isManufacturerDispatchRegister: saleData?.isManufacturerDispatchRegister,
                isManufacturerStockRegister: saleData?.isManufacturerStockRegister,
            },
        },
    });

    const {
        control,
        formState: { isValid },
        clearErrors,
        setValue,
        reset,
        watch,
    } = form;

    const mockApplicationData = {
        verificationData: {
            manufacturingFirmName:
                manufacturingFirmName !== '' ? manufacturingFirmName : (a2FormData?.businessDetails?.nameOfConcern ?? ''),
            manufacturingLicenseNumber: licenseData?.number || 'N/A',
            validity: licenseData?.validity ? formattedDate(licenseData?.validity) : 'N/A',
            marketingLicenseNumber:
                (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.marketingLicenseNumber || '',
            marketingValidity:
                (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.marketingValidity || undefined,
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
            storageAddress:
                applicationData.application?.applicationForm?.type === Type.RENEWAL && renewalStorageData
                    ? renewalStorageData
                    : (A2FstorageAddress ?? ([] as Address[])),
            saleInspectionDetails: {
                siteLocation: saleData?.siteLocation,
                isDisplayedFAndA2Certificate: saleData?.isDisplayedFAndA2Certificate,
                isFirmGrades: saleData?.isFirmGrades,
                isListOfProducts: saleData?.isListOfProducts,
                isDetailsRawMaterial: saleData?.isDetailsRawMaterial,
                externalPhoto: saleData?.externalPhoto,
                internalPhoto: saleData?.internalPhoto,
                isManufacturerLabAnalysisRegister: saleData?.isManufacturerLabAnalysisRegister,
                isRawMaterialRegister: saleData?.isRawMaterialRegister,
                isManufacturerGoodsRegister: saleData?.isManufacturerGoodsRegister,
                isManufacturerDispatchRegister: saleData?.isManufacturerDispatchRegister,
                isManufacturerStockRegister: saleData?.isManufacturerStockRegister,
            },
        },
    };

    useEffect(() => {
        if (licenseData) {
            form.reset({
                ...form.getValues(),
                manufacturingLicenseNumber: licenseData?.number || 'N/A',
                validity: licenseData?.validity || 'N/A',
            });
        }
    }, [licenseData, form]);

    const { handleFileUpload, handleFileRemove } = useFileHandlers();

    useEffect(() => {
        reset(mockApplicationData.verificationData);
    }, [applicationData, licenseData, reset]);

    const onSubmit = (data: Partial<FertilizerFandA2InspectionReport>) => {
        console.log('data', data)
        if (applicationData.application?.applicationForm?.type === Type.NEW) {
            setSubmitData(data);
            setIsModalOpen(true);
        } else {
            onNext(data);
        }
    };

    const handleFileUploadWrapper = async (files: Upload, label: 'externalPhoto' | 'internalPhoto') => {
        const uploadedDoc = await handleFileUpload(files, label, id);
        if (uploadedDoc) {
            clearErrors(`saleInspectionDetails.${label}`);
            setValue(`saleInspectionDetails.${label}`, uploadedDoc, { shouldValidate: true });
        }
    };

    const handleRemoveWrapper = async (docUrl: string, label: 'externalPhoto' | 'internalPhoto') => {
        await handleFileRemove(form, `saleInspectionDetails.${label}`, docUrl, id, applicationData, true);
        setValue(`saleInspectionDetails.${label}`, { url: '' } as Document);
    };

    const handleCoordinates = () => {
        setIsOpenMap(true);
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
        const coordinateValue = watch(`saleInspectionDetails.siteLocation`);
        setGeoCoordinates(coordinateValue);
    }, [watch(`saleInspectionDetails.siteLocation`)]);

    const cancelRenewalDialoge = () => {
        setIsModalOpen(false);
    };

    const confirmOk = () => {
        setIsModalOpen(false);
        if (submitData) {
            onNext(submitData);
        }
    };

    return (
        <FormProvider {...form}>
            <ConfirmDialog
                open={isModalOpen}
                onOpenChange={setIsModalOpen}
                onConfirm={confirmOk}
                onCancel={cancelRenewalDialoge}
                message={`Once submitted, you cannot make any changes to the report`}
                confirmText="Confirm"
                cancelText="Cancel"
            />

            <div>
                <Text className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
                    Inspection form for {applicationData.application?.referenceNo}{' '}
                    <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>

            <div className="space-y-4">
                <OlmsFormInput
                    control={control}
                    name={`manufacturingFirmName`}
                    label="Manufacturing Firm Name"
                    placeholder="Manufacturing Firm Name"
                    disable={true}
                />
                <OlmsFormInput
                    control={control}
                    name="manufacturingLicenseNumber"
                    label="Manufacturing License Number"
                    placeholder="Manufacturing License Number"
                    disable={true}
                />
                <OlmsFormInput control={control} name="validity" label="Validity" placeholder="Validity" disable={true} />
                {applicationData.application?.applicationForm?.type !== Type.NEW && (
                    <>
                        <OlmsFormInput
                            control={control}
                            name="marketingLicenseNumber"
                            label="Marketing License Number"
                            placeholder="Marketing License Number"
                        />
                        <DatePickerViews
                            control={control}
                            name="marketingValidity"
                            label="Marketing License Validity"
                            placeHolder="Marketing License Validity"
                            views={['day', 'month', 'year']}
                        />
                    </>
                )}
            </div>

            <Text className="text-[#000000] text-lg font-semibold mb-2 mt-4">Manufacturing Address</Text>
            <div className="mb-10 bg-white rounded-[10px] p-6">
                <AddressComponents control={control} namePrefix="address" isGeolocation disable />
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
                                <Text className="font-semibold text-md text-black text-left">Godown {index + 1}</Text>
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

            <form onSubmit={form.handleSubmit(onSubmit)}>
                <OptionsBlock
                    control={control}
                    name="saleInspectionDetails.isDisplayedFAndA2Certificate"
                    question="1. Whether displayed Form “F” “A2” and other certificates?"
                />

                <OptionsBlock
                    control={control}
                    name="saleInspectionDetails.isFirmGrades"
                    question="2. Is the firm manufacturing Fertiliser Grades as per license issued?"
                />

                <OptionsBlock
                    control={control}
                    name="saleInspectionDetails.isListOfProducts"
                    question="3. List of products manufacturing in the unit?"
                />

                <OptionsBlock
                    control={control}
                    name="saleInspectionDetails.isDetailsRawMaterial"
                    question="4. Details of raw material purchased and source?"
                />

                <div>
                    <Text className="text-2xl font-semibold text-olms-black mt-5 mb-2">
                        5. Upload manufacturing unit external photo
                        <span className="text-olms-secondary-red"> *</span>
                    </Text>
                </div>

                <LegacyDocUpload
                    isFertilizers={true}
                    isPDFAllowed={false}
                    control={control}
                    name={`saleInspectionDetails.externalPhoto`}
                    label="externalPhoto"
                    onFileUpload={(files: Upload) => {
                        handleFileUploadWrapper(files, 'externalPhoto');
                    }}
                    onRemove={(doc: string) => handleRemoveWrapper(doc, 'externalPhoto')}
                    subLabel="Upload manufacturing unit external photo"
                />

                <div>
                    <Text className="text-2xl font-semibold text-olms-black mt-5 mb-2">
                        Upload manufacturing unit internal photo
                        <span className="text-olms-secondary-red"> *</span>
                    </Text>
                </div>

                <LegacyDocUpload
                    isFertilizers={true}
                    isPDFAllowed={false}
                    control={control}
                    name={`saleInspectionDetails.internalPhoto`}
                    label="internalPhoto"
                    onFileUpload={(files: Upload) => {
                        handleFileUploadWrapper(files, 'internalPhoto');
                    }}
                    onRemove={(doc: string) => handleRemoveWrapper(doc, 'internalPhoto')}
                    subLabel="Upload manufacturing unit internal photo"
                />

                <OptionsBlock
                    control={control}
                    name="saleInspectionDetails.isRawMaterialRegister"
                    question="6. Is the Manufacturer maintaining raw Material Register?"
                />

                <OptionsBlock
                    control={control}
                    name="saleInspectionDetails.isManufacturerGoodsRegister"
                    question="7. Is the manufacturer maintaining Finished Goods Register?"
                />

                <OptionsBlock
                    control={control}
                    name="saleInspectionDetails.isManufacturerLabAnalysisRegister"
                    question="8. Is the Manufacturer maintaining Lab Analysis Register?"
                />

                <OptionsBlock
                    control={control}
                    name="saleInspectionDetails.isManufacturerDispatchRegister"
                    question="9. Is the Manufacturer maintaining Dispatch Register? "
                />

                <OptionsBlock
                    control={control}
                    name="saleInspectionDetails.isManufacturerStockRegister"
                    question="10. Is the Manufacturer maintaining Stock Register in Form N? "
                />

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
    );
};

export default ManufacturingInspcectionStepOne;
