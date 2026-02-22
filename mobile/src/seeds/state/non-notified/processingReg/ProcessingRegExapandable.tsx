import { Control, FieldErrors, FieldValues, Path } from 'react-hook-form';
import { View } from 'react-native';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import React from 'react';
import { Messages } from '../../../../../shared/utilities/messages';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';

interface ProcessingRegExapandableProps<T extends FieldValues> {
  control: Control<T>;
  namePrefix: Path<T>;
  errors?: FieldErrors<T>;
}

const ProcessingRegExapandable = <T extends FieldValues>({
  control,
  namePrefix,
  errors,
}: ProcessingRegExapandableProps<T>) => {
  const fieldNames = Messages.NonNotifiedForm.ProcessingPlantReg;
  return (
    <View>
      <OLMSAddressField
        control={control}
        namePrefix={`${namePrefix}.address` as Path<T>}
        errors={errors?.address as FieldErrors<T> | undefined}
        isState={true}
        isPincode={false}
      />

      <OLMSInputField
        label={fieldNames.listOfMachines}
        control={control}
        name={`${namePrefix}.listOfMachines` as Path<T>}
        errorMessage={errors?.listOfMachines?.message as string | undefined}
      />

      <OLMSInputField
        label={fieldNames.capacity}
        control={control}
        name={`${namePrefix}.capacity` as Path<T>}
        errorMessage={errors?.capacity?.message as string | undefined}
      />
      <OLMSInputField
        label={fieldNames.remarks}
        control={control}
        name={`${namePrefix}.remarks` as Path<T>}
        errorMessage={errors?.remarks?.message as string | undefined}
      />

      <OLMSInputField
        label={fieldNames.appsscaNumber}
        control={control}
        name={`${namePrefix}.appsscaNumber` as Path<T>}
        errorMessage={errors?.appsscaNumber?.message as string | undefined}
      />
    </View>
  );
};

export default ProcessingRegExapandable;
