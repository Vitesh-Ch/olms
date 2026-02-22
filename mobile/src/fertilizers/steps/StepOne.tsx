import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../../theme/core';
import { Messages } from '../../../shared/utilities/messages';
import OLMSButton from '../../shared/components/OLMSButton';
import OlmsFileUploader from '../../shared/components/OLMSFileUploader';
import OLMSInputField from '../../shared/components/OLMSInputField';
import { FertilizersManufacturingFLicenseFormData } from '../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizersManufacturingFLicenseApplication } from '../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { Address } from '../../../shared/interfaces/address/address.interface';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { useSeeds } from '../../composable/seeds';
import { useEffect, useState } from 'react';
import { z } from 'zod';
import { patterns } from '../../../shared/utilities/regEx';
import { nameValidation, fullnameValidation, ageValidation, landlineNumberValidation, mobileNumberValidation, emailValidation, AadharNumberValidation, panNumberValidation, gstNumberValidation, photoRequiredSchema } from '../../../shared/validation/validation-schema';
import OLMSAddressField from '../../shared/components/OLMSAddressField';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OLMSRadioGroup from '../../shared/components/OLMSRadioGroup';
import ChecklistModal, { LicenseType } from '../../home/ChecklistModal';
import OLMSFButton from '../../shared/components/OLMSFButton';
import { decryptAadhaar, encryptAadhaar } from '../../../shared/utilities/crypto/aadhaarCryptoUtils';
import AadhaarInputField from '../../shared/components/AadhaarInputField';
import { LegacyFertilizerDetails } from '../../../shared/interfaces/legacy/legacy.interface';
interface StepOneProps {
  fertilizersApplication: FertilizersManufacturingFLicenseApplication | LegacyFertilizerDetails;
  nextStep: (data: FertilizersManufacturingFLicenseFormData) => void;
  prevStep: () => void;
  licenseType?: LicenseType;
  isLegacy?: boolean;
}

const StepOne: React.FC<StepOneProps> = ({ fertilizersApplication, nextStep, prevStep, licenseType, isLegacy }) => {
  const applicantDetails = fertilizersApplication?.formData?.applicantDetails ?? {};
  const applicantAddressDetails = (fertilizersApplication?.formData as FertilizersManufacturingFLicenseFormData)?.applicantAddress ?? ({} as Address);
  const postalAddressDetails = (fertilizersApplication?.formData as FertilizersManufacturingFLicenseFormData)?.premisesAddress ?? ({} as Address);
  const StorgaeAddressDetails = fertilizersApplication?.formData?.storageAddress ?? ({} as Address);
  const [checklistVisible, setChecklistVisible] = useState(false);
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { deleteUploadFile } = useSeeds();
  let decryptedAadhaar = '' as any;
  try {
    decryptedAadhaar = applicantDetails.aadharNumber
      ? decryptAadhaar(applicantDetails.aadharNumber || '')
      : '';
    console.log("decryptedAadhaar", decryptedAadhaar)
  } catch (error) {
    console.error('Error decrypting Aadhaar:', error);
  }

  const normalizedAddress = (address: Address | undefined | null) => {
    if (!address) {
      return {
        doorNo: '',
        location: '',
        vtc: '',
        mmc: '',
        district: '',
        subDivision: '',
        pinCode: '',
        coordinates: '',
      };
    }
    return{
      doorNo:address?.doorNo || '',
      location: address?.location || '',
      vtc: address?.vtc || '',
      mmc: address?.mmc || '',
      district: address?.district || '',
      subDivision: address?.subDivision || '',
      pinCode: address?.pinCode || '',
      coordinates: address?.coordinates || '',  
    }
  }

  const _defaultValues: Partial<FertilizersManufacturingFLicenseFormData> = {
    applicantDetails: {
      fullName: applicantDetails.fullName || '',
      fatherName: applicantDetails.fatherName || '',
      age: applicantDetails.age,
      mobileNumber: applicantDetails.mobileNumber || '',
      alternateMobileNumber: applicantDetails.alternateMobileNumber || '',
      aadharNumber: decryptedAadhaar || '',
      gstNumber: applicantDetails.gstNumber || undefined,
      panNumber: applicantDetails.panNumber || undefined,
      emailID: applicantDetails.emailID || '',
      photo: applicantDetails?.photo,
      designation:applicantDetails?.designation
    },
    applicantAddress: {
      ...(applicantAddressDetails ?? {}),
      doorNo: applicantAddressDetails?.doorNo || '',
      location: applicantAddressDetails?.location || '',
      vtc: applicantAddressDetails?.vtc || '',
      mmc: applicantAddressDetails?.mmc || '',
      district: applicantAddressDetails?.district || '',
      subDivision: applicantAddressDetails?.subDivision || '',
      pinCode: applicantAddressDetails?.pinCode || '',
      coordinates: applicantAddressDetails?.coordinates || '',
    },
    premisesAddress: normalizedAddress(postalAddressDetails),
    firmName: (fertilizersApplication?.formData as FertilizersManufacturingFLicenseFormData)?.firmName ?? '',
    isNewComer: (fertilizersApplication?.formData as FertilizersManufacturingFLicenseFormData)?.isNewComer,
    order1985: (fertilizersApplication?.formData as FertilizersManufacturingFLicenseFormData)?.order1985,
    storageAddress: fertilizersApplication?.formData?.storageAddress?.length
      ? fertilizersApplication.formData.storageAddress.map((address) => ({
        doorNo: address?.doorNo || '',
        location: address?.location || '',
        vtc: address?.vtc || '',
        mmc: address?.mmc || '',
        district: address?.district || '',
        subDivision: address?.subDivision || '',
        pinCode: address?.pinCode || '',
        coordinates: address?.coordinates || '',
      }))
      : [
        {
          doorNo: '',
          location: '',
          vtc: '',
          mmc: '',
          district: '',
          subDivision: '',
          pinCode: '',
          coordinates: '',
        },
      ],

  };

  const addressValidation = z.object({
    doorNo: nameValidation('Door Number', undefined, true),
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

  });

  const applicantSchema = z.object({
    fullName: fullnameValidation(),
    fatherName: nameValidation(`Father's name`),
    age: ageValidation(),
    landLineNumber: landlineNumberValidation(),
    mobileNumber: mobileNumberValidation(),
    alternateMobileNumber: mobileNumberValidation(),
    emailID: emailValidation(),
    aadharNumber: AadharNumberValidation(),
    panNumber: panNumberValidation(false),
    gstNumber: gstNumberValidation(false),
    photo: photoRequiredSchema,
    designation:nameValidation('Designation')
  });
  const stepOneValidation = z.object({
    applicantDetails: applicantSchema,
    applicantAddress: addressValidation,
    premisesAddress: addressValidation,
    firmName: nameValidation('Manufacturing unit'),
    isNewComer: z.boolean({ required_error: 'Mandatory selection' }),
    order1985: z.boolean({ required_error: 'Mandatory selection' }),
    storageAddress: z.array(addressValidation),
  });
  const openCheckList = () => {
    setChecklistVisible(true);
  };
  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    reset,
    setValue,
    getValues,
    trigger,
  } = useForm({
    resolver: zodResolver(stepOneValidation),
    mode: 'all',
    defaultValues: _defaultValues,
  });
  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
  }, [
    applicantDetails,
    postalAddressDetails,
    StorgaeAddressDetails,
    reset,
    control._defaultValues,
  ]);

 useEffect(() => {
    const formData = fertilizersApplication?.formData as FertilizersManufacturingFLicenseFormData;
    const existingFirmName = formData?.firmName;
    const existingPremiseAddress = formData?.premisesAddress ;
     let calculatedPostalAddress = existingPremiseAddress;
    if(isLegacy && !existingPremiseAddress && !existingFirmName){
      calculatedPostalAddress = formData?.fertilizersQualificationPremisesInfo?.applicantPremises ?? {};
      const legacyFirmName = formData?.firmDetails?.firmName;
      setValue(`firmName`, legacyFirmName || '');
    }
    setValue(`premisesAddress`, normalizedAddress(calculatedPostalAddress));
   
  }, [fertilizersApplication, isLegacy]);

  const handleImageDelete = async (url: string, label: string) => {
    if (!url || !fertilizersApplication?.id) return;
    showLoading();
    try {
      const id = fertilizersApplication?.id;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const application: any = {
        ...fertilizersApplication,
        formData: {
          ...fertilizersApplication.formData,
          applicantDetails: {
            ...fertilizersApplication.formData.applicantDetails,
            [label]: {} as Document,
          },
        },
      };
      await deleteUploadFile(url, id, application);
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };
  const handleStepOne = (
    data: Partial<FertilizersManufacturingFLicenseFormData>,
  ) => {
    const aadhaarValue = data.applicantDetails?.aadharNumber || '';
    const encryptedAadhaar = aadhaarValue ? encryptAadhaar(aadhaarValue) : '';
    const applicationData = {
      ...data,
      applicantDetails: {
        ...data.applicantDetails,
        fullName: data.applicantDetails?.fullName || '',
        fatherName: data.applicantDetails?.fatherName || '',
        age: data.applicantDetails?.age,
        mobileNumber: data.applicantDetails?.mobileNumber || '',
        alternateMobileNumber: data.applicantDetails?.alternateMobileNumber || '',
        aadharNumber: encryptedAadhaar || '',
        gstNumber: data.applicantDetails?.gstNumber || undefined,
        panNumber: data.applicantDetails?.panNumber || undefined,
        emailID: data.applicantDetails?.emailID || '',
        photo: data.applicantDetails?.photo ? data.applicantDetails?.photo : undefined,
        designation: data.applicantDetails?.designation
      },
      applicantAddress: {
        ...data.applicantAddress,
        doorNo: data.applicantAddress?.doorNo || '',
        location: data.applicantAddress?.location || '',
        vtc: data.applicantAddress?.vtc || '',
        mmc: data.applicantAddress?.mmc || '',
        subDivision: data.applicantAddress?.subDivision || '',
        district: data.applicantAddress?.district || '',
        pinCode: data.applicantAddress?.pinCode || '',
      },
      premisesAddress: {
        ...data.premisesAddress,
        doorNo: data.premisesAddress?.doorNo || '',
        location: data.premisesAddress?.location || '',
        vtc: data.premisesAddress?.vtc || '',
        mmc: data.premisesAddress?.mmc || '',
        district: data.premisesAddress?.district || '',
        subDivision: data.premisesAddress?.subDivision || '',
        pinCode: data.premisesAddress?.pinCode || '',
      },
      firmName: data?.firmName ?? '',
      isNewComer: data.isNewComer,
      order1985: data.order1985,
      storageAddress: data.storageAddress,

    };

    nextStep(applicationData as FertilizersManufacturingFLicenseFormData);
    console.log('step one data', JSON.stringify(applicationData));
  };
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'storageAddress',
  });
  const handleValidation = (errors: unknown) => {
    console.log('errors for step one', JSON.stringify(errors));
  };
  const handlePrevious = () => {
    prevStep();
  };
  const isAddressValid = (index: number): boolean => {
    const person = getValues(`storageAddress.${index}`);
    if (!person) return false;

    return (
      !!person.doorNo &&
      !!person.location?.trim() &&
      !!person.vtc?.trim() &&
      !!person.mmc?.trim() &&
      !!person.district?.trim() &&
      !!person.subDivision?.trim() &&
      person.pinCode?.trim()?.length === 6
    );
  };


  return (
    <View style={styles.formContainer}>
      <View style={styles.textContainer}>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>{Messages.DisplayMessages.applicant_details}</Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
        <OLMSButton
          title={Messages.DisplayMessages.view_check_list}
          onPress={openCheckList}
          buttonSizeStyle={styles.buttonSize}
          buttonStyle={styles.buttonText}
        />
      </View>
      <View style={styles.topMargin}>
        <OLMSInputField
          label={Messages.DisplayMessages.full_name_of_applicant}
          control={control}
          name={'applicantDetails.fullName'}
          errorMessage={errors.applicantDetails?.fullName?.message}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.fathers_name}
          control={control}
          name="applicantDetails.fatherName"
          errorMessage={errors.applicantDetails?.fatherName?.message}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.age_of_applicant}
          keyboardType="numeric"
          control={control}
          name="applicantDetails.age"
          errorMessage={errors.applicantDetails?.age?.message}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.mobile_number}
          keyboardType="numeric"
          maxlength={10}
          control={control}
          name="applicantDetails.mobileNumber"
          errorMessage={errors.applicantDetails?.mobileNumber?.message}
        />
        <OLMSInputField
          label={'Alternate Mobile Number'}
          keyboardType="numeric"
          maxlength={10}
          control={control}
          name="applicantDetails.alternateMobileNumber"
          errorMessage={errors.applicantDetails?.alternateMobileNumber?.message}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.email_id}
          control={control}
          name="applicantDetails.emailID"
          errorMessage={errors.applicantDetails?.emailID?.message}
        />
        {/* <OLMSInputField
          label={Messages.DisplayMessages.aadhar_no}
          keyboardType="numeric"
          maxlength={12}
          control={control}
          name="applicantDetails.aadharNumber"
          errorMessage={errors.applicantDetails?.aadharNumber?.message}
        /> */}
        <AadhaarInputField
          label={Messages.DisplayMessages.aadhar_no}
          control={control}
          name="applicantDetails.aadharNumber"
          errorMessage={errors.applicantDetails?.aadharNumber?.message}
          editable={true}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.pan_no_optional}
          maxlength={10}
          control={control}
          name="applicantDetails.panNumber"
          errorMessage={errors.applicantDetails?.panNumber?.message}
        />
        <OLMSInputField
          label={Messages.DisplayMessages.gst_no_optional}
          control={control}
          name="applicantDetails.gstNumber"
          maxlength={15}
          errorMessage={errors.applicantDetails?.gstNumber?.message}
        />
         <OLMSInputField
          label={Messages.DisplayMessages.designation_of_applicant}
          control={control}
          name="applicantDetails.designation"
          errorMessage={errors.applicantDetails?.designation?.message}
        />
      </View>
      <OlmsFileUploader
        title="Upload Applicant Photo"
        subTitle="passport size photo is preferrable"
        description="Supported formats: .jpeg, .jpg, .png"
        control={control}
        name="applicantDetails.photo"
        errorMessage={errors.applicantDetails?.photo?.message}
        label="photo"
        id={fertilizersApplication?.id || ''}
        onRemove={(url) => handleImageDelete(url, 'photo')}
        isFertilizers={true}
      />
      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>{'Address of Applicant'}</Text>
        <Text style={styles.requiredIcon}>*</Text>
      </View>
      <OLMSAddressField
        control={control}
        namePrefix="applicantAddress"
        errors={errors.applicantAddress}
        setValue={setValue}
        onAddressSelect={(data) => {
          setValue(`applicantAddress.coordinates`, data?.coordinates);
          trigger(`applicantAddress.coordinates`);
        }}
        isGeo={true}
      />
      <View style={styles.headingTextContainer}>
        <View style={styles.textView}>
          <Text style={styles.text}>
            Does the applicant possess the qualification prescribed by the state government under
            sub-clause (1) of clause 14 of the Fertiliser (control) order 1985?
          </Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
        <OLMSRadioGroup
          control={control}
          name="order1985"
          errorMessage={errors?.order1985?.message}
          falseLabelText="No"
          trueLabelText="Yes"
        />
      </View>
      <View style={styles.headingTextContainer}>
        <View style={styles.textView}>
          <Text style={styles.text}>Is the applicant a new comer?</Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
        <OLMSRadioGroup
          control={control}
          name="isNewComer"
          errorMessage={errors?.isNewComer?.message}
          falseLabelText="No"
          trueLabelText="Yes"
        />
      </View>
      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>
          {Messages.DisplayMessages.name_of_manufacturing_unit}
        </Text>
        <Text style={styles.requiredIcon}>*</Text>
      </View>
      <OLMSInputField
        label={'Firm name'}
        control={control}
        name="firmName"
        errorMessage={errors.firmName?.message}
        disabled={isLegacy}
      />

      <View style={styles.textView}>
        <Text style={styles.text}>
          The situation of the applicant’s premises where physical/granulated/special mixture of
          Fertilizers/organic fertilisers/bio fertilisers will be prepared
        </Text>
        <Text style={styles.requiredIcon}>*</Text>
      </View>
      <OLMSAddressField
        control={control}
        namePrefix="premisesAddress"
        errors={errors.premisesAddress}
        setValue={setValue}
        isState={false}
        onAddressSelect={(data) => {
          setValue(`premisesAddress.coordinates`, data?.coordinates);
          trigger(`premisesAddress.coordinates`);
        }}
        isGeo={true}
        isLegacy={isLegacy}
        isDisable={isLegacy ? true : false}
      />
      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>{'Address of Storage'}</Text>
        <Text style={styles.requiredIcon}>*</Text>
      </View>
      {fields.map((field, index) => (
        <View key={field.id} style={styles.insideAddress}>
          <View style={styles.removeContainer}>
            <Text style={styles.cardHeader}>Storage address {index + 1}</Text>
            {fields.length > 1 && (
              <TouchableOpacity onPress={() => remove(index)} style={styles.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                />
              </TouchableOpacity>
            )}
          </View>
          <OLMSAddressField
            control={control}
            namePrefix={`storageAddress.${index}`}
            errors={errors.storageAddress?.[index]}
            isDisable={false}
            onAddressSelect={(data) => {
              setValue(`storageAddress.${index}.coordinates`, data?.coordinates);
              trigger(`storageAddress.${index}.coordinates`);
            }}
            isGeo={true}
          />
          {index === fields.length - 1 && (
            <View style={styles.buttonContainer}>
              <OLMSButton
                title={'+ Add Storage'}
                onPress={() =>
                  append({
                    doorNo: '',
                    location: '',
                    vtc: '',
                    mmc: '',
                    district: '',
                    pinCode: '',
                  })
                }
                // disabled={false}
                buttonSizeStyle={styles.nextButtonSize}
                buttonStyle={styles.nextButtonText}
                disabled={!isAddressValid(fields.length - 1)}
              />
            </View>
          )}
        </View>
      ))}
      <ChecklistModal
        onClose={() => setChecklistVisible(false)}
        visible={checklistVisible}
        licenseType={licenseType || LicenseType.FERTILIZER_MANUFACTURING}
     
      />
      <View style={styles.buttonContainer}>
        <OLMSFButton
          title={'Next'}
          onPress={handleSubmit(handleStepOne, handleValidation)}
          disabled={false}
          buttonSizeStyle={styles.nextButtonSize1}
          buttonStyle={styles.nextButtonText}
          isValid={isValid}
        />
      </View>
    </View>
  );
};
export default StepOne;

const styles = StyleSheet.create({
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
  },
  section: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    marginBottom: 10,
  },
  sectionTitle: {
    fontWeight: 700,
    fontSize: theme.fontSizes.olms_medium,
  },
  sectionData: {
    fontSize: theme.fontSizes.olms_medium,
    marginTop: 5,
  },
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
  },
  textContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10
  },
  topMargin: {
    marginTop: 10,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  buttonSize: {
    width: Platform.OS === 'android' ? 150 : 120,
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
  radioButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 5,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    width: '40%',
  },
  selectedRadio: {
    borderColor: theme.colors.olms_primary_dark_cyan,
    backgroundColor: theme.colors.olms_off_white,
  },
  unselectedRadio: {
    borderColor: theme.colors.olms_primary_black,
    backgroundColor: theme.colors.olms_primary_white,
  },
  selectedRadioCircle: {
    borderColor: theme.colors.olms_primary_dark_cyan,
  },
  unSelectedRadioCircle: {
    borderColor: theme.colors.olms_primary_black,
  },
  selectedRadioText: {
    color: theme.colors.olms_primary_dark_cyan,
  },
  unSelectedRadioText: {
    color: theme.colors.olms_primary_black,
  },
  radioCircle: {
    width: 15,
    height: 15,
    borderRadius: 10,
    borderWidth: 2,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerCircle: {
    width: 8,
    height: 8,
    borderRadius: 6,
    backgroundColor: theme.colors.olms_primary_dark_cyan,
  },
  radioText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  text: {
    fontSize: 15,
    fontWeight: 'bold',
    lineHeight: 20,
    gap: 5,
  },
  headingTextContainer: {
    flexDirection: 'column',
    marginBottom: 10,
    marginTop: 20,
  },
  nextButtonSize: {
    justifyContent: 'center',
    width: Platform.OS === 'android' ? 110 : 130,

  },
  nextButtonSize1: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  nextButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  insideAddress: {
    backgroundColor: theme.colors.olms_white_smoke,
    borderRadius: 10,
    padding: 10,
    width: '100%',
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    marginTop: 10,
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeIcon: { flexDirection: 'row-reverse' },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    opacity: 1,
    marginTop: 5,
  },
  addButton: {
    width: '30%',
    height: Platform.OS === 'android' ? 50 : 70,
    backgroundColor: theme.colors.olms_success_green,
    fontSize: theme.fontSizes.olms_normal,
    marginRight: Platform.OS === 'android' ? 0 : 100,
  },
  buttonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
    marginTop: 10,
    marginBottom: 10
  },
  prevButtonSize: {
    width: Platform.OS === 'android' ? 150 : 120,
    height: Platform.OS === 'android' ? 40 : 60,
  },
  preButtonText: {
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
  },
});
