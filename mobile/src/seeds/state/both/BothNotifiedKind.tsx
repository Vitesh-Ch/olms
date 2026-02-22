import {
  Control,
  FieldErrors,
  FieldValues,
  Path,
  PathValue,
  UseFormSetValue,
  UseFormWatch,
} from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';
import React, { useEffect } from 'react';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import { Crop } from '../../../../shared/utilities/enum/crop';
import { theme } from '../../../theme/core';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { ClassOfSeeds } from '../../../../shared/utilities/enum/classOfSeeds';
import { calculatePermittedDate } from '../../../shared/utilities/years-difference';

interface BothNotifiedKindProps<T extends FieldValues> {
  control: Control<T>;
  namePrefix: Path<T>;
  errors?: FieldErrors<T>;
  setValue: UseFormSetValue<T>;
  watch: UseFormWatch<T>;
}

const BothNotifiedKind = <T extends FieldValues>({
  control,
  namePrefix,
  errors,
  setValue,
  watch,
}: BothNotifiedKindProps<T>) => {
  const fieldLabels = Messages.NonNotifiedForm.notifiedKind;

  const cropData = Object.entries(Crop).map(([key, value]) => ({
    label: value,
    value: key as Crop,
  }));

  const classOfSeeds = Object.entries(ClassOfSeeds).map(([key, value]) => ({
    label: key === 'BREEDER_SEED' ? 'Breeder seed (B/s)' : 
           key === 'FOUNDATION_SEED' ? 'Foundation seed (F/s)' : 
           key === 'CERTIFIED_SEED' ? 'Certified seed (C/s)' : value,
    value: value,
  }));

  const billDate = watch(`${namePrefix}.billDate` as Path<T>);
  const classOfSeed = watch(`${namePrefix}.classOfSeed` as Path<T>);

  useEffect(() => {
    if (billDate && classOfSeed) {
      const permittedDateStr = calculatePermittedDate(billDate, classOfSeed);

      if (permittedDateStr) {
        setValue(
          `${namePrefix}.permittedForSaleUpTo` as Path<T>,
          new Date(permittedDateStr) as PathValue<T, Path<T>>,
        );
      }
    }
  }, [billDate, classOfSeed]);

  return (
    <View>
      <OLMSSelectField
        label={fieldLabels.crop}
        data={cropData}
        control={control}
        name={`${namePrefix}.crop` as Path<T>}
        errorMessage={errors?.crop?.message as string | undefined}
      />

      <OLMSInputField
        label={fieldLabels.variety}
        control={control}
        name={`${namePrefix}.variety` as Path<T>}
        errorMessage={errors?.variety?.message as string | undefined}
      />
      <Text style={style.subHeadingText}>{fieldLabels.varietyWarining}</Text>
      <OLMSSelectField
        control={control}
        label={fieldLabels.classOfSeed}
        data={classOfSeeds}
        name={`${namePrefix}.classOfSeed` as Path<T>}
        errorMessage={errors?.classOfSeed?.message as string | undefined}
      />

      <OLMSInputField
        label={fieldLabels.purchasedQuantity}
        control={control}
        keyboardType="numeric"
        name={`${namePrefix}.quantity` as Path<T>}
        errorMessage={errors?.quantity?.message as string | undefined}
      />
      <OLMSInputField
        label={fieldLabels.billNo}
        control={control}
        name={`${namePrefix}.billNo` as Path<T>}
        errorMessage={errors?.billNo?.message as string | undefined}
      />
      <OLMSDatePicker
        label="Date of purchase"
        name={`${namePrefix}.billDate` as Path<T>}
        control={control}
        errorMessage={errors?.billDate?.message as string | undefined}
      />
      <OLMSInputField
        label={fieldLabels.universityDetails}
        control={control}
        name={`${namePrefix}.universityDetails` as Path<T>}
        errorMessage={errors?.universityDetails?.message as string | undefined}
      />

      <OLMSDatePicker
        label="Permitted for sale up to"
        name={`${namePrefix}.permittedForSaleUpTo` as Path<T>}
        control={control}
        disabled={true}
        errorMessage={errors?.permittedForSaleUpTo?.message as string | undefined}
      />
           <OLMSInputField
        label={fieldLabels.tagNo}
        control={control}
        name={`${namePrefix}.tagNo` as Path<T>}
        errorMessage={errors?.tagNo?.message as string | undefined}
      />
    </View>
  );
};

const style = StyleSheet.create({
  subHeadingText: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginBottom: 8,
  },
});

export default BothNotifiedKind;
