import React, { useEffect, useState } from 'react';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { OlmsFormInput } from '@/components/olmsInputField';
import AddressComponents from '@/components/addressFields';
import { Button } from '@/components/ui/button';
import ConfirmLicenseSubmission from '@/components/shared/models/confirmLicenseSubmission';
import { OlmsYesOrNoField } from '@/components/olmsYesOrNoField';
import { RetailLicenseType } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { OlmsCheckbox } from '@/components/olmsCheckbox';

interface ResponsibleFertilizerFormProps {
    name: string;
    accessToken?: string;
    applicationId?: string;
    form: UseFormReturn<any>;
    licenseType?: string;
    disabled?: boolean;
    readonlyForUpdates?: boolean;
}

export default function ResponsibleFertilizerForm({
    name,
    accessToken,
    applicationId,
    form,
    licenseType,
    disabled = false,
    readonlyForUpdates = false,
}: ResponsibleFertilizerFormProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedMobileNumber, setSelectedMobileNumber] = useState<string | undefined>();
    const [isCheckboxChanged, setIsCheckboxChanged] = useState<boolean | undefined>(undefined);
    const { watch, setValue, resetField, trigger } = useFormContext();

    const isOutsideAp = watch(`${name}.permanentAddressOfresponsiblePersons.isOutsideAp`);
    const presentAddress = watch(`${name}.presentAddressOfResponsiblePerson`);
    const permanentAddress = watch(`${name}.permanentAddressOfresponsiblePersons`);

    useEffect(() => {
        if (isCheckboxChanged !== undefined) {
            resetField(`${name}.permanentAddressOfresponsiblePersons`);
            setValue(`${name}.permanentAddressOfresponsiblePersons.isOutsideAp`, isCheckboxChanged);
            setValue(`${name}.permanentAddressOfresponsiblePersons.state`, isCheckboxChanged === true ? '' : permanentAddress?.state || '', {
                shouldValidate: true,
            });
            setValue(`${name}.permanentAddressOfresponsiblePersons.doorNo`, '', { shouldValidate: true });
            setValue(`${name}.permanentAddressOfresponsiblePersons.location`, '', { shouldValidate: true });
            setValue(`${name}.permanentAddressOfresponsiblePersons.vtc`, '', { shouldValidate: true });
            setValue(`${name}.permanentAddressOfresponsiblePersons.mmc`, '', { shouldValidate: true });
            setValue(`${name}.permanentAddressOfresponsiblePersons.subDivision`, '', { shouldValidate: true });
            setValue(`${name}.permanentAddressOfresponsiblePersons.district`, '', { shouldValidate: true });
            setValue(`${name}.permanentAddressOfresponsiblePersons.pinCode`, '', { shouldValidate: true });
            setValue(`${name}.permanentAddressOfresponsiblePersons.coordinates`, '', { shouldValidate: true });
        }
    }, [isCheckboxChanged, resetField, setValue, name]);

    const handleSameAsPresentAddress = () => {
        if (presentAddress && !isOutsideAp) {
            Object.keys(presentAddress).forEach((key) => {
                if (key !== 'isOutsideAp') {
                    setValue(`${name}.permanentAddressOfresponsiblePersons.${key}`, presentAddress[key], {
                        shouldValidate: true,
                    });
                }
            });
        }
    };

    return (
        <div className="relative mt-4 w-full rounded-lg border-2 border-[#C1C1C1] bg-[#F4F4F4] p-6">
            {licenseType === RetailLicenseType.CO_OPERATIVE_SOCIETY && (
                <div className="my-4">
                    <Text className="text-sm font-medium text-gray-700 mb-8">
                        To apply for a Co-operative and State Marketing federation, you must possess a Bachelor of Science in
                        Agriculture or Chemistry or Diploma in Agriculture Science from a recognised University. Continue?
                        <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <OlmsYesOrNoField control={form.control} name={`${name}.toApplyCertificate`} />
                </div>
            )}
            <div className="mb-6 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
                <OlmsFormInput
                    control={form.control}
                    name={`${name}.personResponsibleDetails.name`}
                    placeholder="Full name of person responsible"
                    label="Full name of person responsible"
                    disable={disabled || readonlyForUpdates}
                />
                <OlmsFormInput
                    control={form.control}
                    name={`${name}.personResponsibleDetails.fatherName`}
                    placeholder="Person responsible's father's name"
                    label="Person responsible's father's name"
                    disable={disabled || readonlyForUpdates}
                />
                <OlmsFormInput
                    control={form.control}
                    name={`${name}.personResponsibleDetails.age`}
                    placeholder="Person responsible's age"
                    label="Person responsible's age"
                    maxLength={2}
                    type="number"
                />
                <OlmsFormInput
                    control={form.control}
                    name={`${name}.personResponsibleDetails.qualification`}
                    placeholder="Qualification"
                    label="Qualification"
                />
                <OlmsFormInput
                    control={form.control}
                    name={`${name}.personResponsibleDetails.designation`}
                    placeholder="Designation"
                    label="Designation"
                    disable={disabled}
                />
                <OlmsFormInput
                    control={form.control}
                    name={`${name}.personResponsibleDetails.mobileNumber`}
                    placeholder="Mobile number"
                    label="Mobile number"
                    maxLength={10}
                    disable={disabled}
                />
                <OlmsFormInput
                    control={form.control}
                    name={`${name}.personResponsibleDetails.email`}
                    placeholder="Email"
                    label="Email"
                    disable={disabled}
                />
            </div>
            <div className="col-span-3">
                <Text className="text-lg font-semibold text-olms-primary-dark-blue mb-5">
                    Present address of Person responsible
                    <span className="text-olms-secondary-red">*</span>
                </Text>
                <AddressComponents
                    control={form.control}
                    namePrefix={`${name}.presentAddressOfResponsiblePerson`}
                    isState={true}
                    isGeolocation={true}
                    isStateDisabled
                />
            </div>
            <div className="col-span-3 mt-5">
                <Text className="text-lg font-semibold text-olms-primary-dark-blue mb-3">
                    Permanent address of Person responsible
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
                        control={form.control}
                        name={`${name}.permanentAddressOfresponsiblePersons.isOutsideAp`}
                        label="If address is outside of AP state"
                        onChanged={(value) => setIsCheckboxChanged(value)}
                    />
                </div>
                <AddressComponents
                    control={form.control}
                    namePrefix={`${name}.permanentAddressOfresponsiblePersons`}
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
