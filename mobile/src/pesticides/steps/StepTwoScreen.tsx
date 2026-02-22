import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useMemo, useState } from 'react';
import { useForm, useWatch, useFieldArray } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { Messages } from '../../../shared/utilities/messages';
import {
  addressValidation,
  CibrcDetailsArraySchema,
  nameValidation,
} from '../../../shared/validation/validation-schema';
import OLMSButton from '../../shared/components/OLMSButton';
import OLMSInputField from '../../shared/components/OLMSInputField';
import { theme } from '../../theme/core';
import OLMSAddressField from '../../shared/components/OLMSAddressField';
import OLMSSelectField from '../../shared/components/OLMSSelectField';
import { FirmType } from '../../../shared/utilities/enum/firmType';
import { IdType } from '../../../shared/utilities/enum/idType';
import OLMSCheckbox from '../../shared/components/OLMSCheckbox';
import { PesticidesBothFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesBothFormData.interface';
import { PesticidesBothApplication } from '../../../shared/interfaces/pesticides/manufacturing/pesticdesBothApplication.interface';
import { DocumentSchemaMobile } from '../../../shared/validation/schemas';
import OlmsPdfuploading from '../../shared/components/OLMSPdfUploading';
import { PesticidesFormulationsFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface';
import { PesticidesFormulationsApplication } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface';
import { PesticidesTechnicalApplication } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface';
import { PesticidesTechnicalFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface';
import OLMSDatePicker from '../../shared/components/OLMSDatePicker';
import { CibrcDetails } from '../../../shared/interfaces/pesticides/cibrcDeatils.interface';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../shared/utilities/confirm-delete';
import { PesticidesLeaveLicenseApplcation } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface';
import { PesticidesLeaveLicenseFormData } from '../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface';
import { BioPesticidesApplication } from '../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesApplication.interface';
import { BioPesticidesFormData } from '../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';

interface Step {
  nextStep: (
    data: Partial<
      | PesticidesBothFormData
      | PesticidesLeaveLicenseFormData
      | PesticidesFormulationsFormData
      | PesticidesTechnicalFormData
      | BioPesticidesFormData
    >,
  ) => void;
  prevStep: () => void;
  pesticidesData:
  | PesticidesBothApplication
  | PesticidesFormulationsApplication
  | PesticidesLeaveLicenseApplcation
  | PesticidesTechnicalApplication
  | BioPesticidesApplication;
}

const StepTwoScreen: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const firmDetailsData = pesticidesData?.formData?.firmDetails ?? {};
  const manufacturingAddresss = pesticidesData?.formData?.manufacturingAddress ?? {};
  const storageAddress = pesticidesData?.formData?.storageAddress ?? {};
  const cibrcDetails = pesticidesData?.formData?.cibrcDetails ?? ([] as CibrcDetails[]);
  const [isSameAddress, setIsSameAddress] = useState(false);

  const firmDetails = z.object({
    idNumber: nameValidation('ID Number'),
    firmName: nameValidation('Firm Name'),
    firmType: z.nativeEnum(FirmType, {
      errorMap: () => ({ message: 'Firm Type is required' }),
    }),
    idType: z.nativeEnum(IdType, {
      errorMap: () => ({ message: 'ID Type is required' }),
    }),
    uploadDocs: z
      .custom<z.infer<typeof DocumentSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message:
          'SSI/MSME/COC/MoA/Partnership Deed/Board Resolution or Authorization Letter docuemnt is required',
      }),
  });

  const steptwoValidation = z.object({
    firmDetails,
    manufacturingAddress: addressValidation(true ,true, false, true, false, true),
    storageAddress: addressValidation(true ,true, false, true, false, true),
    cibrcDetails: CibrcDetailsArraySchema,
  });

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    reset,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(steptwoValidation),
    mode: 'all',
    defaultValues: {
      firmDetails: {
        firmName: firmDetailsData.firmName,
        firmType: firmDetailsData.firmType,
        idType: firmDetailsData.idType,
        idNumber: firmDetailsData.idNumber,
        uploadDocs: firmDetailsData.uploadDocs,
      },
      manufacturingAddress: {
        doorNo: manufacturingAddresss.doorNo || '',
        location: manufacturingAddresss.location || '',
        district: manufacturingAddresss.district || '',
        subDivision: manufacturingAddresss.subDivision || '',
        mmc: manufacturingAddresss.mmc || '',
        vtc: manufacturingAddresss.vtc || '',
        pinCode: manufacturingAddresss.pinCode || '',
        coordinates: manufacturingAddresss.coordinates || '',
      },
      storageAddress: {
        doorNo: storageAddress.doorNo || '',
        location: storageAddress.location || '',
        district: storageAddress.district || '',
        subDivision: storageAddress.subDivision || '',
        mmc: storageAddress.mmc || '',
        vtc: storageAddress.vtc || '',
        pinCode: storageAddress.pinCode || '',
        coordinates: storageAddress.coordinates || '',
      },
      cibrcDetails:
        cibrcDetails.length > 0
          ? cibrcDetails
          : [{ name: '', registrationNo: '', validity: undefined }],
    },
  });


  useEffect(() => {
    const defaultValues = {
      firmDetails: firmDetailsData,
      manufacturingAddress: manufacturingAddresss,
      storageAddress: storageAddress,
      cibrcDetails:
        cibrcDetails.length > 0
          ? cibrcDetails
          : [{ name: '', registrationNo: '', validity: undefined }],
    };

    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [firmDetailsData, manufacturingAddresss, storageAddress, cibrcDetails, reset]);

  const handleStepTwo = (
    data: Partial<
      | PesticidesBothFormData
      | PesticidesLeaveLicenseFormData
      | PesticidesFormulationsFormData
      | PesticidesTechnicalFormData
      | BioPesticidesFormData
    >,
  ) => {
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

  const idTypeData = [
    { label: 'SSI', value: IdType.SSI },
    { label: 'MSME', value: IdType.MSME },
    { label: 'Certificate Of Incorporation (COC)', value: IdType.CERTIFICATE_OF_INCORPORATION },
    {
      label: 'Memorandum of Articles of Association (MoA)',
      value: IdType.MEMORANDUM_OF_ARTICLES_OF_ASSOCIATION,
    },
    { label: 'Partnership Deed', value: IdType.PARTNERSHIP_DEED },
    {
      label: 'Resolution of the Board of Directors or Partners',
      value: IdType.RESOLUTION_OF_BOARD_OF_DIRECTORS_OR_PARTNERS,
    },
  ];

  const manufacturingAddress = useWatch({ control, name: 'manufacturingAddress' });

  const isPostalAddressFilled = useMemo(() => {
    return (
      manufacturingAddress?.district?.trim() &&
      manufacturingAddress?.subDivision?.trim() &&
      manufacturingAddress?.doorNo?.trim() &&
      manufacturingAddress?.vtc?.trim() &&
      manufacturingAddress?.mmc?.trim() &&
      manufacturingAddress?.location?.trim() &&
      manufacturingAddress?.pinCode?.trim()
    );
  }, [manufacturingAddress]);

  const handleCheckbox = (value: boolean) => {
    if (value) {
      const mAddress = getValues('manufacturingAddress');
      setValue('storageAddress', mAddress, { shouldValidate: true });
    } else {
      setValue(
        'storageAddress',
        {
          doorNo: '',
          location: '',
          district: '',
          subDivision: '',
          mmc: '',
          vtc: '',
          pinCode: '',
          coordinates: '',
        },
        { shouldValidate: true },
      );
    }
    setIsSameAddress(value);
  };

  useEffect(() => {
    const mAddress = getValues('manufacturingAddress');
    const sAddress = getValues('storageAddress');
  
    const areAllFieldsFilled = (address: Record<string, any>) =>
      Object.values(address).every((val) => val && val !== '');
  
    const isAnyFieldFilled = (address: Record<string, any>) =>
      Object.values(address).some((val) => val && val !== '');
  
    const isSame =
      isAnyFieldFilled(mAddress) &&
      isAnyFieldFilled(sAddress) &&
      areAllFieldsFilled(mAddress) &&
      areAllFieldsFilled(sAddress) &&
      JSON.stringify(mAddress) === JSON.stringify(sAddress);
  
    setIsSameAddress(isSame);
  }, []);
  

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'cibrcDetails',
  });

  const fieldValues = useWatch({ control, name: 'cibrcDetails' });

  const areAllFieldsValid = fields.every(
    (_, idx) =>
      fieldValues?.[idx]?.name &&
      fieldValues?.[idx]?.registrationNo &&
      fieldValues?.[idx]?.validity,
  );

  const renderCIBRC = () => {
    return fields.map((field, index) => (
      <View key={field.id} style={styles.insideAddress}>
        <View style={styles.removeContainer}>
          <Text style={styles.cardHeader}>CIB & RC Details {index + 1}</Text>
          {index > 0 && (
            <View style={styles.closeIcon}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() =>
                  confirmDelete(
                    `Are you sure you want to delete this CIB & RC Details ${index + 1}?`,
                    () => remove(index),
                  )
                }
              />
            </View>
          )}
        </View>
        <OLMSInputField
          label="Name of the insecticides"
          control={control}
          name={`cibrcDetails.${index}.name`}
          errorMessage={errors?.cibrcDetails?.[index]?.name?.message}
        />
        <OLMSInputField
          label="CIB & RC Registration"
          control={control}
          name={`cibrcDetails.${index}.registrationNo`}
          errorMessage={errors?.cibrcDetails?.[index]?.registrationNo?.message}
        />
        <OLMSDatePicker
          label="Validity"
          control={control}
          name={`cibrcDetails.${index}.validity`}
          errorMessage={errors?.cibrcDetails?.[index]?.validity?.message}
          allowPastDates={false}
        />
        {index === fields.length - 1 && (
          <View style={styles.addButtonContainer}>
            <OLMSButton
              title="+ Add type"
              onPress={() =>
                append({
                  name: '',
                  registrationNo: '',
                  validity: undefined,
                })
              }
              disabled={!areAllFieldsValid}
              buttonSizeStyle={styles.addButton}
              buttonStyle={styles.previewButton}
            />
          </View>
        )}
      </View>
    ));
  };

  return (
    <View style={styles.formContainer}>
      <View style={styles.textContainer}>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>Firm Details</Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
      </View>

      <View style={styles.topMargin}>
        <OLMSInputField
          label={Messages.DisplayMessages.full_name_of_applicant}
          control={control}
          name="firmDetails.firmName"
          errorMessage={errors?.firmDetails?.firmName?.message}
        />
        <OLMSSelectField
          label="Firm type"
          data={firmTypeData}
          control={control}
          name="firmDetails.firmType"
          errorMessage={errors?.firmDetails?.firmType?.message}
        />
        <OLMSSelectField
          label="ID type"
          data={idTypeData}
          control={control}
          name="firmDetails.idType"
          errorMessage={errors?.firmDetails?.idType?.message}
        />
        <OLMSInputField
          label="ID number"
          control={control}
          name="firmDetails.idNumber"
          errorMessage={errors?.firmDetails?.idNumber?.message}
        />
        <OlmsPdfuploading
          subTitle={
            'Upload Copy of SSI/MSME/Certificate Of Incorporation (COC) / Memorandum of Articles of Association (MoA)/Partneship Deed / Resolution of the Board of Directors or Partners by authorizing a person to represent on behalf of the firm with complete address'
          }
          description={'Supported formats: .pdf'}
          name={'firmDetails.uploadDocs'}
          control={control}
          application={pesticidesData}
          label={'ssi'}
          errorMessage={errors?.firmDetails?.uploadDocs?.message}
        />
      </View>
      <View style={{ marginTop: 20 }}>
        <OLMSAddressField
          control={control}
          namePrefix="manufacturingAddress"
          title="Place of Manufacturing Address"
          errors={errors.manufacturingAddress}
          onAddressSelect={(data) => {
            setValue(`manufacturingAddress.coordinates`, data?.coordinates || '');
            trigger(`manufacturingAddress.coordinates`);
          }}
          isGeo
        />
        <OLMSCheckbox
          text="Same as Manufacture address"
          checked={isSameAddress}
          disabled={!isPostalAddressFilled}
          onChange={handleCheckbox}
        />
        <OLMSAddressField
          control={control}
          namePrefix="storageAddress"
          errors={errors.storageAddress}
          title="Place of Insecticides storage Address"
          onAddressSelect={(data) => {
            setValue(`storageAddress.coordinates`, data?.coordinates || '');
            trigger(`storageAddress.coordinates`);
          }}
          isGeo
        />
      </View>

      <View style={styles.topMargin}>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>CIB & RC Details</Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
        <View style={styles.cibrcContainer}>{renderCIBRC()}</View>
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

export default StepTwoScreen;

export const styles = StyleSheet.create({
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
  topMargin: {
    marginTop: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  icon: { width: 35, height: 30, marginLeft: 5 },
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
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray_3,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_primary_white,
    marginHorizontal: 0,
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
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
  addButtonContainer: {
    marginTop: 10,
    alignSelf: 'flex-end',
  },
  cibrcContainer: {
    backgroundColor: theme.colors.olms_light_gray_3,
    padding: 15,
    marginTop: 10,
    marginBottom: 20,
  },
  cibTitle: {
    fontSize: theme.fontSizes.olms_large,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 40,
  },
  appcbTitle: {
    color: theme.colors.olms_primary_black,
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    marginBottom: 10,
  },
  chemistCard: {
    backgroundColor: theme.colors.olms_primary_white,
    borderRadius: 8,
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
  removeButton: {
    position: 'absolute',
    right: 15,
    top: 15,
    zIndex: 1,
  },
  cardContent: {
    marginTop: 15,
  },
  addButton: {
    width: 170,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  subSectionHeader: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 8,
  },
  operatorContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  }

});
