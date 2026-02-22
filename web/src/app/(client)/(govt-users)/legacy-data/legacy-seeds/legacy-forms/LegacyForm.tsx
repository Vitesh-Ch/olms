import { useEffect, useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/typography';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsDatePicker } from '@/components/olmsDatePicker';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { LegacyNotifiedKinds } from './LegacyNotifiedKinds';
import LegacyResponsiblePerson from './LegacyResponsiblePerson';
import LegacyAddressComponent from '../../LegacyAddressComponent';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { useFileHandlers } from '@/components/utils/file-handlers';
import {
    LegacyBothSchema,
    LegacyNonNotifiedSchema,
    LegacyNotifiedSchema,
    legacyFormSchema,
} from '@/sharedvalidation/admin-staff-legacy-schemas';
import { LegacySeedsType } from '../../legacy-interfaces';
import { SeedsStateNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData';
import { SeedsStateNonNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData';
import { SeedsStateBothFormData } from '@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface';
import { Document, Upload } from '@/sharedinterfaces/document/document.interface';
import { LegacySeedsDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { Person } from '@/sharedinterfaces/person/person.interface';
import { Kind } from '@/sharedinterfaces/additionalInterfaces/notifiedKind.interface';
import { NonNotifiedVarieties } from '@/sharedinterfaces/additionalInterfaces/nonNotifiedVarieties.interface';
import { Level } from '@/sharedutilities/enum/level';
import { Category } from '@/sharedutilities/enum/category';
import { SubCategory } from '@/sharedutilities/enum/type';
import { v4 as uuidv4 } from 'uuid';
import { getStaffJurisdictionsByStaffId } from '@/actions/staff/staffDesignation';
import { Role } from '@/sharedinterfaces/auth/role.interface';
import { DatePickerViews } from '@/components/DatePicker';
import { encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import OlmsAadhaarField from '@/components/aadhaarNumberField';

export function LegacyForm({
    onNext,
    selectedType,
    category,
    subCategory,
    applicationData,
    isDisabled,
    isIcon = '',
    isApproved = '',
}: {
    onNext: (data: LegacySeedsType) => void;
    selectedType: string;
    category: Category;
    subCategory?: SubCategory;
    isDisabled?: boolean;
    applicationData: LegacySeedsDetails;
    isIcon?: string;
    isApproved?: string;
}) {
    const { data: session } = useSession();
    const privileges = session?.user.privileges;
    const [fileName, setFileName] = useState('');
    const [jurisdiction, setJurisdiction] = useState<any>(null);
    const router = useRouter();

    // Fetch jurisdiction data
    useEffect(() => {
        if (session?.user?.id) {
            const fetchJurisdiction = async () => {
                try {
                    const data = await getStaffJurisdictionsByStaffId(session.user.id);
                    console.log('data jusrisdiction', data);
                    setJurisdiction(data);
                } catch (error) {
                    console.error('Error fetching jurisdiction:', error);
                }
            };
            fetchJurisdiction();
        }
    }, [session?.user?.id]);

    const getValidationSchema = (selectedType: string) => {
        if (selectedType === 'notified') return LegacyNotifiedSchema;
        if (selectedType === 'non-notified') return LegacyNonNotifiedSchema;
        if (selectedType === 'both') return LegacyBothSchema;
        return legacyFormSchema;
    };

    const validationSchema = getValidationSchema(selectedType);
    const form = useForm<Partial<LegacySeedsType>>({
        resolver: zodResolver(validationSchema),
        mode: 'all',
        defaultValues: {
            licenseLevel: selectedType === 'district' ? Level.DISTRICT : Level.STATE,
            licenseCategory: category,
            licenseType: subCategory,
            firmName: '',
            licenseNumber: '',
            dateOfLicenseIssue: undefined,
            dateOfValidity: undefined,
            phoneNumber: '',
            emailID: '',
            aadharNumber: '',
            applicantFullName: '',
            applicantPostalAddress: {
                doorNo: '',
                location: '',
                district: '',
                mmc: '',
                subDivision: '',
                vtc: '',
                pinCode: '',
                state: '',
                isOutsideAp: false,
            },
            saleAddress: {
                doorNo: '',
                location: '',
                district: '',
                mmc: '',
                subDivision: '',
                vtc: '',
                pinCode: '',
                state: '',
                isOutsideAp: false,
            },
            storageAddresses: [
                {
                    doorNo: '',
                    location: '',
                    district: '',
                    subDivision: '',
                    mmc: '',
                    vtc: '',
                    pinCode: '',
                    state: '',
                    isOutsideAp: false,
                },
            ],
            ...(selectedType !== 'district' && {
                processingAddresses: (
                    applicationData.licenseData as
                        | SeedsStateNotifiedFormData
                        | SeedsStateNonNotifiedFormData
                        | SeedsStateBothFormData
                )?.processingAddresses?.length
                    ? (
                          applicationData.licenseData as
                              | SeedsStateNotifiedFormData
                              | SeedsStateNonNotifiedFormData
                              | SeedsStateBothFormData
                      ).processingAddresses
                    : [],
            }),
            responsiblePersons: [] as Person[],
            ...(selectedType === 'both' || selectedType === 'notified' ? { notifiedKinds: [] as Kind[] } : {}),
            ...(selectedType === 'both' || selectedType === 'non-notified'
                ? { nonNotifiedVarieties: [] as NonNotifiedVarieties[] }
                : {}),
            documentUpload: {} as Document,
        },
    });

    useEffect(() => {
        if (applicationData && applicationData.licenseData) {
            const licenseData = applicationData.licenseData as
                | SeedsStateNotifiedFormData
                | SeedsStateNonNotifiedFormData
                | SeedsStateBothFormData;

            form.reset({
                licenseLevel: selectedType === 'district' ? Level.DISTRICT : Level.STATE,
                licenseType: subCategory || applicationData.subCategory,
                firmName: licenseData?.firmDetails?.firmName || '',
                licenseNumber: applicationData?.licenseNumber || '',
                dateOfLicenseIssue: applicationData.dateOfLicenseIssue || undefined,
                dateOfValidity: applicationData.dateOfValidity || undefined,
                phoneNumber: licenseData?.applicantDetails.mobileNumber || '',
                emailID: licenseData?.applicantDetails.emailID || '',
                aadharNumber: licenseData?.applicantDetails.aadharNumber || '',
                applicantFullName: licenseData?.applicantDetails.fullName || '',
                applicantPostalAddress: licenseData.postalAddress || {
                    doorNo: '',
                    location: '',
                    district: '',
                    mmc: '',
                    vtc: '',
                    pinCode: '',
                    state: '',
                    isOutsideAp: false,
                },
                saleAddress: {
                    doorNo: licenseData.saleAddress?.doorNo || '',
                    location: licenseData.saleAddress?.location || '',
                    district: jurisdiction?.districtCode || licenseData.saleAddress?.district || '',
                    mmc: jurisdiction?.mandalCode || licenseData.saleAddress?.mmc || '',
                    subDivision: jurisdiction?.divisionCode || licenseData.saleAddress?.subDivision || '',
                    vtc: licenseData.saleAddress?.vtc || '',
                    pinCode: licenseData.saleAddress?.pinCode || '',
                    state: licenseData.saleAddress?.state || '',
                    isOutsideAp: licenseData.saleAddress?.isOutsideAp || false,
                },
                storageAddresses: licenseData.storageAddresses || [
                    {
                        doorNo: '',
                        location: '',
                        district: '',
                        mmc: '',
                        vtc: '',
                        pinCode: '',
                        state: '',
                        isOutsideAp: false,
                    },
                ],
                ...(selectedType !== 'district' && {
                    processingAddresses: licenseData.processingAddresses?.length
                        ? licenseData.processingAddresses
                        : [
                              {
                                  doorNo: '',
                                  location: '',
                                  vtc: '',
                                  mmc: '',
                                  district: '',
                                  pinCode: '',
                                  coordinates: '',
                              },
                          ],
                }),
                responsiblePersons: licenseData.responsiblePersons || [],
                ...(selectedType === 'both' || selectedType === 'notified'
                    ? {
                          notifiedKinds: (licenseData as SeedsStateBothFormData | SeedsStateNotifiedFormData).notifiedKinds || [],
                      }
                    : []),
                ...(selectedType === 'both' || selectedType === 'non-notified'
                    ? {
                          nonNotifiedVarieties:
                              (licenseData as SeedsStateBothFormData | SeedsStateNonNotifiedFormData).nonNotifiedVarieties || [],
                      }
                    : []),
                documentUpload: applicationData.documentUpload || {},
            });
        }
    }, [applicationData, form, selectedType, jurisdiction]);

    const { watch } = form;
    const storageAddresses = watch('storageAddresses') || [];
    const processingAddresses = selectedType !== 'district' ? watch('processingAddresses' as const) || [] : [];
    const lastStorageIndex = storageAddresses.length - 1;
    const lastStorageEntry = storageAddresses[lastStorageIndex] || {};
    const isLastStorageEntryValid =
        lastStorageEntry.subDivision?.trim() &&
        lastStorageEntry.location?.trim() &&
        lastStorageEntry.vtc?.trim() &&
        lastStorageEntry.mmc?.trim() &&
        lastStorageEntry.district?.trim() &&
        lastStorageEntry.pinCode?.length === 6;

    const lastProcessingIndex = processingAddresses.length - 1;
    const lastProcessingEntry = processingAddresses[lastProcessingIndex] || {};
    const isLastProcessingEntryValid =
        lastProcessingEntry.district?.trim() &&
        lastProcessingEntry.subDivision?.trim() &&
        lastProcessingEntry.location?.trim() &&
        lastProcessingEntry.subDivision?.trim() &&
        lastProcessingEntry.vtc?.trim() &&
        lastProcessingEntry.mmc?.trim() &&
        lastProcessingEntry.pinCode?.length === 6;

    const onSubmit = async (data: LegacySeedsType) => {
        if (data?.aadharNumber) {
            data.aadharNumber = encryptAadhaar(data?.aadharNumber) ?? '';
        }
        onNext(data);
    };
    const { handleLegacyFileUpload, handleStaffFileRemove } = useFileHandlers();
    const handleFileUploadWrapper = async (files: Upload) => {
        const uploadedDoc = await handleLegacyFileUpload(files, 'documentUpload', uuidv4());
        if (uploadedDoc) {
            form.clearErrors('documentUpload');
            form.setValue('documentUpload', uploadedDoc);
        }
    };

    const handleRemoveWrapper = async (docUrl: string) => {
        await handleStaffFileRemove(form, 'documentUpload', docUrl);
        form.setValue('documentUpload', {} as Document);
    };

    const handleBack = () => {
        router.push(`/legacy-data`);
    };
    const docURL = form.watch('documentUpload');
    useEffect(() => {
        if (!docURL) return;
        setFileName(docURL.url);
    }, [docURL]);

    const onError = (errors: unknown) => {
        console.log('errors im lagacy', errors);
    };

    return (
        <div>
            <div className="flex items-center space-x-2">
                <ArrowLeft className="w-6 h-6 cursor-pointer text-[#0B5F72] hover:text-[#008F83]" onClick={() => handleBack()} />
                <Text className="text-left font-semibold text-sm leading-[48px] tracking-[0px] text-[#0B5F72] opacity-100">
                    Back
                </Text>
            </div>
            <div className="flex flex-row content-center items-center justify-between mb-4">
                <Text className="text-xl font-semibold text-olms-primary-dark-blue">
                    {selectedType === 'district' ? 'Legacy data entry form district' : 'Legacy data entry form state'}
                </Text>
            </div>
            <div className="bg-white p-4 shadow rounded-[8px]">
                <FormProvider {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit, onError)}>
                        <div className="mb-16 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
                            <OlmsFormInput
                                control={form.control}
                                name="licenseLevel"
                                label="License Type"
                                placeholder="License Type"
                                disable={true}
                            />
                            {selectedType !== 'district' && (
                                <OlmsFormInput
                                    control={form.control}
                                    name="licenseType"
                                    label="License Category"
                                    placeholder="License Category"
                                    disable={true}
                                />
                            )}
                            <OlmsFormInput
                                control={form.control}
                                name="firmName"
                                label="Firm Name"
                                placeholder="Firm Name"
                                disable={isDisabled}
                            />
                            <OlmsFormInput
                                control={form.control}
                                name="licenseNumber"
                                label="License Number"
                                placeholder="License Number"
                                disable={isDisabled}
                            />
                            <DatePickerViews
                                control={form.control}
                                name="dateOfLicenseIssue"
                                label="License Issued"
                                placeHolder="License Issued"
                                hideFutureDates={true}
                                views={['year', 'month', 'day']}
                                disabled={isDisabled}
                            />
                            <DatePickerViews
                                control={form.control}
                                name="dateOfValidity"
                                label="License Validity"
                                placeHolder="License Validity"
                                views={['year', 'month', 'day']}
                                disabled={isDisabled}
                            />
                            <OlmsFormInput
                                control={form.control}
                                name="applicantFullName"
                                label="Applicant Full Name (Partner/Proprietor/MD/Karta)"
                                placeholder="Applicant Full Name (Partner/Proprietor/MD/Karta)"
                                disable={isDisabled}
                            />
                            <OlmsFormInput
                                control={form.control}
                                name="phoneNumber"
                                label="Phone Number"
                                placeholder="Phone Number"
                                maxLength={10}
                                disable={isDisabled}
                            />
                            <OlmsFormInput
                                control={form.control}
                                name="emailID"
                                label="Enter Email Id"
                                placeholder="Enter Email Id"
                                disable={isDisabled}
                            />
                            <OlmsAadhaarField form={form} name="aadharNumber" />
                        </div>

                        <Text className="text-olms-primary-dark-blue text-2xl font-semibold mt-7">
                            Applicant Postal Address <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <div className="h-auto bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-16 p-6">
                            <LegacyAddressComponent
                                namePrefix="applicantPostalAddress"
                                control={form.control}
                                disable={isDisabled}
                                isState={true}
                                isTextFields={true}
                            />
                        </div>

                        <Text className="text-olms-primary-dark-blue text-2xl font-semibold mt-7">
                            Place of Business <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <div className="h-auto bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-16 p-6">
                            <Text className="font-semibold text-md text-black text-left mb-4">Place of sale</Text>
                            <LegacyAddressComponent
                                namePrefix="saleAddress"
                                control={form.control}
                                isTextFields={false}
                                disable={isDisabled}
                                jurisdictionData={jurisdiction}
                                isState={false}
                                // disableJurisdictionFields={
                                //   session?.user?.role === Role.STAFF ? true : false
                                // }
                            />
                        </div>

                        <div className="bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
                            <Text className="font-semibold text-md text-black text-left">Place of storage</Text>
                            <DynamicArrayInput
                                form={form}
                                name="storageAddresses"
                                defaultValue={{
                                    subDivision: '',
                                    location: '',
                                    vtc: '',
                                    mmc: '',
                                    district: '',
                                    pinCode: '',
                                }}
                                addButton={<span className="text-white">+ Add storage address</span>}
                                title="Storage address"
                                disable={!isLastStorageEntryValid || isDisabled}
                                isIcon={isIcon}
                            >
                                {(index: number) => (
                                    <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                                        <Text className="font-semibold text-md text-black text-left mb-4">
                                            Storage address {index + 1}
                                        </Text>
                                        <LegacyAddressComponent
                                            control={form.control}
                                            namePrefix={`storageAddresses.${index}`}
                                            isTextFields={false}
                                            isState={false}
                                            disable={isDisabled}
                                        />
                                    </div>
                                )}
                            </DynamicArrayInput>
                        </div>
                        {selectedType !== 'district' && (
                            <div className="bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-6 p-6">
                                <Text className="font-semibold text-md text-black text-left">Place of processing & packing</Text>
                                <DynamicArrayInput
                                    form={form}
                                    name="processingAddresses"
                                    defaultValue={{
                                        location: '',
                                        vtc: '',
                                        mmc: '',
                                        district: '',
                                        pinCode: '',
                                        subDivision: '',
                                    }}
                                    addButton={<span className="text-white">+ Add processing address</span>}
                                    disable={!isLastProcessingEntryValid || isDisabled}
                                    title="Processing address"
                                    isIcon={isIcon}
                                >
                                    {(index: number) => (
                                        <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                                            <Text className="font-semibold text-md text-black text-left mb-4">
                                                Processing address {index + 1}
                                            </Text>
                                            <LegacyAddressComponent
                                                control={form.control}
                                                isState={false}
                                                namePrefix={`processingAddresses.${index}`}
                                                isTextFields={false}
                                                disable={isDisabled}
                                            />
                                        </div>
                                    )}
                                </DynamicArrayInput>
                            </div>
                        )}

                        <div>
                            <Text className="text-olms-primary-dark-blue text-2xl font-semibold mt-7">
                                Responsible person for legal matters details <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <LegacyResponsiblePerson
                                name={'responsiblePersons.0'}
                                control={form.control}
                                isDisabled={isDisabled}
                            />

                            <Text className="text-olms-primary-dark-blue text-2xl font-semibold mt-7">
                                Responsible person for day to day activities details{' '}
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <LegacyResponsiblePerson
                                name={'responsiblePersons.1'}
                                control={form.control}
                                isDisabled={isDisabled}
                            />
                        </div>

                        <div>
                            {(selectedType === 'both' || selectedType === 'notified') && (
                                <div>
                                    <Text className="text-olms-primary-dark-blue text-2xl font-semibold mt-7 mb-4">
                                        Details of Notified Kind or Varieties of Seeds to be Handled{' '}
                                        <span className="text-olms-secondary-red">*</span>
                                    </Text>
                                    <LegacyNotifiedKinds
                                        isDisabled={isDisabled}
                                        namePrefix="notifiedKinds"
                                        form={form}
                                        isUpperCase={true}
                                        isIcon={isIcon}
                                    />
                                </div>
                            )}
                            {(selectedType === 'both' || selectedType === 'non-notified') && (
                                <div>
                                    <Text className="text-olms-primary-dark-blue text-2xl font-semibold mt-7 mb-4">
                                        Details of Non-Notified Kind or Varieties of Seeds to be Handled{' '}
                                        <span className="text-olms-secondary-red">*</span>
                                    </Text>
                                    <LegacyNotifiedKinds
                                        namePrefix="nonNotifiedVarieties"
                                        form={form}
                                        isDisabled={isDisabled}
                                        isUpperCase={true}
                                        isIcon={isIcon}
                                    />
                                </div>
                            )}
                        </div>
                        <div>
                            {' '}
                            <p className="text-md font-semibold mt-6 text-center">
                                <span className="font-bold">Note :</span>The Seed Legacy data entered as per the licence issued by
                                concerned authority without any deviations
                            </p>
                        </div>

                        <div className="mt-6 grid grid-cols-3 justify-center items-center">
                            <div></div>
                            <>
                                <OlmsDocsUpload
                                    isPDFAllowed={true}
                                    isDisabled={isDisabled}
                                    control={form.control}
                                    name="documentUpload"
                                    label="documentUpload"
                                    onFileUpload={(files: Upload) => {
                                        handleFileUploadWrapper(files);
                                    }}
                                    onRemove={(doc: string) => handleRemoveWrapper(doc)}
                                    subLabel="Upload FormB/FormC and connected annexures along with amendment annexures existing till now."
                                    viewURL={fileName}
                                    isView={true}
                                />
                            </>
                        </div>

                        <div className="grid grid-cols-3 items-center justify-center w-full">
                            <div></div>
                            <div className="flex items-center justify-center">
                                <Button
                                    type="submit"
                                    className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                                    style={{
                                        background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                                    }}
                                    disabled={isDisabled}
                                >
                                    {isApproved ? 'Approve' : 'Submit'}
                                </Button>
                            </div>
                            <div></div>
                        </div>
                    </form>
                </FormProvider>
            </div>
        </div>
    );
}
