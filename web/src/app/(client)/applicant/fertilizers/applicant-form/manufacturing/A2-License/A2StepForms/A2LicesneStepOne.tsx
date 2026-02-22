import { Button } from '@/components/ui/button';
import { Applicant } from '@/sharedinterfaces/applicant/Applicant.interface';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Text } from '@/components/ui/typography';
import { FormProvider, useForm } from 'react-hook-form';
import {
    ManufacturingA2LegacyMapping,
    ManufacturingA2Licence,
    ManufacturingWRLegacyMapping,
    RetailLicence,
} from '@/sharedinterfaces/checkList/fertilizers/manufacturingFLicence';
import { WholesaleLicence } from '@/sharedinterfaces/checkList/fertilizers/fertilizerswholesaleLicense';
import { License } from '@/sharedinterfaces/checkList/checkListType';
import { OlmsFormInput } from '@/components/olmsInputField';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { useParams } from 'next/navigation';
import AddressComponents from '@/components/addressFields';
import { ChevronRight } from 'lucide-react';
import Checklist from '@/app/(client)/applicant/seeds/applicant-form/step-forms/checkList';
import { FertilizerManufacturingA2LicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizersStepOneFormSchema } from '@/sharedvalidation/fertilizers-license-schemas';
import { FertilizersWholesaleApplication } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { FertilizersWholesaleFormData } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { FertilizerRetailApplication } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { FertilizersRetailFormData } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import OlmsAadhaarField from '@/components/aadhaarNumberField';
import { LegacyDocUpload } from '@/app/(client)/(govt-users)/legacy-data/legacy-fertilizers/legacyDocUpload';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';

export default function A2LicenseStepOne({
    onNext,
    applicationData,
    selectedType,
}: {
    onNext: (
        data: Partial<FertilizersManufacturingA2LicenseFormData | FertilizersWholesaleFormData | FertilizersRetailFormData>
    ) => void;
    applicationData:
        | FertilizerManufacturingA2LicenseApplication
        | FertilizersWholesaleApplication
        | FertilizerRetailApplication
        | LegacyFertilizerDetails;
    selectedType: string;
}) {
    const [isCheckListOpen, setIsCheckListOpen] = useState(false);
    const { handleFileUpload, handleFileRemove } = useFileHandlers();
    const { id } = useParams<{ id: string }>();

    const getDocumentsData = (selectedType: string): License[] => {
        if (selectedType === 'A2Licence') {
            return ManufacturingA2Licence?.[0]?.newManufacturingA2Licence ?? [];
        } else if (selectedType === 'wholesale') {
            const baseList = WholesaleLicence?.[0]?.newWholesaleLicence ?? [];
            const excludedIds = ['2', '8', '9', '10', '11', '12', '13', '14'];
            return baseList.filter((doc) => !excludedIds.includes(doc.id));
        } else if (selectedType === 'LegacyMappingA2') {
            return ManufacturingA2LegacyMapping?.[0]?.newManufacturingA2Licence ?? [];
        } else if (selectedType === 'LegacyMappingWR') {
            return ManufacturingWRLegacyMapping?.[0]?.newManufacturingWRLicence ?? [];
        } else {
            const baseList = RetailLicence?.[0]?.newManufacturingA2Licence ?? [];
            const excludedIds = ['9', '10', '11', '12', '13', '14', '15'];
            return baseList.filter((doc) => !excludedIds.includes(doc.id));
        }
    };

    const form = useForm<
        Partial<FertilizersManufacturingA2LicenseFormData | FertilizersWholesaleFormData | FertilizersRetailFormData>
    >({
        resolver: zodResolver(FertilizersStepOneFormSchema),
        mode: 'all',
        defaultValues: {
            applicantDetails: {
                fullName: '',
                fatherName: '',
                age: undefined,
                mobileNumber: '',
                alternateMobileNumber: '',
                aadharNumber: '',
                gstNumber: '',
                panNumber: '',
                emailID: '',
                designation: '',
                photo: {} as Document,
            },
            applicantAddress: {
                doorNo: '',
                location: '',
                district: '',
                subDivision: '',
                mmc: '',
                vtc: '',
                pinCode: '',
                coordinates: '',
            },
        },
    });

    const { control, handleSubmit, formState, reset } = form;

    useEffect(() => {
        console.log('applicationDataapplicationData111111', applicationData)
        if (applicationData && applicationData.formData) {
            reset({
                applicantDetails: {
                    fullName: applicationData.formData?.applicantDetails?.fullName || '',
                    fatherName: applicationData.formData?.applicantDetails?.fatherName || '',
                    age: applicationData.formData?.applicantDetails?.age || undefined,
                    mobileNumber: applicationData.formData?.applicantDetails?.mobileNumber || '',
                    alternateMobileNumber: applicationData.formData?.applicantDetails?.alternateMobileNumber || '',
                    aadharNumber: applicationData.formData?.applicantDetails?.aadharNumber || '',
                    gstNumber: applicationData.formData?.applicantDetails?.gstNumber || '',
                    panNumber: applicationData.formData?.applicantDetails?.panNumber || '',
                    emailID: applicationData.formData?.applicantDetails?.emailID || '',
                    designation: applicationData.formData?.applicantDetails?.designation || '',
                    photo: applicationData.formData?.applicantDetails?.photo || ({} as Document),
                },
                applicantAddress: {
                    doorNo: applicationData.formData?.applicantAddress?.doorNo || '',
                    location: applicationData.formData?.applicantAddress?.location || '',
                    district: applicationData.formData?.applicantAddress?.district || '',
                    subDivision: applicationData.formData?.applicantAddress?.subDivision || '',
                    mmc: applicationData.formData?.applicantAddress?.mmc || '',
                    vtc: applicationData.formData?.applicantAddress?.vtc || '',
                    pinCode: applicationData.formData?.applicantAddress?.pinCode || '',
                    coordinates: applicationData.formData?.applicantAddress?.coordinates || '',
                },
            });
        }
    }, [applicationData, reset]);

    const onSubmit = async (
        data: Partial<FertilizersManufacturingA2LicenseFormData | FertilizersWholesaleFormData | FertilizersRetailFormData>
    ) => {
        if (data.applicantDetails?.aadharNumber) {
            data.applicantDetails.aadharNumber = encryptAadhaar(data.applicantDetails?.aadharNumber) || '';
        }
        console.log('data', data)
        onNext(data);
    };

    const handleErrors = (errors: unknown) => {
        console.log(errors);
    };

    const handleFileUploadWrapper = async (files: Upload, fieldName: keyof Applicant) => {
        const uploadedDoc = await handleFileUpload(files, fieldName, id);
        if (uploadedDoc) {
            form.clearErrors(`applicantDetails.${fieldName}`);
            form.setValue(`applicantDetails.${fieldName}`, uploadedDoc);
        }
    };

    const handleRemoveWrapper = async (docUrl: string, fieldName: keyof Applicant) => {
        await handleFileRemove(form, `applicantDetails.${fieldName}`, docUrl, id, applicationData);
        form.setValue(`applicantDetails.${fieldName}`, {} as Document);
    };

    return (
        <div>
            <div className="mt-7 flex flex-row content-center items-center justify-between">
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Applicant Details <span className="text-olms-secondary-red">*</span>
                </Text>
                <Button
                    className="h-10 w-40 rounded-[5px] px-4 py-5 text-sm text-white hover:opacity-90 focus:outline-none"
                    style={{
                        background: 'linear-gradient(244deg, #4BBA5C 0%, #008F83 100%)',
                    }}
                    onClick={() => setIsCheckListOpen(true)}
                >
                    Required Documents
                </Button>
                <Checklist
                    docList={getDocumentsData(selectedType)}
                    open={isCheckListOpen}
                    onClose={() => setIsCheckListOpen(false)}
                />
            </div>
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, handleErrors)}>
                    <div className="mb-16 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.fullName"
                            label="Full name"
                            placeholder="Full name of the applicant"
                            maxLength={35}
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.fatherName"
                            label="Father's name"
                            placeholder="Father's name of the applicant"
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.age"
                            label="Age"
                            placeholder="Age of the applicant"
                            type="number"
                            maxLength={2}
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.mobileNumber"
                            label="Mobile no"
                            placeholder="Enter Mobile Number"
                            maxLength={10}
                        />

                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.alternateMobileNumber"
                            label="Alternate Mobile"
                            placeholder="Enter Alternate Mobile Number"
                            maxLength={10}
                        />

                        <OlmsAadhaarField
                            form={form}
                            name="applicantDetails.aadharNumber"
                            label="Aadhaar Number"
                            disable={selectedType !== 'LegacyMappingWR'}
                        />

                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.gstNumber"
                            label="GST no (Optional)"
                            placeholder="Enter GST Number (Optional)"
                            maxLength={15}
                        />

                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.panNumber"
                            label="PAN no (Optional)"
                            placeholder="Enter PAN Number (Optional)"
                            maxLength={10}
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.emailID"
                            label="Email id"
                            placeholder="Enter Email Id"
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.designation"
                            label="Designation"
                            placeholder="Designation of the applicant"
                        />
                    </div>
                    <div className="grid grid-cols-3 mb-10">
                        <div></div>
                        <LegacyDocUpload
                            isFertilizers={true}
                            isPDFAllowed={false}
                            control={control}
                            name="applicantDetails.photo"
                            label="photo"
                            onFileUpload={(files: Upload) => {
                                handleFileUploadWrapper(files, 'photo');
                            }}
                            onRemove={(doc: string) => handleRemoveWrapper(doc, 'photo')}
                            subLabel="Upload applicant photo"
                            noteTitle="passport size photo is preferable"
                        />
                        <div></div>
                    </div>
                    <div>
                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                            Address of applicant
                            <span className="text-olms-secondary-red"> *</span>
                        </Text>
                    </div>
                    <div className="mb-16 mt-8 w-full">
                        <AddressComponents control={control} namePrefix="applicantAddress" isGeolocation={true} />
                    </div>

                    <div className="flex flex-row items-center justify-end">
                        <Button
                            type="submit"
                            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                            style={{
                                backgroundColor: formState.isValid ? '#4BBA5C' : '#D9534F',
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
