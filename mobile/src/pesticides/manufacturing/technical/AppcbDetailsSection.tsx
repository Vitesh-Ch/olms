import { Control, FieldErrors, FieldValues, Path } from 'react-hook-form';
import React from 'react';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import { Messages } from '../../../../shared/utilities/messages';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '../../../theme/core';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';

interface AppcbDetailsProps<T extends FieldValues> {
  control: Control<T>;
  namePrefix: Path<T>;
  errors?: FieldErrors<T>;
}

const AppcbDetailsSection = <T extends FieldValues>({
  control,
  namePrefix,
  errors,
}: AppcbDetailsProps<T>) => {

  console.log('errors', errors);
  const fieldNames = Messages.APPCB.APPCBDetails;

  return (
    <View>
      {/* <View style={styles.textView}>
        <Text style={styles.fieldsheader}>APPCB estabilishment</Text>
      </View> */}

      {/* <OLMSInputField
        control={control}
        label={fieldNames.formulationType}
        name={`${namePrefix}.formulationType` as Path<T>}
        errorMessage={
          errors?.establishment &&
          typeof errors.establishment === 'object' &&
          'formulationType' in errors.establishment
            ? (errors.establishment.formulationType as { message?: string })?.message
            : undefined
        }      />

      <OLMSInputField
        control={control}
        label={fieldNames.capacity}
        name={`${namePrefix}.capacity` as Path<T>}
        errorMessage={
          errors?.establishment &&
          typeof errors.establishment === 'object' &&
          'capacity' in errors.establishment
            ? (errors.establishment.capacity as { message?: string })?.message
            : undefined
        }
      />

      <OLMSInputField
        control={control}
        label={fieldNames.appcbCapacity}
        name={`${namePrefix}.appcbCapacity` as Path<T>}
        errorMessage={
          errors?.establishment &&
          typeof errors.establishment === 'object' &&
          'appcbCapacity' in errors.establishment
            ? (errors.establishment.appcbCapacity as { message?: string })?.message
            : undefined
        }
      />

      <OLMSDatePicker
        control={control}
        label={fieldNames.validity}
        name={`${namePrefix}.validity` as Path<T>}
        errorMessage={
          errors?.establishment &&
          typeof errors.establishment === 'object' &&
          'validity' in errors.establishment
            ? (errors.establishment.validity as { message?: string })?.message
            : undefined
        }
      /> */}

      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>APPCB operations</Text>
      </View>

      <OLMSInputField
        control={control}
        label={fieldNames.formulationType}
        name={`${namePrefix}.formulationType` as Path<T>}
        errorMessage={
          (errors as any)?.formulationType?.message
        }
      />

      <OLMSInputField
        control={control}
        label={fieldNames.capacity}
        name={`${namePrefix}.capacity` as Path<T>}
        errorMessage={
          (errors as any)?.capacity?.message
        }
      />

      <OLMSInputField
        control={control}
        label={fieldNames.appcbCapacity}
        name={`${namePrefix}.appcbCapacity` as Path<T>}
        errorMessage={
          (errors as any)?.appcbCapacity?.message
        }
      />

      <OLMSDatePicker
        control={control}
        label={fieldNames.validity}
        name={`${namePrefix}.validity` as Path<T>}
        errorMessage={
          (errors as any)?.validity?.message
        }
        allowPastDates={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fieldsheader: {
    fontSize: theme.fontSizes.olms_medium,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: 'black',
    marginTop: 10,
  },
});

export default AppcbDetailsSection;
