import React from "react";
import { Control } from "react-hook-form";
import { OlmsFormInput } from "@/components/olmsInputField";
import LegacyAddressComponent from "../../LegacyAddressComponent";
interface ResponsiblePersonFormProps {
  control: Control<any>;
  name: string;
  isDisabled?: boolean;
}

export default function LegacyResponsiblePerson({
  control,
  name,
  isDisabled
}: ResponsiblePersonFormProps) {
  return (
    <div  >
      <div className="mb-6 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
        <OlmsFormInput
          control={control}
          name={`${name}.name`}
          placeholder="Enter name of the person"
          label="Name of the person"
          disable={isDisabled}
        />
        <OlmsFormInput
          control={control}
          name={`${name}.fatherName`}
          placeholder="Enter person father’s name"
          label="Person father’s name"
          disable={isDisabled}
        />
        <OlmsFormInput
          control={control}
          name={`${name}.mobileNumber`}
          placeholder="Enter Phone Number"
          type="tel"
          maxLength={10}
          label="Phone No"
          disable={isDisabled}
        />
      </div>

      <LegacyAddressComponent
        control={control}
        namePrefix={`${name}.postalAddress`}
        isState={false}
        isTextFields = {true}
        disable={isDisabled}
      />
    </div>
  );
}
