import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { Alert, Platform, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { FirmType } from '../../../../shared/utilities/enum/firmType';
import { Messages } from '../../../../shared/utilities/messages';
import { ManufacturingUnitSchema } from '../../../../shared/validation/schemas';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { theme } from '../../../theme/core';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import { PesticideCoMarketingApplication } from '../../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface';
import { PesticideCoMarketingFormData } from '../../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { nameValidation, dateValidation } from '../../../../shared/validation/validation-schema';

interface Step {
  nextStep: (data: Partial<PesticideCoMarketingFormData>) => void;
  prevStep: () => void;
  pesticidesData: PesticideCoMarketingApplication;
}

const StepThree: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const [isWithinApExpanded, setWithinApExpanded] = useState(false);
  const [isOtherThanApExpanded, setOtherThanApExpanded] = useState(false);
  const [isCoMarketingExpanded, setCoMarketingExpanded] = useState(false);

  const toggleWithinAp = () => setWithinApExpanded(!isWithinApExpanded);
  const toggleOtherThanAp = () => setOtherThanApExpanded(!isOtherThanApExpanded);
  const toggleCoMarketing = () => setCoMarketingExpanded(!isCoMarketingExpanded);

  const mainManufactureUnitDetailsData = pesticidesData?.formData?.mainManufactureUnitDetails ?? {};
  const withinAPManufactureUnitDetail = pesticidesData?.formData?.ownManufactureUnitDetails ?? [];
  const otherAPManufactureUnitDetail = pesticidesData?.formData?.otherManufactureUnitDetails ?? [];
  const coMarketingDetailsData = pesticidesData?.formData?.coMarketingManufactureUnitDetails
    ?? [];

  const stepThreeValidation = z.object({
    mainManufactureUnitDetails: ManufacturingUnitSchema,
    ownManufactureUnitDetails: z.array(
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
    otherManufactureUnitDetails: z.array(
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
    coMarketingManufactureUnitDetails: z.array(ManufacturingUnitSchema),
  });

  // Fix the default values initialization
  const _defaultValues: Partial<PesticideCoMarketingFormData> = {
    mainManufactureUnitDetails: {
      firmName: mainManufactureUnitDetailsData.firmName || '',
      firmStatus: mainManufactureUnitDetailsData.firmStatus ?? undefined,
      name: mainManufactureUnitDetailsData.name || '',
      address: mainManufactureUnitDetailsData.address || '',
      licenseNo: mainManufactureUnitDetailsData.licenseNo || '',
      dateofIssue: mainManufactureUnitDetailsData.dateofIssue ?? undefined,
      validity: mainManufactureUnitDetailsData.validity ?? undefined,
      licenseAuthority: mainManufactureUnitDetailsData.licenseAuthority || '',
      licenseAuthorityAddress: mainManufactureUnitDetailsData.licenseAuthorityAddress || '',
    },
    ownManufactureUnitDetails: withinAPManufactureUnitDetail.length > 0
      ? withinAPManufactureUnitDetail : [
        {
          firmName: '',
          firmStatus: undefined,
          name: '',
          address: '',
          licenseNo: '',
          dateofIssue: undefined,
          validity: undefined,
          licenseAuthority: '',
          licenseAuthorityAddress: ''
        }
      ],
    otherManufactureUnitDetails: otherAPManufactureUnitDetail.length > 0
      ? otherAPManufactureUnitDetail : [
        {
          firmName: '',
          firmStatus: undefined,
          name: '',
          address: '',
          licenseNo: '',
          dateofIssue: undefined,
          validity: undefined,
          licenseAuthority: '',
          licenseAuthorityAddress: ''
        }
      ],
    coMarketingManufactureUnitDetails: coMarketingDetailsData.length > 0
      ? coMarketingDetailsData : [
        {
          firmName: '',
          firmStatus: undefined,
          name: '',
          address: '',
          licenseNo: '',
          dateofIssue: undefined,
          validity: undefined,
          licenseAuthority: '',
          licenseAuthorityAddress: ''
        }
      ]
  };

  useEffect(() => {
    reset(_defaultValues);
  }, [pesticidesData]);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    getValues,
    watch
  } = useForm({
    resolver: zodResolver(stepThreeValidation),
    mode: 'onChange',
    defaultValues: _defaultValues,
    shouldUnregister: true
  });


  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
  }, [mainManufactureUnitDetailsData, reset, control._defaultValues]);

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
    name: 'ownManufactureUnitDetails',
  });


  const fieldValues = useWatch({
    control,
    name: 'ownManufactureUnitDetails',
    defaultValue: []
  });

  const areAllFieldsFilled = (fieldValues ?? []).length > 0 &&
    fieldValues!.every((field) =>
      field?.firmName?.trim() &&
      field?.firmStatus &&
      field?.name?.trim() &&
      field?.address?.trim() &&
      field?.licenseNo?.trim() &&
      field?.dateofIssue &&
      field?.validity &&
      field?.licenseAuthority?.trim() &&
      field?.licenseAuthorityAddress?.trim()
    );

  const {
    fields: otherThanApFields,
    append: appendOtherThanAp,
    remove: removeOtherThanAp,
  } = useFieldArray({
    control,
    name: 'otherManufactureUnitDetails',
  });

  const fieldValuesOtherThanAp = useWatch({
    control,
    name: 'otherManufactureUnitDetails',
    defaultValue: []
  });

  const areAllFieldsOtherThanApFilled = (fieldValuesOtherThanAp ?? []).length > 0 &&
    fieldValuesOtherThanAp!.every((field) =>
      field?.firmName?.trim() &&
      field?.firmStatus &&
      field?.name?.trim() &&
      field?.address?.trim() &&
      field?.licenseNo?.trim() &&
      field?.dateofIssue &&
      field?.validity &&
      field?.licenseAuthority?.trim() &&
      field?.licenseAuthorityAddress?.trim()
    );

  const {
    fields: coMarketingFields,
    append: appendCoMarketing,
    remove: removeCoMarketing,
  } = useFieldArray({
    control,
    name: 'coMarketingManufactureUnitDetails',
  });

  const fieldValuesCoMarketing = useWatch({
    control,
    name: 'coMarketingManufactureUnitDetails',
    defaultValue: []
  });

  const areAllFieldsCoMarketingFilled = (fieldValuesCoMarketing ?? []).length > 0 &&
    fieldValuesCoMarketing!.every((field) =>
      field?.firmName?.trim() &&
      field?.firmStatus &&
      field?.name?.trim() &&
      field?.address?.trim() &&
      field?.licenseNo?.trim() &&
      field?.dateofIssue &&
      field?.validity &&
      field?.licenseAuthority?.trim() &&
      field?.licenseAuthorityAddress?.trim()
    );

  const renderWithinApManufactureUnit = () => {
    return withinApFields.map((field, index) => {
      return (
        <View key={field.id} style={styles.insideAddress}>
          <View style={styles.removeContainer}>
            <Text style={styles.cardHeader}>Own Manufacturing unit {index + 1}</Text>
            {index > 0 && (
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() =>
                  confirmDelete(
                    `Are you sure you want to Delete manufacturing unit details within A.P. ${index + 1}?`,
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
              name={`ownManufactureUnitDetails.${index}.firmName`}
              errorMessage={errors?.ownManufactureUnitDetails?.[index]?.firmName?.message}
            />
            <OLMSSelectField
              label={Messages.DisplayMessages.firm_status}
              data={firmTypeData}
              control={control}
              name={`ownManufactureUnitDetails.${index}.firmStatus`}
              errorMessage={errors?.ownManufactureUnitDetails?.[index]?.firmStatus?.message}
            />
            <OLMSInputField
              label="Name of the Manufacturer"
              control={control}
              name={`ownManufactureUnitDetails.${index}.name`}
              errorMessage={errors?.ownManufactureUnitDetails?.[index]?.name?.message}
            />
            <OLMSInputField
              label="Address of the Manufacturing Premises"
              control={control}
              name={`ownManufactureUnitDetails.${index}.address`}
              errorMessage={errors?.ownManufactureUnitDetails?.[index]?.address?.message}
            />
            <OLMSInputField
              label="License No."
              control={control}
              name={`ownManufactureUnitDetails.${index}.licenseNo`}
              errorMessage={errors?.ownManufactureUnitDetails?.[index]?.licenseNo?.message}
            />
            <OLMSDatePicker
              label="Date of Issue"
              control={control}
              name={`ownManufactureUnitDetails.${index}.dateofIssue`}
              errorMessage={errors?.ownManufactureUnitDetails?.[index]?.dateofIssue?.message}
              allowFutureDates={false}
            />
            <OLMSDatePicker
              label="Valid Upto"
              control={control}
              name={`ownManufactureUnitDetails.${index}.validity`}
              errorMessage={errors?.ownManufactureUnitDetails?.[index]?.validity?.message}
              allowPastDates={false}
            />
            <OLMSInputField
              label="Name of the Licensing Authority"
              control={control}
              name={`ownManufactureUnitDetails.${index}.licenseAuthority`}
              errorMessage={errors?.ownManufactureUnitDetails?.[index]?.licenseAuthority?.message}
            />
            <OLMSInputField
              label="Address of the Licensing Authority"
              control={control}
              name={`ownManufactureUnitDetails.${index}.licenseAuthorityAddress`}
              errorMessage={
                errors?.ownManufactureUnitDetails?.[index]?.licenseAuthorityAddress?.message
              }
            />
          </View>
          {index === withinApFields.length - 1 && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add new unit"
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
                disabled={!areAllFieldsFilled || withinApFields.length === 0}
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
              />
            </View>
          )}
        </View>
      );
    }
    )
  }

  const renderOtherManufactureUnit = () => {
    return otherThanApFields.map((field, index) => {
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
                      `Are you sure you want to Delete other than AP Manufacturing unit ${index + 1}? details`,
                      () => removeOtherThanAp(index),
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
              name={`otherManufactureUnitDetails.${index}.firmName`}
              errorMessage={errors?.otherManufactureUnitDetails?.[index]?.firmName?.message}
            />
            <OLMSSelectField
              label={Messages.DisplayMessages.firm_status}
              data={firmTypeData}
              control={control}
              name={`otherManufactureUnitDetails.${index}.firmStatus`}
              errorMessage={errors?.otherManufactureUnitDetails?.[index]?.firmStatus?.message}
            />
            <OLMSInputField
              label="Name of the Manufacturer"
              control={control}
              name={`otherManufactureUnitDetails.${index}.name`}
              errorMessage={errors?.otherManufactureUnitDetails?.[index]?.name?.message}
            />
            <OLMSInputField
              label="Address of the Manufacturing Premises"
              control={control}
              name={`otherManufactureUnitDetails.${index}.address`}
              errorMessage={errors?.otherManufactureUnitDetails?.[index]?.address?.message}
            />
            <OLMSInputField
              label="License No."
              control={control}
              name={`otherManufactureUnitDetails.${index}.licenseNo`}
              errorMessage={errors?.otherManufactureUnitDetails?.[index]?.licenseNo?.message}
            />
            <OLMSDatePicker
              label="Date of Issue"
              control={control}
              name={`otherManufactureUnitDetails.${index}.dateofIssue`}
              errorMessage={errors?.otherManufactureUnitDetails?.[index]?.dateofIssue?.message}
              allowFutureDates={false}
            />
            <OLMSDatePicker
              label="Valid Upto"
              control={control}
              name={`otherManufactureUnitDetails.${index}.validity`}
              errorMessage={errors?.otherManufactureUnitDetails?.[index]?.validity?.message}
              allowPastDates={false}
            />
            <OLMSInputField
              label="Name of the Licensing Authority"
              control={control}
              name={`otherManufactureUnitDetails.${index}.licenseAuthority`}
              errorMessage={
                errors?.otherManufactureUnitDetails?.[index]?.licenseAuthority?.message
              }
            />
            <OLMSInputField
              label="Address of the Licensing Authority"
              control={control}
              name={`otherManufactureUnitDetails.${index}.licenseAuthorityAddress`}
              errorMessage={
                errors?.otherManufactureUnitDetails?.[index]?.licenseAuthorityAddress?.message
              }
            />
          </View>
          {index === otherThanApFields.length - 1 && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add new unit"
                onPress={() =>
                  appendOtherThanAp({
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
                disabled={!areAllFieldsOtherThanApFilled || otherThanApFields.length === 0}
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
              />
            </View>
          )}
        </View>
      );
    }
    )
  };

  const renderCoMarketingUnits = () => {
    return coMarketingFields.map((field, index) => {
      return (
        <View key={field.id} style={styles.insideAddress}>
          <View style={styles.removeContainer}>
            <Text style={styles.cardHeader}>Other Manufacturing Unit {index + 1}</Text>
            {index > 0 && (
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() => confirmDelete(`Are you sure you want to Delete co-marketing unit ${index + 1}?`, () => removeCoMarketing(index))}
              />
            )}
          </View>
          <View style={styles.topMargin}>
            <OLMSInputField
              label={Messages.DisplayMessages.firm_name}
              control={control}
              name={`coMarketingManufactureUnitDetails.${index}.firmName`}
              errorMessage={errors?.coMarketingManufactureUnitDetails?.[index]?.firmName?.message}
            />
            <OLMSSelectField
              label={Messages.DisplayMessages.firm_status}
              data={firmTypeData}
              control={control}
              name={`coMarketingManufactureUnitDetails.${index}.firmStatus`}
              errorMessage={errors?.coMarketingManufactureUnitDetails?.[index]?.firmStatus?.message}
            />
            <OLMSInputField
              label="Name of the Manufacturer"
              control={control}
              name={`coMarketingManufactureUnitDetails.${index}.name`}
              errorMessage={errors?.coMarketingManufactureUnitDetails?.[index]?.name?.message}
            />
            <OLMSInputField
              label="Address of the Manufacturing Premises"
              control={control}
              name={`coMarketingManufactureUnitDetails.${index}.address`}
              errorMessage={errors?.coMarketingManufactureUnitDetails?.[index]?.address?.message}
            />
            <OLMSInputField
              label="License No."
              control={control}
              name={`coMarketingManufactureUnitDetails.${index}.licenseNo`}
              errorMessage={errors?.coMarketingManufactureUnitDetails?.[index]?.licenseNo?.message}
            />
            <OLMSDatePicker
              label="Date of Issue"
              control={control}
              name={`coMarketingManufactureUnitDetails.${index}.dateofIssue`}
              errorMessage={errors?.coMarketingManufactureUnitDetails?.[index]?.dateofIssue?.message}
              allowFutureDates={false}
            />
            <OLMSDatePicker
              label="Valid Upto"
              control={control}
              name={`coMarketingManufactureUnitDetails.${index}.validity`}
              errorMessage={errors?.coMarketingManufactureUnitDetails?.[index]?.validity?.message}
              allowPastDates={false}
            />
            <OLMSInputField
              label="Name of the Licensing Authority"
              control={control}
              name={`coMarketingManufactureUnitDetails.${index}.licenseAuthority`}
              errorMessage={
                errors?.coMarketingManufactureUnitDetails?.[index]?.licenseAuthority?.message
              }
            />
            <OLMSInputField
              label="Address of the Licensing Authority"
              control={control}
              name={`coMarketingManufactureUnitDetails.${index}.licenseAuthorityAddress`}
              errorMessage={
                errors?.coMarketingManufactureUnitDetails?.[index]?.licenseAuthorityAddress?.message
              }
            />
          </View>
          {index === coMarketingFields.length - 1 && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add new unit"
                onPress={() => appendCoMarketing({
                  firmName: '',
                  firmStatus: undefined,
                  name: '',
                  address: '',
                  licenseNo: '',
                  dateofIssue: undefined,
                  validity: undefined,
                  licenseAuthority: '',
                  licenseAuthorityAddress: '',
                })}
                disabled={!areAllFieldsCoMarketingFilled || coMarketingFields.length === 0}
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
              />
            </View>
          )}
        </View>
      );
    })
  };
  const handleStepThree = (data: Partial<PesticideCoMarketingFormData>) => {
    const currentValues = getValues();
    const mergedData: Partial<PesticideCoMarketingFormData> = {
      ...pesticidesData.formData,
      ...data,
      ownManufactureUnitDetails: currentValues.ownManufactureUnitDetails,
      otherManufactureUnitDetails: currentValues.otherManufactureUnitDetails,
      coMarketingManufactureUnitDetails: currentValues.coMarketingManufactureUnitDetails,
    };
      const hasCoMarketing = data.coMarketingManufactureUnitDetails?.some(unit => 
        Object.values(unit).some(val => val !== undefined && val !== null && val !== '')
      );
      if (!hasCoMarketing) {
            Alert.alert(
              'Validation Error',
              ' Co-Marketing must be filled.',
              [{ text: 'OK' }]
            );
            return;
          }
        
    nextStep(mergedData);
  };


  const handlePrevious = () => {
    prevStep();
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  return (
    <View style={styles.formContainer}>
      <View style={styles.textContainer}>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>Main manufacturing unit details</Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
      </View>
      <View style={styles.topMargin}>
        <OLMSInputField
          label={Messages.DisplayMessages.firm_name}
          control={control}
          name="mainManufactureUnitDetails.firmName"
          errorMessage={errors?.mainManufactureUnitDetails?.firmName?.message}
        />
        <OLMSSelectField
          label={Messages.DisplayMessages.firm_status}
          data={firmTypeData}
          control={control}
          name="mainManufactureUnitDetails.firmStatus"
          errorMessage={errors?.mainManufactureUnitDetails?.firmStatus?.message}
        />
        <OLMSInputField
          label="Name of the Manufacture"
          control={control}
          name="mainManufactureUnitDetails.name"
          errorMessage={errors?.mainManufactureUnitDetails?.name?.message}
        />
        <OLMSInputField
          label="Address of the Manufacturing Premises"
          control={control}
          name="mainManufactureUnitDetails.address"
          errorMessage={errors?.mainManufactureUnitDetails?.address?.message}
        />
        <OLMSInputField
          label="License No"
          control={control}
          name="mainManufactureUnitDetails.licenseNo"
          errorMessage={errors?.mainManufactureUnitDetails?.licenseNo?.message}
        />
        <OLMSDatePicker
          label="Date of issue"
          control={control}
          name="mainManufactureUnitDetails.dateofIssue"
          errorMessage={errors?.mainManufactureUnitDetails?.dateofIssue?.message}
          allowFutureDates={false}
        />
        <OLMSDatePicker
          label="Valid upto"
          control={control}
          name="mainManufactureUnitDetails.validity"
          errorMessage={errors?.mainManufactureUnitDetails?.validity?.message}
          allowPastDates={false}
        />
        <OLMSInputField
          label="Name of the Licensing Authority"
          control={control}
          name="mainManufactureUnitDetails.licenseAuthority"
          errorMessage={errors?.mainManufactureUnitDetails?.licenseAuthority?.message}
        />
        <OLMSInputField
          label="Address of the Licensing Authority"
          control={control}
          name="mainManufactureUnitDetails.licenseAuthorityAddress"
          errorMessage={errors?.mainManufactureUnitDetails?.licenseAuthorityAddress?.message}
        />
      </View>
      <View style={styles.textContainer}>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>Manufacturing unit details for pesticides</Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
      </View>
      <View style={[styles.sectionContainer, { marginBottom: 10 }]}>
        <View style={styles.sectionHeader}>
          <Text style={styles.fieldsubheader} onPress={toggleWithinAp}>Self Manufacturing unit address in AP</Text>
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
          <Text style={styles.fieldsubheader} onPress={toggleOtherThanAp}>Self Manufacturing unit address in other than AP</Text>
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
        <View style={styles.sectionHeader}>
          <Text style={styles.fieldsubheader} onPress={toggleCoMarketing}>Other Manufacturing unit address (Co-Marketing)</Text>
          <MaterialCommunityIcons
            name={isCoMarketingExpanded ? "chevron-up" : "chevron-down"}
            size={24}
            color={theme.colors.olms_primary_black}
            onPress={toggleCoMarketing}
          />
        </View>
        {isCoMarketingExpanded && (
          <View style={styles.unitContainer}>
            {renderCoMarketingUnits()}
          </View>
        )}
      </View>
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
          onPress={handleSubmit(handleStepThree, handleValidation)}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.previewButton}
        />
      </View>
    </View>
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
    marginBottom: 15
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
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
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
  sectionContainer: {
    padding: 15,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_primary_white,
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
  fieldsubheader: {
    fontSize: theme.fontSizes.olms_normal,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginTop: 10,
  },
});
