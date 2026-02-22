import { Control, FieldErrors, FieldValues, Path } from 'react-hook-form';
import { View } from 'react-native';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import { Messages } from '../../../../../shared/utilities/messages';
import { Shift } from '../../../../../shared/utilities/enum/shift';
import React from 'react';
import OLMSDatePicker from '../../../../shared/components/OLMSDatePicker';

interface ExpandableStaffSectionProps<T extends FieldValues> {
  control: Control<T>;
  namePrefix: Path<T>;
  errors?: FieldErrors<T>;
}

const ExpandableStaffSection = <T extends FieldValues>({
  control,
  namePrefix,
  errors,
}: ExpandableStaffSectionProps<T>) => {
  const fieldLabels = Messages.NonNotifiedForm.RDPersonalDetails;

  const shifts = Object.entries(Shift).map(([key, value]) => ({
    label: value,
    value: key as Shift,
  }));

  return (
    <View>
      <OLMSInputField
        control={control}
        label={fieldLabels.name}
        name={`${namePrefix}.name` as Path<T>}
        errorMessage={errors?.name?.message as string | undefined}
      />

      <OLMSInputField
        control={control}
        label={fieldLabels.qualification}
        name={`${namePrefix}.qualification` as Path<T>}
        errorMessage={errors?.qualification?.message as string | undefined}
      />
      <OLMSInputField
        control={control}
        label={fieldLabels.experience}
        keyboardType="numeric"
        name={`${namePrefix}.experience` as Path<T>}
        errorMessage={errors?.experience?.message as string | undefined}
      />
      <OLMSDatePicker
        control={control}
        label={fieldLabels.dateOfJoining}
        name={`${namePrefix}.dateOfJoining` as Path<T>}
        errorMessage={errors?.dateOfJoining?.message as string | undefined}
      />
      <OLMSSelectField
        control={control}
        label={fieldLabels.shift}
        data={shifts}
        name={`${namePrefix}.shift` as Path<T>}
        errorMessage={errors?.shift?.message as string | undefined}
      />
      <OLMSInputField
        label={fieldLabels.responsibility}
        control={control}
        name={`${namePrefix}.responsibility` as Path<T>}
        errorMessage={errors?.responsibility?.message as string | undefined}
      />
      <OLMSInputField
        control={control}
        label={fieldLabels.postHeld}
        name={`${namePrefix}.postHeld` as Path<T>}
        errorMessage={errors?.postHeld?.message as string | undefined}
      />
    </View>
  );
};

export default ExpandableStaffSection;
