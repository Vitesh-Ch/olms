import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { z } from 'zod';
import { PesticideMarketingByOthersFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import {
  cibNumberValidation,
  dateValidation,
  multiSelectValidation,
  nameValidation,
} from '../../../../shared/validation/validation-schema';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSMultiSelectField from '../../../shared/components/OLMSMultiSelectField';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import locations from '../../../../shared/locations/districts.json';
import { formStyles } from '../../../seeds/steps/formstyles';
import { PesticideCoMarketingFormData } from '../../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { DistributorDetails } from '../../../../shared/interfaces/additionalInterfaces/distributorDetails';
import { PesticideCoMarketingApplication } from '../../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface';
import { PesticideMarketingByOthersApplication } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
interface Step {
  nextStep: (data: Partial<PesticideMarketingByOthersFormData|PesticideCoMarketingFormData>) => void;
  prevStep: () => void;
  pesticidesData: PesticideCoMarketingApplication|PesticideMarketingByOthersApplication;
}

const StepFivembo: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const districtData = locations.districts.map((district) => ({
    label: district.name,
    value: district.code,
  }));


  const defaultDistributor: DistributorDetails = {
    distributorName: '',
    stockAddress: '',
    licenseNo: '',
    validity: undefined,
    validUpto: undefined,
    licensingAuthorityName: '',
    licensingAuthorityAddress: '',
    districtsForSupply: [],
    pesticides: [],
  };
  
  const _defaultValues = {
    distributors: pesticidesData?.formData?.distributors?.length
      ? pesticidesData.formData.distributors
      : [defaultDistributor],
  };

  const distributorSchema = z.object({
    // firmName: nameValidation('Name of the firm'),
    distributorName: nameValidation('Name of the distributor'),
    stockAddress: nameValidation('Address of the stock/storage point'),
    licenseNo: cibNumberValidation('License number'),
    // dateOfIssue: z.preprocess(
    //   (val) => val ? new Date(val as string) : undefined,
    //   z.date({ required_error: 'Date of issue is required' })
    // ),
   validity: z.enum(['PERMANENT', 'DATE'], {
         required_error: 'Please select validity type',
       }),
       validUpto: dateValidation('Valid Upto').optional(),
    licensingAuthorityName: nameValidation('Name of the licensing authority'),
    licensingAuthorityAddress: nameValidation('Address of the licensing authority'),
    districtsForSupply: multiSelectValidation('Districts for supply'),
  }).refine(
    (data) => {
      if (data.validity === 'DATE') {
        return !!data.validUpto;
      }
      return true;
    },
    {
      message: 'Valid Upto is required when validity is DATE',
      path: ['validUpto'],
    }
  );


  const stepFourValidation = z.object({
    distributors: z.array(distributorSchema),
  });
  const validityTypeData = [
    { label: 'Permanent', value: 'PERMANENT' },
    { label: 'Date', value: 'DATE' },
  ];

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    getValues,
  } = useForm({
    resolver: zodResolver(stepFourValidation),
    mode: 'all',
    defaultValues: _defaultValues,
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'distributors',
  });

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(getValues())) {
      reset(_defaultValues);
    }
  }, [pesticidesData, reset]);

  const isLastDistributorValid = (index: number) => {
    const distributor = watch(`distributors.${index}`) || {};
    return !!(
      distributor.distributorName?.trim() &&
      distributor.stockAddress?.trim() &&
      distributor.licenseNo?.trim() &&
      distributor?.validity &&
      (distributor.validity === 'PERMANENT' || distributor.validUpto) &&
      distributor.licensingAuthorityName?.trim() &&
      distributor.licensingAuthorityAddress?.trim() &&
      (distributor.districtsForSupply || []).length > 0
    );
  };

  const renderDistributors = () =>
    fields.map((field, index) => {
      return (
        <View key={field.id} style={styles.distributorContainer}>
          <View style={styles.distributorHeader}>
            <Text style={styles.distributorTitle}>Distributor {index + 1}</Text>
            {index > 0 && (
              <TouchableOpacity
                onPress={() =>
                  confirmDelete(
                    `Are you sure you want to delete Distributor ${index + 1}?`,
                    () => remove(index)
                  )
                }>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                />
              </TouchableOpacity>
            )}
          </View>
          <View style={styles.pesticideContainer}>   
            {/* <OLMSInputField
              label="Name of the firm"
              control={control}
              name={`distributors.${index}.firmName`}
              errorMessage={errors.distributors?.[index]?.firmName?.message}
            /> */}
            <OLMSInputField
              label="Name of the distributor"
              control={control}
              name={`distributors.${index}.distributorName`}
              errorMessage={errors.distributors?.[index]?.distributorName?.message}
            />
            <OLMSInputField
              label="Address of the stock/storage point"
              control={control}
              name={`distributors.${index}.stockAddress`}
              errorMessage={errors.distributors?.[index]?.stockAddress?.message}
            />
            <OLMSInputField
              label="License number"
              control={control}
              name={`distributors.${index}.licenseNo`}
              errorMessage={errors.distributors?.[index]?.licenseNo?.message}
            />
            {/* <OLMSDatePicker
              label="Date of issue"
              control={control}
              name={`distributors.${index}.dateOfIssue`}
              errorMessage={errors.distributors?.[index]?.dateOfIssue?.message}
              allowFutureDates={false}
            /> */}
           <OLMSSelectField
            label="Validity Type"
            data={validityTypeData}
            control={control}
            name={`distributors.${index}.validity`}
            errorMessage={errors.distributors?.[index]?.validity?.message}
          />


          {watch(`distributors.${index}.validity`) === 'DATE' && (
            <OLMSDatePicker
              label="Valid upto"
              control={control}
              name={`distributors.${index}.validUpto`}
              errorMessage={errors.distributors?.[index]?.validUpto?.message}
              allowPastDates={false}
            />
          )}
            <OLMSInputField
              label="Name of the licensing authority"
              control={control}
              name={`distributors.${index}.licensingAuthorityName`}
              errorMessage={errors.distributors ?.[index]?.licensingAuthorityName?.message}
            />
            <OLMSInputField
              label="Address of the licensing authority"
              control={control}
              name={`distributors.${index}.licensingAuthorityAddress`}
              errorMessage={errors.distributors?.[index]?.licensingAuthorityAddress?.message}
            />
            <OLMSMultiSelectField
              label="Districts which supplies shall be made"
              data={districtData}
              control={control}
              name={`distributors.${index}.districtsForSupply`}
              errorMessage={errors.distributors ?.[index]?.districtsForSupply?.message}
            />
          </View>
          {index === fields.length - 1 && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add Distributor"
                onPress={() => append({ ...defaultDistributor })}
                disabled={!isLastDistributorValid(index)}
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.addButtonStyle}
              />
            </View>
          )}
        </View>
      );
    });

  const handleNext = (formValues: Partial<PesticideMarketingByOthersFormData>) => {
    console.log("Form data being submitted:", JSON.stringify(formValues, null, 2));

    const currentDistributors = formValues.distributors || [];

    // Preserving pesticides for each distributor using their index
    const distributorsWithPesticides = currentDistributors.map((distributor, index) => {
      const originalDistributor = pesticidesData?.formData?.distributors?.[index] || {};
      return {
        ...distributor,
        pesticides: originalDistributor.pesticides || []
      };
    });

    const updatedData: Partial<PesticideMarketingByOthersFormData> = {
      ...pesticidesData,
      distributors: distributorsWithPesticides,
    };
   

    nextStep(updatedData);
  };

  const handlePrevious = () => {
    prevStep();
  };

  return (
    <View style={styles.formContainer}>
      <View style={styles.textContainer}>
        <View style={styles.textView}>
          <Text style={formStyles.sixth_header_text}>Details of the Distributor</Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
      </View>

      {renderDistributors()}

      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handlePrevious}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(handleNext)}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.previewButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 15,
    paddingBottom: Platform.OS === 'ios' ? 80 : 60,
  },
  textContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  textView: {
    flexDirection: 'row',
  },
  fieldsheader: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.olms_primary_black,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginLeft: 5,
  },
  distributorContainer: {
    marginTop: 15,
    borderWidth: 1,
    borderColor: theme.colors.olms_medium_gray,
    borderRadius: 10,
    padding: 15,
    backgroundColor: theme.colors.olms_primary_white,
  },
  distributorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,

  },
  distributorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.olms_primary_black,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    marginTop: 20,
  },
  navButton: {
    width: '48%',
  },
  prevButton: {
    color: theme.colors.olms_primary,
    borderColor: theme.colors.olms_primary,
    borderWidth: 1,
  },
  nextButton: {
    color: theme.colors.olms_primary_white,
    backgroundColor: theme.colors.olms_primary,
  },
  addButton: {
    width: '100%',
    paddingHorizontal: 15,
    marginTop: 10,
  },
  addButtonStyle: {
    //color: theme.colors.olms_primary,
    //borderColor: theme.colors.olms_primary,
    //borderWidth: 1,
  },
  previewButton: {
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -30,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  nextButtonSize: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
    marginRight: Platform.OS === 'android' ? 0 : 20,
  },
  addButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  pesticideContainer: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 8,
    marginTop: 10,
    padding: 12,
    backgroundColor: theme.colors.olms_light_white,
  },

});

export default StepFivembo;