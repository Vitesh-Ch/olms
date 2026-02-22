import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useMemo, useState } from 'react';
import { FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { z } from 'zod';
import { ApPesticideMarketingOwnProductsFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import { ApPesticideMarketingOwnProductsApplication } from '../../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface';
import { cibNumberValidation, dateValidation, nameValidation } from '../../../../shared/validation/validation-schema';
import OLMSButton from '../../../shared/components/OLMSButton';
import { Messages } from '../../../../shared/utilities/messages';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import { theme } from '../../../theme/core';
import { ManufacturingUnitDetails } from '../../../../shared/interfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import ManufacturingUnitItem from '../coMarketing/ManufacturingUnitItem';
import { Pesticide } from '../../../../shared/interfaces/pesticides/pesticide.interface';

interface Step {
  nextStep: (data: Partial<ApPesticideMarketingOwnProductsFormData>) => void;
  prevStep: () => void;
  pesticidesData: ApPesticideMarketingOwnProductsApplication;
  manufacureUnitDetails: ManufacturingUnitDetails[];
}

const StepFour: React.FC<Step> = ({
  nextStep,
  prevStep,
  pesticidesData,
  manufacureUnitDetails,
}) => {
  const ownManufactureUnitDetails = pesticidesData?.formData?.ownManufactureUnitDetails || [];

  const PesticideSchema = z
    .object({
      pesticidesOption: nameValidation('Pesticides Option'),
      pesticidesCategory: z
        .string()
        .regex(/^[\w\s@#$%^&*()+=\-%]*$/, 'Invalid characters in pesticidesCategory')
        .optional(),
      name: z.string().trim().min(1, { message: `name Of insecticide is required` }),
      tradeName: nameValidation('Trade Name'),
      validityType: nameValidation('Validity Type'),
      cibrcRegistrationNo: cibNumberValidation('CIBRC Registration Number'),
      dateOfLicenseIssue: z.union([dateValidation('Valid Upto'), z.undefined()]).optional(),
    })
    .refine((data) => data.validityType !== 'date' || data.dateOfLicenseIssue instanceof Date, {
      message: 'Valid Upto is required when validity is DATE',
      path: ['validUpto'],
    })
    .refine(
      (data) => {
        // If dropdown is selected, validate pesticidesCategory is required
        if (data.pesticidesOption === 'dropdown') {
          return !!data.pesticidesCategory;
        }
        return true;
      },
      {
        message: 'Pesticides Category is required when choosing from dropdown',
        path: ['pesticidesCategory'],
      },
    )
    .refine(
      (data) => {
        // If text is selected, validate name is required (though it's already required)
        if (data.pesticidesOption === 'text') {
          return !!data.name;
        }
        return true;
      },
      {
        message: 'Name is required when entering manually',
        path: ['name'],
      },
    );

  const stepFourValidation = z.object({
    ownManufactureUnitDetails: z.array(
      z.object({
        pesticides: z.array(PesticideSchema),
      }),
    ),
  });

  const defaultPesticide: Pesticide = {
    name: '',
    tradeName: '',
    cibrcRegistrationNo: '',
    pesticidesOption: '',
    pesticidesCategory: '',
    validityType: '',
    dateOfLicenseIssue: undefined,
    licenseValidity: undefined,
  };

  const _defaultValues: Partial<ApPesticideMarketingOwnProductsFormData> = {
    ownManufactureUnitDetails:
      ownManufactureUnitDetails.length > 0
        ? ownManufactureUnitDetails
            .filter(
              (unit) =>
                unit.name ||
                unit.address ||
                unit.firmName ||
                unit.licenseNo ||
                unit.licenseAuthority ||
                unit.licenseAuthorityAddress,
            )
            .map((unit) => ({
              ...unit,
              pesticides: unit.pesticides?.length ? unit.pesticides : [defaultPesticide],
            }))
        : [],
  };


  const methods = useForm<ApPesticideMarketingOwnProductsFormData>({
    resolver: zodResolver(stepFourValidation),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    getValues,
  } = methods;

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
    setExpandedUnitsOwn(ownFields.map(() => true));
  }, [ownManufactureUnitDetails, reset, control._defaultValues]);

  const {
    fields: ownFields,
    append: appendOwn,
    remove: removeOwn,
  } = useFieldArray({
    control,
    name: 'ownManufactureUnitDetails',
  });
  const [expandedUnitsOwn, setExpandedUnitsOwn] = useState<boolean[]>(ownFields.map(() => true));
  const toggleUnitOwn = (index: number) => {
    setExpandedUnitsOwn((prev) => {
      const newArr = [...prev];
      newArr[index] = !newArr[index];
      return newArr;
    });
  };

  const handleDeleteOwnUnit = (index: number) => {
    confirmDelete(`Are you sure you want to delete this With in AP manufacturing details?`, () => {
      removeOwn(index);
      setExpandedUnitsOwn((prev) => {
        const newArr = [...prev];
        newArr.splice(index, 1);
        return newArr;
      });
    });
  };

const handleStep = (data: Partial<ApPesticideMarketingOwnProductsFormData>) => {
  const currentValues = getValues();

  const filteredOwn = currentValues.ownManufactureUnitDetails.filter(
    (unit) =>
      unit.name ||
      unit.address ||
      unit.firmName ||
      unit.licenseNo ||
      unit.licenseAuthority ||
      unit.licenseAuthorityAddress ||
      (unit.pesticides && unit.pesticides.length > 0),
  );

  const mergedData = {
    ...pesticidesData.formData,
    ...data,
    ownManufactureUnitDetails: filteredOwn,
  };

  //console.log('Complete Step Four Data:', JSON.stringify(mergedData, null, 2));
  nextStep(mergedData);
};

  const handlePrevious = () => {
    prevStep();
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  return (
    <FormProvider {...methods}>
      <View style={styles.formContainer}>
        <View style={styles.textContainer}>
          <View style={styles.textView}>
            <Text style={styles.fieldsheader}>
              Details of the Pesticides Manufactured by the Firm in the AP
              <Text style={styles.requiredIcon}>*</Text>
            </Text>
          </View>
        </View>

        {/* <View style={styles.addressOutline}>{renderPesticides()}</View> */}
        {ownFields.map((field, index) => (
          <ManufacturingUnitItem
            key={field.id}
            control={control}
            unitPath={`ownManufactureUnitDetails.${index}`}
            errors={errors}
            toggleUnit={() => toggleUnitOwn(index)}
            defaultPesticide={defaultPesticide}
            requiresAgreement={false}
            confirmDeletePesticide={confirmDelete}
            onDeleteUnit={() => handleDeleteOwnUnit(index)}
            canDelete={ownFields.length > 1}
            unitType="own"
            isExpanded={expandedUnitsOwn[index]}
            suffix="(Self)"
          />
        ))}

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
            onPress={handleSubmit(handleStep, handleValidation)}
            rightIcon="chevron-forward"
            buttonSizeStyle={styles.nextButtonSize}
            buttonStyle={styles.previewButton}
          />
        </View>
      </View>
    </FormProvider>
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
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  addressOutline: {
    marginTop: 10,
  },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    opacity: 1,
    marginBottom: 5,
  },
  insideAddress: {
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_light_white,
  },
  previewButton: {
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -30,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  addButtonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addButton: {
    width: 150,
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
  headerContainer: {
    alignContent: 'center',
    alignItems: 'flex-start',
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
  buttonContainer1: {
    width: Platform.OS === 'android' ? 150 : 200,
    marginTop: 10,
  },
  helpText: { fontSize: theme.fontSizes.olms_medium, fontWeight: 500, marginVertical: 5 },
});
