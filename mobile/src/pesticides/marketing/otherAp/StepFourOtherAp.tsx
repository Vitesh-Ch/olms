import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useMemo, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { z } from 'zod';
import { PesticideMarketingByOthersFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import {
  dateValidation,
} from '../../../../shared/validation/validation-schema';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import { Pesticide } from '../../../../shared/interfaces/pesticides/pesticide.interface';
import { NonApPesticidesMarketingOwnProductsFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { NonApPesticidesMarketingOwnProductsApplication } from '../../../../shared/interfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsApplication.interface';
import { ManufacturingUnitDetails } from '../../../../shared/interfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import Pesticides from '../../../../shared/locations/pesticidesData.json';
import BannedListPesticides from '../../../../shared/locations/bannedListPesticides.json';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
interface Step {
  nextStep: (data: Partial<NonApPesticidesMarketingOwnProductsFormData>) => void;
  pesticidesData: NonApPesticidesMarketingOwnProductsApplication;
  prevStep: () => void;
}

const ManufacturingUnit = ({
  control,
  index,
  errors,
  isExpanded,
  toggleUnit,
  onDelete,
  canDelete,
  defaultPesticide,
  watch,
}:any) => {
  const {
    fields: pesticideFields,
    append: appendPesticide,
    remove: removePesticide,
  } = useFieldArray({
    control,
    name: `manufactureUnitDetails.${index}.pesticides`,
  });
       const stateData = [
      {
        label: 'DATE',
        value: 'date',
      },
      {
        label: 'PERMANENT',
        value: 'permanent',
      },
    ];
  
    const subCategoryData = useMemo(() => {
        return Pesticides.pesticides.map((item) => ({
          value: item.name,
          label: item.name,
        }));
      }, []);
  const pesticides = watch(`manufactureUnitDetails.${index}.pesticides`) || [];
  const unitData = watch(`manufactureUnitDetails.${index}`);
  const unitName = unitData?.firmName || `Unit ${index + 1}`;
  const License = unitData?.licenseNo || 'No License Provided';
  

  const isLastPesticideValid = (pesticides: Pesticide[] = []) => {
    if (pesticides.length === 0) return false;
    const lastPesticide = pesticides[pesticides.length - 1];
    return !!(
      lastPesticide.name?.trim() &&
      lastPesticide.tradeName?.trim() &&
      lastPesticide.cibrcRegistrationNo?.trim(),
      lastPesticide.cibrcDateOfIssue
    );
  };

  return (
    <View style={styles.manufactureContainer}>
      <View
        style={[styles.headerContainer, { flexDirection: 'row', justifyContent: 'space-between' }]}>
        <TouchableOpacity style={{ flex: 1 }} onPress={() => toggleUnit(index)}>
          <Text style={styles.cardHeader}>
            {`${unitName} - ${License}`}
            {/* {'\n'} {unitAddress} */}
          </Text>
        </TouchableOpacity>
        <View style={{ flexDirection: 'row' }}>
          <TouchableOpacity onPress={() => toggleUnit(index)}>
            <MaterialCommunityIcons
              name={isExpanded ? 'chevron-up' : 'chevron-down'}
              size={24}
              color={theme.colors.olms_primary_black}
            />
          </TouchableOpacity>
          {canDelete && (
            <TouchableOpacity onPress={() => onDelete(index)}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {isExpanded &&
        pesticideFields.map((pesticideField, pesticideIndex) => {
          const unitPath = `manufactureUnitDetails.${index}`;
          const selectedOption = watch(
            `manufactureUnitDetails.${index}.pesticides.${pesticideIndex}.pesticidesOption`,
          );
          const selectedCategory = watch(
            `${unitPath}.pesticides.${pesticideIndex}.pesticidesCategory`,
          );

          const bannedList = watch(`${unitPath}.pesticides.${pesticideIndex}.name`);
          const productsData = () => {
            const products = Pesticides.pesticides.find((item) => item.name === selectedCategory);
            return products
              ? products.products.map((product) => ({
                  value: product,
                  label: product,
                }))
              : [];
          };
          const isBanned =
            bannedList &&
            (BannedListPesticides.pesticidesBannedInIndia.bannedForManufactureImportAndUse.includes(
              bannedList,
            ) ||
              BannedListPesticides.pesticidesBannedInIndia.bannedForUseButManufacturedForExport.includes(
                bannedList,
              ));
          const validityValue = watch(`${unitPath}.pesticides.${index}.validityType`);
          return (
            <View key={pesticideField.id} style={styles.pesticideContainer}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text>Pesticide {pesticideIndex + 1}</Text>
                {pesticideIndex > 0 && (
                  <TouchableOpacity onPress={() => removePesticide(pesticideIndex)}>
                    <MaterialCommunityIcons
                      name="trash-can-outline"
                      size={18}
                      color={theme.colors.olms_error_red}
                    />
                  </TouchableOpacity>
                )}
              </View>
              <OLMSSelectField
                control={control}
                name={`${unitPath}.pesticides.${index}.pesticidesOption`}
                label="pesticidesOption"
                data={[
                  { value: 'text', label: 'Enter Pesticides' },
                  { value: 'dropdown', label: 'Choose Pesticides' },
                ]}
                errorMessage={
                  errors.manufactureUnitDetails?.[index]?.pesticides?.[pesticideIndex]
                    ?.pesticidesOption?.message
                }
              />

              {selectedOption === 'text' ? (
                <View>
                  <OLMSInputField
                    label="Name of the Insecticide"
                    control={control}
                    name={`${unitPath}.pesticides.${index}.name`}
                    errorMessage={
                      errors.manufactureUnitDetails?.[index]?.pesticides?.[pesticideIndex]?.name
                        ?.message
                    }
                  />
                  {isBanned && (
                    <Text style={styles.helpText}>
                      {bannedList} is banned for manufacture/import and use in India.
                    </Text>
                  )}
                </View>
              ) : selectedOption === 'dropdown' ? (
                <View>
                  <OLMSSelectField
                    control={control}
                    name={`${unitPath}.pesticides.${index}.pesticidesCategory`}
                    label="Select Insecticide"
                    data={subCategoryData}
                    errorMessage={
                      errors.manufactureUnitDetails?.[index]?.pesticides?.[pesticideIndex]
                        ?.pesticidesCategory?.message
                    }
                  />
                  <OLMSSelectField
                    control={control}
                    name={`${unitPath}.pesticides.${index}.name`}
                    label="Name of the Insecticide"
                    data={productsData()}
                    errorMessage={
                      errors.manufactureUnitDetails?.[index]?.pesticides?.[pesticideIndex]?.name
                        ?.message
                    }
                  />
                  {isBanned && (
                    <Text style={styles.helpText}>
                      {bannedList} is banned for manufacture/import and use in India.
                    </Text>
                  )}
                </View>
              ) : null}
              <OLMSInputField
                label="Trade name"
                control={control}
                name={`manufactureUnitDetails.${index}.pesticides.${pesticideIndex}.tradeName`}
                errorMessage={
                  errors.manufactureUnitDetails?.[index]?.pesticides?.[pesticideIndex]?.tradeName
                    ?.message
                }
              />
              <OLMSInputField
                label="CIB & RC Registration number"
                control={control}
                name={`manufactureUnitDetails.${index}.pesticides.${pesticideIndex}.cibrcRegistrationNo`}
                errorMessage={
                  errors.manufactureUnitDetails?.[index]?.pesticides?.[pesticideIndex]
                    ?.cibrcRegistrationNo?.message
                }
              />
              <OLMSDatePicker
                label="Date of issue"
                control={control}
                name={`manufactureUnitDetails.${index}.pesticides.${pesticideIndex}.cibrcDateOfIssue`}
                errorMessage={
                  errors.manufactureUnitDetails?.[index]?.pesticides?.[pesticideIndex]
                    ?.cibrcDateOfIssue?.message
                }
                allowFutureDates={false}
              />
              <OLMSSelectField
                label="Validity"
                data={stateData}
                control={control}
                name={`${unitPath}.pesticides.${index}.validityType`}
                errorMessage={
                  errors.manufactureUnitDetails?.[index]?.pesticides?.[pesticideIndex]?.validityType
                    ?.message
                }
              />
              {validityValue === 'date' && (
                <OLMSDatePicker
                  label="Valid upto"
                  control={control}
                  name={`${unitPath}.pesticides.${index}.licenseValidity`}
                  errorMessage={
                    errors.manufactureUnitDetails?.[index]?.pesticides?.[pesticideIndex]
                      ?.licenseValidity?.message
                  }
                  allowPastDates={false}
                />
              )}
            </View>
          );
        })}

      {isExpanded && (
        <View style={styles.addButtonContainer}>
          <OLMSButton
            title="+ Add Pesticide"
            onPress={() => appendPesticide({ ...defaultPesticide })}
            disabled={!isLastPesticideValid(pesticides)}
            buttonSizeStyle={styles.addButton}
            buttonStyle={styles.addButtonText}
          />
        </View>
      )}
    </View>
  );
};

const StepFourOtherAp: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const transformManufactureUnitDetails = (details: any): ManufacturingUnitDetails[] => {
    if (Array.isArray(details)) return details;
    if (typeof details === 'object' && details !== null) {
      return Object.values(details);
    }
    return [];
  };

  const manufactureUnitDetails = transformManufactureUnitDetails(
    pesticidesData?.formData?.manufactureUnitDetails || []
  );

  const defaultPesticide: Pesticide = {
    name: '',
    tradeName: '',
    cibrcRegistrationNo: '',
    cibrcDateOfIssue:undefined
  };

  const nameValidation = (fieldName: string) => z.string().min(1, `${fieldName} is required`);


  const cibNumberValidation = (fieldName: string) =>
    z
      .string()
      .min(1, `${fieldName} is required`)
      .refine(
        (value) => {
          // Check if the value contains any of the restricted characters
          const restrictedChars = ['@', '=', '*'];
          // console.log('value', !restrictedChars.some((char) => value.includes(char)));
          return !restrictedChars.some((char) => value.includes(char));
        },
        {
          message: `${fieldName} cannot contain @, =, or * characters`,
        }
      );
 const PesticideSchema = z.object({
    pesticidesOption: nameValidation('Pesticides Option'),
    pesticidesCategory: z.string().optional(),
    name: nameValidation('Name of the Insecticide'),
    tradeName: nameValidation('Trade Name'),
    validityType: nameValidation('Validity Type'),
    cibrcRegistrationNo: cibNumberValidation('CIBRC Registration Number'),
    cibrcDateOfIssue: z.union([dateValidation('Date of Issue'), z.undefined()]).optional(),
    licenseValidity: z.union([dateValidation('Valid Upto'), z.undefined()]).optional(),
  }).refine(
    (data) => data.validityType !== 'date' || data.licenseValidity instanceof Date,
    {
      message: 'Valid Upto is required when validity is DATE',
      path: ['licenseValidity'],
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
    manufactureUnitDetails: z.array(
      z.object({
        pesticides: z.array(PesticideSchema),
      }),
    )
  });

  const _defaultValues: Partial<NonApPesticidesMarketingOwnProductsFormData> = {
    manufactureUnitDetails: manufactureUnitDetails.length > 0
      ? manufactureUnitDetails.map((unit) => ({
          ...unit,
          pesticides: unit.pesticides?.length ? unit.pesticides : [defaultPesticide],
        }))
      : [{ pesticides: [defaultPesticide] }],
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    getValues,
  } = useForm({
    resolver: zodResolver(stepFourValidation),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

  const {
    fields: otherApFields,
    append: appendOtherAp,
    remove: removeOtherAp,
  } = useFieldArray({
    control,
    name: 'manufactureUnitDetails',
  });

  const [expandedUnits, setExpandedUnits] = useState<boolean[]>(
    otherApFields.map(() => true)
  );

  useEffect(() => {
    reset(_defaultValues);
  }, [JSON.stringify(pesticidesData?.formData)]);

  const toggleUnit = (index: number) => {
    setExpandedUnits(prev => {
      const newState = [...prev];
      newState[index] = !newState[index];
      return newState;
    });
  };

  const handleDeleteUnit = (index: number) => {
    confirmDelete(`Are you sure you want to delete this manufacturing unit?`, () => {
      removeOtherAp(index);
      setExpandedUnits(prev => {
        const newState = [...prev];
        newState.splice(index, 1);
        return newState;
      });
    });
  };

  const handleSubmitForm = (data: Partial<PesticideMarketingByOthersFormData>) => {
    const currentValues = getValues();
    const mergedData = {
      ...pesticidesData.formData,
      ...data,
      manufactureUnitDetails: currentValues.manufactureUnitDetails,
    };
    nextStep(mergedData);
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  const handlePrevious = () => {
    prevStep();
  };

  return (
    <View style={styles.formContainer}>
      <View style={styles.textContainer}>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>Details of the own insecticides/Pesticides manufactured other than AP proposed by the applicant/firm for marketing in the state</Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
      </View>

      {otherApFields.map((field, index) => (
        <ManufacturingUnit
          key={field.id}
          control={control}
          index={index}
          errors={errors}
          isExpanded={expandedUnits[index]}
          toggleUnit={toggleUnit}
          onDelete={handleDeleteUnit}
          canDelete={otherApFields.length > 1}
          defaultPesticide={defaultPesticide}
          watch={watch}
        />
      ))}

      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handlePrevious}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.navButton}
          buttonStyle={styles.navButtonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(handleSubmitForm, handleValidation)}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.navButton}
          buttonStyle={styles.navButtonText}
          disabled={false}
        />
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
    paddingBottom: 20,
  },
  textContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    fontSize: theme.fontSizes.olms_normal,
  },
  manufactureContainer: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    marginTop: 15,
    padding: 15,
    backgroundColor: theme.colors.olms_primary_white,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardHeader: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.olms_primary_black,
  },
  pesticideContainer: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 8,
    marginTop: 10,
    padding: 12,
    backgroundColor: theme.colors.olms_light_white,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  navButton: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  navButtonText: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  addButton: {
    width: Platform.OS === 'android' ? 180 : 200,

  },
  addButtonText: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  addButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  helpText: { fontSize: theme.fontSizes.olms_medium, fontWeight: 500, marginVertical: 5 },
});

export default StepFourOtherAp;
