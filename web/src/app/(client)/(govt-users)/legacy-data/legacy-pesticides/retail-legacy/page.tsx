'use client';
import { useForm, FormProvider, FieldValues } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { retailLegacySchema } from '@/sharedvalidation/legacy-schema';
import { LegacyPesticidesDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { Text } from '@/components/ui/typography';
import { OlmsFormInput } from '@/components/olmsInputField';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import LegacyAddressComponent from '../../LegacyAddressComponent';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { useParams, useRouter } from 'next/navigation';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { SalePointTypes } from '@/components/utils/dropdown-options';
import { v4 as uuidv4 } from 'uuid';
import { DatePickerViews } from '@/components/DatePicker';
import axios from 'axios'; // Assuming axios is used for API calls
import { getStaffJurisdictionsByStaffId } from '@/actions/staff/staffDesignation';
import { useSession } from 'next-auth/react';
import { ArrowLeft } from 'lucide-react';
import { useLoading } from '@/hooks/use-loading';
import Card from '@mui/material/Card';
import { InsecticideFormData } from '@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface';
import OlmsAadhaarField from '@/components/aadhaarNumberField';
import { encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { LegacyStatus } from '@/sharedinterfaces/staff/staff.interface';
import { useShowSuccessToast } from '@/components/shared/toasts';
import { useApiErrorHandler } from '@/components/utils/error-handles';

export default function RetailLegacy1({
    onNext,
    legacyApplication,
    isDisabled,
    onSave,
}: {
    onNext: (data: LegacyPesticidesDetails, isSaved?: boolean) => void;
    legacyApplication: LegacyPesticidesDetails;
    isDisabled: boolean;
    onSave: (value: boolean) => void;
}) {
    const form = useForm({
        mode: 'all',
        resolver: zodResolver(retailLegacySchema),
    });
    const { handleLegacyFileUpload, handleStaffFileRemove } = useFileHandlers();
    const { control, watch, setValue } = form;
    const { id } = useParams();
    const ID = id ?? uuidv4();
    const { data: session } = useSession();
    const [isPremisesFilled, setIsPremisesFilled] = useState(false);

    const userId = session?.user?.id;
    const privileges = session?.user.privileges;
    const { showSuccessToast } = useShowSuccessToast();
    const handleApiError = useApiErrorHandler();

    const router = useRouter();
    const { showLoading, hideLoading } = useLoading();
    const [fileName, setFileName] = useState('');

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

            if (response) {
                setJurisdictionData(response);
            }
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
        const personData = (legacyApplication?.licenseData as InsecticideFormData)?.insecticideResponsiblePerson;

        // Set default sale point address using jurisdiction data or fallback
        const salePointAddress = {
            location: (legacyApplication.licenseData as InsecticideFormData)?.salePointAddress?.address?.location || '',
            district:
                jurisdictionData?.districtCode ||
                (legacyApplication.licenseData as InsecticideFormData)?.salePointAddress?.address?.district ||
                '',
            subDivision:
                jurisdictionData?.divisionCode ||
                (legacyApplication.licenseData as InsecticideFormData)?.salePointAddress?.address?.subDivision ||
                '',
            mmc:
                jurisdictionData?.mandalCode ||
                (legacyApplication.licenseData as InsecticideFormData)?.salePointAddress?.address?.mmc ||
                '',
            vtc: (legacyApplication.licenseData as InsecticideFormData)?.salePointAddress?.address?.vtc || '',
            pinCode: (legacyApplication.licenseData as InsecticideFormData)?.salePointAddress?.address?.pinCode || '',
        };

        form.reset({
            ...form.getValues(),
            licenseNumber: legacyApplication.licenseNumber,
            dateOfLicenseIssue: legacyApplication.dateOfLicenseIssue || undefined,
            documentUpload: legacyApplication?.documentUpload ?? ({} as Document),
            licenseType: legacyApplication.category,
            status: 'COMPLETED',
            licenseData: {
                ...form.getValues('licenseData'),
                applicantDetails: {
                    ...form.getValues('licenseData')?.applicantDetails,
                    fullName: legacyApplication?.licenseData?.applicantDetails?.fullName || '',
                    aadharNumber: legacyApplication?.licenseData?.applicantDetails?.aadharNumber || '',
                    mobileNumber: legacyApplication?.licenseData?.applicantDetails?.mobileNumber || '',
                    emailID: legacyApplication?.licenseData?.applicantDetails?.emailID || '',
                    panNumber: legacyApplication?.licenseData?.applicantDetails?.panNumber || '',
                    gstNumber: legacyApplication?.licenseData?.applicantDetails?.gstNumber || '',
                    designation: legacyApplication?.licenseData?.applicantDetails?.designation || '',
                },
                insecticideFirmDetails: {
                    ...form.getValues('licenseData')?.insecticideFirmDetails,
                    firmName: (legacyApplication.licenseData as InsecticideFormData)?.insecticideFirmDetails?.firmName,
                },
                applicantAddress: {
                    ...form.getValues('licenseData')?.applicantAddress,
                    location: legacyApplication?.licenseData?.applicantAddress?.location || '',
                    district: legacyApplication?.licenseData?.applicantAddress?.district || '',
                    subDivision: legacyApplication?.licenseData?.applicantAddress?.subDivision || '',
                    mmc: legacyApplication?.licenseData?.applicantAddress?.mmc || '',
                    vtc: legacyApplication?.licenseData?.applicantAddress?.vtc || '',
                    pinCode: legacyApplication?.licenseData?.applicantAddress?.pinCode || '',
                },
                salePointAddress: {
                    ...form.getValues('licenseData')?.salePointAddress,
                    salePointType: (legacyApplication.licenseData as InsecticideFormData)?.salePointAddress?.salePointType || '',
                    address: salePointAddress, // Set sale point address with API data
                },
                godownAddress:
                    (legacyApplication?.licenseData as InsecticideFormData)?.godownAddress?.length > 0
                        ? (legacyApplication?.licenseData as InsecticideFormData)?.godownAddress
                        : [
                              {
                                  address: {} as Address,
                                  isAddressInResidentialArea: undefined,
                                  isFoodArticalsStored: undefined,
                              },
                          ],
                insecticideResponsiblePerson:
                    personData && personData.length > 0
                        ? personData
                        : [
                              {
                                  responsiblePerson: {
                                      name: '',
                                      fatherName: '',
                                      age: '',
                                      designation: '',
                                      qualification: '',
                                      presentAddress: '',
                                      permanentAddress: '',
                                  },
                              },
                          ],
            },
        });
    }, [legacyApplication.licenseData, form]);

    const pesticideWatch = watch('licenseData.pesticides') || [];
    const pesticideIndex = pesticideWatch.length - 1;

    const godownAddressWatch = watch('licenseData.godownAddress') || [];
    const godownAddressIndex = godownAddressWatch.length - 1;
    const godownAddressEntry = godownAddressWatch[godownAddressIndex] || {};
    const isGodownAddressEntryValid =
        !!godownAddressEntry.address?.location &&
        !!godownAddressEntry.address?.district &&
        !!godownAddressEntry.address?.subDivision &&
        !!godownAddressEntry.address?.mmc &&
        !!godownAddressEntry.address?.vtc &&
        !!godownAddressEntry.address?.pinCode &&
        !!godownAddressEntry.godDownType &&
        godownAddressEntry.isAddressInResidentialArea !== undefined &&
        godownAddressEntry.isFoodArticalsStored !== undefined;

    const personWatch = watch('licenseData.insecticideResponsiblePerson') || [];
    const personIndex = personWatch.length - 1;
    const personEntry = personWatch[personIndex] || {};
    const isPersonEntryValid: boolean =
        !!personEntry.responsiblePerson?.name?.trim() &&
        !!personEntry.responsiblePerson?.fatherName?.trim() &&
        !!personEntry.responsiblePerson?.age?.trim() &&
        !!personEntry.responsiblePerson?.designation?.trim() &&
        !!personEntry.responsiblePerson?.qualification?.trim() &&
        personEntry.responsiblePerson?.aadharNumber?.length === 12 &&
        !!personEntry.responsiblePerson?.mobileNumber?.trim() &&
        !!personEntry.responsiblePerson?.presentAddress?.trim() &&
        !!personEntry.responsiblePerson?.permanentAddress?.trim();

    const onSubmit = async (data: FieldValues) => {
        if (data?.licenseData?.applicantDetails?.aadharNumber) {
            data.licenseData.applicantDetails.aadharNumber =
                encryptAadhaar(data.licenseData?.applicantDetails?.aadharNumber) ?? '';
        }
        if (data.licenseData?.insecticideResponsiblePerson) {
            data.licenseData?.insecticideResponsiblePerson.map((x) => {
                if (x.responsiblePerson?.aadharNumber) {
                    x.responsiblePerson.aadharNumber = encryptAadhaar(x.responsiblePerson?.aadharNumber) ?? '';
                }
            });
        }
        onNext(data as LegacyPesticidesDetails, false); // Explicitly pass isSaved as false for submit
    };

    const handleSave = async () => {
        const data = form.getValues();
        data.status = LegacyStatus.PENDING;
        if (data?.licenseData?.applicantDetails?.aadharNumber) {
            data.licenseData.applicantDetails.aadharNumber =
                encryptAadhaar(data.licenseData?.applicantDetails?.aadharNumber) ?? '';
        }
        if (data.licenseData?.insecticideResponsiblePerson) {
            data.licenseData?.insecticideResponsiblePerson.map((x) => {
                if (x.responsiblePerson?.aadharNumber) {
                    x.responsiblePerson.aadharNumber = encryptAadhaar(x.responsiblePerson?.aadharNumber) ?? '';
                }
            });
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
            const id = Array.isArray(ID) ? ID[0] : ID;
            const uploadedDoc = await handleLegacyFileUpload(files, fieldName, id.toString());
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
                        <span className="text-xl font-semibold text-[#0B5F72]">Insecticide license Legacy data </span>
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
                                name="licenseData.insecticideFirmDetails.firmName"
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
                                placeholder="Desgination (Optional)"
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
                                name="licenseData.applicantDetails.gstNumber"
                                label="GST Number"
                                placeholder="Enter GST Number"
                                maxLength={15}
                            />
                            <OlmsFormInput
                                control={form.control}
                                name="licenseData.applicantDetails.panNumber"
                                label="PAN Number"
                                placeholder="PAN Number"
                                maxLength={10}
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
                                label={'Date of Issue'}
                                placeHolder="Date of Issue"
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
                        <div className="grid grid-cols-3 gap-x-12 gap-y-7 mt-6 mb-4">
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
                            disable={isDisabled}
                            isState={false}
                            jurisdictionData={jurisdictionData}
                            // disableJurisdictionFields={true}
                        />

                        <Text className="text-xl font-semibold text-olms-primary-dark-blue mt-4">
                            Godown Address(es) details
                            <span className="text-olms-secondary-red">*</span>
                        </Text>

                        <div className="border-2 border-[#C1C1C1] rounded-lg p-3 w-full bg-[#F4F4F4] mt-4">
                            <DynamicArrayInput
                                form={form}
                                name="licenseData.godownAddress"
                                defaultValue={{
                                    address: {
                                        district: '',
                                        doorNo: '',
                                        location: '',
                                        mmc: '',
                                        vtc: '',
                                        pincode: '',
                                    },
                                    godDownType: '',
                                    isAddressInResidentialArea: undefined,
                                    isFoodArticalsStored: undefined,
                                }}
                                addButton={<span className="text-white">+ Add Godown</span>}
                                disable={!isGodownAddressEntryValid}
                                title="Godown"
                            >
                                {(index: number) => (
                                    <div className="p-3 w-full mt-4">
                                        <Text className="text-md font-semibold text-olms-primary-black mb-2">
                                            Godown {index + 1}
                                        </Text>

                                        <div className="grid grid-cols-3 gap-x-12 gap-y-7 mt-6 mb-4">
                                            <OlmsDropdownField
                                                control={control}
                                                name={`licenseData.godownAddress.${index}.godDownType`}
                                                label="Type of Godown"
                                                items={SalePointTypes}
                                                placeholder="Type of Godown"
                                            />
                                        </div>

                                        <LegacyAddressComponent
                                            namePrefix={`licenseData.godownAddress.${index}.address`}
                                            control={form.control}
                                        />

                                        <Text className="text-sm text-olms-primary-clack mt-4 mb-4">
                                            Whether any of above premises is situated in residential area{' '}
                                            <span className="text-olms-secondary-red">*</span>
                                        </Text>
                                        <OlmsRadioField
                                            control={form.control}
                                            name={`licenseData.godownAddress.${index}.isAddressInResidentialArea`}
                                            options={[
                                                { label: 'Yes', value: true },
                                                { label: 'No', value: false },
                                            ]}
                                        />
                                        <Text className="text-sm text-olms-primary-clack mt-4 mb-4">
                                            Whether food articles are also stored in any of the above premises{' '}
                                            <span className="text-olms-secondary-red">*</span>
                                        </Text>
                                        <OlmsRadioField
                                            control={form.control}
                                            name={`licenseData.godownAddress.${index}.isFoodArticalsStored`}
                                            options={[
                                                { label: 'Yes', value: true },
                                                { label: 'No', value: false },
                                            ]}
                                        />
                                    </div>
                                )}
                            </DynamicArrayInput>
                        </div>

                        <Text className="text-xl font-semibold text-olms-primary-dark-blue mt-6">
                            Details of the Responsible/Technical Person engaged/Proprietor
                            <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <Text className="text-sm font-semibold text-olms-primary-black mt-2">
                            The said Insecticide(s) shall be Sell, Stock or Exhibit For Sale or Distribute Insecticides under the
                            supervision of the following Technical Person engaged/Proprietor himself.
                        </Text>

                        <div className="border-2 border-[#C1C1C1] rounded-lg p-3 w-full bg-[#F4F4F4] mt-4">
                            <DynamicArrayInput
                                form={form}
                                name="licenseData.insecticideResponsiblePerson"
                                defaultValue={{
                                    name: '',
                                    fatherName: '',
                                    age: '',
                                    designation: '',
                                    qualification: '',
                                    presentAddress: '',
                                    permanentAddress: '',
                                    mobileNumber: '',
                                    aadhaarNumber: '',
                                }}
                                addButton={<span className="text-white">+ Add person</span>}
                                disable={!isPersonEntryValid}
                                title="Person"
                            >
                                {(index: number) => (
                                    <div className="p-3 w-full mt-4">
                                        <Text className="text-md font-semibold text-olms-primary-black mb-2">
                                            Responsible person {index + 1}
                                        </Text>
                                        <div className="mb-3 mt-4 grid grid-cols-3 gap-x-12 gap-y-7">
                                            <OlmsFormInput
                                                control={form.control}
                                                name={`licenseData.insecticideResponsiblePerson.${index}.responsiblePerson.name`}
                                                label="Name of the Person"
                                                placeholder="Name of the Person"
                                            />
                                            <OlmsFormInput
                                                control={form.control}
                                                name={`licenseData.insecticideResponsiblePerson.${index}.responsiblePerson.fatherName`}
                                                label="Father Name"
                                                placeholder="Father Name"
                                            />
                                            <OlmsFormInput
                                                control={form.control}
                                                name={`licenseData.insecticideResponsiblePerson.${index}.responsiblePerson.age`}
                                                label="Age"
                                                placeholder="Age"
                                                type="number"
                                            />
                                            <OlmsFormInput
                                                control={form.control}
                                                name={`licenseData.insecticideResponsiblePerson.${index}.responsiblePerson.designation`}
                                                label="Designation"
                                                placeholder="Designation"
                                            />
                                            <OlmsFormInput
                                                control={form.control}
                                                name={`licenseData.insecticideResponsiblePerson.${index}.responsiblePerson.qualification`}
                                                label="Qualification"
                                                placeholder="Qualification"
                                            />
                                            <OlmsFormInput
                                                control={form.control}
                                                name={`licenseData.insecticideResponsiblePerson.${index}.responsiblePerson.presentAddress`}
                                                label="Present address"
                                                placeholder="Present address"
                                            />
                                            <OlmsFormInput
                                                control={form.control}
                                                name={`licenseData.insecticideResponsiblePerson.${index}.responsiblePerson.permanentAddress`}
                                                label="Permanent address"
                                                placeholder="Permanent address"
                                            />
                                            <OlmsFormInput
                                                control={form.control}
                                                name={`licenseData.insecticideResponsiblePerson.${index}.responsiblePerson.mobileNumber`}
                                                label="Phone Number"
                                                placeholder="Phone Number"
                                                maxLength={10}
                                            />
                                            <OlmsAadhaarField
                                                form={form}
                                                name={`licenseData.insecticideResponsiblePerson.${index}.responsiblePerson.aadharNumber`}
                                            />
                                        </div>
                                    </div>
                                )}
                            </DynamicArrayInput>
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
                        <div className="flex justify-end mb-2 gap-10 items-center w-full">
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
