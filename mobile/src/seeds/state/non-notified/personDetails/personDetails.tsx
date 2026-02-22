import { Control, FieldErrors, FieldValues, Path, useWatch } from 'react-hook-form';
import { View } from 'react-native';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import { Messages } from '../../../../../shared/utilities/messages';
import React from 'react';
import OLMSDatePicker from '../../../../shared/components/OLMSDatePicker';
import { DesignationType } from '../../../../../shared/utilities/enum/designation';
import { Designation } from '../../../../../shared/utilities/enum/nonNotified';

interface PersonDetailsProps<T extends FieldValues> {
  control: Control<T>;
  namePrefix: Path<T>;
  errors?: FieldErrors<T>;
}

const PersonDetailsSection = <T extends FieldValues>({
  control,
  namePrefix,
  errors,
}: PersonDetailsProps<T>) => {
  const fieldLabels = Messages.NonNotifiedForm.RDDetails;
  
  // Watch for personType to show conditional fields
  const personType = useWatch({
    control,
    name: `${namePrefix}.personType` as Path<T>,
  });

  // Create designation options matching web implementation
  const designationTypes = Object.entries(DesignationType).map(([key, value]) => ({
    label: value,
    value: key as DesignationType,
  }));

  return (
    <View>
      {/* Person Type Dropdown - matching web implementation */}
      <OLMSSelectField
        control={control}
        label="Person Type"
        data={designationTypes}
        name={`${namePrefix}.personType` as Path<T>}
        errorMessage={errors?.personType?.message as string | undefined}
      />

      {/* Show Other field when Person Type is "Others" - matching web implementation */}
      {personType === Designation.OTHERS && (
        <OLMSInputField
          control={control}
          label="Other"
          name={`${namePrefix}.otherPersonType` as Path<T>}
          errorMessage={errors?.otherPersonType?.message as string | undefined}
          placeholder="Other"
        />
      )}

      <OLMSInputField
        control={control}
        label={fieldLabels.personName}
        name={`${namePrefix}.personName` as Path<T>}
        errorMessage={errors?.personName?.message as string | undefined}
      />

      <OLMSInputField
        control={control}
        label={fieldLabels.fatherName}
        name={`${namePrefix}.fatherName` as Path<T>}
        errorMessage={errors?.fatherName?.message as string | undefined}
      />

      <OLMSInputField
        control={control}
        label={fieldLabels.personAge}
        name={`${namePrefix}.personAge` as Path<T>}
        errorMessage={errors?.personAge?.message as string | undefined}
        keyboardType="numeric"
      />
      
      <OLMSDatePicker
        control={control}
        label={fieldLabels.dateOfJoining}
        name={`${namePrefix}.personDOJ` as Path<T>}
        errorMessage={errors?.personDOJ?.message as string | undefined}
        allowFutureDates={false}
      />
    </View>
  );
};

export default PersonDetailsSection;
