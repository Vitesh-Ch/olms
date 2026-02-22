'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { useFieldArray } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import {
    DistrictAmendmentType,
    ResponsiblePersonChangeDocs,
    StateAmendmentType,
} from '@/sharedinterfaces/seeds/amendment/amendment.interface';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OlmsFormInput } from '@/components/olmsInputField';
import { ResponsiblePersonType } from '@/sharedutilities/enum/responsiblePersonType';
import { responsiblePersonsRoles } from '@/components/utils/dropdown-options';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useSession } from 'next-auth/react';
import { useLoading } from '@/hooks/use-loading';
import { useSearchParams } from 'next/navigation';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { AmendmentLicense } from '@/sharedinterfaces/checkList/seeds/state/amendmentLicense';
import { SeedsApplicationType } from '@/sharedinterfaces/seeds/seedsTypes';
import AddressComponents from '@/components/addressFields';
import ResponsiblePersonForm from '../../district/ResponsiblePersonForm';
import ResponsiblePersonTypeSelector from '../../district/ResponsiblePersonTypeSelector';
import { Button } from '@/components/ui/button';
import OlmsAadhaarField from '@/components/aadhaarNumberField';
import LegacyAddressComponent from '@/app/(client)/(govt-users)/legacy-data/LegacyAddressComponent';

export default function ChangeResponsiblePerson({
    form,
    amendmentApplication,
    responsibleFor,
}: {
    amendmentApplication: SeedsApplicationType;
    form: UseFormReturn<any>;
    responsibleFor: (responsibleFor: string) => void;
}) {
    const { control, watch, formState } = form;
    const { errors, isSubmitted } = formState;
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();
    const id = searchParams.get('applicationId') as string;
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();
    const { showLoading, hideLoading } = useLoading();
    const [show, setShow] = useState<boolean>(false);
    const [selectedOption, setSelectedOption] = useState<'legalAndDayToDay' | 'both' | undefined>(undefined);
    const [originalNewPersons, setOriginalNewPersons] = useState<any[]>([]);
    const [originalOption, setOriginalOption] = useState<'legalAndDayToDay' | 'both' | undefined>(undefined);

    const { fields: oldFields } = useFieldArray({
        control,
        name: 'changeOfPersonResponsible.oldPerson',
    });

    const { fields: newFields, replace } = useFieldArray({
        control,
        name: 'changeOfPersonResponsible.newPerson',
    });

    const [hasDisable, setHasDisable] = useState(false);
    const watchedSelectedOption = watch('changeOfPersonResponsible.newPerson')?.length > 0 ? selectedOption : undefined;
    useEffect(() => {
        const check = 'age' in (amendmentApplication?.formData?.responsiblePersons?.[0] || {});
        setHasDisable(check);
    }, [amendmentApplication]);

    const getInitialDocs = useCallback(
        (data?: StateAmendmentType | DistrictAmendmentType): ResponsiblePersonChangeDocs => ({
            requestLetter: data?.changeOfPersonResponsible?.requiredDocs?.requestLetter || [],
            originalSeedLicense: data?.changeOfPersonResponsible?.requiredDocs?.originalSeedLicense || [],
            bioDataPerson: data?.changeOfPersonResponsible?.requiredDocs?.bioDataPerson || [],
            nomination: data?.changeOfPersonResponsible?.requiredDocs?.nomination || [],
            nonConvitionCertificate: data?.changeOfPersonResponsible?.requiredDocs?.nonConvitionCertificate || [],
            latestFormD: data?.changeOfPersonResponsible?.requiredDocs?.latestFormD || [],
            otherRelevantDocuments: data?.changeOfPersonResponsible?.requiredDocs?.otherRelevantDocuments || [],
            both: data?.changeOfPersonResponsible?.requiredDocs?.both || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<ResponsiblePersonChangeDocs>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );

    useEffect(() => {
        console.log('ChangeOfResponsbilePerson', amendmentApplication);
        if (amendmentApplication?.formData?.responsiblePersons) {
            const personsArray = Array.isArray(amendmentApplication?.formData?.responsiblePersons)
                ? amendmentApplication?.formData?.responsiblePersons
                : [];
            form.reset({
                ...form.getValues(),
                changeOfPersonResponsible: {
                    ...form.getValues('changeOfPersonResponsible'),
                    oldPerson: personsArray.length ? personsArray : [{}],
                },
            });
        }
    }, [amendmentApplication?.formData, form]);

    useEffect(() => {
        const requiredDocs = amendmentApplication?.amendmentData?.changeOfPersonResponsible?.requiredDocs;
        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));
            form.reset({
                ...form.getValues(),
                changeOfPersonResponsible: {
                    ...form.getValues('changeOfPersonResponsible'),
                    requiredDocs: requiredDocs || {},
                },
            });
        }
    }, [amendmentApplication?.amendmentData, form, getInitialDocs]);

    const hasInitialized = useRef(false);
    useEffect(() => {
        if (!hasInitialized.current && amendmentApplication?.amendmentData?.changeOfPersonResponsible?.newPerson) {
            const newPersons = amendmentApplication.amendmentData.changeOfPersonResponsible.newPerson;
            if (newPersons.length > 0) {
                let initialOption: 'legalAndDayToDay' | 'both' | undefined;
                if (
                    newPersons.length === 2 &&
                    newPersons.some((p) => p.responsibleFor === ResponsiblePersonType.LEGAL_MATTERS) &&
                    newPersons.some((p) => p.responsibleFor === ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES)
                ) {
                    initialOption = 'legalAndDayToDay';
                } else if (newPersons.length === 1 && newPersons[0].responsibleFor === ResponsiblePersonType.BOTH) {
                    initialOption = 'both';
                }

                if (initialOption) {
                    setSelectedOption(initialOption);
                    setOriginalOption(initialOption);
                    setOriginalNewPersons(newPersons);
                    replace(newPersons);
                    setShow(true);
                    form.setValue('changeOfPersonResponsible.responsibleFor', initialOption, { shouldValidate: true });
                }
            }
            hasInitialized.current = true;
        }
    }, [amendmentApplication?.amendmentData, replace, form]);

    const handleOptionChange = (value: 'legalAndDayToDay' | 'both') => {
        if (value !== selectedOption) {
            setSelectedOption(value);
            setShow(true);

            form.setValue('changeOfPersonResponsible.responsibleFor', value, { shouldValidate: true });

            const getDefaultValues = (type: ResponsiblePersonType) => ({
                age: '',
                aadhaarNumber: '',
                designation: '',
                fatherName: '',
                mobileNumber: '',
                name: '',
                postalAddress: {
                    district: '',
                    doorNo: '',
                    location: '',
                    mmc: '',
                    vtc: '',
                    pinCode: '',
                    isOutsideAp: false,
                    state: 'Andhra Pradesh',
                },
                residentialAddress: {
                    district: '',
                    doorNo: '',
                    location: '',
                    mmc: '',
                    vtc: '',
                    pinCode: '',
                    isOutsideAp: false,
                    state: '',
                },
                isMobileNumberVerified: undefined,
                responsibleFor: type,
            });

            if (value === originalOption && originalNewPersons.length > 0) {
                replace(originalNewPersons);
            } else {
                const newValues =
                    value === 'legalAndDayToDay'
                        ? [
                            getDefaultValues(ResponsiblePersonType.LEGAL_MATTERS),
                            getDefaultValues(ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES),
                        ]
                        : [getDefaultValues(ResponsiblePersonType.BOTH)];
                replace(newValues);
            }
        }
    };

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'changeOfPersonResponsible.requiredDocs',
    });

    useEffect(() => {
        if (selectedOption) {
            responsibleFor(selectedOption);
        }
    }, [selectedOption]);

    const renderOldPersons = () => {
        return oldFields.map((field, index) => (
            <div key={field.id} className="relative mt-4 w-full rounded-lg border-2 border-[#C1C1C1] bg-[#F4F4F4] p-6">
                <Text className="mb-4 text-left font-medium text-black">Responsible Person {index + 1}</Text>
                <div className="mb-6 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
                    <OlmsDropdownField
                        control={control}
                        name={`changeOfPersonResponsible.oldPerson.${index}.responsibleFor`}
                        label="Responsible person For"
                        items={responsiblePersonsRoles}
                        placeholder="Select role"
                        disable={hasDisable}
                    />
                    <OlmsFormInput
                        control={control}
                        name={`changeOfPersonResponsible.oldPerson.${index}.name`}
                        placeholder="Enter name of the person"
                        label="Name of the person"
                        disable={hasDisable}
                    />
                    <OlmsFormInput
                        control={control}
                        name={`changeOfPersonResponsible.oldPerson.${index}.fatherName`}
                        placeholder="Enter person father’s name"
                        label="Person father’s name"
                        disable={hasDisable}
                    />
                    <OlmsFormInput
                        control={control}
                        name={`changeOfPersonResponsible.oldPerson.${index}.age`}
                        placeholder="Enter Age"
                        type="number"
                        label="Age"
                        disable={hasDisable}
                    />
                    <OlmsFormInput
                        control={control}
                        name={`changeOfPersonResponsible.oldPerson.${index}.designation`}
                        placeholder="Enter Designation"
                        label="Designation"
                        disable={hasDisable}
                    />
                    <OlmsAadhaarField form={form} name={`changeOfPersonResponsible.oldPerson.${index}.aadharNumber`} />

                    <OlmsFormInput
                        control={control}
                        name={`changeOfPersonResponsible.oldPerson.${index}.mobileNumber`}
                        placeholder="Enter Phone Number"
                        type="tel"
                        maxLength={10}
                        label="Phone No"
                        disable={hasDisable}
                    />
                    <div className="flex flex-col justify-start items-start gap-2">
                        <Button
                            type="button"
                            className="p-2 rounded-md bg-olms-linear-gradient text-sm text-white hover:opacity-90"
                            style={{
                                background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                            }}
                            disabled={watch(`changeOfPersonResponsible.oldPerson.${index}.isMobileNumberVerified`)}
                        >
                            Verified
                        </Button>
                    </div>
                </div>
                <div className="col-span-3">
                    <Text className="text-lg font-semibold text-olms-primary-dark-blue my-2">Residential Address</Text>
                    <AddressComponents
                        control={control}
                        namePrefix={`changeOfPersonResponsible.oldPerson.${index}.residentialAddress`}
                        isState={true}
                        disable={hasDisable}
                    />
                </div>
                <div className="col-span-3">
                    <Text className="text-lg font-semibold text-olms-primary-dark-blue my-2">Postal Address</Text>
                    <AddressComponents
                        control={control}
                        namePrefix={`changeOfPersonResponsible.oldPerson.${index}.postalAddress`}
                        isState={true}
                        disable={hasDisable}
                    />
                </div>
            </div>
        ));
    };

    const renderOldLegacyPersons = () => {
        return oldFields.map((field, index) => (
            <div key={field.id} className="relative mt-4 w-full rounded-lg border-2 border-[#C1C1C1] bg-[#F4F4F4] p-6">
                <Text className="mb-4 text-left font-medium text-black">Responsible Person {index + 1}</Text>
                <div className="mb-6 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
                    <OlmsFormInput
                        control={control}
                        name={`changeOfPersonResponsible.oldPerson.${index}.name`}
                        placeholder="Enter name of the person"
                        label="Name of the person"
                        disable={true}
                    />
                    <OlmsFormInput
                        control={control}
                        name={`changeOfPersonResponsible.oldPerson.${index}.fatherName`}
                        placeholder="Enter person father’s name"
                        label="Person father’s name"
                        disable={true}
                    />

                    <OlmsFormInput
                        control={control}
                        name={`changeOfPersonResponsible.oldPerson.${index}.mobileNumber`}
                        placeholder="Enter Phone Number"
                        type="tel"
                        maxLength={10}
                        label="Phone No"
                        disable={true}
                    />
                </div>

                <div className="h-auto bg-white border-2 border-[#C1C1C1] rounded-[8px] mt-6 mb-16 p-6">
                    <Text className="text-lg font-semibold text-olms-primary-dark-blue my-2">Postal Address</Text>
                    <LegacyAddressComponent
                        namePrefix={`changeOfPersonResponsible.oldPerson.${index}.postalAddress`}
                        control={form.control}
                        disable={true}
                        isState={false}
                        isTextFields={true}
                    />
                </div>
            </div>
        ));
    };
    const getFilteredDocuments = () => {
        const allDocs = changePersonResponsibleItem?.changePersonResponsible || [];

        if (watchedSelectedOption === 'legalAndDayToDay') {
            return allDocs.filter((doc) => doc.key !== 'both');
        }

        if (watchedSelectedOption === 'both') {
            return allDocs.filter((doc) => doc.key !== 'bioDataPerson' && doc.key !== 'nomination');
        }
        return allDocs.filter((doc) => !['bioDataPerson', 'nomination', 'both'].includes(doc.key));
    };

    const changePersonResponsibleItem = AmendmentLicense.find((item) => item.title === 'Change of person responsible');

    return (
        <div className="mt-6 mb-6">
            <Text className="mb-6 text-left font-poppins text-xl font-medium tracking-tight text-[#0B5F72] opacity-100">
                Existing responsible person
            </Text>

            {hasDisable ? renderOldPersons() : renderOldLegacyPersons()}

            <Text className="mb-6 mt-10 text-left font-poppins text-xl font-medium tracking-tight text-[#0B5F72] opacity-100">
                Proposed responsible person(s) <span className="text-olms-secondary-red">*</span>
            </Text>

            <div className="rounded-lg border-2 border-[#C1C1C1] bg-[#ffffff] p-6">
                <ResponsiblePersonTypeSelector
                    selectedOption={selectedOption}
                    onOptionChange={handleOptionChange}
                    error={
                        isSubmitted && (errors.changeOfPersonResponsible as any)?.responsibleFor?.message
                            ? ((errors.changeOfPersonResponsible as any).responsibleFor.message as string)
                            : undefined
                    }
                    responsiblePerson1={"Legal & Day to Day"}
                    responsiblePerson2={"If both are same"}
                />

                {show && (
                    <ResponsiblePersonForm
                        control={control}
                        form={form}
                        fields={newFields}
                        name="changeOfPersonResponsible.newPerson"
                        getLegal={selectedOption === 'legalAndDayToDay'}
                        getBoth={selectedOption === 'both'}
                        accessToken={accessToken}
                        applicationId={id as string}
                    />
                )}
            </div>

            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                    List of Required Documents <span className="text-olms-secondary-red">*</span>
                </Text>
                <Text className="text-xs text-black font-semibold mt-1 mb-4">Change of Responsible Person</Text>
                <div className="grid gap-x-20 gap-y-6 mt-5">
                    {getFilteredDocuments().map(({ key, text }) => {
                        return (
                            <OlmsFileUpload
                                key={key}
                                control={control}
                                name={`changeOfPersonResponsible.requiredDocs.${key}`}
                                label={key}
                                text={text}
                                onFileUpload={(files) => handleFilesUpload(files, key as keyof ResponsiblePersonChangeDocs)}
                                selectedFiles={
                                    uploadDocuments[key as keyof ResponsiblePersonChangeDocs]?.map((file) => file.name) || []
                                }
                                onRemove={(file) =>
                                    handleFilesRemove(
                                        file,
                                        key as keyof ResponsiblePersonChangeDocs,
                                        id as string,
                                        amendmentApplication
                                    )
                                }
                            />
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
