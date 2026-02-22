import AddressComponents from '@/components/addressFields';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { Button } from '@/components/ui/button';
import {
    InsecticideApplication,
    PesticidesRetailApplication,
} from '@/sharedinterfaces/pesticides/insecticide/insecticideApplication.interface';
import {
    InsecticideFormData,
    PesticidesRetailFormData,
} from '@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FormProvider, useForm } from 'react-hook-form';
import { OlmsFormInput } from '@/components/olmsInputField';
import { Text } from '@/components/ui/typography';
import { insecticideFormFourSchema } from '@/sharedvalidation/pesticides-schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import adddress from '@/sharedinterfaces/address.interface';
import { useEffect, useRef } from 'react';
import { useState } from 'react';
import { OlmsYesOrNoField } from '@/components/olmsYesOrNoField';
import OLMSAddressField from '../../shared/components/OLMSAddressField';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { useParams } from 'next/navigation';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { SalePointTypes } from '@/components/utils/dropdown-options';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import { InsecticideAddress } from '@/sharedinterfaces/pesticides/insecticide/insecticideAddress.interface';
import { DeclarationDetails } from '@/sharedinterfaces/pesticides/manufacturing/declarationDetails.interface';
import { DatePickerViews } from "@/components/DatePicker";

export function InsecticidelicenseStepFour({
    onNext,
    onPrevious,
    applicationData,
}: {
    onNext: (data: Partial<InsecticideFormData>) => void;
    onPrevious: () => void;
    applicationData: InsecticideApplication;
}) {
    // const firstInputRef = useRef<HTMLInputElement | null>(null);

    const form = useForm<InsecticideFormData>({
        resolver: zodResolver(insecticideFormFourSchema),
        mode: 'all',
    });

    const { control, handleSubmit, getValues, reset, watch, setValue, trigger } = form;
    const onSubmit = (data: Partial<InsecticideFormData>) => {
        onNext(data);
    };

    const { id } = useParams<{ id: string }>();
    const { handleFileUpload, handleFileRemove } = useFileHandlers();

    const handlePrevious = () => {
        onPrevious();
    };

    useEffect(() => {
        if (applicationData) {
            const GoDownData = Array.isArray(applicationData.formData?.godownAddress)
                ? applicationData.formData?.godownAddress
                : applicationData.formData?.godownAddress
                    ? (Object.values(applicationData.formData?.godownAddress) as InsecticideAddress[])
                    : [];
            reset({
                salePointAddress: {
                    ...applicationData.formData?.salePointAddress,
                    address: applicationData.formData?.salePointAddress?.address ?? {
                        doorNo: '',
                        location: '',
                        vtc: '',
                        mmc: '',
                        district: '',
                        pinCode: '',
                        coordinates: '',
                    },
                    salePointType: applicationData.formData?.salePointAddress?.salePointType ?? '',
                    photo: applicationData.formData?.salePointAddress?.photo ?? {},
                    leaseDate: applicationData.formData?.salePointAddress?.leaseDate ??  ''
                },
                godownAddress: GoDownData,
            });
        }
    }, [applicationData, reset]);

    const handlePhotoOfShopUploadWrapper = async (files: Upload) => {
        const uploadedDoc = await handleFileUpload(files, 'photos', id);
        if (uploadedDoc) {
            form.clearErrors('salePointAddress.photo');
            form.setValue('salePointAddress.photo', uploadedDoc);
            trigger('salePointAddress.photo'); // Trigger validation
        }
    };

    const handlePhotoOfShopRemoveWrapper = async (docUrl: string) => {
        await handleFileRemove(form, 'salePointAddress.photo', docUrl, id, applicationData);
        form.setValue('salePointAddress.photo');
        trigger('salePointAddress.photo'); // Trigger validation
    };

    const handleFileUploadWrapper = async (files: Upload, fieldName: keyof InsecticideAddress, index: number) => {
        const uploadedDoc = await handleFileUpload(files, fieldName, id);
        if (uploadedDoc) {
            form.clearErrors(`godownAddress.${index}.${fieldName}`);
            form.setValue(`godownAddress.${index}.${fieldName}`, uploadedDoc);
            trigger(`godownAddress.${index}.${fieldName}`); // Trigger validation
        }
    };

    const handleRemoveWrapper = async (docUrl: string, fieldName: keyof InsecticideAddress, index: number) => {
        await handleFileRemove(form, `godownAddress.${index}.${fieldName}`, docUrl, id, applicationData);
        form.setValue(`godownAddress.${index}.${fieldName}`, {} as Document);
        trigger(`godownAddress.${index}.${fieldName}`); // Trigger validation
    };

    // Watch for changes in the "godownAddress" and "pesticides" dynamic array inputs
    const godownAddresses = watch('godownAddress') || [];
    const lastGodownAddressIndex = godownAddresses.length - 1;
    const lastGodownAddressEntry = godownAddresses[lastGodownAddressIndex];

    const isLastGodownAddressEntryValid =
        lastGodownAddressEntry &&
        lastGodownAddressEntry?.isAddressInResidentialArea?.trim() &&
        lastGodownAddressEntry?.goDownType?.trim() &&
        lastGodownAddressEntry?.salePointPhoto?.url &&
        lastGodownAddressEntry?.isFoodArticalsStored?.trim() &&
        lastGodownAddressEntry?.address?.location?.trim() &&
        lastGodownAddressEntry?.address?.district?.trim() &&
        lastGodownAddressEntry?.address?.doorNo?.trim() &&
        lastGodownAddressEntry?.address?.mmc?.trim() &&
        lastGodownAddressEntry?.address?.vtc?.trim() &&
        lastGodownAddressEntry?.address?.pinCode?.trim()?.length === 6;

    const onerror = (errors: any) => {
        console.log(errors, 'errors');
    };

    const salePointType = watch('salePointAddress.salePointType');
        console.log(salePointType, 'salePointType');

    return (
        <div>
            <FormProvider {...form}>
                <div>
                    <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
                        Sale point address
                        <span className="text-olms-secondary-red">*</span>
                    </h3>
                </div>
                <form onSubmit={handleSubmit(onSubmit, onerror)}>
                    <div className="mb-16 mt-8 w-full">
                        <div className="my-4">
                            <OlmsDropdownField
                                name="salePointAddress.salePointType"
                                control={control}
                                label="Sale Point Type"
                                items={SalePointTypes}
                                placeholder="Select Sale Point Type"
                            />
                        </div>

                        <AddressComponents namePrefix="salePointAddress.address" control={form.control} isGeolocation={true} />
                        {salePointType === 'LEASE' &&
                        <div className="my-4">
                            <DatePickerViews
                                     control={control}
                                     name='salePointAddress.leaseDate'
                                     label="Rental Agreement Validity Date"
                                     placeHolder={"Rental Agreement Validity Date"}
                                   />
                                   </div>
                        }
                        
                    </div>

                    <div className="w-full mb-16 mt-8">
                        <OlmsDocsUpload
                            name={`salePointAddress.photo`}
                            control={control}
                            label="photos"
                            subLabel="Sale point photo"
                            placeholder="Upload sale point document"
                            accept=".pdf, .doc, .docx"
                            onFileUpload={handlePhotoOfShopUploadWrapper}
                            onRemove={handlePhotoOfShopRemoveWrapper}
                        />
                    </div>
                    <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
                        Godown Address(es)
                        <span className="text-olms-secondary-red">*</span>
                    </h3>

                    <div className="rounded-lg border-2 border-olms-primary-argent bg-olms-primary-white p-6">
                        <DynamicArrayInput
                            name="godownAddress"
                            form={form}
                            defaultValue={{
                                goDownType: '',
                                address: {
                                    doorNo: '',
                                    location: '',
                                    vtc: '',
                                    mmc: '',
                                    district: '',
                                    state: '',
                                    pinCode: '',
                                } as address,
                                salePointPhoto: {} as Upload,
                                isAddressInResidentialArea: '',
                                isFoodArticalsStored: '',
                                goDownleaseDate: undefined
                            }}
                            addButton={<span className="text-white">+ Add New</span>}
                            disable={!isLastGodownAddressEntryValid}
                            removeButton={<span className="text-white">- Remove</span>}
                            title="godownAddress"
                        >

                            {(index: number) => {
                                const godownAddressType = watch(`godownAddress.${index}.goDownType`)
                                        console.log(godownAddressType, 'godownAddress');
                                    return (
                                <div
                                    key={index}
                                    className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke space-y-4"
                                >
                                    <Text className="text-olms-primary-dark text-lg font-semibold mb-2">
                                        {`Godown Address ${index + 1}`}
                                    </Text>

                                    <OlmsDropdownField
                                        name={`godownAddress.${index}.goDownType`}
                                        control={control}
                                        label="GoDownType"
                                        items={SalePointTypes}
                                        placeholder="Select GoDown Type"
                                    />

                                    <div className="mb-16 mt-8 w-full">
                                        <AddressComponents
                                            namePrefix={`godownAddress.${index}.address`}
                                            control={control}
                                            isGeolocation={true}
                                        />
                                    </div>
                                {godownAddressType === 'LEASE' &&
                                 <div className="my-4">
                                    <DatePickerViews
                                     control={control}
                                     name={`godownAddress.${index}.goDownleaseDate`}
                                     label="Rental Agreement Validity Date"
                                     placeHolder={"Rental Agreement Validity Date"}
                                   />
                                   </div>
                               }

                                    <h3 className="mb-7 text-l font-semibold text-olms-primary-dark">
                                        Whether any of above premises is situated in residential area
                                        <span className="text-olms-secondary-red">*</span>
                                    </h3>
                                    <OlmsRadioField
                                        name={`godownAddress.${index}.isAddressInResidentialArea`}
                                        control={control}
                                        options={[
                                            { label: 'Yes', value: 'yes' },
                                            { label: 'No', value: 'no' },
                                        ]}
                                    />
                                    <h3 className="mb-7 text-l font-semibold text-olms-primary-dark">
                                        Whether food articles are also stored in any of the above premises
                                        <span className="text-olms-secondary-red">*</span>
                                    </h3>
                                    <OlmsRadioField
                                        name={`godownAddress.${index}.isFoodArticalsStored`}
                                        control={control}
                                        options={[
                                            { label: 'Yes', value: 'yes' },
                                            { label: 'No', value: 'no' },
                                        ]}
                                    />

                                    <OlmsDocsUpload
                                        name={`godownAddress.${index}.salePointPhoto`}
                                        control={control}
                                        label="salePointPhoto"
                                        subLabel="Godown(S) photo"
                                        placeholder="Upload sale point document"
                                        accept=".pdf, .doc, .docx"
                                        onFileUpload={(files) => handleFileUploadWrapper(files, 'salePointPhoto', index)}
                                        onRemove={(doc: string) => handleRemoveWrapper(doc, 'salePointPhoto', index)}
                                    />
                                </div>
                                    )
                            }}
                        </DynamicArrayInput>
                    </div>

                    <div className="flex justify-between mb-52 items-center">
                        <Button
                            type="button"
                            onClick={handlePrevious}
                            className="w-48 h-14 mt-7 mr-5  text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 border-olms-primary-green flex justify-between items-center"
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
