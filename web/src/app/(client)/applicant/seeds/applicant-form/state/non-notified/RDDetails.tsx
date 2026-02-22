import React, { useEffect } from 'react';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { OlmsDatePicker } from '@/components/olmsDatePicker';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsYesOrNoField } from '@/components/olmsYesOrNoField';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { OlmsRadioField } from '@/components/OlmsRadioField'; // Added for isOutsideAp
import { personDesignation } from '@/components/utils/dropdown-options';
import { Upload, Document } from '@/sharedinterfaces/document/document.interface';
import { useParams, useSearchParams } from 'next/navigation';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { OtherUniversity, RandDPersonnalDetails } from '@/sharedinterfaces/additionalInterfaces/rdPersonalDetails.interface';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { SeedsStateApplicationType } from '@/sharedinterfaces/seeds/seedsTypes';
import { DatePickerViews } from '@/components/DatePicker';
import AddressComponents from '@/components/addressFields';
import { Designation } from '@/sharedutilities/enum/nonNotified';

export function RDDetails({
    namePrefix,
    form,
    applicationData,
    disable,
}: {
    namePrefix: string;
    form: UseFormReturn<any>;
    applicationData?: SeedsStateApplicationType;
    disable?: boolean;
}) {
    const { control, watch, setValue } = useFormContext();

    const isDsirRegister = watch(`${namePrefix}.isDsirRegister`);
    const registerOtherUniversity = watch(`${namePrefix}.otherUniversity.registerOtherUniversity`);
    const isOutsideAp = watch(`${namePrefix}.unitAddress.isOutsideAp`);

    //const { ID } = useParams<{ ID: string }>();
    const { id } = useParams<{ id: string }>();
    const search = useSearchParams();
    const applicationId = search.get('applicationId') ?? '';
    const paramsId = search.get('id') ?? '';
    const ID = id || applicationId || paramsId;
    const { handleFileUpload, handleFileRemove } = useFileHandlers();

    const handleFileUploadWrapper = async (files: Upload, fieldName: 'dsirCertificateDoc' | 'registerUniversityDoc') => {
        const uploadedDoc = await handleFileUpload(files, fieldName, ID);
        if (uploadedDoc) {
            if (fieldName === 'registerUniversityDoc') {
                form.clearErrors(`${namePrefix}.otherUniversity.${fieldName}`);
                form.setValue(`${namePrefix}.otherUniversity.${fieldName}`, uploadedDoc);
            } else {
                form.clearErrors(`${namePrefix}.${fieldName}`);
                form.setValue(`${namePrefix}.${fieldName}`, uploadedDoc);
            }
        }
    };

    const handleRemoveWrapper = async (docUrl: string, fieldName: 'dsirCertificateDoc' | 'registerUniversityDoc') => {
        if (fieldName === 'registerUniversityDoc') {
            await handleFileRemove(form, `${namePrefix}.otherUniversity.${fieldName}`, docUrl, ID, applicationData);
            form.setValue(`${namePrefix}.${fieldName}`, {} as Document);
        } else {
            await handleFileRemove(form, `${namePrefix}.otherUniversity.${fieldName}`, docUrl, ID, applicationData);
            form.setValue(`${namePrefix}.${fieldName}`, {} as Document);
        }
    };
    const persons = watch(`${namePrefix}.persons`) || [];
    const lastIndex = persons.length - 1;
    const lastEntry = persons.length > 0 ? persons[lastIndex] : {};

    const isLastEntryValid =
        persons.length === 0 ||
        (lastEntry.personType?.trim() &&
            (lastEntry.personType !== Designation.OTHERS || lastEntry.otherPersonType?.trim()) &&
            lastEntry.personName?.trim() &&
            lastEntry.fatherName?.trim() &&
            lastEntry.personAge?.trim() &&
            lastEntry.personDOJ &&
            watch(`${namePrefix}.unitAddress.doorNo`)?.trim() &&
            watch(`${namePrefix}.unitAddress.location`)?.trim() &&
            watch(`${namePrefix}.unitAddress.district`)?.trim() &&
            watch(`${namePrefix}.unitAddress.subDivision`)?.trim() &&
            watch(`${namePrefix}.unitAddress.mmc`)?.trim() &&
            watch(`${namePrefix}.unitAddress.vtc`)?.trim() &&
            watch(`${namePrefix}.unitAddress.pinCode`)?.trim() &&
            watch(`${namePrefix}.unitAddress.state`)?.trim());

    return (
        <div>
            <div className="mt-4">
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-2">
                    R&D Unit Address <span className="text-olms-secondary-red">*</span>
                </Text>
                <OlmsRadioField
                    control={control}
                    name={`${namePrefix}.unitAddress.isOutsideAp`}
                    options={[
                        { label: 'Inside AP', value: false },
                        { label: 'Outside AP', value: true },
                    ]}
                    disabled={disable}
                />
                <div className="mt-4">
                    <AddressComponents
                        control={control}
                        namePrefix={`${namePrefix}.unitAddress`}
                        isState={true}
                        isStateDisabled={!isOutsideAp}
                        disable={disable}
                    />
                </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-x-12 gap-y-5">
                <DatePickerViews
                    control={control}
                    name={`${namePrefix}.dateOfEstablishment`}
                    label="Date of Establishment"
                    placeHolder="Date of Establishment"
                    hideFutureDates
                />
            </div>
            {/* {personType && ( */}
            <div className="mt-6">
                <DynamicArrayInput
                    form={form}
                    name={`${namePrefix}.persons`}
                    defaultValue={{
                        personType: '',
                        personName: '',
                        fatherName: '',
                        personAge: undefined,
                        personDOJ: undefined,
                        // personSpecialization: "",
                    }}
                    addButton={<span className="text-white">+ Add Person</span>}
                    disable={!isLastEntryValid}
                    title="R&D Personnel Details"
                >
                    {(index) => {
                        const personType = watch(`${namePrefix}.persons.${index}.personType`);

                        return (
                            <div className="mt-4 rounded-[5px] border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
                                <Text className="text-md mb-4 text-left font-semibold text-black">
                                    Head of R & D unit {index + 1}
                                </Text>
                                <div className="grid grid-cols-3 gap-x-12 gap-y-5">
                                    <OlmsDropdownField
                                        control={control}
                                        items={personDesignation}
                                        name={`${namePrefix}.persons.${index}.personType`}
                                        label="Person Type"
                                        placeholder="Person Type"
                                    />
                                    {personType === Designation.OTHERS && (
                                        <OlmsFormInput
                                            control={control}
                                            name={`${namePrefix}.persons.${index}.otherPersonType`}
                                            label="Other"
                                            placeholder="Other"
                                        />
                                    )}
                                    <OlmsFormInput
                                        control={control}
                                        name={`${namePrefix}.persons.${index}.personName`}
                                        label="Person Name"
                                        placeholder="Person Name"
                                    />
                                    <OlmsFormInput
                                        control={control}
                                        name={`${namePrefix}.persons.${index}.fatherName`}
                                        label="Father's Name"
                                        placeholder="Father's Name"
                                    />
                                    <OlmsFormInput
                                        control={control}
                                        name={`${namePrefix}.persons.${index}.personAge`}
                                        label="Age"
                                        placeholder="Age"
                                    />
                                    {/* <OlmsFormInput
                  control={control}
                  name={`${namePrefix}.persons.${index}.personSpecialization`}
                  label="Specialization"
                  placeholder="Specialization"
                /> */}
                                    <DatePickerViews
                                        control={control}
                                        name={`${namePrefix}.persons.${index}.personDOJ`}
                                        label="Date of Joining"
                                        placeHolder="Date of Joining"
                                        hideFutureDates
                                    />
                                </div>
                            </div>
                        );
                    }}
                </DynamicArrayInput>
            </div>
            {/* )} */}

            <div className="mt-6 rounded-[5px] border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
                <Text className="h-[20px] text-left font-[Poppins] text-[14px] font-medium leading-[12px] tracking-[0px] text-black opacity-100">
                    Whether R & D is DSIR recognized?
                </Text>
                <div className="mt-2 flex space-x-6">
                    <OlmsYesOrNoField control={control} name={`${namePrefix}.isDsirRegister`} />
                </div>

                {isDsirRegister && (
                    <div className="mt-4 grid grid-cols-3 gap-x-10 gap-y-7">
                        <OlmsFormInput
                            control={control}
                            name={`${namePrefix}.dsirRegisterNo`}
                            label="DSIR Registration number"
                            placeholder="DSIR Registration number"
                        />
                        <DatePickerViews
                            control={control}
                            name={`${namePrefix}.dsirRegisterDateOfValidity`}
                            label="Date of validity"
                            placeHolder="Date of validity"
                            hidePastDates
                        />
                        <OlmsDocsUpload
                            isPDFAllowed={true}
                            control={control}
                            name={`${namePrefix}.dsirCertificateDoc`}
                            label="dsirCertificateDoc"
                            subLabel="Upload DSIR registered document"
                            onFileUpload={(files: Upload) => {
                                handleFileUploadWrapper(files, 'dsirCertificateDoc');
                            }}
                            onRemove={(doc: string) => handleRemoveWrapper(doc, 'dsirCertificateDoc')}
                        />
                    </div>
                )}
            </div>

            <div className="mt-6 rounded-[5px] border border-[#C1C1C1] bg-[#F4F4F4] p-6 opacity-100">
                <Text className="h-[20px] text-left font-[Poppins] text-[14px] font-medium leading-[12px] tracking-[0px] text-black opacity-100">
                    Registration from any other university?
                </Text>
                <div className="mt-2 flex space-x-6">
                    <OlmsYesOrNoField control={control} name={`${namePrefix}.otherUniversity.registerOtherUniversity`} />
                </div>

                {registerOtherUniversity && (
                    <div className="mt-4 grid grid-cols-3 gap-x-10 gap-y-7">
                        <OlmsFormInput
                            control={control}
                            name={`${namePrefix}.otherUniversity.dsirRegisterUniversityNo`}
                            label="University Registration number"
                            placeholder="University Registration number"
                        />
                        <OlmsFormInput
                            control={control}
                            name={`${namePrefix}.otherUniversity.recognizedBy`}
                            label="Recognized By"
                            placeholder="Recognized By"
                        />
                        <DatePickerViews
                            control={control}
                            name={`${namePrefix}.otherUniversity.dsirRegisterUniversityDate`}
                            label="Date of validity"
                            placeHolder="Date of validity"
                            hidePastDates
                        />
                        <OlmsDocsUpload
                            isPDFAllowed={true}
                            control={control}
                            name={`${namePrefix}.otherUniversity.registerUniversityDoc`}
                            label="registerUniversityDoc"
                            subLabel="Upload university registered document"
                            onFileUpload={(files: Upload) => {
                                handleFileUploadWrapper(files, 'registerUniversityDoc');
                            }}
                            onRemove={(doc: string) => handleRemoveWrapper(doc, 'registerUniversityDoc')}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
