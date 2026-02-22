import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import OLMSButton from '../../../shared/components/OLMSButton';
import { Messages } from '../../../../shared/utilities/messages';
import { theme } from '../../../theme/core';
import { PesticidesNocFormBApplication } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesNocFormBApplication.interface';
import { PesticidesNocFormBFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesNocFormBFormData.interface';
import { stepTwoNocValidation } from '../../../../shared/validation/pesticides-schemas';

interface Step {
  nextStep: (data: Partial<PesticidesNocFormBFormData>) => void;
  prevStep: () => void;
  pesticidesData: PesticidesNocFormBApplication;
}

const NocStepTwo: React.FC<Step> = ({ nextStep, pesticidesData, prevStep }) => {
  const nocDetails = pesticidesData?.formData?.nocDetails || {};
  const manufacturingAddress = pesticidesData?.formData?.manufacturingAddress || {};
  const handleStepTwo = (data: Partial<PesticidesNocFormBFormData>) => {
    nextStep(data);
  };

  const handleStepTwoPrevious = () => {
    prevStep();
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(stepTwoNocValidation),
    mode: 'all',
    defaultValues: {
      nocDetails: nocDetails ?? {},
      manufacturingAddress: manufacturingAddress ?? {},
    },
  });
  useEffect(() => {
    const defaultValues = {
      nocDetails: {
        appliedPersonName: nocDetails.appliedPersonName || '',
        premisesProviderName: nocDetails.premisesProviderName || '',
        manufacturingUnitName: nocDetails.manufacturingUnitName || '',
      },
      manufacturingAddress: manufacturingAddress || {},
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [control, reset]);
  return (
    <View style={styles.container}>
      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>NOC details</Text>
        <Text style={styles.requiredIcon}>*</Text>
      </View>
      <OLMSInputField
        control={control}
        name="nocDetails.appliedPersonName"
        label="Name of person who are applied"
        errorMessage={errors.nocDetails?.appliedPersonName?.message}
      />
      <OLMSInputField
        control={control}
        name="nocDetails.premisesProviderName"
        label="Name of person who are providing premises"
        errorMessage={errors.nocDetails?.premisesProviderName?.message}
      />
      <OLMSInputField
        control={control}
        name="nocDetails.manufacturingUnitName"
        label="Manufacturing Unit ( as per RC)"
        errorMessage={errors.nocDetails?.manufacturingUnitName?.message}
      />
      <View style={styles.topMargin}>
        <OLMSAddressField
          control={control}
          namePrefix="manufacturingAddress"
          title="Additional manufacturing address"
          errors={errors.manufacturingAddress}
        />
      </View>
      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handleStepTwoPrevious}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(handleStepTwo, handleValidation)}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.previewButton}
        />
      </View>
    </View>
  );
};

export default NocStepTwo;

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  topMargin: {
    marginTop: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  buttonSize: {
    width: Platform.OS === 'android' ? 100 : 120,
    height: Platform.OS === 'android' ? 40 : 60,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
    marginRight: Platform.OS === 'android' ? 0 : 20,
  },
  nextButtonSize: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  previewButton: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
});
