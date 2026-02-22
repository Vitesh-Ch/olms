import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { z } from 'zod';
import { PesticideCoMarketingFormData } from '../../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { PesticideCoMarketingApplication } from '../../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import {
  dateValidation,
  multiSelectValidation,
  nameValidation,
} from '../../../../shared/validation/validation-schema';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSMultiSelectField from '../../../shared/components/OLMSMultiSelectField';
import locations from '../../../../shared/locations/districts.json';
import { ManufacturingUnitDetails } from '../../../../shared/interfaces/pesticides/marketing/manufacturingUnitDetails.interface';

interface Step {
  nextStep: (data: Partial<PesticideCoMarketingFormData>) => void;
  prevStep: () => void;
  pesticidesData: PesticideCoMarketingApplication;
}

const StepFour: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const ownManufactureUnitDetails = pesticidesData?.formData?.ownManufactureUnitDetails ?? [];
  const otherManufactureUnitDetails = pesticidesData?.formData?.otherManufactureUnitDetails ?? [];

  const defaultPesticide = {
    name: '',
    tradeName: '',
    cibrcRegistrationNo: '',
    proposedDistrictsForSales: [],
    agreementPeriod: '',
  };

  const defaultPesticideValue = {
    name: '',
    pesticides: [defaultPesticide],
  };

  const _defaultValues: Partial<PesticideCoMarketingFormData> = {
    ownManufactureUnitDetails: ownManufactureUnitDetails.length
      ? ownManufactureUnitDetails.map((unit: ManufacturingUnitDetails) => ({
          ...unit,
          pesticides: unit.pesticides?.length ? unit.pesticides : [defaultPesticide],
        }))
      : [defaultPesticideValue],
    otherManufactureUnitDetails: otherManufactureUnitDetails.length
      ? otherManufactureUnitDetails.map((unit: ManufacturingUnitDetails) => ({
          ...unit,
          pesticides: unit.pesticides?.length ? unit.pesticides : [defaultPesticide],
        }))
      : [defaultPesticideValue],
  };

  // const pesticidesSchema = z.object({
  //   name: nameValidation('Name of the manufacturer'),
  //   pesticides: z.array(
  //     z.object({
  //       name: nameValidation('Name of the Insecticide'),
  //       tradeName: nameValidation('Trade Name'),
  //       cibrcRegistrationNo: nameValidation('CIB & RC Registration number'),
  //       proposedDistrictsForSales: multiSelectValidation('District'),
  //       agreementPeriod: nameValidation('Agreement Period'),
  //     }),
  //   ),
  // });
   const pesticidesSchema = z.object({
      pesticidesOption: nameValidation('Pesticides Option'),
      pesticidesCategory: z.string().optional(),
      name: nameValidation('Name of the Insecticide'),
      tradeName: nameValidation('Trade Name'),
      validityType: nameValidation('Validity Type'),
      cibrcRegistrationNo: nameValidation('CIBRC Registration Number'),
      dateOfLicenseIssue: z.union([dateValidation('Valid Upto'), z.undefined()]).optional(),
    }).refine(
      (data) => data.validityType !== 'date' || data.dateOfLicenseIssue instanceof Date,
      {
        message: 'Valid Upto is required when validity is DATE',
        path: ['validUpto'],
      }
    ).refine(data => {
    // If dropdown is selected, validate pesticidesCategory is required
    if (data.pesticidesOption === 'dropdown') {
      return !!data.pesticidesCategory;
    }
    return true;
  }, {
    message: 'Pesticides Category is required when choosing from dropdown',
    path: ['pesticidesCategory']
  }).refine(data => {
    // If text is selected, validate name is required (though it's already required)
    if (data.pesticidesOption === 'text') {
      return !!data.name;
    }
    return true;
  }, {
    message: 'Name is required when entering manually',
    path: ['name']
  });

  const stepFourValidation = z.object({
    ownManufactureUnitDetails: z.array(pesticidesSchema),
    otherManufactureUnitDetails: z.array(pesticidesSchema),
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    resolver: zodResolver(stepFourValidation),
    mode: 'all',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
  }, [ownManufactureUnitDetails, otherManufactureUnitDetails, reset, control._defaultValues]);

  const districtData = locations.districts.map((district) => ({
    label: district.name,
    value: district.code,
  }));

  const { fields: ownFields, remove: removeOwn } = useFieldArray({
    control,
    name: 'ownManufactureUnitDetails',
  });

  const { fields: otherFields, remove: removeOther } = useFieldArray({
    control,
    name: 'otherManufactureUnitDetails',
  });

  const isLastOwnPesticideValid = (index: number) => {
    const pesticides = watch(`ownManufactureUnitDetails.${index}.pesticides`) || [];
    const lastPesticideIndex = pesticides.length - 1;

    if (lastPesticideIndex < 0) return false;

    const lastPesticide = pesticides[lastPesticideIndex] || {};
    return !!(
      lastPesticide.name?.trim() &&
      lastPesticide.tradeName?.trim() &&
      lastPesticide.cibrcRegistrationNo?.trim() &&
      (lastPesticide.proposedDistrictsForSales || []).length > 0 &&
      lastPesticide.agreementPeriod?.trim()
    );
  };

  const isLastOtherPesticideValid = (index: number) => {
    const pesticides = watch(`otherManufactureUnitDetails.${index}.pesticides`) || [];
    const lastPesticideIndex = pesticides.length - 1;

    if (lastPesticideIndex < 0) return false;

    const lastPesticide = pesticides[lastPesticideIndex] || {};
    return !!(
      lastPesticide.name &&
      lastPesticide.tradeName?.trim() &&
      lastPesticide.cibrcRegistrationNo?.trim() &&
      (lastPesticide.proposedDistrictsForSales || []).length > 0 &&
      lastPesticide.agreementPeriod?.trim()
    );
  };

  const [ownIndexOpened, setOwnIndexOpened] = useState(new Set<number>(ownFields.map((_, i) => i)));
  const [otherIndexOpened, setOtherIndexOpened] = useState(
    new Set<number>(otherFields.map((_, i) => i)),
  );

  const toggleIndex = (index: number, type: 'own' | 'other') => {
    if (type === 'own') {
      setOwnIndexOpened((prev) => {
        const newSet = new Set(prev);
        if (newSet.has(index)) {
          newSet.delete(index);
        } else {
          newSet.add(index);
        }
        return newSet;
      });
    } else {
      setOtherIndexOpened((prev) => {
        const newSet = new Set(prev);
        if (newSet.has(index)) {
          newSet.delete(index);
        } else {
          newSet.add(index);
        }
        return newSet;
      });
    }
  };

  const renderOwnManufactureUnitDetails = () =>
    ownFields.map((field, index) => {
      const isOpen = ownIndexOpened.has(index);
      const {
        fields: ownPesticideFields,
        append: appendOwnPesticideFields,
        remove: removeOwnPesticideFields,
      } = useFieldArray({
        control,
        name: `ownManufactureUnitDetails.${index}.pesticides`,
      });
      return (
        <View key={index} style={styles.manufactureContainer}>
          <View
            style={[
              styles.headerContainer,
              { flexDirection: 'row', justifyContent: 'space-between' },
            ]}>
            <TouchableOpacity style={{ flex: 1 }} onPress={() => toggleIndex(index, 'own')}>
              <Text style={styles.cardHeader}>{field.name} - Own</Text>
            </TouchableOpacity>
            <View style={{ flexDirection: 'row' }}>
              <TouchableOpacity onPress={() => toggleIndex(index, 'own')}>
                <MaterialCommunityIcons
                  name="chevron-down"
                  size={24}
                  color={theme.colors.olms_primary_black}
                />
              </TouchableOpacity>
              {ownFields.length > 1 && (
                <TouchableOpacity
                  onPress={() =>
                    confirmDelete(`Are you sure you want to delete this ${field.name} - Own?`, () =>
                      removeOwn(index),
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
          </View>
          {isOpen &&
            ownPesticideFields.map((pesticideField, i) => {
              return (
                <View key={pesticideField.id} style={styles.pesticideContainer}>
                  <View>
                    <Text>Pesticide {i + 1}</Text>
                    {i > 0 && (
                      <View style={styles.closeIcon}>
                        <MaterialCommunityIcons
                          name="trash-can-outline"
                          size={18}
                          color={theme.colors.olms_error_red}
                          onPress={() =>
                            confirmDelete(
                              `Are you sure you want to delete this pesticide ${i + 1}?`,
                              () => removeOwnPesticideFields(i),
                            )
                          }
                        />
                      </View>
                    )}
                  </View>
                  <OLMSInputField
                    label="Name of the insecticide"
                    control={control}
                    name={`ownManufactureUnitDetails.${index}.pesticides.${i}.name`}
                    errorMessage={
                      errors.ownManufactureUnitDetails?.[index]?.pesticides?.[i]?.name?.message
                    }
                  />
                  <OLMSInputField
                    label="Trade name"
                    control={control}
                    name={`ownManufactureUnitDetails.${index}.pesticides.${i}.tradeName`}
                    errorMessage={
                      errors.ownManufactureUnitDetails?.[index]?.pesticides?.[i]?.tradeName?.message
                    }
                  />
                  <OLMSInputField
                    label="CIB & RC Registration number"
                    control={control}
                    name={`ownManufactureUnitDetails.${index}.pesticides.${i}.cibrcRegistrationNo`}
                    errorMessage={
                      errors.ownManufactureUnitDetails?.[index]?.pesticides?.[i]
                        ?.cibrcRegistrationNo?.message
                    }
                  />
                  <OLMSMultiSelectField
                    label="Proposed Districts for Sales"
                    data={districtData}
                    control={control}
                    name={`ownManufactureUnitDetails.${index}.pesticides.${i}.proposedDistrictsForSales`}
                    errorMessage={
                      errors.ownManufactureUnitDetails?.[index]?.pesticides?.[i]
                        ?.proposedDistrictsForSales?.message
                    }
                  />
                  <OLMSInputField
                    label="Agreement Period"
                    control={control}
                    name={`ownManufactureUnitDetails.${index}.pesticides.${i}.agreementPeriod`}
                    errorMessage={
                      errors.ownManufactureUnitDetails?.[index]?.pesticides?.[i]?.agreementPeriod
                        ?.message
                    }
                  />
                  {i === ownPesticideFields.length - 1 && (
                    <View style={styles.closeIcon}>
                      <OLMSButton
                        title="+ Add pesticide"
                        onPress={() =>
                          appendOwnPesticideFields({
                            name: '',
                            tradeName: '',
                            cibrcRegistrationNo: '',
                            proposedDistrictsForSales: [],
                            agreementPeriod: '',
                          })
                        }
                        disabled={!isLastOwnPesticideValid(index)}
                        buttonSizeStyle={styles.buttonContainer1}
                        buttonStyle={styles.buttonText}
                      />
                    </View>
                  )}
                </View>
              );
            })}
        </View>
      );
    });

  const renderOtherManufactureUnitDetails = () =>
    otherFields.map((field, index) => {
      const isOpen = otherIndexOpened.has(index);
      console.log('isOp', isOpen);
      const {
        fields: otherPesticideFields,
        append: appendOtherPesticideFields,
        remove: removeOtherPesticideFields,
      } = useFieldArray({
        control,
        name: `otherManufactureUnitDetails.${index}.pesticides`,
      });
      return (
        <View key={index} style={styles.manufactureContainer}>
          <View
            style={[
              styles.headerContainer,
              { flexDirection: 'row', justifyContent: 'space-between' },
            ]}>
            <TouchableOpacity style={{ flex: 1 }} onPress={() => toggleIndex(index, 'other')}>
              <Text style={styles.cardHeader}>{field.name} - Other</Text>
            </TouchableOpacity>
            <View style={{ flexDirection: 'row' }}>
              <TouchableOpacity onPress={() => toggleIndex(index, 'other')}>
                <MaterialCommunityIcons
                  name="chevron-down"
                  size={24}
                  color={theme.colors.olms_primary_black}
                />
              </TouchableOpacity>
              {ownFields.length > 1 && (
                <TouchableOpacity
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this ${field.name} - Other?`,
                      () => removeOther(index),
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
          </View>
          {isOpen &&
            otherPesticideFields.map((pesticideField, i) => {
              return (
                <View key={pesticideField.id} style={styles.pesticideContainer}>
                  <View>
                    <Text>Pesticide {i + 1}</Text>
                    {i > 0 && (
                      <View style={styles.closeIcon}>
                        <MaterialCommunityIcons
                          name="trash-can-outline"
                          size={18}
                          color={theme.colors.olms_error_red}
                          onPress={() =>
                            confirmDelete(
                              `Are you sure you want to delete this pesticide ${i + 1}?`,
                              () => removeOtherPesticideFields(i),
                            )
                          }
                        />
                      </View>
                    )}
                  </View>
                  <OLMSInputField
                    label="Name of the insecticide"
                    control={control}
                    name={`otherManufactureUnitDetails.${index}.pesticides.${i}.name`}
                    errorMessage={
                      errors.otherManufactureUnitDetails?.[index]?.pesticides?.[i]?.name?.message
                    }
                  />
                  <OLMSInputField
                    label="Trade name"
                    control={control}
                    name={`otherManufactureUnitDetails.${index}.pesticides.${i}.tradeName`}
                    errorMessage={
                      errors.otherManufactureUnitDetails?.[index]?.pesticides?.[i]?.tradeName
                        ?.message
                    }
                  />
                  <OLMSInputField
                    label="CIB & RC Registration number"
                    control={control}
                    name={`otherManufactureUnitDetails.${index}.pesticides.${i}.cibrcRegistrationNo`}
                    errorMessage={
                      errors.otherManufactureUnitDetails?.[index]?.pesticides?.[i]
                        ?.cibrcRegistrationNo?.message
                    }
                  />
                  <OLMSMultiSelectField
                    label="Proposed Districts for Sales"
                    data={districtData}
                    control={control}
                    name={`otherManufactureUnitDetails.${index}.pesticides.${i}.proposedDistrictsForSales`}
                    errorMessage={
                      errors.otherManufactureUnitDetails?.[index]?.pesticides?.[i]
                        ?.proposedDistrictsForSales?.message
                    }
                  />
                  <OLMSInputField
                    label="Agreement Period"
                    control={control}
                    name={`otherManufactureUnitDetails.${index}.pesticides.${i}.agreementPeriod`}
                    errorMessage={
                      errors.otherManufactureUnitDetails?.[index]?.pesticides?.[i]?.agreementPeriod
                        ?.message
                    }
                  />
                  {i === otherPesticideFields.length - 1 && (
                    <View style={styles.closeIcon}>
                      <OLMSButton
                        title="+ Add pesticide"
                        onPress={() =>
                          appendOtherPesticideFields({
                            name: '',
                            tradeName: '',
                            cibrcRegistrationNo: '',
                            proposedDistrictsForSales: [],
                            agreementPeriod: '',
                          })
                        }
                        disabled={!isLastOtherPesticideValid(index)}
                        buttonSizeStyle={styles.buttonContainer1}
                        buttonStyle={styles.buttonText}
                      />
                    </View>
                  )}
                </View>
              );
            })}
        </View>
      );
    });

  const handleStepTwo = (data: Partial<PesticideCoMarketingFormData>) => {
    nextStep(data);
  };

  const handleStepTwoPrevious = () => {
    prevStep();
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  return (
    <View style={styles.formContainer}>
      <View style={styles.textContainer}>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>Details of the Pesticides</Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
      </View>
      {renderOwnManufactureUnitDetails()}
      {renderOtherManufactureUnitDetails()}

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

export default StepFour;

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
  },
  textContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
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
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -30,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 500,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    opacity: 1,
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
  buttonContainer1: {
    width: Platform.OS === 'android' ? 150 : 200,
    marginTop: 10,
  },
  manufactureContainer: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    marginTop: 10,
    padding: 15,
    backgroundColor: theme.colors.olms_primary_white,
  },
  pesticideContainer: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    marginTop: 10,
    padding: 15,
    backgroundColor: theme.colors.olms_light_white,
  },
});
