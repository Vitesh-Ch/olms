import React, { useState } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { F2ApplicationType } from '../../../../../../shared/utilities/enum/fertilizers';
import OLMSAddressField from '../../../../../shared/components/OLMSAddressField';
import OLMSButton from '../../../../../shared/components/OLMSButton';
import OLMSDynamicRadioGroup from '../../../../../shared/components/OLMSDynamicRadioGroup';
import OLMSInputField from '../../../../../shared/components/OLMSInputField';
import OLMSSelectField from '../../../../../shared/components/OLMSSelectField';
import { confirmDelete } from '../../../../../shared/utilities/confirm-delete';
import { theme } from '../../../../../theme/core';
import { Address } from '../../../../../../shared/interfaces/address/address.interface';
import { BusinessDetails } from '../../../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import OLMSCheckbox from '../../../../../shared/components/OLMSCheckbox';
import { FertilizersRetailRenewalFormData, FertilizersRetailRenewalApplication } from '../../../../../../shared/interfaces/fertilizers/renewal/fertilizersRetailRenewal.interface';
import { RetailLicenseType } from '../../../../../../shared/interfaces/fertilizers/retail/fertilizersRetailFormData.interface';
import { FertilizerRetailApplication } from '../../../../../../shared/interfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import OLMSFButton from '../../../../../shared/components/OLMSFButton';
import { Messages } from '../../../../../../shared/utilities/messages';
import { patterns } from '../../../../../../shared/utilities/regEx';
import { nameValidation } from '../../../../../../shared/validation/validation-schema';

interface Step {
  nextStep: (data: Partial<FertilizersRetailRenewalFormData>) => void;
  prevStep: () => void;
  fertilizersData: FertilizerRetailApplication;
}

const StepTwoScreen: React.FC<Step> = ({ nextStep, prevStep, fertilizersData }) => {
  const retailLicenseType = fertilizersData?.formData?.retailLicenseType ?? '';
  console.log('retailLicenseType', retailLicenseType);
  const businessDetails =
    fertilizersData?.renewalData?.renewalFormData?.praposedData?.businessDetails ??
    ({} as BusinessDetails);
  const existingBusinessDetails = fertilizersData?.formData?.businessDetails ?? ({} as BusinessDetails);
  const saleAddress: Address = fertilizersData?.formData?.saleAddress ?? ({} as Address);
  const praposedsaleaddress = fertilizersData?.renewalData?.renewalFormData?.praposedData?.saleAddress ?? ({} as Address);
  const storageAddresses = fertilizersData?.formData?.storageAddress ?? ([{}] as Address[]);
  const praposedstorageAddresses = fertilizersData?.renewalData?.renewalFormData?.praposedData?.storageAddress ?? ([{}] as Address[]);
  const isSaleAddressChanged = fertilizersData?.renewalData?.renewalFormData?.praposedData?.isSaleAddressChanged;
  const [isAddressChangeRequested, setIsAddressChangeRequested] = useState(isSaleAddressChanged);
  const formSchema = z.object({
    praposedData: z.object({
      businessDetails: z.object({
        nameOfConcern: z.string().min(1, 'Name of concern is required'),
        f2ApplicationType: z.string().min(1, 'Please select an application type'),
      }),
      saleAddress: z.object({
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
      }).optional(),
      isSaleAddressChanged: z.boolean().optional(),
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
    }).superRefine((data, ctx) => {
      if (data.isSaleAddressChanged) {
        if (!data.saleAddress) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Sale address is required if you opt to change it',
            path: ['saleAddress'],
          });
          return;
        }
  
        // Now validate each field
        const requiredFields = [
          'doorNo',
          'district',
          'subDivision',
          'location',
          'vtc',
          'mmc',
          'pinCode',
          'coordinates',
        ];
        for (const field of requiredFields) {
          if (!data.saleAddress?.[field as keyof typeof data.saleAddress]) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: `${field} is required`,
              path: ['saleAddress', field],
            });
          }
        }
      }
    }),
  });
  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    getValues,
    setValue,
    trigger,
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      retailLicenseType: retailLicenseType,
      praposedData: {
        businessDetails: {
          nameOfConcern: businessDetails.nameOfConcern || '',
          f2ApplicationType: businessDetails.f2ApplicationType || '',
        },
        saleAddress: isSaleAddressChanged ? {
          doorNo: praposedsaleaddress?.doorNo || '',
          district: praposedsaleaddress?.district || '',
          subDivision: praposedsaleaddress?.subDivision || '',
          location: praposedsaleaddress.location || '',
          vtc: praposedsaleaddress.vtc || '',
          mmc: praposedsaleaddress.mmc || '',
          pinCode: praposedsaleaddress.pinCode || '',
          coordinates: praposedsaleaddress.coordinates || '',
        } : undefined,
        isSaleAddressChanged: isSaleAddressChanged || false,
        storageAddress:
          praposedstorageAddresses.length > 0
            ? praposedstorageAddresses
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
      existingData: {
        retailLicenseType: retailLicenseType,
        businessDetails: {
          nameOfConcern: existingBusinessDetails.nameOfConcern || '',
          f2ApplicationType: existingBusinessDetails.f2ApplicationType || '',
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
    },
  });

  const retailLicenseOptions = Object.entries(RetailLicenseType).map(([key, value]) => ({
    label: value,
    value: key
  }));

  const applicationTypeOptions = [
    { label: 'Manufacturer', value: F2ApplicationType.MANUFACTURER },
    { label: 'Importer', value: F2ApplicationType.IMPORTER },
    { label: 'Wholesale Dealer', value: F2ApplicationType.WHOLESALE_DEALER },
    { label: 'Retail Dealer', value: F2ApplicationType.RETAIL_DEALER },
  ];

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'praposedData.storageAddress',
  });

  const handleNext = (data: Partial<FertilizersRetailRenewalFormData>) => {
    console.log('Formmmmmmmmmm Data:', data);
    nextStep(data as FertilizersRetailRenewalFormData);
  };

  const handlePrevious = () => {
    prevStep();
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  const renderStorageAddress = () =>
    fields.map((field, index) => {
      const isLastField = index === fields.length - 1;
      const isLastFieldValid = isLastField
        ? !!(
          getValues(`praposedData.storageAddress.${index}.doorNo`) &&
          getValues(`praposedData.storageAddress.${index}.location`) &&
          getValues(`praposedData.storageAddress.${index}.district`) &&
          getValues(`praposedData.storageAddress.${index}.mmc`) &&
          getValues(`praposedData.storageAddress.${index}.vtc`) &&
          getValues(`praposedData.storageAddress.${index}.pinCode`) &&
          getValues(`praposedData.storageAddress.${index}.coordinates`)
        )
        : true;
      return (
        <View key={field.id} style={styles.addressContainer}>
          <Text style={styles.text}>Storage address{index + 1}</Text>

          <View style={styles.removeButton}>
            {index > 0 && (
              <View style={styles.removeButton}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this storage address ${index + 1}?`,
                      () => remove(index),
                    )
                  }
                />
              </View>
            )}
          </View>
          <OLMSAddressField
            control={control}
            namePrefix={`praposedData.storageAddress.${index}`}
            errors={errors.praposedData?.storageAddress?.[index]}
            onAddressSelect={(data) => {
              setValue(`praposedData.storageAddress.${index}.coordinates`, data.coordinates);
              trigger(`praposedData.storageAddress.${index}.coordinates`);
            }}
            // isDisable
            isGeo={true}
          />

          {index === fields.length - 1 && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add Storage Address"
                disabled={!isLastFieldValid}
                onPress={() => {
                  append({
                    doorNo: '',
                    location: '',
                    district: '',
                    mmc: '',
                    vtc: '',
                    pinCode: '',
                    coordinates: '',
                  } as Address)
                }}
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
              />
            </View>
          )}
        </View>
      );
    });
  const handleCheckboxChange = (checked: boolean) => {
    // Update the form value
    setValue('praposedData.isSaleAddressChanged', checked, { shouldValidate: true });

    // Update local state for UI rendering
    setIsAddressChangeRequested(checked);
    console.log('making the isaplicantaddresschange value to true', checked)
    if (checked) {
      // Initialize empty address if none exists
      if (!getValues('praposedData.saleAddress')) {
        setValue('praposedData.saleAddress', {
          doorNo: '',
          location: '',
          district: '',
          subDivision: '',
          mmc: '',
          vtc: '',
          pinCode: '',
          coordinates: '',
        });
      }
    }
    else {
      setValue('praposedData.saleAddress', undefined);
    }
    setTimeout(() => {
      trigger(undefined, { shouldFocus: false });
    }, 0);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Retail license type
        <Text style={styles.requiredIcon}>*</Text>
      </Text>
      <OLMSSelectField
        name="retailLicenseType"
        errorMessage={errors.retailLicenseType?.message}
        control={control}
        data={retailLicenseOptions}
        isDisabled
        label="Choose retail marketing license type"
      />
      <Text style={styles.title}>Business details
        <Text style={styles.requiredIcon}>*</Text>
      </Text>

      <OLMSInputField
        label="Name of the concern"
        control={control}
        name="praposedData.businessDetails.nameOfConcern"
        errorMessage={errors.praposedData?.businessDetails?.nameOfConcern?.message}
      />

      <Text style={styles.text}>Whether the application is for
        <Text style={styles.requiredIcon}>*</Text>
      </Text>
      <OLMSDynamicRadioGroup
        control={control}
        name="praposedData.businessDetails.f2ApplicationType"
        options={applicationTypeOptions}
        errorMessage={errors.praposedData?.businessDetails?.f2ApplicationType?.message}
      />

      <Text style={styles.title}>Address of sale unit
        <Text style={styles.requiredIcon}>*</Text>
      </Text>
      <View>
        <OLMSAddressField
          control={control}
          namePrefix={'existingData.saleAddress'}
          errors={errors.existingData?.saleAddress}
          isGeo={true}
          onAddressSelect={(data) => {
            setValue(`existingData.saleAddress.coordinates`, data?.coordinates || '');
            trigger(`existingData.saleAddress.coordinates`);
          }}
          isDisable
        />
      </View>
      <Controller
        name="praposedData.isSaleAddressChanged"
        control={control}
        render={({ field: { value, onChange } }) => (
          <OLMSCheckbox
            text="Would you like to change the Sale address?"
            checked={value ?? false}
            onChange={(checked) => {
              onChange(checked);
              handleCheckboxChange(checked);
            }}
          />
        )}
      />
      {isAddressChangeRequested && (
        <View style={styles.addressContainer}>
          <OLMSAddressField
            control={control}
            namePrefix={'praposedData.saleAddress'}
            title="New Address"
            errors={errors.praposedData?.saleAddress}
            setValue={setValue}
            onAddressSelect={(address: Address) => {
              setValue(`praposedData.saleAddress.coordinates`, address.coordinates || '');
              trigger(`praposedData.saleAddress.coordinates`);
            }}
            isGeo={true}
          />
        </View>
      )}
      <Text style={styles.title}>Address of Storage
        <Text style={styles.requiredIcon}>*</Text>
      </Text>
      {renderStorageAddress()}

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
          onPress={handleSubmit(handleNext, handleValidation)}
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
    padding: 16,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 8,
    color: theme.colors.olms_primary_black,
  },
  addressContainer: {
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 8,
    backgroundColor: '#F4F4F4',
    padding: 12,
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
    borderColor: theme.colors.olms_primary_dark_cyan,
    marginBottom: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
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
  text: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 8,
    color: theme.colors.olms_primary_black,
  },

});

export default StepTwoScreen;