import React, { useState, useEffect } from "react";
import { Control, FieldArrayWithId, useFormContext, UseFormReturn } from "react-hook-form";
import { Text } from "@/components/ui/typography";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { OlmsFormInput } from "@/components/olmsInputField";
import { responsiblePersonsRoles } from "@/components/utils/dropdown-options";
import AddressComponents from "@/components/addressFields";
import { OlmsRadioField } from "@/components/OlmsRadioField";
import { Button } from "@/components/ui/button";
import ConfirmLicenseSubmission from "@/components/shared/models/confirmLicenseSubmission";
import { signWithOtp } from "@/actions/sign/signWithOtp";
import {
  useApiErrorHandler,
  useApiSuccessHandler,
} from "@/components/utils/error-handles";
import OlmsAadhaarField from "@/components/aadhaarNumberField";
import { Checkbox } from "@/components/ui/checkbox";

interface ResponsiblePersonFormProps {
  control: Control<any>;
  form: UseFormReturn<any>;
  fields: FieldArrayWithId<any, "newPerson", "id">[];
  name: string;
  getLegal: boolean;
  getBoth: boolean;
  accessToken?: string;
  applicationId?: string;
}

export default function ResponsiblePersonForm({
  control,
  fields,
  name,
  getLegal,
  form,
  accessToken,
  applicationId,
}: ResponsiblePersonFormProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMobileNumber, setSelectedMobileNumber] = useState<
    string | undefined
  >();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [copyFromResidentialToPostal, setCopyFromResidentialToPostal] = useState<(boolean | undefined)[]>([]);
  const { getValues, watch, setValue, trigger } = useFormContext();
  const handleApiError = useApiErrorHandler();
  const showSuccessToast = useApiSuccessHandler();
  const [selectedResposnsiblePerson, setSelectedResposnsiblePerson] = useState<string | undefined>();

  const handleVerifyPhoneNumber = (
    mobileNumber: string | undefined,
    personName: string | undefined,
    index: number
  ) => {
    setSelectedMobileNumber(mobileNumber);
    setSelectedResposnsiblePerson(personName);
    setSelectedIndex(index);
    setIsModalOpen(true);
  };

  const handleVerificationSuccess = async (otp: string) => {
    if (
      selectedMobileNumber &&
      applicationId &&
      accessToken &&
      selectedIndex !== null
    ) {
      try {
        const res = await signWithOtp(
          selectedMobileNumber,
          applicationId,
          accessToken,
          otp,
          false,
          true
        );

        if (res === true) {
          showSuccessToast("Mobile number verified successfully!!");
          setValue(`${name}.${selectedIndex}.isMobileNumberVerified`, true);
          trigger(`${name}.${selectedIndex}.isMobileNumberVerified`);
          setIsModalOpen(false);
          setSelectedIndex(null);
          setSelectedMobileNumber(undefined);
        }
      } catch (error) {
        handleApiError(error);
      }
    }
  };

  const handleCopyAddress = (index: number, checked: boolean) => {
    if (checked) {
      const residentialAddress = getValues(`${name}.${index}.residentialAddress`);
      setValue(`${name}.${index}.postalAddress`, { ...residentialAddress }, {
        shouldValidate: true,
        shouldDirty: true,
      });
      setCopyFromResidentialToPostal((prev) => {
        const newState = [...prev];
        newState[index] = true;
        return newState;
      });
    } else {
      setValue(
        `${name}.${index}.postalAddress`,
        {
          doorNo: '',
          location: '',
          vtc: '',
          mmc: '',
          district: '',
          pinCode: '',
          coordinates: '',
          subDivision: '',
          state: 'Andhra Pradesh',
          isOutsideAp: undefined,
        },
        { shouldValidate: true, shouldDirty: true }
      );
      setCopyFromResidentialToPostal((prev) => {
        const newState = [...prev];
        newState[index] = false;
        return newState;
      });
      trigger(`${name}.${index}.postalAddress`);
    }
  };

  useEffect(() => {
    const initialCopyState = new Array(fields.length).fill(undefined);

    fields.forEach((_, index) => {
      const residentialAddress = getValues(`${name}.${index}.residentialAddress`);
      const postalAddress = getValues(`${name}.${index}.postalAddress`);
      const isStateFildsValid =
        residentialAddress?.doorNo && residentialAddress?.location &&
        residentialAddress?.vtc && residentialAddress?.mmc && residentialAddress?.district &&
        residentialAddress?.pinCode && residentialAddress?.subDivision
      const isPostalStateFildsValid =
        postalAddress?.doorNo && postalAddress?.location && postalAddress?.vtc &&
        postalAddress?.mmc && postalAddress?.district && postalAddress?.pinCode && postalAddress?.subDivision

      const isStateValid =
        residentialAddress !== undefined &&
        residentialAddress !== null &&
        residentialAddress !== '{}' &&
        postalAddress !== undefined &&
        postalAddress !== null &&
        postalAddress !== '{}' && isStateFildsValid && isPostalStateFildsValid;

      if (isStateValid) {
        const isRestEqual = JSON.stringify(residentialAddress) === JSON.stringify(postalAddress);
        if (isRestEqual && isStateValid) {
          initialCopyState[index] = true;
        }
      }
    });

    setCopyFromResidentialToPostal(initialCopyState);
  }, [fields, getValues, name]);


  return (
    <>
      {fields.map((field, index) => {
        const isVerified = watch(`${name}.${index}.isMobileNumberVerified`);
        const residentialAddress = watch(`${name}.${index}.residentialAddress.isOutsideAp`);
        const postalAddress = watch(`${name}.${index}.postalAddress.isOutsideAp`);

        return (
          <div
            key={field.id}
            className="relative mt-4 w-full rounded-lg border-2 border-[#C1C1C1] bg-[#F4F4F4] p-6"
          >
            <Text className="mb-4 text-left font-medium text-black">
              Responsible Person {index + 1}
            </Text>
            <div className="mb-6 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
              <OlmsDropdownField
                control={control}
                name={`${name}.${index}.responsibleFor`}
                label="Responsible person For"
                items={responsiblePersonsRoles}
                placeholder="Select role"
                disable
              />
              <OlmsFormInput
                control={control}
                name={`${name}.${index}.name`}
                placeholder="Enter name of the person"
                label="Name of the person"
              />
              <OlmsFormInput
                control={control}
                name={`${name}.${index}.fatherName`}
                placeholder="Enter person father’s name"
                label="Person father’s name"
              />
              <OlmsFormInput
                control={control}
                name={`${name}.${index}.age`}
                placeholder="Enter Age"
                type="number"
                label="Age"
              />
              <OlmsFormInput
                control={control}
                name={`${name}.${index}.designation`}
                placeholder="Enter Designation"
                label="Designation"
              />
              <OlmsFormInput
                control={control}
                name={`${name}.${index}.emailID`}
                label="Email Id"
                placeholder="Email Id"
              />
              <OlmsAadhaarField form={form} name={`${name}.${index}.aadharNumber`} />

              <OlmsFormInput
                control={control}
                name={`${name}.${index}.mobileNumber`}
                placeholder="Enter Phone Number"
                type="tel"
                maxLength={10}
                label="Phone No"
                disable={isVerified}
              />
              <div className="flex flex-col justify-start items-start gap-2">
                <Button
                  type="button"
                  className="p-2 rounded-md bg-olms-linear-gradient text-sm text-white hover:opacity-90"
                  style={{
                    background:
                      "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
                  }}
                  onClick={() =>
                    handleVerifyPhoneNumber(
                      getValues(`${name}.${index}.mobileNumber`),
                      getValues(`${name}.${index}.name`),
                      index
                    )
                  }
                  disabled={
                    !watch(`${name}.${index}.mobileNumber`) || isVerified
                  }
                >
                  {isVerified ? "Verified" : "Verify Phone Number"}
                </Button>
                {getValues(`${name}.${index}.mobileNumber`) &&
                  (isVerified === undefined || isVerified === false) && (
                    <div className="text-[12px] font-semi-bold text-olms-secondary-red">
                      Mobile number verification is required
                    </div>
                  )}
              </div>
            </div>

            <div className="col-span-3">
              <Text className="text-lg font-semibold text-olms-primary-dark-blue my-2">
                Residential Address
              </Text>
              {getLegal && index === 0 && (
                <div className="mb-4">
                  <OlmsRadioField
                    control={control}
                    name={`${name}.${index}.residentialAddress.isOutsideAp`}
                    options={[
                      { label: "Inside AP", value: false },
                      { label: "Outside AP", value: true },
                    ]}
                  />
                </div>
              )}
              <AddressComponents
                control={control}
                namePrefix={`${name}.${index}.residentialAddress`}
                isState={true}
                isStateDisabled={!residentialAddress}
              />
            </div>

            <div className="col-span-3 my-4 flex flex-col space-y-2">
              <div className="flex items-center">
                <Checkbox
                  id={`copyFromResidentialToPostal-${index}`}
                  className="mr-2"
                  checked={copyFromResidentialToPostal[index] ?? false}
                  onCheckedChange={(checked) => handleCopyAddress(index, !!checked)}
                />
                <label htmlFor={`copyFromResidentialToPostal-${index}`} className="text-sm text-black">
                  Same as Residential Address
                </label>
              </div>
            </div>

            <div className="col-span-3">
              <Text className="text-lg font-semibold text-olms-primary-dark-blue my-2">
                Postal Address
              </Text>
              {getLegal && index === 0 && (
                <div className="mb-4">
                  <OlmsRadioField
                    control={control}
                    name={`${name}.${index}.postalAddress.isOutsideAp`}
                    options={[
                      { label: "Inside AP", value: false },
                      { label: "Outside AP", value: true },
                    ]}
                  />
                </div>
              )}
              <AddressComponents
                control={control}
                namePrefix={`${name}.${index}.postalAddress`}
                isState={true}
                isStateDisabled={!postalAddress}
              />
            </div>
          </div>
        );
      })}
      <ConfirmLicenseSubmission
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedIndex(null);
          setSelectedMobileNumber(undefined);
        }}
        mobileNumber={selectedMobileNumber}
        applicationId={applicationId}
        accessToken={accessToken}
        selectedType="district"
        isResponsiblePersonVerification={true}
        onOtpSubmit={handleVerificationSuccess}
        responsiblePersonName={selectedResposnsiblePerson}
      />
    </>
  );
}
