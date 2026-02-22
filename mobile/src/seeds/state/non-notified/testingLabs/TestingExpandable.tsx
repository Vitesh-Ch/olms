import { Control, FieldErrors, FieldValues, Path } from 'react-hook-form';
import { Messages } from '../../../../../shared/utilities/messages';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import React from 'react';
import { View } from 'react-native';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';

interface TestingExpandableProps<T extends FieldValues> {
  control: Control<T>;
  namePrefix: Path<T>;
  errors?: FieldErrors<T>;
}

const TestingExpandable = <T extends FieldValues>({
  control,
  namePrefix,
  errors,
}: TestingExpandableProps<T>) => {
  const fieldNames = Messages.NonNotifiedForm.SeedTestingLab;

  return (
    <View>
      <OLMSAddressField
        control={control}
        namePrefix={`${namePrefix}.address` as Path<T>}
        errors={errors?.address as FieldErrors<T> | undefined}
        isPincode={false}
        isState={true}
      />

      <OLMSInputField
        label={fieldNames.nameOfEqip}
        control={control}
        name={`${namePrefix}.nameOfEpquipment` as Path<T>}
        errorMessage={errors?.nameOfEpquipment?.message as string | undefined}
      />

      <OLMSInputField
        label={fieldNames.specialization}
        control={control}
        name={`${namePrefix}.specializations` as Path<T>}
        errorMessage={errors?.specializations?.message as string | undefined}
      />
    </View>
  );
};

export default TestingExpandable;
