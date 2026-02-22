import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { z } from 'zod';
import { Messages } from '../../../shared/utilities/messages';
import OLMSButton from '../../shared/components/OLMSButton';
import OLMSInputField from '../../shared/components/OLMSInputField';
import { theme } from '../../theme/core';
import OLMSSelectField from '../../shared/components/OLMSSelectField';
import { FirmType } from '../../../shared/utilities/enum/firmType';
import { ApPesticideMarketingOwnProductsApplication } from '../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface';
import { ApPesticideMarketingOwnProductsFormData } from '../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';

import OLMSDatePicker from '../../shared/components/OLMSDatePicker';
import { ManufacturingUnitDetails } from '../../../shared/interfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import {  cibNumberValidation, dateValidation, nameValidation } from '../../../shared/validation/validation-schema';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface Step {
  nextStep: (data: Partial<ApPesticideMarketingOwnProductsFormData>) => void;
  prevStep: () => void;
  pesticidesData: ApPesticideMarketingOwnProductsApplication;
}

const StepThreeMarketing: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const ownManufactureUnitDetails = pesticidesData?.formData?.ownManufactureUnitDetails || [];
  const normalizeUnits = (input: any): ManufacturingUnitDetails[] => {
    if (!input) return [];
    if (Array.isArray(input)) return input;
    if (typeof input === 'object') return [input];
    return [];
  };

  const initialUnits = [{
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
  }];

  const ManufacturingUnitSchema = z.object({
    firmName: nameValidation('Firm name'),
    firmStatus: z.nativeEnum(FirmType, {
      required_error: 'Firm status is required',
    }),
    name: nameValidation('Manufacturer name'),
    address: nameValidation('Manufacturing premises address'),
    licenseNo: cibNumberValidation('license number'),
    dateofIssue: dateValidation('Date of Issue is required'),
    validity: nameValidation('Validity'),
    validUpto: z.union([dateValidation('Valid Upto'), z.undefined()]).optional(),
    licenseAuthority: nameValidation('Name of License authority'),
    licenseAuthorityAddress: nameValidation('License authority address'),
  }).refine(
    (data) => data.validity !== 'date' || data.validUpto instanceof Date,
    {
      message: 'Valid Upto is required when validity is DATE',
      path: ['validUpto'],
    }
  );

  const stepthreeValidation = z.object({
    ownManufactureUnitDetails: z.array(ManufacturingUnitSchema).min(1, "At least one manufacturing unit is required"),
  });
  
  const defaultValues = {
    ownManufactureUnitDetails: ownManufactureUnitDetails?.length ? ownManufactureUnitDetails : initialUnits
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch
  } = useForm({
    resolver: zodResolver(stepthreeValidation),
    mode: 'all',
    defaultValues
  });

  const { append, remove, fields } = useFieldArray({
    control,
    name: 'ownManufactureUnitDetails',
  });

  useEffect(() => {
    const normalized = normalizeUnits(ownManufactureUnitDetails);
    if (JSON.stringify(normalized) !== JSON.stringify(watch('ownManufactureUnitDetails'))) {
      reset({ ownManufactureUnitDetails: normalized.length ? normalized : initialUnits });
    }
  }, [ownManufactureUnitDetails]);



  // useEffect(() => {
  //   const arr = normalizeUnits(ownManufactureUnitDetails);
  //   const toReset = arr.length ? arr : initialUnits;
  //   if (
  //     JSON.stringify(toReset) !==
  //     JSON.stringify(control._defaultValues.ownManufactureUnitDetails)
  //   ) {
  //     reset({ ownManufactureUnitDetails: toReset });
  //   }
  // }, [ownManufactureUnitDetails, reset, control._defaultValues]);

  const handleStepTwo = (data: Partial<ApPesticideMarketingOwnProductsFormData>) => {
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
  const isLastManufacturingUnitValid = (index: number) => {
    const manufacturingUnit = watch(`ownManufactureUnitDetails.${index}`) || [];
    return !!(

      manufacturingUnit.firmName?.trim() &&
      manufacturingUnit.firmStatus?.trim() &&
      manufacturingUnit.name?.trim() &&
      manufacturingUnit.address?.trim() &&
      manufacturingUnit.licenseNo &&
      manufacturingUnit.dateofIssue &&
      manufacturingUnit.validity &&
      manufacturingUnit.licenseAuthority?.trim() &&
      (manufacturingUnit.licenseAuthorityAddress || []).length > 0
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
         <View style={styles.textContainer}>
              <View style={styles.textView}>
                <Text style={styles.fieldsheader}>Manufacturing unit details</Text>
                <Text style ={styles.subHeading}> (as per endorsment)</Text>
                <Text style={styles.requiredIcon}>*</Text>
              </View>
            </View>
       
      {fields.map((field, index) => {
        const validityValue = watch(`ownManufactureUnitDetails.${index}.validity`)
        return (
          
         
          <View key={field.id} style= {styles.section1}>
            {fields.length > 1 && (
              <TouchableOpacity onPress={() => remove(index)} style={styles.closeIcon}>
                <MaterialCommunityIcons name="trash-can-outline" size={18} color={theme.colors.olms_error_red} />
              </TouchableOpacity>
            )}
            <View style={styles.textContainer}>
              <View style={styles.textView}>
                <Text style={styles.Innerfieldsheader}>Own Manufacturing unit in AP {index + 1}</Text>
                <Text style={styles.requiredIcon}>*</Text>
              </View>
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
                label="Name of the Manufacture"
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
                label="License number"
                control={control}
                name={`ownManufactureUnitDetails.${index}.licenseNo`}
                errorMessage={errors?.ownManufactureUnitDetails?.[index]?.licenseNo?.message}
              />
              <OLMSDatePicker
                label="Date of issue"
                control={control}
                name={`ownManufactureUnitDetails.${index}.dateofIssue`}
                errorMessage={errors?.ownManufactureUnitDetails?.[index]?.dateofIssue?.message}
                allowFutureDates={false}
              />
              <OLMSSelectField
                label="Validity"
                data={stateData}
                control={control}
                name={`ownManufactureUnitDetails.${index}.validity`}
                errorMessage={errors?.ownManufactureUnitDetails?.[index]?.validity?.message}
              />
              {validityValue === 'date' && (
                <OLMSDatePicker
                  label="Valid upto"
                  control={control}
                  name={`ownManufactureUnitDetails.${index}.validUpto`}
                  errorMessage={errors?.ownManufactureUnitDetails?.[index]?.validUpto?.message}
                  allowPastDates={false}
                />
              )}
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
                errorMessage={errors?.ownManufactureUnitDetails?.[index]?.licenseAuthorityAddress?.message}
              />
            </View>
            {index === fields.length - 1 && (
              <View style={styles.addButtonContainer}>
                <OLMSButton
                  title="+ Add Unit"
                  onPress={() => append({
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
                  })}
                  disabled={!isLastManufacturingUnitValid(index)}
                  buttonSizeStyle={styles.addButton}
                  buttonStyle={styles.previewButton}

                />
              </View>
            )}
          </View>
          
        )
      })
      }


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
          onPress={handleSubmit(
            (data) => {handleStepTwo(data as Partial<ApPesticideMarketingOwnProductsFormData>);},
            handleValidation,
          )}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.previewButton}
        />
      </View>
    </View>
       
  );
};

export default StepThreeMarketing;

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
  },
  subHeading:{
    marginTop:10,
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_dark_teal,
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
  closeIcon: {
    alignSelf: 'flex-end'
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
  Innerfieldsheader: {
    fontSize: theme.fontSizes.olms_medium,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_primary_dark,
    marginTop: 10,
  },
  section1: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    marginBottom: 10,
    borderRadius: 5,
},
  addButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  addButton: {
    width: '100%',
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    marginTop: 20,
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
    color: theme.colors.olms_dark_teal,
    fontWeight: 'bold',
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
});
