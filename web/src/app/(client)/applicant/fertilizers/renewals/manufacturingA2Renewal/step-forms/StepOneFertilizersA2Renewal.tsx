import { Button } from '@/components/ui/button';
import { Applicant } from '@/sharedinterfaces/applicant/Applicant.interface';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Text } from '@/components/ui/typography';
import { FormProvider, useForm, Controller } from 'react-hook-form';
import { ManufacturingA2LicenceRenewal } from '@/sharedinterfaces/checkList/fertilizers/manufacturingFLicence';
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
import { FertilizerManufacturingA2LicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { ManufacturingA2RenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import { A2RenewalStepOneSchema } from '@/sharedvalidation/schemas';
import OlmsAadhaarField from '@/components/aadhaarNumberField';
import { encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { OlmsCheckbox } from '@/components/olmsCheckbox';

export default function StepOneFertilizersA2Renewal({
    onNext,
    applicationData,
}: {
    onNext: (data: Partial<ManufacturingA2RenewalFormData>) => void;
    applicationData: FertilizerManufacturingA2LicenseApplication;
}) {
    const [isCheckListOpen, setIsCheckListOpen] = useState(false);
    const { handleFileUpload, handleFileRemove } = useFileHandlers();
    const { id } = useParams<{ id: string }>();

    const getDocumentsData = (): License[] => {
        return [...ManufacturingA2LicenceRenewal[0].newManufacturingA2LicenceRenewal];
    };

    let applicantDetailsData: Applicant;

    if (applicationData.renewalData !== null) {
        applicantDetailsData = applicationData?.renewalData?.renewalFormData?.applicantDetails ?? ({} as Applicant);
    } else {
        applicantDetailsData = applicationData?.formData?.applicantDetails as Applicant ?? ({} as Applicant);
    }

    const form = useForm<Partial<ManufacturingA2RenewalFormData>>({
        resolver: zodResolver(A2RenewalStepOneSchema),
        mode: 'all',
        defaultValues: {
            applicantDetails: applicantDetailsData,
            exsistingData: {
                applicantAddress: applicationData?.formData?.applicantAddress,
            },
            praposedData: {
                isApplicantAddressChanged:
                    applicationData?.renewalData?.renewalFormData?.praposedData?.isApplicantAddressChanged ?? false,

                applicantAddress: applicationData?.renewalData?.renewalFormData?.praposedData?.applicantAddress,
            },
        },
    });

    const {
        control,
        handleSubmit,
        formState: { isValid },
        reset,
        watch,
    } = form;

    const isApplicantAddressChanged = watch('praposedData.isApplicantAddressChanged');
    useEffect(() => {
        if (isApplicantAddressChanged) {
            form.trigger('praposedData.applicantAddress');
        } else {
            form.clearErrors('praposedData.applicantAddress');
            form.setValue('praposedData.applicantAddress', undefined, { shouldValidate: true });
            form.trigger('praposedData.applicantAddress');
        }
    }, [isApplicantAddressChanged, form]);

    useEffect(() => {
        console.log('applicationData in step one', applicationData);
        if (applicationData && applicationData.formData) {
            const defaults: Partial<ManufacturingA2RenewalFormData> = {
                applicantDetails: applicantDetailsData,
                exsistingData: {
                    applicantAddress: applicationData?.formData?.applicantAddress,
                },
                praposedData: {
                    isApplicantAddressChanged:
                        applicationData?.renewalData?.renewalFormData?.praposedData?.isApplicantAddressChanged ?? false,

                    applicantAddress: applicationData?.renewalData?.renewalFormData?.praposedData?.applicantAddress,
                },
            };
            reset(defaults);
        }
    }, [applicationData, reset]);

    const onSubmit = async (data: Partial<ManufacturingA2RenewalFormData>) => {
        if (data.applicantDetails?.aadharNumber) {
            data.applicantDetails.aadharNumber = encryptAadhaar(data.applicantDetails?.aadharNumber) ?? '';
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
                <Checklist docList={getDocumentsData()} open={isCheckListOpen} onClose={() => setIsCheckListOpen(false)} />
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
                            disable={true}
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.fatherName"
                            label="Father's name"
                            placeholder="Father's name of the applicant"
                            disable={true}
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.age"
                            label="Age"
                            placeholder="Age of the applicant"
                            type="number"
                            maxLength={2}
                            disable={true}
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.mobileNumber"
                            label="Mobile no"
                            placeholder="Enter Mobile Number"
                            maxLength={10}
                            disable={true}
                        />

                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.alternateMobileNumber"
                            label="Alternate Mobile"
                            placeholder="Enter Alternate Mobile Number"
                            maxLength={10}
                            disable={true}
                        />

                        <OlmsAadhaarField form={form} name="applicantDetails.aadharNumber" label="Aadhaar Number (optional)" disable={applicationData.formData?.legacyId ? false : true} />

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
                            disable={true}
                        />
                        <OlmsFormInput
                            control={control}
                            name="applicantDetails.designation"
                            label="Designation"
                            placeholder="Designation of the applicant"
                            disable={true}
                        />
                    </div>
                    <fieldset disabled={true}>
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
                            />
                        </div>
                    </fieldset>
                    <div>
                        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                            Address of applicant
                            <span className="text-olms-secondary-red"> *</span>
                        </Text>
                    </div>

                    <div className="mb-4 mt-5">
                        <OlmsCheckbox
                            control={form.control}
                            name={`praposedData.isApplicantAddressChanged`}
                            label="Would you like to change the address?"
                        />
                    </div>
                    <div className="mb-16 mt-8 w-full">
                        <AddressComponents
                            control={control}
                            namePrefix="exsistingData.applicantAddress"
                            isGeolocation={true}
                            disable={true}
                        />
                    </div>

                    {isApplicantAddressChanged && (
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
                                backgroundColor: isValid ? '#4BBA5C' : '#D9534F',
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
