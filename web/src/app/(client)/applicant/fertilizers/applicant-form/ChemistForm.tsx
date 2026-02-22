import React, { useEffect, useState } from 'react';
import { Control, Controller, useFormContext } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { OlmsFormInput } from '@/components/olmsInputField';
import AddressComponents from '@/components/addressFields';
import { Button } from '@/components/ui/button';
import ConfirmLicenseSubmission from '@/components/shared/models/confirmLicenseSubmission';
import { OlmsCheckbox } from '@/components/olmsCheckbox';

interface ChemistFormProps {
    control: Control<any>;
    name: string;
    accessToken?: string;
    applicationId?: string;
    isDisabledFields?: boolean;
    readonlyForUpdates?: boolean;
}

export default function ChemistForm({
    control,
    name,
    accessToken,
    applicationId,
    isDisabledFields = false,
    readonlyForUpdates,
}: ChemistFormProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedMobileNumber, setSelectedMobileNumber] = useState<string | undefined>();
    const [isCheckboxChanged, setIsCheckboxChanged] = useState<boolean | undefined>(undefined);
    const { watch, setValue, resetField } = useFormContext();

    const isOutsideAp = watch(`${name}.permanentChemistAddress.isOutsideAp`);

    const presentAddress = watch(`${name}.presentChemistAddress`);
    const permanentAddress = watch(`${name}.permanentChemistAddress`);

    useEffect(() => {
        if (isCheckboxChanged !== undefined) {
            resetField(`${name}.permanentChemistAddress`);
            setValue(`${name}.permanentChemistAddress.isOutsideAp`, isCheckboxChanged);
            setValue(`${name}.permanentChemistAddress.state`, isCheckboxChanged === true ? '' : permanentAddress?.state || '', { shouldValidate: true });
            setValue(`${name}.permanentChemistAddress.doorNo`, '', { shouldValidate: true });
            setValue(`${name}.permanentChemistAddress.location`, '', { shouldValidate: true });
            setValue(`${name}.permanentChemistAddress.vtc`, '', { shouldValidate: true });
            setValue(`${name}.permanentChemistAddress.mmc`, '', { shouldValidate: true });
            setValue(`${name}.permanentChemistAddress.subDivision`, '', { shouldValidate: true });
            setValue(`${name}.permanentChemistAddress.district`, '', { shouldValidate: true });
            setValue(`${name}.permanentChemistAddress.pinCode`, '', { shouldValidate: true });
            setValue(`${name}.permanentChemistAddress.coordinates`, '', { shouldValidate: true });
        }
    }, [isCheckboxChanged, resetField, setValue, name]);

    const handleSameAsPresentAddress = () => {
        if (presentAddress && !isOutsideAp) {
            Object.keys(presentAddress).forEach((key) => {
                if (key !== 'isOutsideAp') {
                    setValue(`${name}.permanentChemistAddress.${key}`, presentAddress[key], { shouldValidate: true });
                }
            });
        }
    };

    return (
        <div className="relative mt-4 w-full rounded-lg border-2 border-[#C1C1C1] bg-[#F4F4F4] p-6">
            <div className="mb-6 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
                <OlmsFormInput
                    control={control}
                    name={`${name}.detailsOfChemist.name`}
                    placeholder="Full name of Chemist"
                    label="Full name of Chemist"
                    disable={isDisabledFields || readonlyForUpdates}
                />
                <OlmsFormInput
                    control={control}
                    name={`${name}.detailsOfChemist.fatherName`}
                    placeholder="Chemist's father's name"
                    label="Chemist's father's name"
                    disable={isDisabledFields || readonlyForUpdates}
                />
                <OlmsFormInput
                    control={control}
                    name={`${name}.detailsOfChemist.age`}
                    placeholder="Chemist's age"
                    label="Chemist's age"
                    type="number"
                    maxLength={2}
                />
                <OlmsFormInput
                    control={control}
                    name={`${name}.detailsOfChemist.qualification`}
                    placeholder="Qualification"
                    label="Qualification"
                />
                <OlmsFormInput
                    control={control}
                    name={`${name}.detailsOfChemist.designation`}
                    placeholder="Designation"
                    label="Designation"
                />

                <OlmsFormInput
                    control={control}
                    name={`${name}.detailsOfChemist.mobileNumber`}
                    placeholder="Mobile number"
                    maxLength={10}
                    label="Mobile number"
                />
                <OlmsFormInput control={control} name={`${name}.detailsOfChemist.email`} placeholder="Email" label="Email" />
            </div>
            <div className="col-span-3">
                <Text className="text-lg font-semibold text-olms-primary-dark-blue mb-5">
                    Present address of chemist
                    <span className="text-olms-secondary-red">*</span>
                </Text>
                <AddressComponents
                    control={control}
                    namePrefix={`${name}.presentChemistAddress`}
                    isState={true}
                    isGeolocation={true}
                    isStateDisabled
                />
            </div>
            <div className="col-span-3 mt-5">
                <Text className="text-lg font-semibold text-olms-primary-dark-blue mb-3">
                    Permanent address of chemist
                    <span className="text-olms-secondary-red">*</span>
                </Text>
                <div className="flex justify-start mb-5">
                    <Button
                        type="button"
                        onClick={handleSameAsPresentAddress}
                        disabled={isOutsideAp}
                        className={`py-2 px-4 rounded-md transition text-white ${
                            isOutsideAp ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#2F4859] hover:opacity-90'
                        }`}
                    >
                        Same as present address
                    </Button>
                </div>
                <div className="mb-4">
                    <OlmsCheckbox
                        control={control}
                        name={`${name}.permanentChemistAddress.isOutsideAp`}
                        label="If address is outside of AP state"
                        onChanged={(value) => setIsCheckboxChanged(value)}
                    />
                </div>
                <AddressComponents
                    control={control}
                    namePrefix={`${name}.permanentChemistAddress`}
                    isState={true}
                    isGeolocation={true}
                    isStateDisabled
                />
            </div>
            <ConfirmLicenseSubmission
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedMobileNumber(undefined);
                }}
                mobileNumber={selectedMobileNumber}
                applicationId={applicationId}
                accessToken={accessToken}
                selectedType="district"
                isResponsiblePersonVerification={true}
            />
        </div>
    );
}
