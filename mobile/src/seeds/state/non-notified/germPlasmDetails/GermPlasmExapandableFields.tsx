import { Control, FieldErrors, FieldValues, Path } from 'react-hook-form';
import { View } from 'react-native';
import { Messages } from '../../../../../shared/utilities/messages';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import React from 'react';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import { Crop } from '../../../../../shared/utilities/enum/crop';

interface GermPlasmExpandableFieldsProps<T extends FieldValues> {
  control: Control<T>;
  namePrefix: Path<T>;
  errors?: FieldErrors<T>;
}

const GermPlasmExpandableFields = <T extends FieldValues>({
  control,
  namePrefix,
  errors,
}: GermPlasmExpandableFieldsProps<T>) => {
  const fieldNames = Messages.NonNotifiedForm.GermPlasmDetails;

  const cropData = Object.entries(Crop).map(([key, value]) => ({
    label: value,
    value: key as Crop,
  }));
  const countdata = [{ label: 'Indegenious', value: 'Indegenious' }, { label: 'Imported', value: 'Imported' }];

  return (
    <View>
      <OLMSSelectField
        label={fieldNames.crop}
        data={cropData}
        control={control}
        name={`${namePrefix}.crop` as Path<T>}
        errorMessage={errors?.crop?.message as string | undefined}
      />

      <OLMSInputField
        label={fieldNames.NoOfLines}
        keyboardType="numeric"
        control={control}
        name={`${namePrefix}.noOfLines` as Path<T>}
        errorMessage={errors?.noOfLines?.message as string | undefined}
      />

      <OLMSSelectField
        label={fieldNames.country}
        control={control}
        data={countdata}
        name={`${namePrefix}.country` as Path<T>}
        errorMessage={errors?.country?.message as string | undefined}
      />
    </View>
  );
};

export default GermPlasmExpandableFields;
