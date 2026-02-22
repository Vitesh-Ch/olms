'use client';
import { useForm, FormProvider, FieldValues } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { householdLegacySchema } from '@/sharedvalidation/legacy-schema';
import { LegacyPesticidesDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { Text } from '@/components/ui/typography';
import { OlmsFormInput } from '@/components/olmsInputField';

import LegacyAddressComponent from '../../LegacyAddressComponent';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { useParams, useRouter } from 'next/navigation';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { SalePointTypes } from '@/components/utils/dropdown-options';
import { v4 as uuidv4 } from 'uuid';
import { DatePickerViews } from '@/components/DatePicker';
import { useSession } from 'next-auth/react';
import { getStaffJurisdictionsByStaffId } from '@/actions/staff/staffDesignation';
import { ArrowLeft } from 'lucide-react';
import { useLoading } from '@/hooks/use-loading';
import Card from '@mui/material/Card';
import { NonFumigationFormData } from '@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import OlmsAadhaarField from '@/components/aadhaarNumberField';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';
import { encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { useShowSuccessToast } from '@/components/shared/toasts';
import { useApiErrorHandler } from '@/components/utils/error-handles';

export default function HouseHoldLegacy({
    onNext,
    legacyApplication,
    isDisabled,
    onSave,

}: {
    onNext: (data: LegacyPesticidesDetails, isSaved: boolean) => void;
    legacyApplication: LegacyPesticidesDetails;
    isDisabled: boolean;
    onSave: (value: boolean) => void;

}) {
    const form = useForm({
        mode: 'all',
        resolver: zodResolver(householdLegacySchema),
    });
    const { handleLegacyFileUpload, handleStaffFileRemove } = useFileHandlers();
    const { control, watch, setValue } = form;
    const { id } = useParams();
    const ID = id ?? uuidv4();
    const { data: session } = useSession();
    const userId = session?.user?.id || '';
    const privileges = session?.user.privileges;
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const [fileUrl, setFileUrl] = useState('');
    const [isPremisesFilled, setIsPremisesFilled] = useState(false);
    const { showLoading, hideLoading } = useLoading();
    const [fileName, setFileName] = useState('');
    const { showSuccessToast } = useShowSuccessToast();
    const handleApiError = useApiErrorHandler();

    // State to store jurisdiction data
    const [jurisdictionData, setJurisdictionData] = useState<any>(null);

    const premisesAddress = watch('licenseData.salePointAddress.address');
    const isAddressFilled = Boolean(
        premisesAddress?.location?.trim() &&
        premisesAddress?.district?.trim() &&
        premisesAddress?.subDivision?.trim() &&
        premisesAddress?.mmc?.trim() &&
        premisesAddress?.vtc?.trim() &&
        premisesAddress?.pinCode?.toString().trim()
    );

    // Function to fetch jurisdiction data from API
    const fetchJurisdictionData = async () => {
        try {
            if (!userId) {
                return; // Early return if userId is not available
            }

            showLoading();
            const response = await getStaffJurisdictionsByStaffId(userId);

            setJurisdictionData(response);
        } catch (error) {
            console.error('Error fetching jurisdiction data:', error);
        } finally {
            hideLoading();
        }
    };

    useEffect(() => {
        fetchJurisdictionData();
    }, [userId]);

    useEffect(() => {
        const licenseData = legacyApplication.licenseData;

        const pesticidesData = licenseData as NonFumigationFormData;

        const responsiblePersonList = (licenseData as NonFumigationFormData)?.responsiblePerson;
        const InsecticidesList = (licenseData as NonFumigationFormData)?.nonFumigationInsecticideDetails;

        // Set default sale point address using jurisdiction data or fallback

        const salePointAddress = {
            location: pesticidesData?.salePointAddress?.address?.location || '',
            district: pesticidesData?.salePointAddress?.address?.district || '',
            subDivision: pesticidesData?.salePointAddress?.address?.subDivision || '',
            mmc: pesticidesData?.salePointAddress?.address?.mmc || '',
            vtc: pesticidesData?.salePointAddress?.address?.vtc || '',
            pinCode: pesticidesData?.salePointAddress?.address?.pinCode || '',
        };

        form.reset({
            ...form.getValues(),
            dateOfLicenseIssue: legacyApplication.dateOfLicenseIssue || undefined,
            dateOfValidity: legacyApplication.dateOfValidity || undefined,
            documentUpload: legacyApplication?.documentUpload ?? ({} as Document),
            licenseNumber: legacyApplication.licenseNumber || '',
            status: 'COMPLETED',
            licenseData: {
                ...form.getValues('licenseData'),
                applicantDetails: {
                    ...form.getValues('licenseData')?.applicantDetails,
                    fullName: licenseData?.applicantDetails?.fullName || '',
                    aadharNumber: licenseData?.applicantDetails?.aadharNumber || '',
                    mobileNumber: licenseData?.applicantDetails?.mobileNumber || '',
                    emailID: licenseData?.applicantDetails?.emailID || '',
                    panNumber: licenseData?.applicantDetails?.panNumber || '',
                    gstNumber: licenseData?.applicantDetails?.gstNumber || '',
                    designation: licenseData?.applicantDetails?.designation || '',
                },
                nonFumigationFirmDetails: {
                    ...form.getValues('licenseData')?.nonFumigationFirmDetails,
                    firmName: pesticidesData?.nonFumigationFirmDetails?.firmName || '',
                },
                applicantAddress: {
                    ...form.getValues('licenseData')?.applicantAddress,
                    location: pesticidesData?.applicantAddress?.location || '',
                    district: pesticidesData?.applicantAddress?.district || '',
                    subDivision: pesticidesData?.applicantAddress?.subDivision || '',
                    mmc: pesticidesData?.applicantAddress?.mmc || '',
                    vtc: pesticidesData?.applicantAddress?.vtc || '',
                    pinCode: pesticidesData?.applicantAddress?.pinCode || '',
                },
                salePointAddress: {
                    ...form.getValues('licenseData')?.salePointAddress,
                    address: salePointAddress, // Set sale point address with API data
                    salePointType: pesticidesData?.salePointAddress?.salePointType || '',
                },
                householdInsecticideDetails:
                    InsecticidesList && InsecticidesList.length > 0
                        ? InsecticidesList
                        : [
                            {
                                nameOfInsecticide: '',
                                nameOfManufacturer: '',
                                EndorsementCertificate: '',
                                dateOfIssue: '',
                                dateOfValidity: '',
                                cibrcNumber: '',
                                pesticidesOption: '',
                                pesticidesCategory: '',
                            },
                        ],
                responsiblePerson: responsiblePersonList
                    ? responsiblePersonList
                    : {
                        nameOfPerson: '',
                        designation: '',
                        qualification: '',
                        mobileNumber: '',
                        aadharNumber: '',
                    },
            },
        });
    }, [legacyApplication.licenseData, form]);



    const onSubmit = async (data: Partial<LegacyPesticidesDetails>) => {
        if (data?.licenseData?.applicantDetails?.aadharNumber) {
            data.licenseData.applicantDetails.aadharNumber =
                encryptAadhaar(data.licenseData?.applicantDetails?.aadharNumber) ?? '';
        }
        const licenseData = data.licenseData as NonFumigationFormData | undefined;
        if (licenseData?.responsiblePerson?.aadharNumber) {
            licenseData.responsiblePerson.aadharNumber =
                encryptAadhaar(licenseData.responsiblePerson.aadharNumber) ?? '';
        }
        onNext(data as LegacyPesticidesDetails, false); // Pass isSaved as false for submit
    };

    const handleSave = async () => {
        const data = form.getValues();
        data.status = LegacyStatus.PENDING;
        if (data?.licenseData?.applicantDetails?.aadharNumber) {
            data.licenseData.applicantDetails.aadharNumber =
                encryptAadhaar(data.licenseData?.applicantDetails?.aadharNumber) ?? '';
        }
        if (data.licenseData?.responsiblePerson?.aadharNumber) {
            data.licenseData.responsiblePerson.aadharNumber =
                encryptAadhaar(data.licenseData.responsiblePerson.aadharNumber) ?? '';
        }
        const updatedData: LegacyPesticidesDetails = {
            ...legacyApplication,
            ...data,
        };
        try {
            onSave(true); // Set isSaved to true
            onNext(updatedData as LegacyPesticidesDetails, true); // Pass isSaved as true for save
            showSuccessToast('Saved');
        } catch (error) {
            handleApiError(error);
        }
    };

    const handleFileUploadWrapper = async (files: Upload, fieldName: 'documentUpload') => {
        if (ID) {
            const uploadedDoc = await handleLegacyFileUpload(files, fieldName, ID.toString());
            if (uploadedDoc) {
                form.clearErrors(fieldName);
                form.setValue(fieldName, uploadedDoc);
            }
        }
    };

    const handleRemoveWrapper = async (docUrl: string, fieldName: 'documentUpload') => {
        if (ID) {
            await handleStaffFileRemove(form, 'documentUpload', docUrl);
            form.setValue('documentUpload', {} as Document);
            form.trigger('documentUpload');
        }
    };

    const docURL = form.watch('documentUpload');
    useEffect(() => {
        setFileName(docURL?.url);
    }, [docURL]);

    return (
        <FormProvider {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <fieldset disabled={isDisabled} className="space-y-6">
                    <div className="flex items-center space-x-2 z-10">
                        <ArrowLeft
                            className="w-6 h-6 cursor-pointer text-[#0B5F72] hover:text-[#008F83]"
                            onClick={() => router.push(`/legacy-data`)}
                        />
                        <Text className="text-left font-semibold text-sm leading-[48px] tracking-[0px] text-[#0B5F72]">Back</Text>
                    </div>
                    <div className="p-4">
                        <span className="text-xl font-semibold text-[#0B5F72]">
                            Commercial Pest Control Operation Non-Fumigation (Household) Legacy data{' '}
                        </span>
                    </div>
                    <Card className="p-6 bg-white mb-6">
                        <div className="mb-6">
                            <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                                Applicant Details <span className="text-olms-secondary-red">*</span>
                            </Text>
                        </div>

                        <div className="mb-6 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
                            <OlmsFormInput
                                control={form.control}
                                name="licenseData.nonFumigationFirmDetails.firmName"
                                label="Firm Name"
                                placeholder="Firm Name"
                                maxLength={50}
                                disable={isDisabled}
                            />
                            <OlmsFormInput
                                control={form.control}
                                name="licenseData.applicantDetails.fullName"
                                label="Applicant Full Name"
                                placeholder="Applicant Full Name"
                                maxLength={35}
                            />
                            <OlmsFormInput
                                control={form.control}
                                name="licenseData.applicantDetails.designation"
                                label="Designation (Optional)"
                                placeholder="Designation (Optional)"
                                maxLength={35}
                            />
                            <OlmsFormInput
                                control={form.control}
                                name="licenseData.applicantDetails.emailID"
                                label="Email"
                                placeholder="Email"
                            />
                            <OlmsFormInput
                                control={form.control}
                                name="licenseData.applicantDetails.mobileNumber"
                                label="Phone Number"
                                placeholder="Phone Number"
                                maxLength={10}
                            />
                            <OlmsFormInput
                                control={form.control}
                                name="licenseData.applicantDetails.panNumber"
                                label="PAN Number"
                                placeholder="PAN Number"
                                maxLength={10}
                            />
                            <OlmsFormInput
                                control={form.control}
                                name="licenseData.applicantDetails.gstNumber"
                                label="GST Number"
                                placeholder="GST Number"
                                maxLength={15}
                            />
                            <OlmsAadhaarField form={form} name="licenseData.applicantDetails.aadharNumber" />

                            <OlmsFormInput
                                control={form.control}
                                name="licenseNumber"
                                label="License Number"
                                placeholder="License Number"
                            />
                            <DatePickerViews
                                control={form.control}
                                name="dateOfLicenseIssue"
                                label="Date of Issue"
                                placeHolder="Date of Issue"
                                views={['year', 'month', 'day']}
                            />
                            <DatePickerViews
                                control={form.control}
                                name="dateOfValidity"
                                label="Date of validity"
                                placeHolder="Date of validity"
                                views={['year', 'month', 'day']}
                            />
                        </div>

                        <div className="mb-6">
                            <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                                Applicant Address <span className="text-olms-secondary-red">*</span>
                            </Text>
                        </div>

                        <LegacyAddressComponent namePrefix="licenseData.applicantAddress" control={form.control} />

                        <div className="mb-6">
                            <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                                Sale point address details <span className="text-olms-secondary-red">*</span>
                            </Text>
                        </div>
                        <div className="grid grid-cols-3 gap-x-12 gap-y-7 mt-6 mb-6">
                            <OlmsDropdownField
                                control={control}
                                name="licenseData.salePointAddress.salePointType"
                                label="Type of sale point (own / lease)"
                                items={SalePointTypes}
                                placeholder="Type of sale point (own / lease)"
                            />
                        </div>
                        <LegacyAddressComponent
                            namePrefix="licenseData.salePointAddress.address"
                            control={form.control}
                            jurisdictionData={jurisdictionData}
                            disable={isDisabled}
                            isState={false}
                            isTextFields={false}
                        />

                        <Text className="text-xl font-semibold text-olms-primary-dark-blue mt-6">
                            Name(s) of the Responsible Person(s) for Day to Day Administration & Legal Matters
                            <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <div className="border-2 border-[#C1C1C1] rounded-lg p-3 w-full bg-[#F4F4F4] mt-4">
                            <div className="p-3 w-full mt-4">
                                <Text className="text-md font-semibold text-olms-primary-black mb-2">
                                    Responsible person details
                                </Text>
                                <div className="mb-3 mt-4 grid grid-cols-3 gap-x-12 gap-y-7">
                                    <OlmsFormInput
                                        control={form.control}
                                        name={`licenseData.responsiblePerson.nameOfPerson`}
                                        label="Name of the Person"
                                        placeholder="Name of the Person"
                                    />
                                    <OlmsFormInput
                                        control={form.control}
                                        name={`licenseData.responsiblePerson.designation`}
                                        label="Designation"
                                        placeholder="Designation"
                                    />
                                    <OlmsFormInput
                                        control={form.control}
                                        name={`licenseData.responsiblePerson.qualification`}
                                        label="Qualification"
                                        placeholder="Qualification"
                                    />
                                    <OlmsAadhaarField
                                        form={form}
                                        name={`licenseData.responsiblePerson.aadharNumber`}
                                    />

                                    <OlmsFormInput
                                        control={form.control}
                                        name={`licenseData.responsiblePerson.mobileNumber`}
                                        label="Phone Number"
                                        placeholder="Phone Number"
                                        maxLength={10}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 mt-6">
                            <OlmsDocsUpload
                                isPDFAllowed={true}
                                control={form.control}
                                name="documentUpload"
                                label="documentUpload"
                                onFileUpload={(files: Upload) => {
                                    handleFileUploadWrapper(files, 'documentUpload');
                                }}
                                onRemove={(doc: string) => handleRemoveWrapper(doc, 'documentUpload')}
                                subLabel="Upload license copy"
                                viewURL={fileName}
                                isView={true}
                            />
                        </div>
                        <div className="flex justify-end mb-2 items-center w-full gap-10">
                            <Button
                                type="button"
                                className={`w-40 h-10 bg-olms-linear-gradient text-white text-sm mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none border border-green-500`}
                                style={{
                                    background: 'linear-gradient(207deg, #ffffff 0%, #ffffff 100%)',
                                }}
                                onClick={() => handleSave()}
                            >
                                <span className="flex-grow text-center text-green-500">Save</span>
                            </Button>
                            <Button
                                type="submit"
                                className={`w-40 h-10 bg-olms-linear-gradient text-white text-sm mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none`}
                                style={{
                                    background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                                }}
                            >
                                <span className="flex-grow text-center">Submit</span>
                            </Button>
                        </div>
                    </Card>
                </fieldset>
            </form>
        </FormProvider>
    );
}
