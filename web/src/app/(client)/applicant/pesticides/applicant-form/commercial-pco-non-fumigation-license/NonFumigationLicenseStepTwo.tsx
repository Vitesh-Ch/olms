'use-client';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OlmsFormInput } from '@/components/olmsInputField';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/typography';
import { IDtypes, InsecticidesFirmTypes, NonFumigationFirmTypes } from '@/components/utils/dropdown-options';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FormProvider, useForm } from 'react-hook-form';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import { useParams } from 'next/navigation';

import AddressComponents from '@/components/addressFields';
import { OlmsDatePicker } from '@/components/olmsDatePicker';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useLoading } from '@/hooks/use-loading';
import OlmsAadhaarField from '@/components/aadhaarNumberField';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { NonFumigationApplication } from '@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface';
import { NonFumigationFormData } from '@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { ResponsiblePersonNonFumigation } from '@/sharedinterfaces/pesticides/commericalNonFumigation/responsiblePerson.interface';
import { nonFumigationStepTwoSchema } from '@/sharedvalidation/pesticides-schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { nonFumigationPartnersDocsList } from '@/sharedinterfaces/checkList/pestcides/nonFumigation/nonFumigationPartnerDocs';
import { PesticidesManufactureFirmDetails } from '@/sharedinterfaces/pesticides/manufacturing/pesticidesManfactureFirmDetails.interface';
import { DatePickerViews } from '@/components/DatePicker';

export function NonFumigationLicenseStepTwo({
    onNext,
    onPrevious,
    applicationData,
}: {
    onNext: (data: Partial<NonFumigationFormData>) => void;
    onPrevious: () => void;
    applicationData?: NonFumigationApplication;
}) {
    const form = useForm({
        resolver: zodResolver(nonFumigationStepTwoSchema),
        mode: 'all',
    });

    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const { id } = useParams<{ id: string }>();
    const authHeader = `Bearer ${accessToken}`;

    const handleApiError = useApiErrorHandler();
    const { showLoading, hideLoading } = useLoading();
    const { handleSubmit, reset, control, formState, watch, trigger } = form;

    const { handleFileUpload, handleFileRemove } = useFileHandlers();

    const handlePhotoOfShopUploadWrapper = async (files: Upload) => {
        const uploadedDoc = await handleFileUpload(files, 'photoOfShop', id);
        if (uploadedDoc) {
            form.clearErrors('photoOfShop');
            form.setValue('photoOfShop', uploadedDoc);
            trigger('photoOfShop'); // Trigger validation
        }
    };

    const handlePhotoOfShopRemoveWrapper = async (docUrl: string) => {
        await handleFileRemove(form, 'photoOfShop', docUrl, id, applicationData);
        form.setValue('photoOfShop', {} as Document);
        trigger('photoOfShop'); // Trigger validation
    };

    const handleDocUploadWrapper = async (files: Upload) => {
        const uploadedDoc = await handleFileUpload(files, 'nonFumigationPremisesDoc', id);
        if (uploadedDoc) {
            form.clearErrors('nonFumigationPremisesDoc');
            form.setValue('nonFumigationPremisesDoc', uploadedDoc);
            form.trigger('nonFumigationPremisesDoc'); // Trigger validation
        }
    };

    const handleDocRemoveWrapper = async (docUrl: string) => {
        await handleFileRemove(form, 'nonFumigationPremisesDoc', docUrl, id, applicationData);
        form.setValue('nonFumigationPremisesDoc', {} as Document);
        form.trigger('nonFumigationPremisesDoc'); // Trigger validation
    };

    const handleFileUploadWrapper = async (files: Upload, fieldName: keyof ResponsiblePersonNonFumigation) => {
        const uploadedDoc = await handleFileUpload(files, fieldName, id);
        if (uploadedDoc) {
            form.clearErrors(`responsiblePerson.${fieldName}`);
            form.setValue(`responsiblePerson.${fieldName}`, uploadedDoc);
            trigger(`responsiblePerson.${fieldName}`); // Trigger validation
        }
    };

    const handleRemoveWrapper = async (docUrl: string, fieldName: keyof ResponsiblePersonNonFumigation) => {
        await handleFileRemove(form, `responsiblePerson.${fieldName}`, docUrl, id, applicationData);
        form.setValue(`responsiblePerson.${fieldName}`, {} as Document);
        trigger(`responsiblePerson.${fieldName}`); // Trigger validation
    };

    const handlePrevious = () => {
        onPrevious();
    };

    const onSubmit = (data: Partial<NonFumigationFormData>) => {
        console.log('Form Data: ', data);
        onNext(data);
    };

    useEffect(() => {
        if (applicationData) {
            const responsiblePersonData = Array.isArray(applicationData.formData?.responsiblePerson)
                ? applicationData.formData?.responsiblePerson[0] || {}
                : applicationData.formData?.responsiblePerson || {};

            reset({
                ...applicationData.formData,
                nonFumigationFirmDetails: {
                    firmName: '',
                    firmType: '',
                    idType: '',
                    idNumber: '',
                    uploadDocs: {},
                    ...applicationData.formData?.nonFumigationFirmDetails
                },
                nonFumigationPremisesDoc: applicationData.formData?.nonFumigationPremisesDoc || {},
                responsiblePerson: {
                    nameOfPerson: '',
                    aadharNumber: '',
                    mobileNumber: '',
                    age: '',
                    ownerShipType: '',
                    qualification: '',
                    personPhoto: {},
                    reqDocs: {},
                    ...responsiblePersonData
                },
            });
        }
    }, [applicationData, reset]);

    const handleFileUploadDocs = async (files: Upload, fieldName: keyof PesticidesManufactureFirmDetails) => {
        const uploadedDoc = await handleFileUpload(files, fieldName, id);
        if (uploadedDoc) {
            form.clearErrors('nonFumigationFirmDetails.uploadDocs');
            form.setValue(`nonFumigationFirmDetails.uploadDocs`, uploadedDoc);
        }
    };

    const handleRemoveDocs = async (docUrl: string, fieldName: keyof PesticidesManufactureFirmDetails) => {
        await handleFileRemove(form, `nonFumigationFirmDetails.uploadDocs`, docUrl, id, applicationData);
        form.setValue(`nonFumigationFirmDetails.uploadDocs`, {} as Document);
    };

    const onerror = (error: any) => {
        console.log(error, 'errors');
    };

    return (
        <div>
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, onerror)} className="space-y-6">
                    <Text className="text-olms-primary-dark-blue text-2xl font-semibold">
                        Firm Details <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <div className="grid grid-cols-3 gap-x-12 gap-y-7 mt-6">
                        <OlmsFormInput
                            control={control}
                            name="nonFumigationFirmDetails.firmName"
                            label="Firm Name"
                            placeholder="Name of the firm"
                        />
                        <OlmsDropdownField
                            control={control}
                            name="nonFumigationFirmDetails.firmType"
                            label="Firm Type"
                            items={NonFumigationFirmTypes}
                            placeholder="Select firm type"
                        />
                        <OlmsDropdownField
                            control={control}
                            name="nonFumigationFirmDetails.idType"
                            label="ID Type"
                            items={IDtypes}
                            placeholder="ID Type"
                        />
                        <OlmsFormInput
                            control={control}
                            name="nonFumigationFirmDetails.idNumber"
                            label="ID No"
                            placeholder="ID No"
                        />
                    </div>
                    <div className="grid gap-x-12 mt-5">
                        <OlmsDocsUpload
                            control={control}
                            isPDFAllowed={true}
                            name="nonFumigationFirmDetails.uploadDocs"
                            label="uploadDocs"
                            onFileUpload={(files: Upload) => {
                                handleFileUploadDocs(files, 'uploadDocs');
                            }}
                            onRemove={(doc: string) => handleRemoveDocs(doc, 'uploadDocs')}
                            subLabel="Copy of SSI/MSME/Certificate Of Incorporation (COC) / Memorandum of Articles of Association (MoA)/Partneship Deed / Resolution of the Board of Directors or Partners by authorizing a person to represent on behalf of the firm with complete address"
                        />
                    </div>

                    <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
                        Complete address of the firm
                        <span className="text-olms-secondary-red">*</span>
                    </h3>
                    <div className="mb-16 mt-8 w-full">
                        <AddressComponents namePrefix="premisesAddress" control={control} />
                    </div>
                    <div className="w-full mb-16 mt-8">
                        <OlmsDocsUpload
                            control={form.control}
                            name="nonFumigationPremisesDoc"
                            label="nonFumigationPremisesDoc"
                            subLabel="Copy of the store room plan & root map of the unit premises"
                            isPDFAllowed={true}
                            onFileUpload={handleDocUploadWrapper}
                            onRemove={handleDocRemoveWrapper}
                        />
                    </div>

                    <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
                        Name(s) of the Responsible Person(s) for Day to Day Administration & Legal Matters
                        <span className="text-olms-secondary-red">*</span>
                    </h3>

                    <div className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent px-6 pb-6 pt-10 bg-olms-white-smoke space-y-4">
                        <Text className="text-[#000000] text-lg font-semibold mb-4">Responsible Person Details</Text>
                        <div className="grid grid-cols-3 gap-4 mb-4">
                            <OlmsFormInput
                                control={form.control}
                                name={`responsiblePerson.nameOfPerson`}
                                label="Name of Person"
                                placeholder="Enter Name of a Person"
                            />
                            <OlmsAadhaarField form={form} name={`responsiblePerson.aadharNumber`} />

                            <OlmsFormInput
                                control={form.control}
                                name={`responsiblePerson.mobileNumber`}
                                label="Mobile Number"
                                placeholder="Enter Mobile Number"
                                maxLength={10}
                            />
                            <OlmsFormInput
                                control={form.control}
                                name={`responsiblePerson.age`}
                                label="Age"
                                placeholder="Enter Age"
                            />
                            <OlmsDropdownField
                                control={form.control}
                                name={`responsiblePerson.ownerShipType`}
                                label="OwnerShip Type"
                                placeholder="Select OwnerShip Type"
                                items={InsecticidesFirmTypes}
                            />
                            <OlmsFormInput
                                control={form.control}
                                name={`responsiblePerson.qualification`}
                                label="Qualification"
                                placeholder="Qualification"
                            />
                        </div>

                        <div className="w-full mb-16 mt-8 space-y-6">
                            <OlmsDocsUpload
                                control={form.control}
                                name={`responsiblePerson.personPhoto`}
                                label="personPhoto"
                                subLabel="Responsible person photo"
                                isPDFAllowed={false}
                                onFileUpload={(files) => handleFileUploadWrapper(files, 'personPhoto')}
                                onRemove={(doc: string) => handleRemoveWrapper(doc, 'personPhoto')}
                            />
                            <OlmsDocsUpload
                                control={form.control}
                                name={`responsiblePerson.reqDocs`}
                                label="reqDocs"
                                subLabel="Copy of Affidavit of the Person Responsible for Day to Day Administration & Legal Matters on NJS on worth of Rs.20/-"
                                isPDFAllowed={true}
                                onFileUpload={(files) => handleFileUploadWrapper(files, 'reqDocs')}
                                onRemove={(doc: string) => handleRemoveWrapper(doc, 'reqDocs')}
                            />
                        </div>
                    </div>

                    <div className="flex justify-between mb-52 items-center">
                        <Button
                            onClick={handlePrevious}
                            className="w-48 h-14 mt-7 mr-5 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 border-olms-primary-green flex justify-between items-center"
                        >
                            <ChevronLeft style={{ width: '30px', height: '30px' }} />
                            <span className="flex-grow text-center">Prev</span>
                        </Button>

                        <Button
                            type="submit"
                            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none disabled:opacity-50"
                            style={{
                                background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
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
