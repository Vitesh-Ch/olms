import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { z } from 'zod';
import { Messages } from '../../../../shared/utilities/messages';
import { otherStateLicense } from '../../../../shared/validation/validation-schema';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { theme } from '../../../theme/core';
import states from '../../../../shared/locations/states.json';
import { PesticidesBothApplication } from '../../../../shared/interfaces/pesticides/manufacturing/pesticdesBothApplication.interface';
import { PesticidesBothFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesBothFormData.interface';
import { PesticidesFormulationsFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface';
import { PesticidesTechnicalFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface';
import { PesticidesTechnicalApplication } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface';
import { PesticidesFormulationsApplication } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import { PesticidesLeaveLicenseApplcation } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface';
import { PesticidesLeaveLicenseFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface';
import { BioPesticidesFormData } from '../../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import { BioPesticidesApplication } from '../../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesApplication.interface';
import OLMSRadioGroup from '../../../shared/components/OLMSRadioGroup';
interface Step {
  nextStep: (
    data: Partial<
      | PesticidesBothFormData
      | PesticidesLeaveLicenseFormData
      | PesticidesFormulationsFormData
      | PesticidesTechnicalFormData
      | BioPesticidesFormData
    >,
  ) => void;
  prevStep: () => void;
  pesticidesData:
    | PesticidesBothApplication
    | PesticidesTechnicalApplication
    | PesticidesLeaveLicenseApplcation
    | PesticidesFormulationsApplication
    | BioPesticidesApplication;
}
 
const ManufactureStepSixScreen: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const otherStateLicenseLicense = pesticidesData?.formData?.otherStateLicense || {};
  const stepSixValidation = z.object({
    otherStateLicense: otherStateLicense,
  });
 
  type StepOneFormValues = z.infer<typeof stepSixValidation>;
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    trigger,
    formState: { errors, isSubmitting, isValid },
    reset,
  } = useForm<StepOneFormValues>({
    resolver: zodResolver(stepSixValidation),
    mode: 'all',
    defaultValues: {
      otherStateLicense: {
        hasLicense: otherStateLicenseLicense.hasLicense ?? undefined,
        licenses: otherStateLicenseLicense.licenses?.length
          ? otherStateLicenseLicense.licenses
          : [{ state: '', licenseNo: '', address: '' }],
      },
    },
  });
 
  useEffect(() => {
    console.log('otherStateLicenseLicense', otherStateLicenseLicense.hasLicense);
    const defaultValues = {
      otherStateLicense: {
        hasLicense: otherStateLicenseLicense.hasLicense ?? undefined,
        licenses: otherStateLicenseLicense.licenses?.length
          ? otherStateLicenseLicense.licenses
          : [{ state: '', licenseNo: '', address: '' }],
      },
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [otherStateLicenseLicense, reset]);
 
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'otherStateLicense.licenses',
  });
 
  const handleStepSix = (
    data: Partial<
      | PesticidesBothFormData
      | PesticidesLeaveLicenseFormData
      | PesticidesFormulationsFormData
      | PesticidesTechnicalFormData
      | BioPesticidesFormData
    >,
  ) => {
    console.log(' step 6 data', JSON.stringify(data));
    nextStep(data);
  };
 
  const handleStepSixPrevious = () => {
    prevStep();
  };
 
  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };
 
  const hasLicense = watch('otherStateLicense.hasLicense');
 
  useEffect(() => {
    if (hasLicense && fields.length < 1) {
      reset({
        otherStateLicense: {
          hasLicense: true,
          licenses: [{ state: '', licenseNo: '', address: '' }],
        },
      });
    } else if (!hasLicense && fields.length > 0) {
      setValue('otherStateLicense.licenses', []);
    }
  }, [hasLicense]);
 
  const renderLicense = () => {
    return fields.map((field, index) => {
      const isLastField = index === fields.length - 1;
      const isLastFieldValid = isLastField
        ? !!(
            getValues(`otherStateLicense.licenses.${index}.state`) &&
            getValues(`otherStateLicense.licenses.${index}.licenseNo`) &&
            getValues(`otherStateLicense.licenses.${index}.address`)
          )
        : true;
      return (
        <View key={field.id} style={styles.insideAddress}>
          <View style={styles.removeContainer}>
            <Text style={styles.cardHeader}>Other State License {index + 1}</Text>
            {index > 0 && (
              <View style={styles.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this other state ${index + 1}?`,
                      () => remove(index),
                    )
                  }
                />
              </View>
            )}
          </View>
          <OLMSSelectField
            label="Name of the State"
            control={control}
            data={states.states}
            name={`otherStateLicense.licenses.${index}.state`}
            errorMessage={errors.otherStateLicense?.licenses?.[index]?.state?.message}
          />
          <OLMSInputField
            label="License No"
            control={control}
            name={`otherStateLicense.licenses.${index}.licenseNo`}
            errorMessage={errors.otherStateLicense?.licenses?.[index]?.licenseNo?.message}
          />
          <OLMSInputField
            label="Full Address of the Premises"
            control={control}
            name={`otherStateLicense.licenses.${index}.address`}
            errorMessage={errors.otherStateLicense?.licenses?.[index]?.address?.message}
          />
          {index === fields.length - 1 && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add License"
                onPress={() => append({ state: '', licenseNo: '', address: '' })}
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
                disabled={!isLastFieldValid}
              />
            </View>
          )}
        </View>
      );
    });
  };
 
  return (
    <View style={styles.formContainer}>
      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>
          Details for Pesticide Manufacturing License(s)other than AP
          <Text style={styles.requiredIcon}>*</Text>
        </Text>
      </View>
      <View style={styles.topMargin}>
      <View>
        <OLMSRadioGroup
          control={control}
          name="otherStateLicense.hasLicense"
          label="If you have Pesticide Manufacturing License(s) in other States?"
          trueLabelText="Yes"
          falseLabelText="No"
          errorMessage={errors.otherStateLicense?.hasLicense?.message}
        />
      </View>
        {hasLicense && renderLicense()}
 
        <View style={styles.buttonContainer}>
          <OLMSButton
            title={Messages.DisplayMessages.prev}
            onPress={handleStepSixPrevious}
            isPrev={true}
            leftIcon="chevron-back"
            buttonSizeStyle={styles.nextButtonSize}
            buttonStyle={styles.buttonText}
            linearColors={['#fff', '#fff']}
          />
          <OLMSButton
            title={Messages.DisplayMessages.next}
            onPress={handleSubmit(
              (data) => handleStepSix(data as unknown as Partial<PesticidesBothFormData>),
              handleValidation,
            )}
            disabled={!isValid || isSubmitting}
            rightIcon="chevron-forward"
            buttonSizeStyle={styles.nextButtonSize}
            buttonStyle={styles.previewButton}
          />
        </View>
      </View>
    </View>
  );
};
 
export default ManufactureStepSixScreen;
 
const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
  },
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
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
  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
  },
  topMargin: {
    marginTop: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    marginTop: 20,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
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
  description: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
  },
  radioButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginVertical: 20,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    width: '40%',
  },
  selectedRadio: {
    borderColor: theme.colors.olms_primary_dark_cyan,
    backgroundColor: theme.colors.olms_off_white,
  },
  unselectedRadio: {
    borderColor: theme.colors.olms_primary_black,
    backgroundColor: theme.colors.olms_primary_white,
  },
  selectedRadioCircle: {
    borderColor: theme.colors.olms_primary_dark_cyan,
  },
  unSelectedRadioCircle: {
    borderColor: theme.colors.olms_primary_black,
  },
  selectedRadioText: {
    color: theme.colors.olms_primary_dark_cyan,
  },
  unSelectedRadioText: {
    color: theme.colors.olms_primary_black,
  },
  radioCircle: {
    width: 15,
    height: 15,
    borderRadius: 10,
    borderWidth: 2,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerCircle: {
    width: 8,
    height: 8,
    borderRadius: 6,
    backgroundColor: theme.colors.olms_primary_dark_cyan,
  },
  radioText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  chemistBox: {
    backgroundColor: theme.colors.olms_light_gray_3,
    padding: 10,
    borderRadius: 10,
  },
  chemistCard: {
    backgroundColor: theme.colors.olms_primary_white,
    borderRadius: 8,
    marginVertical: 10,
    padding: 15,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  sectionWithRemove: {
    paddingTop: 25,
  },
  removeButton: {
    position: 'absolute',
    right: 15,
    top: 15,
    zIndex: 1,
  },
  cardContent: {
    marginTop: 15,
  },
  addButton: {
    width: 150,
  },
  addButtonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
    marginTop: 20,
  },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    marginVertical: 5,
    fontWeight: 'bold',
  },
  insideAddress: {
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray_3,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_primary_white,
    marginHorizontal: 0,
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
});