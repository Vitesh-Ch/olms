import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  FertilizersWholesaleFormData,
  WholeSaleLicenseType,
} from '../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { F2ApplicationType } from '../../../../shared/utilities/enum/fertilizers';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSDynamicRadioGroup from '../../../shared/components/OLMSDynamicRadioGroup';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import { theme } from '../../../theme/core';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import OLMSFButton from '../../../shared/components/OLMSFButton';
import { FertilizersWholesaleApplication } from '../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { Messages } from '../../../../shared/utilities/messages';
import { patterns } from '../../../../shared/utilities/regEx';
import { nameValidation } from '../../../../shared/validation/validation-schema';
import { LegacyFertilizerDetails } from '../../../../shared/interfaces/legacy/legacy.interface';

interface Step {
  nextStep: (data: Partial<FertilizersWholesaleFormData>) => void;
  prevStep: () => void;
  formData: FertilizersWholesaleApplication | LegacyFertilizerDetails;
  isFromLegacy?: boolean;
}

const BusinessDetailsScreen: React.FC<Step> = ({ nextStep, prevStep, formData, isFromLegacy = false }) => {
  // Safely access form data based on whether it's legacy or regular application
  const formDataContent = formData?.formData as any;
  const wholesaleLicenseType = formDataContent?.wholesaleLicenseType ?? '';

  const businessDetails = formDataContent?.businessDetails ?? {};
  const saleAddress = formDataContent?.saleAddress ?? {};
  const storageAddresses = formDataContent?.storageAddress ?? [{}];

  const formSchema = z.object({
    wholesaleLicenseType: z.string().min(1, 'Please select a license type'),
    businessDetails: z.object({
      nameOfConcern: z.string().min(1, 'Name of concern is required'),
      f2ApplicationType: z.string().min(1, 'Please select an application type'),
    }),
    saleAddress: z.object({
      doorNo: z.string().min(1, 'Door number is required'),
      district: z.string().min(1, 'District is required'),
      subDivision: z.string().min(1, 'Sub Division is required'),
      location: z.string().min(1, 'Mandal/Municipality is required'),
      vtc: z.string().min(1, 'Village/Town/City is required'),
      mmc: z.string().min(1, 'Street/Area is required'),
      pinCode: z.string().min(1, 'PIN code is required'),
      coordinates: z.string().min(1, 'Coordinates are required'),
    }),
    storageAddress: z.array(
      z.object({
        doorNo: nameValidation('Door Number'),
        location: nameValidation('Street / Area / Location'),
        vtc: nameValidation('Village / Town / City'),
        mmc: nameValidation('Mandal / Muncipality'),
        district: nameValidation('District'),
        subDivision: nameValidation('Subdivision'),
        pinCode: z
          .string({ required_error: Messages.ErrorMessages.address.pincode.required })
          .min(1, { message: Messages.ErrorMessages.address.pincode.required })
          .length(6, { message: Messages.ErrorMessages.address.pincode.length })
          .regex(patterns.pincode, { message: Messages.ErrorMessages.address.pincode.invalid }),
        coordinates:
          z
            .string({ required_error: Messages.ErrorMessages.address.coordinates.required })
            .trim()
            .min(1, {
              message: Messages.ErrorMessages.address.coordinates.required,
            })
      }),
    ),
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    setValue,
    trigger,

  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      wholesaleLicenseType: wholesaleLicenseType,
      businessDetails: {
        nameOfConcern: businessDetails.nameOfConcern || '',
        f2ApplicationType: businessDetails.f2ApplicationType || '',
      },
      saleAddress: {
        doorNo: saleAddress.doorNo || '',
        district: saleAddress.district || '',
        subDivision: saleAddress.subDivision || '',
        location: saleAddress.location || '',
        vtc: saleAddress.vtc || '',
        mmc: saleAddress.mmc || '',
        pinCode: saleAddress.pinCode || '',
        coordinates: saleAddress.coordinates || '',
      },
      storageAddress:
        storageAddresses.length > 0
          ? storageAddresses
          : [
            {
              doorNo: '',
              district: '',
              subDivision: '',
              location: '',
              vtc: '',
              mmc: '',
              pinCode: '',
              coordinates: '',
            },
          ],
    },
  });

  const applicationTypeOptions = [
    { label: 'Manufacturer', value: F2ApplicationType.MANUFACTURER },
    { label: 'Importer', value: F2ApplicationType.IMPORTER },
    { label: 'Wholesale Dealer', value: F2ApplicationType.WHOLESALE_DEALER },
    { label: 'Retail Dealer', value: F2ApplicationType.RETAIL_DEALER },
  ];

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'storageAddress',
  });

  const handleNext = (data: Partial<FertilizersWholesaleFormData>) => {

    nextStep(data);
  
  };

  const handlePrevious = () => {
    prevStep();
  };

  const isLastOperatorComplete = () => {
    const lastOperator = watch(`storageAddress.${fields.length - 1}`);
    return !!(
      lastOperator.doorNo &&
      lastOperator.district &&
      lastOperator.location &&
      lastOperator.vtc &&
      lastOperator.mmc &&
      lastOperator.pinCode &&
      lastOperator.coordinates
    );
  };

  const addStorageAddress = () => {
    append({
      doorNo: '',
      district: '',
      location: '',
      vtc: '',
      mmc: '',
      pinCode: '',
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Wholesale license type
        <Text style={styles.requiredIcon}>*</Text>
      </Text>

      <OLMSSelectField
        name="wholesaleLicenseType"
        errorMessage={errors.wholesaleLicenseType?.message as string}
        control={control}
        data={[
          { label: 'State level (issued by Addl.DA)', value: WholeSaleLicenseType.STATE_LEVEL },
          { label: 'District level (issued by DAO)', value: WholeSaleLicenseType.DISTRICT_LEVEL },
          {
            label: 'Divisional level (issued by ADA(R))',
            value: WholeSaleLicenseType.DIVISION_LEVEL,
          },
          { label: 'Wholesale State', value: WholeSaleLicenseType.WHOLESALE_STATE },
          { label: 'Wholesale District', value: WholeSaleLicenseType.WHOLESALE_DISTRICT },
          { label: 'Wholesale Divisional', value: WholeSaleLicenseType.WHOLESALE_DIVISIONAL },
        ]}
        label="Select license type"
        isDisabled={isFromLegacy}
      />
      <Text style={styles.title}>Business details
        <Text style={styles.requiredIcon}>*</Text>
      </Text>

      <OLMSInputField
        label="Name of the concern"
        control={control}
        name="businessDetails.nameOfConcern"
        errorMessage={errors.businessDetails?.nameOfConcern?.message as string}
        editable={!isFromLegacy}
      />

      <Text style={styles.title}>Whether the application is for
        <Text style={styles.requiredIcon}>*</Text>
      </Text>
      <OLMSDynamicRadioGroup
        control={control}
        name="businessDetails.f2ApplicationType"
        options={applicationTypeOptions}
        errorMessage={errors.businessDetails?.f2ApplicationType?.message as string}
      />

      <Text style={styles.sectionHeader}>Address of sale unit
        <Text style={styles.requiredIcon}>*</Text>
      </Text>
      <View style={styles.addressContainer}>
        <OLMSAddressField
          control={control}
          namePrefix={'saleAddress'}
          title="saleAddress"
          errors={errors.saleAddress}
          isGeo={true}
          onAddressSelect={(data) => {
            setValue(`saleAddress.coordinates`, data?.coordinates || '');
            trigger(`saleAddress.coordinates`);
          }}
          isDisable={isFromLegacy}
          isLegacy={isFromLegacy}
        />
      </View>

      <Text style={styles.sectionHeader}>Address of Storage
        <Text style={styles.requiredIcon}>*</Text>
      </Text>
      {fields.map((address, index) => (
        <View key={index} style={styles.addressContainer}>
          <OLMSAddressField
            control={control}
            namePrefix={`storageAddress.${index}`}
            title={`Storage Address ${index + 1}`}
            errors={(errors?.storageAddress as any)?.[index]}
            isGeo={true}
            onAddressSelect={(data) => {
              setValue(`storageAddress.${index}.coordinates`, data?.coordinates);
              trigger(`storageAddress.${index}.coordinates`);
            }}
          />

          {index > 0 && (
            <View style={styles.removeButton}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() =>
                  confirmDelete(
                    `Are you sure you want to delete this responsible person ${index + 1}?`,
                    () => remove(index),
                  )
                }
              />
            </View>
          )}
          <View style={styles.addButtonContainer}>
            <OLMSButton
              title="+ Add New"
              onPress={addStorageAddress}
              buttonSizeStyle={styles.nextButtonSize}
              disabled={!isLastOperatorComplete()}
              buttonStyle={styles.buttonText}
            />
          </View>
        </View>
      ))}

      <View style={styles.buttonContainer}>
        <OLMSButton
          title="Prev"
          onPress={handlePrevious}
          leftIcon="chevron-back"
          isPrev={true}
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSFButton
          title="Next"
          onPress={handleSubmit(handleNext)}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.previewButton}
          isValid={isValid}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 30,

  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
    color: theme.colors.olms_primary_black,
  },
  addressContainer: {
    backgroundColor: theme.colors.olms_white_smoke,
    borderRadius: 10,
    padding: 10,
    width: '100%',
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    marginTop: 10,
  },
  storageAddressTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: theme.colors.olms_primary_black,
  },
  mapText: {
    // color: theme.colors.olms_primary_blue,
    textDecorationLine: 'underline',
    marginTop: 8,
    marginBottom: 16,
  },
  addButton: {
    backgroundColor: '#fff',
    borderColor: theme.colors.olms_primary_dark_cyan,
    borderWidth: 1,
    marginBottom: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    marginBottom: 20,
  },
  buttonSize: {
    width: '48%',
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
    marginRight: Platform.OS === 'android' ? 0 : 20,
  },
  nextButton: {
    backgroundColor: theme.colors.olms_primary_dark_cyan,
  },
  title: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_dark_teal,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  removeButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 1,
  },
  addButtonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
    marginTop: 20,
  },
  nextButtonSize: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  previewButton: {
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -30,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
});

export default BusinessDetailsScreen;
