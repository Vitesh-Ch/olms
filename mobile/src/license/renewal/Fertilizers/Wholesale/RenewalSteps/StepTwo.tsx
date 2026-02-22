import React, { useState } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { FertilizersWholesaleApplication } from '../../../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import {
  FertilizersWholesaleFormData,
  WholeSaleLicenseType,
} from '../../../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { F2ApplicationType } from '../../../../../../shared/utilities/enum/fertilizers';
import OLMSAddressField from '../../../../../shared/components/OLMSAddressField';
import OLMSButton from '../../../../../shared/components/OLMSButton';
import OLMSDynamicRadioGroup from '../../../../../shared/components/OLMSDynamicRadioGroup';
import OLMSFButton from '../../../../../shared/components/OLMSFButton';
import OLMSInputField from '../../../../../shared/components/OLMSInputField';
import OLMSSelectField from '../../../../../shared/components/OLMSSelectField';
import { confirmDelete } from '../../../../../shared/utilities/confirm-delete';
import { theme } from '../../../../../theme/core';
import { FertilizersWholesaleRenewalFormData } from '../../../../../../shared/interfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface';
import { Address } from '../../../../../../shared/interfaces/address/address.interface';
import { BusinessDetails } from '../../../../../../shared/interfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import OLMSCheckbox from '../../../../../shared/components/OLMSCheckbox';
import { Messages } from '../../../../../../shared/utilities/messages';
import { patterns } from '../../../../../../shared/utilities/regEx';
import { nameValidation } from '../../../../../../shared/validation/validation-schema';

interface Step {
  nextStep: (data: Partial<FertilizersWholesaleRenewalFormData>) => void;
  prevStep: () => void;
  formData: FertilizersWholesaleApplication;
}

const BusinessDetailsScreen: React.FC<Step> = ({ nextStep, prevStep, formData }) => {
  const wholesaleLicenseType = formData?.formData?.wholesaleLicenseType ?? '';
  const businessDetails =
    formData?.renewalData?.renewalFormData?.praposedData?.businessDetails ??
    ({} as BusinessDetails);
  const existingBusinessDetails = formData?.formData?.businessDetails ?? {};
  const saleAddress = formData?.formData?.saleAddress ?? {};
  const praposedsaleaddress =
    formData?.renewalData?.renewalFormData?.praposedData?.saleAddress ?? ({} as Address);
  const storageAddresses = formData?.formData?.storageAddress ?? [{}];
  const praposedstorageAddresses =
    formData?.renewalData?.renewalFormData?.praposedData?.storageAddress ?? ([{}] as Address[]);
    const isSaleAddressChanged =
    formData?.renewalData?.renewalFormData?.praposedData?.isSaleAddressChanged;
    console.log('isSaleAddressChanged', isSaleAddressChanged);
    const [isAddressChangeRequested, setIsAddressChangeRequested] = useState(isSaleAddressChanged);
  console.log('form', formData);

  const formSchema = z.object({
    praposedData: z.object({
      businessDetails: z.object({
        nameOfConcern: z.string().min(1, 'Name of concern is required'),
        f2ApplicationType: z.string().min(1, 'Please select an application type'),
      }),
      saleAddress: z
        .object({
          doorNo: z.string().min(1, 'Door number is required'),
          district: z.string().min(1, 'District is required'),
          subDivision: z.string().min(1, 'Sub Division is required'),
          location: z.string().min(1, 'Mandal/Municipality is required'),
          vtc: z.string().min(1, 'Village/Town/City is required'),
          mmc: z.string().min(1, 'Street/Area is required'),
          pinCode: z.string().min(1, 'PIN code is required'),
          coordinates: z.string().min(1, 'Coordinates are required'),
        })
        .optional(),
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
      }).optional(),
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
    mode : 'all',
    defaultValues: {
      wholesaleLicenseType: wholesaleLicenseType,
      praposedData: {
        businessDetails: {
          nameOfConcern: businessDetails.nameOfConcern || '',
          f2ApplicationType: businessDetails.f2ApplicationType || '',
        },
        saleAddress: isSaleAddressChanged
        ? {
            doorNo: praposedsaleaddress?.doorNo || '',
            district: praposedsaleaddress?.district || '',
            subDivision: praposedsaleaddress?.subDivision || '',
            location: praposedsaleaddress.location || '',
            vtc: praposedsaleaddress.vtc || '',
            mmc: praposedsaleaddress.mmc || '',
            pinCode: praposedsaleaddress.pinCode || '',
            coordinates: praposedsaleaddress.coordinates || '',
          }
        : undefined,      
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
              isSaleAddressChanged : isSaleAddressChanged || false,
      },
      existingData: {
        wholesaleLicenseType: wholesaleLicenseType,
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

  const handleNext = (data: Partial<FertilizersWholesaleRenewalFormData>) => {
    console.log('Formmmmmmmmmm Data:', data.praposedData?.isSaleAddressChanged);
    nextStep(data as FertilizersWholesaleRenewalFormData);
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
          <Text style={styles.title}>Storage address {index + 1}</Text>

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
                onPress={() =>
                  append({
                    doorNo: '',
                    location: '',
                    district: '',
                    mmc: '',
                    vtc: '',
                    pinCode: '',
                    coordinates: '',
                  } as Address)
                }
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
  console.log('making the isaplicantaddresschange value to true',checked)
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
      <Text style={styles.title}>Wholesale license type 
        <Text style={styles.requiredIcon}>*</Text>
      </Text>
      <OLMSSelectField
        name="wholesaleLicenseType"
        errorMessage={errors.wholesaleLicenseType?.message}
        control={control}
        data={[
          { label: 'State level (issued by Addl.DA)', value: WholeSaleLicenseType.STATE_LEVEL },
          { label: 'District level (issued by DAO)', value: WholeSaleLicenseType.DISTRICT_LEVEL },
          {
            label: 'Divisional level (issued by ADA(R))',
            value: WholeSaleLicenseType.DIVISION_LEVEL,
          },
        ]}
        isDisabled
        label="Select license type"
      />
      <Text style={styles.title}>Business details 
        <Text style={styles.requiredIcon}>*</Text>
      </Text>

      <OLMSInputField
        label="Name of the concern"
        control={control}
        name="praposedData.businessDetails.nameOfConcern"
        errorMessage={errors.praposedData?.businessDetails?.nameOfConcern?.message}
        // disabled
      />

      <Text style={styles.title}>Whether the application is for 
        <Text style={styles.requiredIcon}>*</Text>
      </Text>
      <OLMSDynamicRadioGroup
        control={control}
        name="praposedData.businessDetails.f2ApplicationType"
        options={applicationTypeOptions}
        errorMessage={errors.praposedData?.businessDetails?.f2ApplicationType?.message}
      />

      <Text style={styles.sectionHeader}>Address of sale unit 
        <Text style={styles.requiredIcon}>*</Text>
      </Text>
      <View >
        <OLMSAddressField
          control={control}
          namePrefix={'existingData.saleAddress'}
          // title="saleAddress"
          // errors={errors.existingData?.saleAddress}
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
      {isAddressChangeRequested && getValues('praposedData.saleAddress') && (
        <View style={{ marginTop: 20 }}>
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
          onPress={handleSubmit(handleNext,handleValidation)}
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
