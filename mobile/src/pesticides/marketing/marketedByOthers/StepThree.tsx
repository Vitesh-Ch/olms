import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { ManufacturingUnitDetails } from '../../../../shared/interfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import { FirmType } from '../../../../shared/utilities/enum/firmType';
import { Messages } from '../../../../shared/utilities/messages';
import { ManufacturingUnitSchema } from '../../../../shared/validation/schemas';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { theme } from '../../../theme/core';
import { PesticideMarketingByOthersFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import { PesticideMarketingByOthersApplication } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import { ScrollView } from 'react-native-gesture-handler';
import { nameValidation, dateValidation, cibNumberValidation } from '../../../../shared/validation/validation-schema';
import { Alert } from 'react-native';

interface Step {
  nextStep: (data: Partial<PesticideMarketingByOthersFormData>) => void;
  prevStep: () => void;
  pesticidesData: PesticideMarketingByOthersApplication;
}

const StepThree: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const [isWithinApExpanded, setWithinApExpanded] = useState(true);
  const [isOtherThanApExpanded, setOtherThanApExpanded] = useState(true);
  const [isCoMarketingExpanded, setCoMarketingExpanded] = useState(true);

  const toggleWithinAp = () => setWithinApExpanded(!isWithinApExpanded);
  const toggleOtherThanAp = () => setOtherThanApExpanded(!isOtherThanApExpanded);
  const toggleCoMarketing = () => setCoMarketingExpanded(!isCoMarketingExpanded);

  const mainManufactureUnitDetail = pesticidesData?.formData?.mainManufacturingUnitWithinAp || {} as ManufacturingUnitDetails;
  const withinAPManufactureUnitDetail =
    pesticidesData?.formData?.manufacturingUnitWithinAp || ({} as ManufacturingUnitDetails);
  const otherAPManufactureUnitDetail = pesticidesData?.formData?.manufacturingUnitsOtherThanAp || [
    {} as ManufacturingUnitDetails,
  ];
  const coMarketingUnits = pesticidesData?.formData?.coMarketingbyOthersManufacturingUnit || [{} as ManufacturingUnitDetails];
  const ManufacturingUnitSchema = z.object({
    firmName: nameValidation('Firm name'),
    firmStatus: z.nativeEnum(FirmType, {
      required_error: 'Firm status is required',
    }),
    name: nameValidation('Manufacturer name'),
    address: nameValidation('Manufacturing premises address'),
    licenseNo: cibNumberValidation('license number'),
    dateofIssue: dateValidation('Date of Issue'),
    validity: z.enum(['PERMANENT', 'DATE'], {
      required_error: 'Please select validity type',
    }),
    validUpto: dateValidation('Valid Upto').optional(),
    licenseAuthority: nameValidation('Name of License authority'),
    licenseAuthorityAddress: nameValidation('License authority address'),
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
  );;

  const CoMarketingUnitSchema = z.object({
    firmName: nameValidation('Firm name'),
    firmStatus: z.nativeEnum(FirmType, {
      required_error: 'Firm status is required',
    }),
    name: nameValidation('Manufacturer name'),
    address: nameValidation('Manufacturing premises address'),
    licenseNo: cibNumberValidation('license number'),
    dateofIssue: dateValidation('Date of Issue'),
    validity: z.enum(['PERMANENT', 'DATE'], {
      required_error: 'Please select validity type',
    }),
    validUpto: dateValidation('Valid Upto').optional(),
    licenseAuthority: nameValidation('Name of License authority'),
    licenseAuthorityAddress: nameValidation('License authority address'),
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
  const validityTypeData = [
    { label: 'Permanent', value: 'PERMANENT' },
    { label: 'Date', value: 'DATE' },
  ];
  const _defaultValues: Partial<PesticideMarketingByOthersFormData> = {
    mainManufacturingUnitWithinAp: {
      firmName: mainManufactureUnitDetail?.firmName || '',
      firmStatus: mainManufactureUnitDetail?.firmStatus || undefined,
      name: mainManufactureUnitDetail?.name || '',
      address: mainManufactureUnitDetail?.address || '',
      licenseNo: mainManufactureUnitDetail?.licenseNo || '',
      dateofIssue: mainManufactureUnitDetail?.dateofIssue || undefined,
      validity: mainManufactureUnitDetail?.validity || undefined,
      validUpto: mainManufactureUnitDetail?.validUpto || undefined,
      licenseAuthority: mainManufactureUnitDetail?.licenseAuthority || '',
      licenseAuthorityAddress: mainManufactureUnitDetail?.licenseAuthorityAddress || '',
      pesticides: mainManufactureUnitDetail?.pesticides || [],
    },
    manufacturingUnitWithinAp: withinAPManufactureUnitDetail.length
      ? withinAPManufactureUnitDetail.map(unit => ({
        firmName: unit?.firmName || '',
        firmStatus: unit?.firmStatus || undefined,
        name: unit?.name || '',
        address: unit?.address || '',
        licenseNo: unit?.licenseNo || '',
        dateofIssue: unit?.dateofIssue || undefined,
        validity: unit?.validity || undefined,
        validUpto: unit?.validUpto || undefined,
        licenseAuthority: unit?.licenseAuthority || '',
        licenseAuthorityAddress: unit?.licenseAuthorityAddress || '',
      }))
      : [
        {
          firmName: '',
          firmStatus: undefined,
          name: '',
          address: '',
          licenseNo: '',
          dateofIssue: undefined,
          validity: undefined,
          validUpto: undefined,
          licenseAuthority: '',
          licenseAuthorityAddress: '',
        },
      ],
    manufacturingUnitsOtherThanAp: otherAPManufactureUnitDetail.length
      ? otherAPManufactureUnitDetail.map(unit => ({
        firmName: unit?.firmName || '',
        firmStatus: unit?.firmStatus || undefined,
        name: unit?.name || '',
        address: unit?.address || '',
        licenseNo: unit?.licenseNo || '',
        dateofIssue: unit?.dateofIssue || undefined,
        validity: unit?.validity || undefined,
        validUpto: unit?.validUpto || undefined,
        licenseAuthority: unit?.licenseAuthority || '',
        licenseAuthorityAddress: unit?.licenseAuthorityAddress || '',
      }))
      : [
        {
          firmName: '',
          firmStatus: undefined,
          name: '',
          address: '',
          licenseNo: '',
          dateofIssue: undefined,
          validity: undefined,
          validUpto: undefined,
          licenseAuthority: '',
          licenseAuthorityAddress: '',
        },
      ],
    coMarketingbyOthersManufacturingUnit: coMarketingUnits.length
      ? coMarketingUnits.map(unit => ({
        firmName: unit?.firmName || '',
        firmStatus: unit?.firmStatus || undefined,
        name: unit?.name || '',
        address: unit?.address || '',
        licenseNo: unit?.licenseNo || '',
        dateofIssue: unit?.dateofIssue || undefined,
        validity: unit?.validity || undefined,
        validUpto: unit?.validUpto || undefined,
        licenseAuthority: unit?.licenseAuthority || '',
        licenseAuthorityAddress: unit?.licenseAuthorityAddress || '',
      }))
      : [
        {
          firmName: '',
          firmStatus: undefined,
          name: '',
          address: '',
          licenseNo: '',
          dateofIssue: undefined,
          validity: undefined,
          validUpto: undefined,
          licenseAuthority: '',
          licenseAuthorityAddress: '',
        },
      ],
  };
  const stepthreeValidation = z.object({
    mainManufacturingUnitWithinAp: ManufacturingUnitSchema,
    // manufacturingUnitWithinAp: z.array(ManufacturingUnitSchema),
    // manufacturingUnitsOtherThanAp: z.array(ManufacturingUnitSchema),
    manufacturingUnitWithinAp: z.array(
          z.object({}).passthrough().superRefine((data, ctx) => {
            // If any field is filled, then validate all fields
            const isAnyFieldFilled = Object.values(data).some(val => 
              val !== undefined && val !== null && val !== ''
            );
            
            if (isAnyFieldFilled) {
              const result = ManufacturingUnitSchema.safeParse(data);
              if (!result.success) {
                result.error.issues.forEach(issue => {
                  ctx.addIssue(issue);
                });
              }
            }
          })
        ).optional(),
        manufacturingUnitsOtherThanAp: z.array(
          z.object({}).passthrough().superRefine((data, ctx) => {
            // If any field is filled, then validate all fields
            const isAnyFieldFilled = Object.values(data).some(val => 
              val !== undefined && val !== null && val !== ''
            );
            
            if (isAnyFieldFilled) {
              const result = ManufacturingUnitSchema.safeParse(data);
              if (!result.success) {
                result.error.issues.forEach(issue => {
                  ctx.addIssue(issue);
                });
              }
            }
          })
        ).optional(),
    // coMarketingbyOthersManufacturingUnit: z.array(CoMarketingUnitSchema),
    coMarketingbyOthersManufacturingUnit: z.array(
      z.object({}).passthrough().superRefine((data, ctx) => {
        // If any field is filled, then validate all fields
        const isAnyFieldFilled = Object.values(data).some(val => 
          val !== undefined && val !== null && val !== ''
        );
        
        if (isAnyFieldFilled) {
          const result = CoMarketingUnitSchema.safeParse(data);
          if (!result.success) {
            result.error.issues.forEach(issue => {
              ctx.addIssue(issue);
            });
          }
        }
      })
    ).optional(),
  }).refine(
    (data) => {
      const hasWithinAp = data.manufacturingUnitWithinAp?.some((unit) =>
        Object.values(unit).some((val) => val !== undefined && val !== null && val !== '')
      );
      const hasOtherThanAp = data.manufacturingUnitsOtherThanAp?.some((unit) =>
        Object.values(unit).some((val) => val !== undefined && val !== null && val !== '')
      );
      const hasCoMarketing = data.coMarketingbyOthersManufacturingUnit?.some((unit) =>
        Object.values(unit).some((val) => val !== undefined && val !== null && val !== '')
      );
  
      return hasWithinAp || hasOtherThanAp || hasCoMarketing;
    },
    {
      message: 'At least one of the fields (Within AP, Other Than AP, or Co-Marketing) must be filled.',
      path: ['manufacturingUnitWithinAp'], // You can adjust the path to show the error in a specific field
    }
  );
  useEffect(() => {
    reset(_defaultValues);
  }, [
    JSON.stringify(mainManufactureUnitDetail),
    JSON.stringify(withinAPManufactureUnitDetail),
    JSON.stringify(otherAPManufactureUnitDetail),
    JSON.stringify(coMarketingUnits),
  ]);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    getValues,
    watch,
  } = useForm({
    resolver: zodResolver(stepthreeValidation),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    reset(_defaultValues);
  }, [JSON.stringify(pesticidesData.formData?.manufacturingUnitsOtherThanAp)]);


  const firmTypeData = [
    { label: 'Proprietor', value: FirmType.PROPRIETORSHIP },
    { label: 'Partnership', value: FirmType.PARTNERSHIP },
    { label: 'Limited company', value: FirmType.LIMITED_COMPANY },
    {
      label: 'Registered society/Co-operative/Federation',
      value: FirmType.REGISTERED_SOCIETY_CO_OPERATIVE_FEDERATION,
    },
  ];
  const {
    fields: withinApFields,
    append: appendWithinAp,
    remove: removeWithinAp,
  } = useFieldArray({
    control,
    name: 'manufacturingUnitWithinAp',
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'manufacturingUnitsOtherThanAp',
  });

  const {
    fields: coMarketingFields,
    append: appendCoMarketing,
    remove: removeCoMarketing,
  } = useFieldArray({
    control,
    name: 'coMarketingbyOthersManufacturingUnit',
  });
  const renderMainManufacturingUnit = () => {
    const currentValues = getValues('mainManufacturingUnitWithinAp');
    const isMainUnitValid = !!(
      currentValues?.firmName?.trim() &&
      currentValues?.firmStatus &&
      currentValues?.name?.trim() &&
      currentValues?.address?.trim() &&
      currentValues?.licenseNo?.trim() &&
      currentValues?.dateofIssue &&
      currentValues?.validity &&
      (currentValues.validity === 'PERMANENT' || currentValues.validUpto) &&
      currentValues?.licenseAuthority?.trim() &&
      currentValues?.licenseAuthorityAddress?.trim()
    );
    return (
      <View >
        <View style={styles.topMargin}>
          <OLMSInputField
            label={Messages.DisplayMessages.firm_name}
            control={control}
            name="mainManufacturingUnitWithinAp.firmName"
            errorMessage={errors?.mainManufacturingUnitWithinAp?.firmName?.message}
          />
          <OLMSSelectField
            label={Messages.DisplayMessages.firm_status}
            data={firmTypeData}
            control={control}
            name="mainManufacturingUnitWithinAp.firmStatus"
            errorMessage={errors?.mainManufacturingUnitWithinAp?.firmStatus?.message}
          />
          <OLMSInputField
            label="Name of the Manufacture"
            control={control}
            name="mainManufacturingUnitWithinAp.name"
            errorMessage={errors?.mainManufacturingUnitWithinAp?.name?.message}
          />
          <OLMSInputField
            label="Address of the Manufacturing Premises"
            control={control}
            name="mainManufacturingUnitWithinAp.address"
            errorMessage={errors?.mainManufacturingUnitWithinAp?.address?.message}
          />
          <OLMSInputField
            label="License number"
            control={control}
            name="mainManufacturingUnitWithinAp.licenseNo"
            errorMessage={errors?.mainManufacturingUnitWithinAp?.licenseNo?.message}
          />
          <OLMSDatePicker
            label="Date of issue"
            control={control}
            name="mainManufacturingUnitWithinAp.dateofIssue"
            errorMessage={errors?.mainManufacturingUnitWithinAp?.dateofIssue?.message}
            allowFutureDates={false}
          />
          <OLMSSelectField
            label="Validity Type"
            data={validityTypeData}
            control={control}
            name={`mainManufacturingUnitWithinAp.validity`}
            errorMessage={errors?.mainManufacturingUnitWithinAp?.validity?.message}
          />


          {watch('mainManufacturingUnitWithinAp.validity') === 'DATE' && (
            <OLMSDatePicker
              label="Valid upto"
              control={control}
              name="mainManufacturingUnitWithinAp.validUpto"
              errorMessage={errors?.mainManufacturingUnitWithinAp?.validUpto?.message}
              allowPastDates={false}
            />
          )}
          <OLMSInputField
            label="Name of the Licensing Authority"
            control={control}
            name="mainManufacturingUnitWithinAp.licenseAuthority"
            errorMessage={errors?.mainManufacturingUnitWithinAp?.licenseAuthority?.message}
          />
          <OLMSInputField
            label="Address of the Licensing Authority"
            control={control}
            name="mainManufacturingUnitWithinAp.licenseAuthorityAddress"
            errorMessage={errors?.mainManufacturingUnitWithinAp?.licenseAuthorityAddress?.message}
          />
        </View>
      </View>
    );
  };
  const renderWithinApManufactureUnit = () =>
    withinApFields.map((field, index) => {
      const currentValues = watch(`manufacturingUnitWithinAp.${index}`);
      const isLastField = index === withinApFields.length - 1;

      const isLastFieldValid = isLastField
        ? !!(
          currentValues?.firmName?.trim() &&
          currentValues?.firmStatus &&
          currentValues?.name?.trim() &&
          currentValues?.address?.trim() &&
          currentValues?.licenseNo?.trim() &&
          currentValues?.dateofIssue &&
          currentValues?.validity &&
          (currentValues.validity === 'PERMANENT' || currentValues.validUpto) &&
          currentValues?.licenseAuthority?.trim() &&
          currentValues?.licenseAuthorityAddress?.trim()
        )
        : true;


      return (
        <View key={field.id} style={styles.insideAddress}>
          <View style={styles.removeContainer}>
            <Text style={styles.cardHeader}>Own Manufacturing unit  {index + 1}</Text>
            {index > 0 && (
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() =>
                  confirmDelete(
                    `Are you sure you want to delete manufacturing unit within A.P. ${index + 1}?`,
                    () => removeWithinAp(index),
                  )
                }
              />
            )}
          </View>

          <View style={styles.topMargin}>
            <OLMSInputField
              label={Messages.DisplayMessages.firm_name}
              control={control}
              name={`manufacturingUnitWithinAp.${index}.firmName`}
              errorMessage={errors?.manufacturingUnitWithinAp?.[index]?.firmName?.message}
            />
            <OLMSSelectField
              label={Messages.DisplayMessages.firm_status}
              data={firmTypeData}
              control={control}
              name={`manufacturingUnitWithinAp.${index}.firmStatus`}
              errorMessage={errors?.manufacturingUnitWithinAp?.[index]?.firmStatus?.message}
            />
            <OLMSInputField
              label="Name of the Manufacture"
              control={control}
              name={`manufacturingUnitWithinAp.${index}.name`}
              errorMessage={errors?.manufacturingUnitWithinAp?.[index]?.name?.message}
            />
            <OLMSInputField
              label="Address of the Manufacturing Premises"
              control={control}
              name={`manufacturingUnitWithinAp.${index}.address`}
              errorMessage={errors?.manufacturingUnitWithinAp?.[index]?.address?.message}
            />
            <OLMSInputField
              label="License number"
              control={control}
              name={`manufacturingUnitWithinAp.${index}.licenseNo`}
              errorMessage={errors?.manufacturingUnitWithinAp?.[index]?.licenseNo?.message}
            />
            <OLMSDatePicker
              label="Date of issue"
              control={control}
              name={`manufacturingUnitWithinAp.${index}.dateofIssue`}
              errorMessage={errors?.manufacturingUnitWithinAp?.[index]?.dateofIssue?.message}
              allowFutureDates={false}
            />
            <OLMSSelectField
              label="Validity Type"
              data={validityTypeData}
              control={control}
              name={`manufacturingUnitWithinAp.${index}.validity`}
              errorMessage={errors.manufacturingUnitWithinAp?.[index]?.validity?.message}
            />


            {watch(`manufacturingUnitWithinAp.${index}.validity`) === 'DATE' && (
              <OLMSDatePicker
                label="Valid upto"
                control={control}
                name={`manufacturingUnitWithinAp.${index}.validUpto`}
                errorMessage={errors?.manufacturingUnitWithinAp?.[index]?.validUpto?.message}
                allowPastDates={false}
              />
            )}
            <OLMSInputField
              label="Name of the Licensing Authority"
              control={control}
              name={`manufacturingUnitWithinAp.${index}.licenseAuthority`}
              errorMessage={errors.manufacturingUnitWithinAp?.[index]?.licenseAuthority?.message}
            />
            <OLMSInputField
              label="Address of the Licensing Authority"
              control={control}
              name={`manufacturingUnitWithinAp.${index}.licenseAuthorityAddress`}
              errorMessage={
                errors?.manufacturingUnitWithinAp?.[index]?.licenseAuthorityAddress?.message
              }
            />
          </View>

          {isLastField && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add new unit"
                disabled={!isLastFieldValid}
                onPress={() =>
                  appendWithinAp({
                    firmName: '',
                    firmStatus: undefined,
                    name: '',
                    address: '',
                    licenseNo: '',
                    dateofIssue: undefined,
                    validity: undefined,
                    licenseAuthority: '',
                    licenseAuthorityAddress: '',
                  })
                }
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
              />
            </View>
          )}
        </View>
      );
    });

  const renderOtherManufactureUnit = () =>
    fields.map((field, index) => {
      const currentValues = watch(`manufacturingUnitsOtherThanAp.${index}`);
      const isLastField = index === fields.length - 1;

      // Get all current values for this manufacturing unit


      // Check if all required fields are filled
      const isLastFieldValid = isLastField
        ? !!(
          currentValues?.firmName?.trim() &&
          currentValues?.firmStatus &&
          currentValues?.name?.trim() &&
          currentValues?.address?.trim() &&
          currentValues?.licenseNo?.trim() &&
          currentValues?.dateofIssue &&
          currentValues?.validity &&
          (currentValues.validity === 'PERMANENT' || currentValues.validUpto) &&
          currentValues?.licenseAuthority?.trim() &&
          currentValues?.licenseAuthorityAddress?.trim()
        )
        : true;
      return (
        <View key={field.id} style={styles.insideAddress}>
          <View style={styles.removeContainer}>
            <Text style={styles.cardHeader}>Own Manufacturing unit {index + 1}</Text>
            {index > 0 && (
              <View style={styles.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this other than AP Manufacturing unit ${index + 1}?`,
                      () => remove(index),
                    )
                  }
                />
              </View>
            )}
          </View>

          <View style={styles.topMargin}>
            <OLMSInputField
              label={Messages.DisplayMessages.firm_name}
              control={control}
              name={`manufacturingUnitsOtherThanAp.${index}.firmName`}
              errorMessage={errors?.manufacturingUnitsOtherThanAp?.[index]?.firmName?.message}
            />
            <OLMSSelectField
              label={Messages.DisplayMessages.firm_status}
              data={firmTypeData}
              control={control}
              name={`manufacturingUnitsOtherThanAp.${index}.firmStatus`}
              errorMessage={errors?.manufacturingUnitsOtherThanAp?.[index]?.firmStatus?.message}
            />
            <OLMSInputField
              label="Name of the Manufacture"
              control={control}
              name={`manufacturingUnitsOtherThanAp.${index}.name`}
              errorMessage={errors?.manufacturingUnitsOtherThanAp?.[index]?.name?.message}
            />
            <OLMSInputField
              label="Address of the Manufacturing Premises"
              control={control}
              name={`manufacturingUnitsOtherThanAp.${index}.address`}
              errorMessage={errors?.manufacturingUnitsOtherThanAp?.[index]?.address?.message}
            />
            <OLMSInputField
              label="License number"
              control={control}
              name={`manufacturingUnitsOtherThanAp.${index}.licenseNo`}
              errorMessage={errors?.manufacturingUnitsOtherThanAp?.[index]?.licenseNo?.message}
            />
            <OLMSDatePicker
              label="Date of issue"
              control={control}
              name={`manufacturingUnitsOtherThanAp.${index}.dateofIssue`}
              errorMessage={errors?.manufacturingUnitsOtherThanAp?.[index]?.dateofIssue?.message}
              allowFutureDates={false}
            />
            <OLMSSelectField
              label="Validity Type"
              data={validityTypeData}
              control={control}
              name={`manufacturingUnitsOtherThanAp.${index}.validity`}
              errorMessage={errors?.manufacturingUnitsOtherThanAp?.[index]?.validity?.message}
            />


            {watch(`manufacturingUnitsOtherThanAp.${index}.validity`) === 'DATE' && (
              <OLMSDatePicker
                label="Valid upto"
                control={control}
                name={`manufacturingUnitsOtherThanAp.${index}.validUpto`}
                errorMessage={errors?.manufacturingUnitsOtherThanAp?.[index]?.validUpto?.message}
                allowPastDates={false}
              />
            )}
            <OLMSInputField
              label="Name of the Licensing Authority"
              control={control}
              name={`manufacturingUnitsOtherThanAp.${index}.licenseAuthority`}
              errorMessage={
                errors?.manufacturingUnitsOtherThanAp?.[index]?.licenseAuthority?.message
              }
            />
            <OLMSInputField
              label="Address of the Licensing Authority"
              control={control}
              name={`manufacturingUnitsOtherThanAp.${index}.licenseAuthorityAddress`}
              errorMessage={
                errors?.manufacturingUnitsOtherThanAp?.[index]?.licenseAuthorityAddress?.message
              }
            />
          </View>

          {isLastField && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add new unit"
                disabled={!isLastFieldValid}
                onPress={() =>
                  append({
                    firmName: '',
                    firmStatus: undefined,
                    name: '',
                    address: '',
                    licenseNo: '',
                    dateofIssue: undefined,
                    validity: undefined,
                    licenseAuthority: '',
                    licenseAuthorityAddress: '',
                  })
                }
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
              />
            </View>
          )}
        </View>
      );
    });


  const renderCoMarketingUnits = () =>
    coMarketingFields.map((field, index) => {
      const currentValues = watch(`coMarketingbyOthersManufacturingUnit.${index}`);
      const isLastField = index === coMarketingFields.length - 1;

      const isLastFieldValid = isLastField
        ? !!(
          currentValues?.firmName?.trim() &&
          currentValues?.firmStatus &&
          currentValues?.name?.trim() &&
          currentValues?.address?.trim() &&
          currentValues?.licenseNo?.trim() &&
          currentValues?.dateofIssue &&
          currentValues?.validity &&
          (currentValues.validity === 'PERMANENT' || currentValues.validUpto) &&
          currentValues?.licenseAuthority?.trim() &&
          currentValues?.licenseAuthorityAddress?.trim()
        )
        : true;

      return (
        <View key={field.id} style={styles.insideAddress}>
          <View style={styles.removeContainer}>
            <Text style={styles.cardHeader}>Other Manufacturing Unit {index + 1}</Text>
            {index > 0 && (
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() => confirmDelete(`Delete co-marketing unit ${index + 1}?`, () => removeCoMarketing(index))}
              />
            )}
          </View>

          <View style={styles.topMargin}>
            <OLMSInputField
              label={Messages.DisplayMessages.firm_name}
              control={control}
              name={`coMarketingbyOthersManufacturingUnit.${index}.firmName`}
              errorMessage={errors?.coMarketingbyOthersManufacturingUnit?.[index]?.firmName?.message}
            />
            <OLMSSelectField
              label={Messages.DisplayMessages.firm_status}
              data={firmTypeData}
              control={control}
              name={`coMarketingbyOthersManufacturingUnit.${index}.firmStatus`}
              errorMessage={errors?.coMarketingbyOthersManufacturingUnit?.[index]?.firmStatus?.message}
            />
            <OLMSInputField
              label="Name of the Manufacture"
              control={control}
              name={`coMarketingbyOthersManufacturingUnit.${index}.name`}
              errorMessage={errors?.coMarketingbyOthersManufacturingUnit?.[index]?.name?.message}
            />
            <OLMSInputField
              label="Address of the Manufacturing Premises"
              control={control}
              name={`coMarketingbyOthersManufacturingUnit.${index}.address`}
              errorMessage={errors?.coMarketingbyOthersManufacturingUnit?.[index]?.address?.message}
            />
            <OLMSInputField
              label="License number"
              control={control}
              name={`coMarketingbyOthersManufacturingUnit.${index}.licenseNo`}
              errorMessage={errors?.coMarketingbyOthersManufacturingUnit?.[index]?.licenseNo?.message}
            />
            <OLMSDatePicker
              label="Date of issue"
              control={control}
              name={`coMarketingbyOthersManufacturingUnit.${index}.dateofIssue`}
              errorMessage={errors?.coMarketingbyOthersManufacturingUnit?.[index]?.dateofIssue?.message}
              allowFutureDates={false}
            />
             <OLMSSelectField
              label="Validity Type"
              data={validityTypeData}
              control={control}
              name={`coMarketingbyOthersManufacturingUnit.${index}.validity`}
              errorMessage={errors?.coMarketingbyOthersManufacturingUnit?.[index]?.validity?.message}
            />


            {watch(`coMarketingbyOthersManufacturingUnit.${index}.validity`) === 'DATE' && (
              <OLMSDatePicker
                label="Valid upto"
                control={control}
                name={`coMarketingbyOthersManufacturingUnit.${index}.validUpto`}
                errorMessage={errors?.coMarketingbyOthersManufacturingUnit?.[index]?.validUpto?.message}
                allowPastDates={false}
              />
            )}
            <OLMSInputField
              label="Name of the Licensing Authority"
              control={control}
              name={`coMarketingbyOthersManufacturingUnit.${index}.licenseAuthority`}
              errorMessage={
                errors?.coMarketingbyOthersManufacturingUnit?.[index]?.licenseAuthority?.message
              }
            />
            <OLMSInputField
              label="Address of the Licensing Authority"
              control={control}
              name={`coMarketingbyOthersManufacturingUnit.${index}.licenseAuthorityAddress`}
              errorMessage={
                errors?.coMarketingbyOthersManufacturingUnit?.[index]?.licenseAuthorityAddress?.message
              }
            />
          </View>

          {isLastField && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add new unit"
                disabled={!isLastFieldValid}
                onPress={() => appendCoMarketing({
                  firmName: '',
                  firmStatus: undefined,
                  name: '',
                  address: '',
                  licenseNo: '',
                  dateofIssue: undefined,
                  validity: undefined,
                  validUpto: undefined,
                  licenseAuthority: '',
                  licenseAuthorityAddress: '',
                })}
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
              />
            </View>
          )}
        </View>
      );
    });

    const handleStepTwo = (data: Partial<PesticideMarketingByOthersFormData>) => {
      // First check if at least one optional unit is filled
      const hasWithinAp = data.manufacturingUnitWithinAp?.some(unit => 
        Object.values(unit).some(val => val !== undefined && val !== null && val !== '')
      );
      const hasOtherThanAp = data.manufacturingUnitsOtherThanAp?.some(unit => 
        Object.values(unit).some(val => val !== undefined && val !== null && val !== '')
      );
      const hasCoMarketing = data.coMarketingbyOthersManufacturingUnit?.some(unit => 
        Object.values(unit).some(val => val !== undefined && val !== null && val !== '')
      );
    
      if (!hasWithinAp && !hasOtherThanAp && !hasCoMarketing) {
        Alert.alert(
          'Validation Error',
          'At least one of the fields (Within AP, Other Than AP, or Co-Marketing) must be filled.',
          [{ text: 'OK' }]
        );
        return;
      }
    
      // Process the data to set validUpto to null if validity is "PERMANENT"
      const processUnits = (units: any[]) =>
        units.map((unit) => ({
          ...unit,
          validUpto: unit.validity === 'PERMANENT' ? null : unit.validUpto,
        }));
    
      nextStep({
        ...data,
        mainManufacturingUnitWithinAp: {
          ...data.mainManufacturingUnitWithinAp,
          validUpto:
            data.mainManufacturingUnitWithinAp?.validity === 'PERMANENT'
              ? undefined
              : data.mainManufacturingUnitWithinAp?.validUpto,
        },
        manufacturingUnitWithinAp: processUnits(data.manufacturingUnitWithinAp || []),
        manufacturingUnitsOtherThanAp: processUnits(data.manufacturingUnitsOtherThanAp || []),
        coMarketingbyOthersManufacturingUnit: processUnits(
          Array.isArray(data.coMarketingbyOthersManufacturingUnit)
            ? data.coMarketingbyOthersManufacturingUnit
            : [data.coMarketingbyOthersManufacturingUnit || {}]
        ),
      });
    };

  const handleStepTwoPrevious = () => {
    prevStep();
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
    
    // Check if the error is about missing optional units
    if (errors && typeof errors === 'object' && 'manufacturingUnitWithinAp' in errors) {
      const unitError = (errors as any).manufacturingUnitWithinAp;
      if (unitError?.root?.message === "At least one of the fields (Within AP, Other Than AP, or Co-Marketing) must be filled.") {
        Alert.alert(
          'Validation Error',
          unitError.root.message,
          [{ text: 'OK' }]
        );
      }
    }
  };

  return (
    <ScrollView>
      <View style={styles.formContainer}>
        <View style={styles.textContainer}>
          <View style={styles.textView}>
            <Text style={styles.fieldsheader}>Main Manufacturing Unit within A.P.</Text>
            <Text style={styles.requiredIcon}>*</Text>
          </View>
        </View>
        {renderMainManufacturingUnit()}

        <View style={styles.textContainer}>
          <View style={styles.textView}>
            <Text style={styles.fieldsheader}>Manufacturing unit details for pesticides.</Text>
            <Text style={styles.requiredIcon}>*</Text>
          </View>
        </View>
        <View style={[styles.sectionContainer, { marginBottom: 10 }]}>

          <View style={styles.sectionHeader}>
            <Text style={styles.fieldsubheader}>Self Manufacturing unit address in AP</Text>
            <MaterialCommunityIcons
              name={isWithinApExpanded ? "chevron-up" : "chevron-down"}
              size={24}
              color={theme.colors.olms_primary_black}
              onPress={toggleWithinAp}
            />
          </View>

          {isWithinApExpanded && (
            <View style={styles.unitContainer}>
              {renderWithinApManufactureUnit()}
            </View>
          )}
        </View>

        <View style={[styles.sectionContainer, { marginBottom: 10 }]}>

          <View style={styles.sectionHeader}>
            <Text style={styles.fieldsubheader}>Self Manufacturing unit address in other than AP</Text>
            <MaterialCommunityIcons
              name={isOtherThanApExpanded ? "chevron-up" : "chevron-down"}
              size={24}
              color={theme.colors.olms_primary_black}
              onPress={toggleOtherThanAp}
            />
          </View>

          {isOtherThanApExpanded && (
            <View style={styles.unitContainer}>
              {renderOtherManufactureUnit()}
            </View>
          )}
        </View>

        <View style={[styles.sectionContainer, { marginBottom: 10 }]}>
          {/* Header for Co-Marketing Section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.fieldsubheader}>Other Manufacturing unit address (Co-Marketing)</Text>
            <MaterialCommunityIcons
              name={isCoMarketingExpanded ? "chevron-up" : "chevron-down"}
              size={24}
              color={theme.colors.olms_primary_black}
              onPress={toggleCoMarketing}
            />
          </View>

          {/* Co-Marketing Units */}
          {isCoMarketingExpanded && (
            <View style={styles.unitContainer}>
              {renderCoMarketingUnits()}
            </View>
          )}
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
    </ScrollView>
  );
};

export default StepThree;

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
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    opacity: 1,
    marginTop: 5,
    fontWeight: 'bold',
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
    marginTop: 10,
    width: 150,
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
  fieldsubheader: {
    fontSize: theme.fontSizes.olms_normal,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginTop: 10,
  },
  sectionContainer: {
    padding: 15,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_primary_white, // Background for the entire section
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  unitContainer: {
    marginTop: 10,
  },
});
