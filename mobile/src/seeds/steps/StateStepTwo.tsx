import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../../theme/core';
import { Messages } from '../../../shared/utilities/messages';
import OLMSInputField from '../../shared/components/OLMSInputField';
import { Controller, FieldErrors, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import OLMSSelectField from '../../shared/components/OLMSSelectField';
import { FirmType } from '../../../shared/utilities/enum/firmType';
import OLMSButton from '../../shared/components/OLMSButton';
import { FirmCapacity } from '../../../shared/utilities/enum/firmCapacity';
import { styles } from '../../theme/stylesheet';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OLMSAddressField from '../../shared/components/OLMSAddressField';
import { SeedsStateNotifiedApplication } from '../../../shared/interfaces/seeds/state/seedsStateNotifiedApplication.interface';
import { SeedsStateNotifiedFormData } from '../../../shared/interfaces/seeds/state/seedsStateNotifiedFormData';
import { SeedsStateNonNotifiedApplication } from '../../../shared/interfaces/seeds/state/seedsStateNonNotifiedApplication';
import { SeedsStateNonNotifiedFormData } from '../../../shared/interfaces/seeds/state/seedsStateNonNotifiedFormData';
import { SeedsStateBothFormData } from '../../../shared/interfaces/seeds/state/both/seedsStateBothFormData.interface';
import { SeedsStateBothApplication } from '../../../shared/interfaces/seeds/state/both/seedsStateBothApplication.interface';
import OlmsPdfuploading from '../../shared/components/OLMSPdfUploading';
import { confirmDelete } from '../../shared/utilities/confirm-delete';
import { z } from 'zod';
import {
  addressValidation,
  convictedDetails,
  convictedDetailsMobile,
  dateValidation,
  firmDetailsSchema,
} from '../../../shared/validation/validation-schema';
import { formStyles } from './formstyles';
import { Address } from '../../../shared/interfaces/address/address.interface';
import { ProcessingAddressDetails, ProcessingType } from '../../../shared/interfaces/additionalInterfaces/seedsShared.interface';
import OLMSDatePicker from '../../shared/components/OLMSDatePicker';
import OLMSRadioButton from './OLMSRadio';
import OLMSRadioGroup from '../../shared/components/OLMSRadioGroup';
import { CheckboxAddressSchema, convictedDetailsSchema } from '../../../shared/validation/schemas';
import OLMSCheckbox from '../../shared/components/OLMSCheckbox';
import OLMSDynamicRadioGroup from '../../shared/components/OLMSDynamicRadioGroup';
// Radio Button Component


interface Step {
  seedsStateApplication:
  | SeedsStateNotifiedApplication
  | SeedsStateNonNotifiedApplication
  | SeedsStateBothApplication;
  nextStep: (
    data:
      | Partial<SeedsStateNotifiedFormData>
      | Partial<SeedsStateNonNotifiedFormData>
      | Partial<SeedsStateBothFormData>,
  ) => void;
  prevStep: () => void;
}

const StepTwo: React.FC<Step> = ({ seedsStateApplication, nextStep, prevStep }) => {
  const firmDetailsData = seedsStateApplication?.formData?.firmDetails ?? {};
  const convictedDetailsData = seedsStateApplication?.formData?.convictedDetails ?? {};
  const saleAddressData = seedsStateApplication?.formData?.saleAddress ?? {};
  const storageAddressData = seedsStateApplication?.formData?.storageAddresses ?? [];
  const processingAddressData = seedsStateApplication?.formData?.processingAddresses ?? [];
  const [firmName, setFirmName] = useState<string>();
  const [saleAddressOpen, setSaleAddressOpen] = useState(true);
  const [storageAddressOpen, setStorageAddressOpen] = useState(true);
  const [processingAddressOpen, setProcessingAddressOpen] = useState(true);
  const [isSaleAddress, setIsSaleAddress] = useState(false);
  const [isProcessingSale, setIsProcessingSale] = useState(false);
  const [isProcessingStorage, setIsProcessingStorage] = useState(false);

  //   const processingAddressSchema = z.object({
  //   address: addressValidation(true, true, false, true, false, true),
  //   processingTypeDetails: z.object({
  //     type: z.enum([ProcessingType.OWN, ProcessingType.CUSTOM]).optional(),
  //     apsscaNumber: z.string().optional(),
  //     validityDate: dateValidation('Date of Validity').optional(),
  //   })
  // });
  // const stepTwoValidationsSchema = () =>
  //   z.object({
  //     firmDetails: firmDetailsSchema,
  //     saleAddress: addressValidation(true, true, false, true, false, true),
  //     storageAddresses: z.array(addressValidation(true, true, false, true, false, true)),
  //     processingAddresses:z
  //     .array(processingAddressSchema)
  //     .superRefine((arr, ctx) => {
  //       arr.forEach((item, i) => {
  //         // only validate when “Inside AP”
  //         if (item.address.isOutsideAp === false) {
  //           const { type, apsscaNumber, validityDate } = item.processingTypeDetails;

  //           if (!type?.trim()) {
  //             ctx.addIssue({
  //               code: z.ZodIssueCode.custom,
  //               message: 'Type is required',
  //               path: [i, 'processingTypeDetails', 'type'],
  //             });
  //           }
  //           if (!apsscaNumber?.trim()) {
  //             ctx.addIssue({
  //               code: z.ZodIssueCode.custom,
  //               message: 'APSSCA Number is required',
  //               path: [i, 'processingTypeDetails', 'apsscaNumber'],
  //             });
  //           }
  //           if (validityDate === undefined) {
  //             ctx.addIssue({
  //               code: z.ZodIssueCode.custom,
  //               message: 'Validity date is required',
  //               path: [i, 'processingTypeDetails', 'validityDate'],
  //             });
  //           }
  //         }
  //       });
  //     }),
  //     convictedDetails: convictedDetailsMobile,
  //   });


  //   const stepTwoValidationsSchema = z.object({
  //     firmDetails: firmDetailsSchema,
  //     saleAddress: addressValidation(true, true, false, true, false, true),
  //     storageAddresses: z.array(addressValidation(true, true, false, true, false, true)),
  //     convictedDetails: convictedDetailsSchema,
  // });

  const processingAddressesSchema = z
    .object({
      address: CheckboxAddressSchema,
      processingTypeDetails: z.object({
        type: z.string().optional(),
        apsscaNumber: z.string().optional(),
        validityDate: dateValidation('Validity').optional(),
      }).optional(),
    })
    .superRefine((data, ctx) => {
      if (data.address.isOutsideAp === false) {
        if (data.processingTypeDetails && data.processingTypeDetails && !data.processingTypeDetails.type?.trim()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Type is required',
            path: ['processingTypeDetails', 'type'],
          });
        }
        if (data.processingTypeDetails && !data.processingTypeDetails.apsscaNumber?.trim()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'APSSCA Number is required',
            path: ['processingTypeDetails', 'apsscaNumber'],
          });
        }
        if (data.processingTypeDetails && !data.processingTypeDetails.validityDate) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Validity date is required',
            path: ['processingTypeDetails', 'validityDate'],
          });
        }
      }
    });
  const reuseSchema = CheckboxAddressSchema.superRefine((data, ctx) => {
    if (data.isOutsideAp === false) {
      if (data.processingType === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Processing type is required',
          path: ['processingType'],
        })
      } if (data.processingType === ProcessingType.RENTED) {
        if (!data.dateOfProcessing) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Date is required ',
            path: ['dateOfProcessing'],
          });
        }
      }
    }
  });
  const stepTwoValidationsSchema = z.object({
    firmDetails: firmDetailsSchema,
    saleAddress: reuseSchema,
    storageAddresses: z.array(reuseSchema),
    convictedDetails: convictedDetailsSchema,
    processingAddresses: z.array(processingAddressesSchema),
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    reset,
    watch,
    setValue,
    getValues,
    trigger,
  } = useForm<Partial<SeedsStateNotifiedFormData>>({
    resolver: zodResolver(stepTwoValidationsSchema),
    mode: 'onChange',
    defaultValues: {
      firmDetails: {
        firmName: seedsStateApplication?.formData?.applicantDetails?.companyName || '',
        firmType: firmDetailsData.firmType,
        firmCapacity: firmDetailsData.firmCapacity || undefined,
        emailID: firmDetailsData.emailID || undefined,
      },
      convictedDetails: {
        isConvicted: convictedDetailsData.isConvicted || false,
        convictedDescription: convictedDetailsData.convictedDescription || undefined,
        convictedDocs: convictedDetailsData.convictedDocs || ({} as Document),
      },
      saleAddress: {
        doorNo: saleAddressData.doorNo || '',
        location: saleAddressData.location || '',
        district: saleAddressData.district || '',
        subDivision: saleAddressData.subDivision || '',
        mmc: saleAddressData.mmc || '',
        vtc: saleAddressData.vtc || '',
        pinCode: saleAddressData.pinCode || '',
        coordinates: saleAddressData.coordinates || '',
        isOutsideAp: saleAddressData.isOutsideAp || false, // Initialize to false if not provided
        processingType: undefined,
      },
      storageAddresses:
        storageAddressData.length > 0
          ? storageAddressData
          : [
            {
              doorNo: '',
              location: '',
              district: '',
              subDivision: '',
              mmc: '',
              vtc: '',
              pinCode: '',
              coordinates: '',
              isOutsideAp: false,
              processingType: undefined,
              dateOfProcessing: undefined,
            },
          ],
      processingAddresses:
        processingAddressData.length > 0
          ? processingAddressData
          : [{
            address: {
              doorNo: '',
              location: '',
              district: '',
              subDivision: '',
              mmc: '',
              vtc: '',
              pinCode: '',
              coordinates: '',
              isOutsideAp: false, // Allows user to choose
            },
            processingTypeDetails: {
              type: undefined, // Required for validation
              apsscaNumber: '', // Initialize to empty string
              validityDate: undefined,
            },
          }],
    },
  });

  useEffect(() => {
    const defaultValues = {
      firmDetails: firmDetailsData,
      convictedDetails: convictedDetailsData,
      saleAddress: saleAddressData,
      storageAddresses: storageAddressData || [],
      processingAddresses: processingAddressData || [],
    };

    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [
    firmDetailsData,
    convictedDetailsData,
    saleAddressData,
    storageAddressData,
    processingAddressData,
    reset,
    control._defaultValues,
  ]);

  const isConvicted = watch('convictedDetails.isConvicted', false);
  const firmCapacity = watch('firmDetails.firmCapacity');
  const {
    fields: storageFields,
    append: appendStorage,
    remove: removeStorage,
  } = useFieldArray({
    control,
    name: 'storageAddresses',
  });

  const {
    fields: processingFields,
    append: appendProcessing,
    remove: removeProcessing,
  } = useFieldArray({
    control,
    name: 'processingAddresses',
  });

  const firmTypeData = [
    { label: 'Proprietorship', value: FirmType.PROPRIETORSHIP },
    { label: 'Partnership', value: FirmType.PARTNERSHIP },
    { label: 'Limited company', value: FirmType.LIMITED_COMPANY },
    {
      label: 'Registered society/Co-operative/Federation',
      value: FirmType.REGISTERED_SOCIETY_CO_OPERATIVE_FEDERATION,
    },
  ];

  const firmCapacityData = [
    { label: 'Proprietor', value: FirmCapacity.PROPRIETOR },
    { label: 'Partner', value: FirmCapacity.PARTNER },
    {
      label: 'Managing Director',
      value: FirmCapacity.MANAGING_DIRECTOR,
    },
    { label: 'Manager', value: FirmCapacity.MANAGER },
    { label: 'Karta', value: FirmCapacity.KARTA },
    { label: 'Any Other', value: FirmCapacity.ANY_OTHER },
  ];

  const processingTypeData = [
    { label: 'Own', value: ProcessingType.OWN },
    { label: 'Custom', value: ProcessingType.CUSTOM },
  ];
  const outsideApStates = useWatch({
    control,
    name: 'processingAddresses',
  });
  const storageOutSideState = useWatch({
    control,
    name: `storageAddresses`
  });
  const processingTypeOptions = [
    { value: ProcessingType.OWN, label: ProcessingType.OWN },
    { value: ProcessingType.RENTED, label: ProcessingType.RENTED }
  ];

  useEffect(() => {
    storageOutSideState?.forEach((entry, index) => {
      const isOutsideAp = entry?.isOutsideAp;
      if (isOutsideAp) {
        const addressFields = ['doorNo', 'location', 'vtc', 'mmc', 'district', 'subDivision', 'pinCode', 'coordinates', 'state'];
        addressFields.forEach(field =>
          setValue(`storageAddresses.${index}.${field}` as any, '', { shouldValidate: true })
        )
      } else if (isOutsideAp === false) {
        setValue(`storageAddresses.${index}.state`, 'Andhra Pradesh', { shouldValidate: true, shouldDirty: true });
      }
    })
  }, [JSON.stringify(storageOutSideState)])

  useEffect(() => {
    outsideApStates?.forEach((entry, index) => {
      const isOutsideAp = entry?.address?.isOutsideAp;

      if (isOutsideAp === true) {
        // Clear address fields
        const addressFields = ['doorNo', 'location', 'vtc', 'mmc', 'district', 'subDivision', 'pinCode', 'coordinates', 'state'];
        addressFields.forEach(field =>
          setValue(`processingAddresses.${index}.address.${field}` as any, '', { shouldValidate: true, shouldDirty: true })
        );

        // Clear processingTypeDetails
        setValue(`processingAddresses.${index}.processingTypeDetails.type`, undefined, { shouldValidate: true, shouldDirty: true });
        setValue(`processingAddresses.${index}.processingTypeDetails.apsscaNumber`, '', { shouldValidate: true, shouldDirty: true });
        setValue(`processingAddresses.${index}.processingTypeDetails.validityDate`, undefined, { shouldValidate: true, shouldDirty: true });
      } else if (isOutsideAp === false) {
        setValue(`processingAddresses.${index}.address.state`, 'Andhra Pradesh', { shouldValidate: true, shouldDirty: true });
      }
    });
  }, [JSON.stringify(outsideApStates)]); // Stringify to trigger re-run when any toggle changes

  type field = 'storageSale' | 'packingSale' | 'packingStorage';

  const isStorageOutsideAp = watch(`storageAddresses.0.isOutsideAp`);
  const isProcessingStorageOutsideAp = watch(`processingAddresses.0.address.isOutsideAp`);


  const isCheckboxEnabled = isStorageOutsideAp === false;
  const isProcessingSaleCheckbox = isProcessingStorageOutsideAp === false;
  const isProcessingStorageCheckbox = isStorageOutsideAp === isProcessingStorageOutsideAp;

  useEffect(() => {
    if (isStorageOutsideAp === true) {
      setIsSaleAddress(false);
    } else if (isProcessingStorageOutsideAp === true) {
      setIsProcessingStorage(false);
      setIsProcessingSale(false);
    }
  }, [isStorageOutsideAp, isProcessingStorageOutsideAp])

  useEffect(() => {
    if (isSaleAddress && isCheckboxEnabled) {
      const saleAddress = getValues(`saleAddress`);
      setValue(`storageAddresses.0`, saleAddress ?? {} as Address, { shouldValidate: true });
    }
  }, [isSaleAddress, isCheckboxEnabled]);


  const handleCheckbox = (field: field) => {
    let source: Address | undefined;

    if (field === 'storageSale') {
      source = getValues(`saleAddress`);
      setValue(`storageAddresses.${0}`, source ?? {} as Address, { shouldValidate: true });
    } else if (field === 'packingSale') {
      source = getValues(`saleAddress`);
      setValue(`processingAddresses.${0}.address`, source ?? {} as Address, { shouldValidate: true });
      if (isProcessingStorage) {
        setIsProcessingStorage((prev) => !prev);
      }
    } else if (field === 'packingStorage') {
      source = getValues(`storageAddresses.${0}`)
      setValue(`processingAddresses.${0}.address`, source, { shouldValidate: true });
      if (isProcessingSale) {
        setIsProcessingSale((prev) => !prev);
      }
    }
  }

  const handleReset = (field: field, index: number) => {
    const dynamicisOutSideAp = (field === 'storageSale') ? getValues(`storageAddresses.${index}.isOutsideAp`)
      : getValues(`processingAddresses.${index}.address.isOutsideAp`);

    const emptyAddress: Address = {
      doorNo: '',
      location: '',
      district: '',
      subDivision: '',
      mmc: '',
      vtc: '',
      pinCode: '',
      isOutsideAp: dynamicisOutSideAp,
      coordinates:''
    };

    if (field === 'storageSale') {
      setValue('storageAddresses.0', emptyAddress, { shouldValidate: true });
    } else if (field === 'packingSale' || field === 'packingStorage') {
      setValue(`processingAddresses.${0}.address`, emptyAddress, { shouldValidate: true });
    }

  }

  const renderStorageAddress = () =>
    storageFields.map((field, index) => {
      const isLastField = index === storageFields.length - 1;
      const isOutsideAp = watch(`storageAddresses.${index}.isOutsideAp`);
      const processingType = watch(`storageAddresses.${index}.processingType`);
      const isLastFieldValid = isLastField
        ? !!(
          watch(`storageAddresses.${index}.isOutsideAp`) || (
            getValues(`storageAddresses.${index}.doorNo`) &&
            getValues(`storageAddresses.${index}.location`) &&
            getValues(`storageAddresses.${index}.district`) &&
            getValues(`storageAddresses.${index}.subDivision`) &&
            getValues(`storageAddresses.${index}.mmc`) &&
            getValues(`storageAddresses.${index}.vtc`) &&
            getValues(`storageAddresses.${index}.pinCode`) &&
            getValues(`storageAddresses.${index}.coordinates`))
        )
        : true;
      return (
        <View key={field.id} style={{ width: '100%' }}>
          <View style={stepTwoStyles.removeContainer}>
            <Text style={stepTwoStyles.cardHeader}>Storage address {index + 1}</Text>
            {index > 0 && (
              <View style={stepTwoStyles.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this storage address ${index + 1}?`,
                      () => removeStorage(index),
                    )
                  }
                />
              </View>
            )}
          </View>
          {index === 0 && (
            <OLMSCheckbox
              text="Same as Sale Address"
              checked={isSaleAddress}
              disabled={!isCheckboxEnabled}
              onChange={(value) => {
                if (!isCheckboxEnabled) return;
                setIsSaleAddress(value);
                value
                  ? handleCheckbox('storageSale')
                  : handleReset('storageSale', index)
              }}
            />
          )}
          <OLMSRadioGroup
            control={control}
            name={`storageAddresses.${index}.isOutsideAp`}
            trueLabelText="Outside AP"
            falseLabelText="Inside AP"
            errorMessage={errors.storageAddresses?.[index]?.isOutsideAp?.message}
          />
          {isOutsideAp === false && (
            <>
              <OLMSAddressField
                control={control}
                namePrefix={`storageAddresses.${index}`}
                errors={errors.storageAddresses?.[index]}
                onAddressSelect={(data) => {
                  setValue(`storageAddresses.${index}.coordinates`, data.coordinates);
                  trigger(`storageAddresses.${index}.coordinates`);
                }}
                isGeo={true}
              />
              <OLMSRadioButton
                control={control}
                name={`storageAddresses.${index}.processingType`}
                options={processingTypeOptions}
                errorMessage={errors.storageAddresses?.[index]?.processingType?.message}
              />
              {processingType === ProcessingType.RENTED && (
                <OLMSDatePicker
                  control={control}
                  name={`storageAddresses.${index}.dateOfProcessing`}
                  label="Rented date"
                  errorMessage={errors.storageAddresses?.[index]?.dateOfProcessing?.message}
                  allowPastDates={false}
                />
              )}
            </>
          )}
          {index === storageFields.length - 1 && (
            <View style={stepTwoStyles.addButtonContainer}>
              <OLMSButton
                title="+ Add Storage Address"
                disabled={!isLastFieldValid}
                onPress={() =>
                  appendStorage(
                    {
                      doorNo: '',
                      location: '',
                      district: '',
                      subDivision: '',
                      mmc: '',
                      vtc: '',
                      pinCode: '',
                      coordinates: '',
                      isOutsideAp: false,
                    } as Address
                  )
                }
                buttonSizeStyle={stepTwoStyles.addButton}
                buttonStyle={stepTwoStyles.previewButton}
              />
            </View>
          )}
        </View>
      );
    });

  const renderProcessingAddress = () =>
    processingFields.map((field, index) => {

      const isLastField = index === processingFields.length - 1;
      const isOutsideAp = watch(`processingAddresses.${index}.address.isOutsideAp`);
      const isLastFieldValid = isLastField
        ? !!(
          watch(`processingAddresses.${index}.address.isOutsideAp`) || (
            watch(`processingAddresses.${index}.address.doorNo`) &&
            watch(`processingAddresses.${index}.address.location`) &&
            watch(`processingAddresses.${index}.address.district`) &&
            watch(`processingAddresses.${index}.address.subDivision`) &&
            watch(`processingAddresses.${index}.address.mmc`) &&
            watch(`processingAddresses.${index}.address.vtc`) &&
            watch(`processingAddresses.${index}.address.pinCode`) &&
            watch(`processingAddresses.${index}.address.coordinates`) &&
            watch(`processingAddresses.${index}.processingTypeDetails.type`) &&
            watch(`processingAddresses.${index}.processingTypeDetails.apsscaNumber`) &&
            watch(`processingAddresses.${index}.processingTypeDetails.validityDate`))
        )
        : true;
      const processingType = watch(`processingAddresses.${index}.processingTypeDetails.type`);
      return (
        <View key={field.id} style={{ width: '100%' }}>
          <View style={stepTwoStyles.removeContainer}>
            <Text style={stepTwoStyles.cardHeader}>Processing address {index + 1}</Text>
            {index > 0 && (
              <View style={stepTwoStyles.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this processing address ${index + 1}?`,
                      () => removeProcessing(index),
                    )
                  }
                />
              </View>
            )}
          </View>
          {index === 0 && (
            <>
              <OLMSCheckbox
                text="Same as Sale Address"
                checked={isProcessingSale}
                disabled={!isProcessingSaleCheckbox}
                onChange={(value) => {
                  if (!isProcessingSaleCheckbox) return;
                  setIsProcessingSale(value);
                  value
                    ? handleCheckbox('packingSale')
                    : handleReset('packingSale', index)
                }}
              />
              <OLMSCheckbox
                text="Same as Storage Address"
                checked={isProcessingStorage}
                disabled={!isProcessingStorageCheckbox}
                onChange={(value) => {
                  if (!isProcessingStorageCheckbox) return;
                  setIsProcessingStorage(value);
                  value
                    ? handleCheckbox('packingStorage')
                    : handleReset('packingStorage', index)
                }}
              />
            </>

          )}
          <OLMSRadioGroup
            control={control}
            name={`processingAddresses.${index}.address.isOutsideAp`}
            trueLabelText="Outside AP"
            falseLabelText="Inside AP"
            errorMessage={errors.processingAddresses?.[index]?.address?.isOutsideAp?.message}
          />
          {isOutsideAp === false && (
            <>
              <OLMSAddressField
                control={control}
                namePrefix={`processingAddresses.${index}.address`}
                errors={errors.processingAddresses?.[index]?.address}
                onAddressSelect={(data) => {
                  setValue(`processingAddresses.${index}.address.coordinates`, data.coordinates);
                  trigger(`processingAddresses.${index}.address.coordinates`);
                }}
                isGeo={true}
              />
              <OLMSRadioButton
                control={control}
                name={`processingAddresses.${index}.processingTypeDetails.type`}
                options={processingTypeData}
                errorMessage={errors.processingAddresses?.[index]?.processingTypeDetails?.message}
              />
              {processingType && (
                <>
                  <OLMSInputField
                    label="APSSCA Number"
                    control={control}
                    name={`processingAddresses.${index}.processingTypeDetails.apsscaNumber`}
                    errorMessage={errors.processingAddresses?.[index]?.processingTypeDetails?.apsscaNumber?.message}
                  />
                  <OLMSDatePicker
                    label="Validity Date"
                    control={control}
                    name={`processingAddresses.${index}.processingTypeDetails.validityDate`}
                    errorMessage={errors.processingAddresses?.[index]?.processingTypeDetails?.validityDate?.message}
                    allowPastDates={false}
                  />
                </>
              )}
            </>
          )}
          {index === processingFields.length - 1 && (
            <View style={stepTwoStyles.addButtonContainer}>
              <OLMSButton
                title="+ Add Processing Address"
                disabled={!isLastFieldValid}
                onPress={() =>
                  appendProcessing({
                    address: {
                      doorNo: '',
                      location: '',
                      district: '',
                      subDivision: '',
                      mmc: '',
                      vtc: '',
                      pinCode: '',
                      coordinates: '',
                      isOutsideAp: false,
                    },
                    processingTypeDetails: {
                      type: undefined,
                      apsscaNumber: '',
                      validityDate: undefined,
                    },
                  } as ProcessingAddressDetails)
                }
                buttonSizeStyle={stepTwoStyles.addButton}
                buttonStyle={stepTwoStyles.previewButton}
              />
            </View>
          )}


        </View>

      );
    });


  const onValid = (
    data:
      | Partial<SeedsStateNotifiedFormData>
      | Partial<SeedsStateNonNotifiedFormData>
      | Partial<SeedsStateBothFormData>,
  ) => {
    if (!data.convictedDetails?.isConvicted) {
      data.convictedDetails = {
        isConvicted: false,
        convictedDescription: undefined,
        convictedDocs: undefined,
      };
    }
    if (data.firmDetails?.firmCapacity !== FirmCapacity.ANY_OTHER) {
      if (data.firmDetails) {
        data.firmDetails.otherCapacity = undefined;
      }
    }
    const cleanedAddress = data.storageAddresses?.map((address) => ({
      ...address,
      dateOfProcessing: address?.processingType === ProcessingType.RENTED ?
        address?.dateOfProcessing : undefined
    }));
    data.storageAddresses = cleanedAddress;
    if (data.saleAddress)
      data.saleAddress = {
        ...data.saleAddress,
        dateOfProcessing: data.saleAddress?.processingType === ProcessingType.RENTED ? data.saleAddress.dateOfProcessing : undefined
      };
    nextStep(data);
  };

  const handlePrevious = () => {
    prevStep();
  };

  const onInvalid = async (errs: FieldErrors<SeedsStateNotifiedFormData>) => {
    console.log('Form validation errors:', errs);
  };

  const saleProcessingType = watch(`saleAddress.processingType`);
  return (
    <View style={stepTwoStyles.formContainer}>
      <View style={stepTwoStyles.textView}>
        <Text style={stepTwoStyles.fieldsheader}>Firm Details</Text>
        <Text style={stepTwoStyles.requiredIcon}>*</Text>
      </View>

      <View style={stepTwoStyles.topMargin}>
        <OLMSInputField
          label="Name of the firm"
          inputValue={firmName}
          onInput={setFirmName}
          control={control}
          name="firmDetails.firmName"
          errorMessage={errors.firmDetails?.firmName?.message}
        />
        <OLMSSelectField
          label="Firm type"
          data={firmTypeData}
          control={control}
          name="firmDetails.firmType"
          errorMessage={errors?.firmDetails?.firmType?.message}
        />
        <OLMSSelectField
          label="Capacity in which the application is made"
          data={firmCapacityData}
          control={control}
          name="firmDetails.firmCapacity"
          errorMessage={errors?.firmDetails?.firmCapacity?.message}
        />
        {firmCapacity === FirmCapacity.ANY_OTHER && (
          <OLMSInputField
            label="Other Responsible Person for"
            control={control}
            name="firmDetails.otherCapacity"
            errorMessage={errors.firmDetails?.otherCapacity?.message}

          />
        )}
        <OLMSInputField
          label="Firm email"
          control={control}
          name="firmDetails.emailID"
          errorMessage={errors?.firmDetails?.emailID?.message}
        />
      </View>

      <View style={stepTwoStyles.textView}>
        <Text style={stepTwoStyles.fieldsheader}>Place of Business</Text>
        <Text style={stepTwoStyles.requiredIcon}>*</Text>
      </View>

      <View style={stepTwoStyles.addressOutline}>
        <TouchableOpacity onPress={() => setSaleAddressOpen(!saleAddressOpen)}>
          <View style={stepTwoStyles.addressHeader}>
            <Text style={stepTwoStyles.cardHeader}>Place of sale</Text>
            <MaterialCommunityIcons
              name="chevron-down"
              size={24}
              color={theme.colors.olms_primary_black}
              onPress={() => setSaleAddressOpen(!saleAddressOpen)}
            />
          </View>
        </TouchableOpacity>

        {saleAddressOpen && (
          <View style={stepTwoStyles.insideAddress}>
            <OLMSAddressField
              control={control}
              namePrefix="saleAddress"
              errors={errors.saleAddress}
              onAddressSelect={(data) => {
                setValue('saleAddress.coordinates', data.coordinates);
                trigger('saleAddress.coordinates');
              }}
              isGeo={true}
            />
            <OLMSRadioButton
              control={control}
              name={`saleAddress.processingType`}
              options={processingTypeOptions}
              errorMessage={errors.saleAddress?.processingType?.message}
            />
            {saleProcessingType === ProcessingType.RENTED && (
              <OLMSDatePicker
                control={control}
                name={`saleAddress.dateOfProcessing`}
                label="Rented date"
                errorMessage={errors.saleAddress?.dateOfProcessing?.message}
              />
            )}
          </View>
        )}
      </View>

      <View style={stepTwoStyles.addressOutline}>
        <TouchableOpacity onPress={() => setStorageAddressOpen(!storageAddressOpen)}>
          <View style={stepTwoStyles.addressHeader}>
            <Text style={stepTwoStyles.cardHeader}>Place of storage</Text>
            <MaterialCommunityIcons
              name="chevron-down"
              size={24}
              color={theme.colors.olms_primary_black}
              onPress={() => setStorageAddressOpen(!storageAddressOpen)}
            />
          </View>
        </TouchableOpacity>

        {storageAddressOpen && (
          <View style={stepTwoStyles.insideAddress}>{renderStorageAddress()}</View>
        )}
      </View>

      <View style={stepTwoStyles.addressOutline}>
        <TouchableOpacity onPress={() => setProcessingAddressOpen(!processingAddressOpen)}>
          <View style={stepTwoStyles.addressHeader}>
            <Text style={stepTwoStyles.cardHeader}>Place of processing & packing</Text>
            <MaterialCommunityIcons
              name="chevron-down"
              size={24}
              color={theme.colors.olms_primary_black}
              onPress={() => setProcessingAddressOpen(!processingAddressOpen)}
            />
          </View>
        </TouchableOpacity>

        {processingAddressOpen && (
          <View style={stepTwoStyles.insideAddress}>{renderProcessingAddress()}</View>
        )}
      </View>

      <View style={stepTwoStyles.textView}>
        <Text style={stepTwoStyles.helpLongText}>
          Was the applicant ever convicted under the Essential Commodities Act, 1955 (10 of 1955) or
          any order issued there under during the last three years preceding the date of
          application?
          <Text style={stepTwoStyles.requiredIcon}>*</Text>
        </Text>
      </View>

      {/* Controlled Radio Buttons */}
      <Controller
        control={control}
        name="convictedDetails.isConvicted"
        defaultValue={false}
        render={({ field: { onChange, value } }) => (
          <View style={stepTwoStyles.radioButtonContainer}>
            <TouchableOpacity
              style={[
                styles.radioButton,
                value === false ? styles.selectedRadio : styles.unselectedRadio,
              ]}
              onPress={() => {
                onChange(false);
                setValue('convictedDetails.isConvicted', false);
              }}>
              <View
                style={[
                  styles.radioCircle,
                  value === false ? styles.selectedRadioCircle : styles.unSelectedRadioCircle,
                ]}>
                {value === false && <View style={styles.innerCircle} />}
              </View>
              <Text
                style={[
                  styles.radioText,
                  value === false ? styles.selectedRadioText : styles.unSelectedRadioText,
                ]}>
                No
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.radioButton,
                value === true ? styles.selectedRadio : styles.unselectedRadio,
              ]}
              onPress={() => {
                onChange(true);
                setValue('convictedDetails.isConvicted', true);
              }}>
              <View
                style={[
                  styles.radioCircle,
                  value === true ? styles.selectedRadioCircle : styles.unSelectedRadioCircle,
                ]}>
                {value === true && <View style={styles.innerCircle} />}
              </View>
              <Text
                style={[
                  styles.radioText,
                  value === true ? styles.selectedRadioText : styles.unSelectedRadioText,
                ]}>
                Yes
              </Text>
            </TouchableOpacity>
          </View>
        )}
      />

      {isConvicted && (
        <>
          <OLMSInputField
            label="Description"
            multiline={true}
            control={control}
            name="convictedDetails.convictedDescription"
            errorMessage={errors.convictedDetails?.convictedDescription?.message}
          />

          <OlmsPdfuploading
            title="Upload related documents"
            description="Supported formats: .pdf"
            control={control}
            name="convictedDetails.convictedDocs"
            label="convictedDocs"
            application={seedsStateApplication}
            errorMessage={errors.convictedDetails?.convictedDocs?.message}
          />
        </>
      )}

      <View style={stepTwoStyles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handlePrevious}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(onValid, onInvalid)}
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </View>
  );
};

export default StepTwo;

const stepTwoStyles = StyleSheet.create({
  formContainer: {
    flex: 1,
    padding: 30,
  },
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonSize: {
    width: Platform.OS === 'android' ? 'auto' : 180,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
    marginRight: Platform.OS === 'android' ? 30 : 60,
  },

  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
  },
  input: {
    borderColor: theme.colors.olms_success_green,
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 12,
    height: Platform.OS === 'android' ? 45 : 40,
    marginBlockStart: 7,
    width: 350,
    backgroundColor: theme.colors.olms_primary_white,
    color: theme.colors.olms_primary_black,
  },
  errorText: {
    color: 'red',
    fontSize: 12,
  },
  topMargin: {
    marginTop: 10,
  },
  buttonContainer: {
    marginTop: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  bottomSheet: { justifyContent: 'flex-end', margin: 0 },
  sheetContent: {
    backgroundColor: 'white',
    padding: 10,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  sheetTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', color: '#008F83' },
  option: { flexDirection: 'row', alignItems: 'center', padding: 10 },
  optionText: { fontSize: 16, marginLeft: 10 },
  icon: { width: 35, height: 30, marginLeft: 5 },
  galleryicon: { width: 45, height: 35, marginBottom: 10 },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  helpLongText: {
    marginTop: 10,
    fontSize: theme.fontSizes.olms_medium,
  },
  previewButton: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  radioButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginVertical: 20,
  },
  addressOutline: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_primary_white,
    marginTop: 10,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    marginLeft: 5,
  },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    opacity: 1,
    marginTop: 5,
  },
  insideAddress: {
    padding: 20,
    marginLeft: 20,
    marginRight: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_light_white,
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
  removeButton: {
    width: 150,
  },
  addButton: {
    width: '100%',
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
});
