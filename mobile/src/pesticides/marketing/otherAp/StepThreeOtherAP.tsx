import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { z } from 'zod';
import { FirmType } from '../../../../shared/utilities/enum/firmType';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { theme } from '../../../theme/core';
import Icon from 'react-native-vector-icons/AntDesign';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import { ManufacturingUnitDetails } from '../../../../shared/interfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import { NonApPesticidesMarketingOwnProductsApplication } from '../../../../shared/interfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsApplication.interface';
import { NonApPesticidesMarketingOwnProductsFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { cibNumberValidation, dateValidation, nameValidation } from '../../../../shared/validation/validation-schema';

interface Step {
  nextStep: (data: Partial<NonApPesticidesMarketingOwnProductsFormData>) => void;
  prevStep: () => void;
  pesticidesData: NonApPesticidesMarketingOwnProductsApplication;
}

const StepThreeOtherAp: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const mainManufactureUnitDetail =
    pesticidesData?.formData?.mainManufactureUnitDetails || ({} as ManufacturingUnitDetails);
  const manufactureUnitDetails = pesticidesData?.formData?.manufactureUnitDetails ?? [];
  const [isOwn, setIsOwn] = useState(true);
  const SingleManufacturingUnitSchema = z.object({
    firmName: nameValidation('Name of the Firm'),
    firmStatus: z.nativeEnum(FirmType),
    name: nameValidation('Manufacturer name'),
    address: nameValidation('Manufacturing premises address'),
    licenseNo: cibNumberValidation('license number'),
    dateofIssue: dateValidation('Date of Issue is required'),
    validity: dateValidation('Validity '),
    licenseAuthority: nameValidation('Name of License authority'),
    licenseAuthorityAddress: nameValidation('License authority address'),
  });

  const steptwoValidation = z.object({
    mainManufactureUnitDetails: SingleManufacturingUnitSchema,
    manufactureUnitDetails: z.array(z.object({
      firmName: nameValidation('Name of the Firm'),
      firmStatus: z.nativeEnum(FirmType),
      name: nameValidation('Manufacturer name'),
      address: nameValidation('Manufacturing premises address'),
      licenseNo: nameValidation('license number'),
      dateofIssue: dateValidation('Date of Issue is required'),
      validity: nameValidation('Validity '),
      validUpto: z
        .union([dateValidation('Valid Upto'), z.undefined()])
        .optional(),
      licenseAuthority: nameValidation('Name of License authority'),
      licenseAuthorityAddress: nameValidation('License authority address'),
    }).refine(
      (data) => {
        // If validity is "date", validUpto must be defined
        return data.validity !== 'date' || data.validUpto instanceof Date;
      },
      {
        message: 'Valid Upto is required when validity is DATE',
        path: ['validUpto'],
      }
    )),
  })

  const transformManufactureUnitDetails = React.useCallback((details: any): ManufacturingUnitDetails[] => {
    if (!details) return [];

    if (Array.isArray(details)) {
      return details.filter(item => item !== null && typeof item === 'object');
    }

    if (typeof details === 'object' && details !== null) {
      return Object.keys(details)
        .filter(key => !isNaN(Number(key)))
        .sort((a, b) => Number(a) - Number(b))
        .map(key => details[key])
        .filter(item => item !== null && typeof item === 'object');
    }

    return [];
  }, []);

  const {
    control,
    watch,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(steptwoValidation),
    mode: 'all',
    defaultValues: {
      mainManufactureUnitDetails: {
        firmName: mainManufactureUnitDetail?.firmName || '',
        firmStatus: mainManufactureUnitDetail?.firmStatus || undefined,
        name: mainManufactureUnitDetail?.name || '',
        address: mainManufactureUnitDetail?.address || '',
        licenseNo: mainManufactureUnitDetail?.licenseNo || '',
        dateofIssue: mainManufactureUnitDetail?.dateofIssue || undefined,
        validity: mainManufactureUnitDetail?.validity || undefined,
        licenseAuthority: mainManufactureUnitDetail?.licenseAuthority || '',
        licenseAuthorityAddress: mainManufactureUnitDetail?.licenseAuthorityAddress || '',
        pesticides: mainManufactureUnitDetail?.pesticides || [],
      },
      manufactureUnitDetails: transformManufactureUnitDetails(manufactureUnitDetails).length > 0
        ? transformManufactureUnitDetails(manufactureUnitDetails)
        : [{
          firmName: '',
          firmStatus: undefined,
          name: '',
          address: '',
          licenseNo: '',
          dateofIssue: undefined,
          validity: '',
          validUpto: undefined,
          licenseAuthority: '',
          licenseAuthorityAddress: '',
        }],
    },
  });

  useEffect(() => {
    const defaultValues = {
      mainManufactureUnitDetails: mainManufactureUnitDetail,
      manufactureUnitDetails: transformManufactureUnitDetails(manufactureUnitDetails).length > 0
        ? transformManufactureUnitDetails(manufactureUnitDetails)
        : [{
          firmName: '',
          firmStatus: undefined,
          name: '',
          address: '',
          licenseNo: '',
          dateofIssue: undefined,
          validity: undefined,
          licenseAuthority: '',
          licenseAuthorityAddress: '',
        }],
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [manufactureUnitDetails, reset, control._defaultValues, mainManufactureUnitDetail]);

  const handleStepTwo = (data: Partial<NonApPesticidesMarketingOwnProductsFormData>) => {
    nextStep(data);
  };

  const handleStepTwoPrevious = () => {
    prevStep();
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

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
    fields: ownFields,
    append: ownAppend,
    remove: ownRemove,
  } = useFieldArray({
    control,
    name: 'manufactureUnitDetails',
  });

  useEffect(() => {
    const transformedManufactureUnitDetails = transformManufactureUnitDetails(manufactureUnitDetails);

    const defaultValues = {
      mainManufactureUnitDetails: mainManufactureUnitDetail || {},
      manufactureUnitDetails: transformedManufactureUnitDetails,
    };

    reset(defaultValues);
  }, [manufactureUnitDetails, mainManufactureUnitDetail, reset]);

  const isLastOperatorComplete = () => {
    const currentOperators = watch('manufactureUnitDetails') || [];
    if (currentOperators.length === 0) return false;

    const lastOperator = currentOperators[currentOperators.length - 1];
    return (
      (lastOperator.firmName?.trim() ?? '') &&
      (lastOperator.firmStatus?.trim() ?? '') &&
      (lastOperator.name?.trim() ?? '') &&
      lastOperator.address?.trim() &&
      lastOperator.licenseNo?.trim() &&
      lastOperator.dateofIssue?.toString().trim() &&
      lastOperator.validity?.trim() &&
      lastOperator.licenseAuthority?.trim() &&
      lastOperator.licenseAuthorityAddress?.trim()
    );
  };

  const stateData = [{
    label: 'DATE',
    value: 'date',
  },
  {
    label: 'PERMANENT',
    value: 'permanent'
  }];

  return (
    <View style={styles.formContainer}>
      <View>
        <View style={styles.textView}>
         <View style={styles.textView}>
                        <Text style={styles.fieldsheader}>Manufacturing unit details</Text>
                        <Text style ={styles.subHeading}> (as per endorsment)</Text>
                        <Text style={styles.requiredIcon}>*</Text>
                      </View>
        </View>
        <View style={styles.topMargin}>
          <OLMSInputField
            label='Name of the Firm'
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
            label="License number"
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
      </View>
      <View style={styles.textContainer}>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>Own Manufacturing Unit(S) other than AP</Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
      </View>
      <View>
        <View style={styles.manBox}>
          {/* <TouchableOpacity style={styles.header} onPress={() => setIsOwn(!isOwn)}>
            <View style={styles.textContainer}>
              <Text style={styles.title}>Self Manufacturing unit address</Text>
            </View>
            <Icon name={isOwn ? 'up' : 'down'} size={16} color="black" />
          </TouchableOpacity> */}
          {isOwn && (
            <View style={styles.chemistBox}>
              {ownFields.map((field, index) => {
                const validityValue = watch(`manufactureUnitDetails.${index}.validity`)
                return (
                  (
                    <View
                      key={field.id}
                      style={[styles.chemistCard, index > 0 && styles.sectionWithRemove]}>
                      <Text style={styles.cardHeader}>Own Manufacturing unit address {index + 1}</Text>
                      {index > 0 && (
                        <TouchableOpacity
                          style={styles.removeButton}
                          onPress={() =>
                            confirmDelete(`Delete Own Manufacturing unit address ${index + 1}?`, () =>
                              ownRemove(index),
                            )
                          }>
                          <Icon name="delete" size={18} color={theme.colors.olms_error_red} />
                        </TouchableOpacity>
                      )}

                      <View style={styles.cardContent}>
                        <OLMSInputField
                          label={Messages.DisplayMessages.firm_name}
                          control={control}
                          name={`manufactureUnitDetails.${index}.firmName`}
                          errorMessage={errors.manufactureUnitDetails?.[index]?.firmName?.message}
                        />
                        <OLMSSelectField
                          label="Firm type"
                          data={firmTypeData}
                          control={control}
                          name={`manufactureUnitDetails.${index}.firmStatus`}
                          errorMessage={errors?.manufactureUnitDetails?.[index]?.firmStatus?.message}
                        />
                        <OLMSInputField
                          label="Name of the Manufacture"
                          control={control}
                          name={`manufactureUnitDetails.${index}.name`}
                          errorMessage={errors?.manufactureUnitDetails?.[index]?.name?.message}
                        />
                        <OLMSInputField
                          label="Address of the Manufacturing Premises"
                          control={control}
                          name={`manufactureUnitDetails.${index}.address`}
                          errorMessage={errors?.manufactureUnitDetails?.[index]?.address?.message}
                        />
                        <OLMSInputField
                          label="License No"
                          control={control}
                          name={`manufactureUnitDetails.${index}.licenseNo`}
                          errorMessage={errors?.manufactureUnitDetails?.[index]?.licenseNo?.message}
                        />
                        <OLMSDatePicker
                          label="Date of issue"
                          control={control}
                          name={`manufactureUnitDetails.${index}.dateofIssue`}
                          errorMessage={errors?.manufactureUnitDetails?.[index]?.dateofIssue?.message}
                        />
                        <OLMSSelectField
                          label="Validity"
                          data={stateData}
                          control={control}
                          name={`manufactureUnitDetails.${index}.validity`}
                          errorMessage={errors?.manufactureUnitDetails?.[index]?.validity?.message}
                        />
                        {validityValue === 'date' && (
                          <OLMSDatePicker
                            label="Valid upto"
                            control={control}
                            name={`manufactureUnitDetails.${index}.validUpto`}
                            errorMessage={errors?.manufactureUnitDetails?.[index]?.validUpto?.message}
                            allowPastDates={false}
                          />
                        )}
                        <OLMSInputField
                          label="Name of the Licensing Authority"
                          control={control}
                          name={`manufactureUnitDetails.${index}.licenseAuthority`}
                          errorMessage={
                            errors?.manufactureUnitDetails?.[index]?.licenseAuthority?.message
                          }
                        />
                        <OLMSInputField
                          label="Address of the Licensing Authority"
                          control={control}
                          name={`manufactureUnitDetails.${index}.licenseAuthorityAddress`}
                          errorMessage={
                            errors?.manufactureUnitDetails?.[index]?.licenseAuthorityAddress?.message
                          }
                        />
                      </View>
                    </View>
                  )
                )
              }

              )}
              <View style={styles.addButtonContainer}>
                <OLMSButton
                  title="+ Add Unit"
                  onPress={() =>
                    ownAppend({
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
                  disabled={!isLastOperatorComplete()}
                  buttonSizeStyle={styles.addButton}
                  buttonStyle={styles.previewButton}
                />
              </View>
            </View>
          )}
        </View>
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
  );
};

export default StepThreeOtherAp;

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
  subHeading:{
    marginTop:10,
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_dark_teal,
  },
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonSize: {
    width: Platform.OS === 'android' ? 100 : 120,
    height: Platform.OS === 'android' ? 40 : 60,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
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
  manBox: {
    backgroundColor: theme.colors.olms_primary_white,
    padding: 10,
    marginTop: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 20,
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
  titleContainer: { display: 'flex', flexDirection: 'row' },
  title: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
    gap: 30,
  },
  astrick: {
    color: theme.colors.olms_error_red,
    marginLeft: 5,
  },
  previewButton: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  chemistBox: {
    backgroundColor: theme.colors.olms_primary_white,
    padding: 10,
    borderRadius: 10,
  },
  chemistCard: {
    backgroundColor: theme.colors.olms_light_gray_3,
    borderRadius: 10,
    marginVertical: 10,
    padding: 15,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  cardContent: {
    marginTop: 15,
  },
  sectionWithRemove: {
    paddingTop: 25,
  },
  removeButton: {
    position: 'absolute',
    right: 15,
    top: 30,
    zIndex: 1,
  },
  addButtonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
  },
  addButton: {
    width: 170,
  },
});
