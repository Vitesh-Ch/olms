import { Button } from '@/components/ui/button';
import { Applicant } from '@/sharedinterfaces/applicant/Applicant.interface';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Text } from '@/components/ui/typography';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { ManufacturingA2Licence } from '@/sharedinterfaces/checkList/fertilizers/manufacturingFLicence';
import { License } from '@/sharedinterfaces/checkList/checkListType';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { useParams } from 'next/navigation';
import AddressComponents from '@/components/addressFields';
import { ChevronRight } from 'lucide-react';
import Checklist from '@/app/(client)/applicant/seeds/applicant-form/step-forms/checkList';
import { FertilizerRetailApplication } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { FertilizersRetailRenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/fertilizersRetailRenewal.interface';
import { FertilizersWholesaleRenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface';
import { FertilizersWholesaleApplication } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { RetailRenewalStepOneSchema } from '@/sharedvalidation/fertilizers-license-schemas';
import { encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import OlmsAadhaarField from '@/components/aadhaarNumberField';
import { set } from 'lodash';
import { Address } from '@/sharedinterfaces/address/address.interface';

export default function RetailRenewalStepOne({
    onNext,
    applicationData,
}: {
    onNext: (data: Partial<FertilizersRetailRenewalFormData> | Partial<FertilizersWholesaleRenewalFormData>) => void;
    applicationData: FertilizerRetailApplication | FertilizersWholesaleApplication;
}) {
    const applicantDetails = applicationData?.formData?.applicantDetails;
    const applicantAddress = applicationData?.formData?.applicantAddress;
    const proposedAddressOfApplicant = applicationData?.renewalData?.renewalFormData?.praposedData?.applicantAddress;

    const [isCheckListOpen, setIsCheckListOpen] = useState(false);
    const { handleFileUpload, handleFileRemove } = useFileHandlers();
    const { id } = useParams<{ id: string }>();

    const getDocumentsData = (selectedType: string): License[] => {
        if (selectedType === 'A2License') return [...ManufacturingA2Licence[0].newManufacturingA2Licence];
        return [];
    };

    const _defaultValues: Partial<FertilizersRetailRenewalFormData> | Partial<FertilizersWholesaleRenewalFormData> = {
        isApplicantAddressChange: applicationData?.renewalData?.renewalFormData?.isApplicantAddressChange ?? false,
        applicantDetails: {
            fullName: applicantDetails?.fullName || '',
            fatherName: applicantDetails?.fatherName || '',
            age: applicantDetails?.age || undefined,
            mobileNumber: applicantDetails?.mobileNumber || '',
            alternateMobileNumber: applicantDetails?.alternateMobileNumber || '',
            aadharNumber: applicantDetails?.aadharNumber || '',
            gstNumber: applicantDetails?.gstNumber || '',
            panNumber: applicantDetails?.panNumber || '',
            emailID: applicantDetails?.emailID || '',
            designation: applicantDetails?.designation || '',
            photo: applicantDetails?.photo || ({} as Document),
        },
        exsistingData: {
            applicantAddress: {
                doorNo: applicantAddress?.doorNo || '',
                location: applicantAddress?.location || '',
                district: applicantAddress?.district || '',
                subDivision: applicantAddress?.subDivision || '',
                mmc: applicantAddress?.mmc || '',
                vtc: applicantAddress?.vtc || '',
                pinCode: applicantAddress?.pinCode || '',
                coordinates: applicantAddress?.coordinates || '',
            },
        },
        praposedData: {
            applicantAddress: {
                doorNo: proposedAddressOfApplicant?.doorNo || '',
                location: proposedAddressOfApplicant?.location || '',
                district: proposedAddressOfApplicant?.district || '',
                subDivision: proposedAddressOfApplicant?.subDivision || '',
                mmc: proposedAddressOfApplicant?.mmc || '',
                vtc: proposedAddressOfApplicant?.vtc || '',
                pinCode: proposedAddressOfApplicant?.pinCode || '',
                coordinates: proposedAddressOfApplicant?.coordinates || '',
            },
        },
    };

    const [isChecked, setIsChecked] = useState(_defaultValues.isApplicantAddressChange || false);
    const form = useForm<Partial<FertilizersRetailRenewalFormData> | Partial<FertilizersWholesaleRenewalFormData>>({
        resolver: zodResolver(RetailRenewalStepOneSchema(isChecked)),
        mode: 'all',
        defaultValues: _defaultValues,
    });

    const { control, handleSubmit, formState, reset, watch } = form;

    const isApplicantAddressChange = watch('isApplicantAddressChange') ?? false;

    useEffect(() => {
        if (applicationData) {
            reset({
                isApplicantAddressChange: applicationData?.renewalData?.renewalFormData?.isApplicantAddressChange ?? false,
                applicantDetails: {
                    fullName: applicantDetails?.fullName || '',
                    fatherName: applicantDetails?.fatherName || '',
                    age: applicantDetails?.age || undefined,
                    mobileNumber: applicantDetails?.mobileNumber || '',
                    alternateMobileNumber: applicantDetails?.alternateMobileNumber || '',
                    aadharNumber: applicantDetails?.aadharNumber || '',
                    gstNumber: applicantDetails?.gstNumber || '',
                    panNumber: applicantDetails?.panNumber || '',
                    emailID: applicantDetails?.emailID || '',
                    designation: applicantDetails?.designation || '',
                    photo: applicantDetails?.photo || ({} as Document),
                },
                exsistingData: {
                    applicantAddress: {
                        doorNo: applicantAddress?.doorNo || '',
                        location: applicantAddress?.location || '',
                        district: applicantAddress?.district || '',
                        subDivision: applicantAddress?.subDivision || '',
                        mmc: applicantAddress?.mmc || '',
                        vtc: applicantAddress?.vtc || '',
                        pinCode: applicantAddress?.pinCode || '',
                        coordinates: applicantAddress?.coordinates || '',
                    },
                },
                praposedData: {
                    applicantAddress: {
                        doorNo: proposedAddressOfApplicant?.doorNo || '',
                        location: proposedAddressOfApplicant?.location || '',
                        district: proposedAddressOfApplicant?.district || '',
                        subDivision: proposedAddressOfApplicant?.subDivision || '',
                        mmc: proposedAddressOfApplicant?.mmc || '',
                        vtc: proposedAddressOfApplicant?.vtc || '',
                        pinCode: proposedAddressOfApplicant?.pinCode || '',
                        coordinates: proposedAddressOfApplicant?.coordinates || '',
                    },
                },
            });

            if (applicationData?.renewalData?.renewalFormData?.isApplicantAddressChange) {
                setIsChecked(applicationData?.renewalData?.renewalFormData?.isApplicantAddressChange);
            }
        }
    }, [applicationData, reset, applicantDetails, applicantAddress, proposedAddressOfApplicant]);

    const onSubmit = async (data: Partial<FertilizersRetailRenewalFormData> | Partial<FertilizersWholesaleRenewalFormData>) => {
        if (data.applicantDetails?.aadharNumber) {
            data.applicantDetails.aadharNumber = encryptAadhaar(data.applicantDetails?.aadharNumber) ?? '';
        }
        if (data.isApplicantAddressChange === false && data?.praposedData?.applicantAddress) {
            data.praposedData.applicantAddress = {} as Address;
        }
        console.log('retail renewal data', data)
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
                    docList={getDocumentsData('A2License')}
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
                            disable
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.fatherName"
                            label="Father's name"
                            placeholder="Father's name of the applicant"
                            disable
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.age"
                            label="Age"
                            placeholder="Age of the applicant"
                            type="number"
                            maxLength={2}
                            disable
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.mobileNumber"
                            label="Mobile no"
                            placeholder="Enter Mobile Number"
                            maxLength={10}
                            disable
                        />

                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.alternateMobileNumber"
                            label="Alternate Mobile"
                            placeholder="Enter Alternate Mobile Number"
                            maxLength={10}
                            disable
                        />

                        <OlmsAadhaarField disable={applicationData.formData?.legacyId ? false : true} form={form} name="applicantDetails.aadharNumber" label="Aadhaar Number (optional)" />

                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.gstNumber"
                            label="GST no"
                            placeholder="Enter GST Number (optional)"
                            maxLength={15}
                        />

                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.panNumber"
                            label="PAN no"
                            placeholder="Enter PAN Number (optional)"
                            maxLength={10}
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.emailID"
                            label="Email id"
                            placeholder="Enter Email Id"
                            disable
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.designation"
                            label="Designation"
                            placeholder="Designation of the applicant"
                            disable
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-x-12 gap-y-7 mb-10">
                        <OlmsDocsUpload
                            isPDFAllowed={false}
                            control={control}
                            name="applicantDetails.photo"
                            label="photo"
                            onFileUpload={(files: Upload) => {
                                handleFileUploadWrapper(files, 'photo');
                            }}
                            onRemove={(doc: string) => handleRemoveWrapper(doc, 'photo')}
                            subLabel="Upload applicant photo"
                            customText="passport size photo is preferable"
                            isDisabled
                        />
                    </div>
                    <div>
                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                            Address of applicant
                            <span className="text-olms-secondary-red"> *</span>
                        </Text>
                    </div>
                    <div className="mb-16 mt-8 w-full">
                        <AddressComponents
                            control={control}
                            namePrefix="exsistingData.applicantAddress"
                            isGeolocation={true}
                            disable
                        />
                    </div>

                    <div className="mb-4 mt-5">
                        <Controller
                            control={control}
                            name={`isApplicantAddressChange`}
                            render={({ field }) => (
                                <label className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={field.value || false}
                                        onChange={(e) => {
                                            field.onChange(e.target.checked)
                                            setIsChecked(e.target.checked);
                                        }}
                                        className="mr-2 h-5 w-5 accent-green-600 border-gray-300 focus:ring-green-500"
                                    />
                                    Would you like to change the address of applicant?
                                </label>
                            )}
                        />
                    </div>

                    {isApplicantAddressChange && (
                        <div className="mb-16 mt-8 w-full">
                            <AddressComponents
                                control={control}
                                namePrefix="praposedData.applicantAddress"
                                isGeolocation={true}
                            />
                        </div>
                    )}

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
