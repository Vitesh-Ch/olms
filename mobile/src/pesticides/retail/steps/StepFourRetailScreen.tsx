import React, { useEffect } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Messages } from '../../../../shared/utilities/messages';
import { InsecticideFormData } from '../../../../shared/interfaces/pesticides/insecticide/insecticideFormData.interface';
import {
  addressValidation,
  booleanValidation,
  ImageSchemaMobile,
} from '../../../../shared/validation/validation-schema';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSRadioGroup from '../../../shared/components/OLMSRadioGroup';
import { theme } from '../../../theme/core';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import { InsecticideApplication } from '../../../../shared/interfaces/pesticides/insecticide/insecticideApplication.interface';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { IdType } from '../../../../shared/utilities/enum/idType';
import OlmsFileUploader from '../../../shared/components/OLMSFileUploader';
import { useSeeds } from '../../../composable/seeds';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';

interface Step {
  nextStep: (data: Partial<InsecticideFormData>) => void;
  prevStep: () => void;
  pesticidesData: InsecticideApplication;
}

const StepFourScreen: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const salePointAddress = pesticidesData?.formData?.salePointAddress ?? {};
  const godownAddress = pesticidesData?.formData?.godownAddress ?? [];

  const insecticideSalepointDetailsSchema = z.object({
    address: addressValidation(true ,true, false, true, false, true),
    salePointType: z.nativeEnum(IdType, {
      errorMap: () => ({ message: 'Sale Point Type is required' }),
    }),
    photo: z
      .custom<z.infer<typeof ImageSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message: 'Photo is required',
      }),
  });

  const screenFourValidation = z.object({
    salePointAddress: insecticideSalepointDetailsSchema,
    godownAddress: z.array(
      z.object({
        address: addressValidation(true ,true, false, true, false, true),
        isAddressInResidentialArea: booleanValidation('Need to choose Yes/No'),
        isFoodArticalsStored: booleanValidation('Need to choose Yes/No'),
        goDownType: z.nativeEnum(IdType, {
          errorMap: () => ({ message: 'Go Down Type is required' }),
        }),
        salePointPhoto: z
          .custom<z.infer<typeof ImageSchemaMobile>>()
          .refine((value) => value?.name && value.name.trim().length > 0, {
            message: 'Photo is required',
          }),
      }),
    ),
  });

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();

  interface FileDocument {
    id: string;
    url: string;
    name: string;
  }

  // use that everywhere instead of `Document`
  const emptyDocument: FileDocument = {
    id: '',
    url: '',
    name: '',
  };

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
    getValues,
    setValue,
    trigger,
  } = useForm<Partial<InsecticideFormData>>({
    resolver: zodResolver(screenFourValidation),
    mode: 'all',
    defaultValues: {
      salePointAddress: {
        address: {
          doorNo: salePointAddress?.address?.doorNo || '',
          location: salePointAddress?.address?.location || '',
          district: salePointAddress?.address?.district || '',
          subDivision: salePointAddress?.address?.subDivision || '',
          mmc: salePointAddress?.address?.mmc || '',
          vtc: salePointAddress?.address?.vtc || '',
          pinCode: salePointAddress?.address?.pinCode || '',
          coordinates: salePointAddress?.address?.coordinates || '',
        },
        salePointType: salePointAddress?.salePointType,
        photo: salePointAddress?.photo || emptyDocument,
      },
      godownAddress:
        godownAddress?.length > 0
          ? godownAddress
          : [
              {
                address: {
                  doorNo: '',
                  location: '',
                  district: '',
                  subDivision: '',
                  mmc: '',
                  vtc: '',
                  pinCode: '',
                },
                isAddressInResidentialArea: undefined,
                isFoodArticalsStored: undefined,
                salePointPhoto: emptyDocument,
                goDownType: undefined,
              },
            ],
    },
  });

  useEffect(() => {
    const defaultValues = {};
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [control, reset]);

  const {
    fields: goFields,
    append: goAppend,
    remove: goRemove,
  } = useFieldArray({
    control,
    name: 'godownAddress',
  });

  const idTypeData = [
    { label: 'Own', value: IdType.OWN },
    { label: 'Lease', value: IdType.LEASE },
  ];

  const handleNext = (data: Partial<InsecticideFormData>) => {
    nextStep(data);
  };
  const handlePrevious = () => {
    prevStep();
  };
  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  const handleImageDelete = (url: string, label: string) => {
    if (!url || !pesticidesData?.id) return;
    showLoading();
    try {
      const id = pesticidesData?.id;
      const application: any = {
        ...pesticidesData,
        formData: {
          ...pesticidesData.formData,
          applicantDetails: {
            ...pesticidesData.formData.applicantDetails,
            [label]: {} as Document,
          },
        },
      };
      deleteUploadFile(url, id, application);
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  const renderGodownAddresses = () => {
    return goFields.map((field, index) => {
      const isLastField = index === goFields.length - 1;
      const photoObj = getValues(`godownAddress.${index}.salePointPhoto`) as
        | typeof emptyDocument
        | undefined;
      const hasPhoto = !!photoObj?.name;
      const isLastFieldValid = isLastField
        ? !!(
            getValues(`godownAddress.${index}.address.doorNo`) &&
            getValues(`godownAddress.${index}.address.location`) &&
            getValues(`godownAddress.${index}.address.district`) &&
            getValues(`godownAddress.${index}.address.subDivision`) &&
            getValues(`godownAddress.${index}.address.mmc`) &&
            getValues(`godownAddress.${index}.address.vtc`) &&
            getValues(`godownAddress.${index}.address.pinCode`) &&
            getValues(`godownAddress.${index}.address.coordinates`) &&
            getValues(`godownAddress.${index}.isAddressInResidentialArea`) !== undefined &&
            getValues(`godownAddress.${index}.isFoodArticalsStored`) !== undefined &&
            getValues(`godownAddress.${index}.goDownType`) &&
            hasPhoto
          )
        : true;
      return (
        <View key={field.id} style={styles.addressBox}>
          <View style={styles.removeContainer}>
            <Text style={styles.cardHeader}>Godown Address {index + 1}</Text>
            {index > 0 && (
              <View style={styles.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this Godown Address Details ${index + 1}?`,
                      () => goRemove(index),
                    )
                  }
                />
              </View>
            )}
          </View>
          <View style={styles.section}>
            <OLMSSelectField
              label="Go down Type"
              data={idTypeData}
              control={control}
              name={`godownAddress.${index}.goDownType`}
              errorMessage={errors?.godownAddress?.[index]?.goDownType?.message}
            />
          </View>
          <OLMSAddressField
            control={control}
            namePrefix={`godownAddress.${index}.address`}
            errors={errors.godownAddress?.[index]?.address}
            onAddressSelect={(data) => {
              setValue(`godownAddress.${index}.address.coordinates`, data?.coordinates);
              trigger(`godownAddress.${index}.address.coordinates`);
            }}
            isGeo={true}
          />
          <View style={styles.bottomTextContainer}>
            <Text style={styles.questionText}>
              Whether any of above premises is situated in residential area
              <Text style={styles.requiredIcon}> *</Text>
            </Text>
          </View>
          <OLMSRadioGroup
            control={control}
            name={`godownAddress.${index}.isAddressInResidentialArea`}
            trueLabelText="Yes"
            falseLabelText="No"
          />
          <View style={styles.bottomTextContainer}>
            <Text style={styles.questionText}>
              Whether food articles are also stored in any of the above premises
              <Text style={styles.requiredIcon}> *</Text>
            </Text>
          </View>
          <OLMSRadioGroup
            control={control}
            name={`godownAddress.${index}.isFoodArticalsStored`}
            trueLabelText="Yes"
            falseLabelText="No"
          />
          <OlmsFileUploader
            title="Upload Godown Photo"
            subTitle="Passport size photo is preferable"
            description="Supported formats: .jpeg, .jpg, .png"
            control={control}
            name={`godownAddress.${index}.salePointPhoto`}
            errorMessage={errors.godownAddress?.[index]?.salePointPhoto?.message}
            label="photo"
            id={pesticidesData?.id || ''}
            onRemove={(url) => handleImageDelete(url, 'photo')}
          />
          {index === goFields.length - 1 && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add address"
                onPress={() =>
                  goAppend({
                    address: {
                      doorNo: '',
                      location: '',
                      district: '',
                      subDivision: '',
                      mmc: '',
                      vtc: '',
                      pinCode: '',
                      coordinates: '',
                    },
                    isAddressInResidentialArea: undefined,
                    isFoodArticalsStored: undefined,
                    goDownType: undefined,
                    salePointPhoto: emptyDocument,
                  })
                }
                disabled={!isLastFieldValid}
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
              />
            </View>
          )}
        </View>
      );
    });
  };
  return (
    <View style={styles.formContainer}>
      <View style={styles.saleTextContainer}>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>Sale Point address </Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
      </View>
      <View style={styles.section}>
        <OLMSSelectField
          label="Sale Point Type"
          data={idTypeData}
          control={control}
          name="salePointAddress.salePointType"
          errorMessage={errors?.salePointAddress?.salePointType?.message}
        />
      </View>
      <OLMSAddressField
        control={control}
        namePrefix="salePointAddress.address"
        errors={errors.salePointAddress?.address}
        onAddressSelect={(data) => {
          setValue('salePointAddress.address.coordinates', data?.coordinates);
          trigger('salePointAddress.address.coordinates');
        }}
        isGeo={true}
      />
      <OlmsFileUploader
        title="Upload Sale Point Photo"
        subTitle="Passport size photo is preferable"
        description="Supported formats: .jpeg, .jpg, .png"
        control={control}
        name="salePointAddress.photo"
        errorMessage={errors.salePointAddress?.photo?.message}
        label="photo"
        id={pesticidesData?.id || ''}
        onRemove={(url) => handleImageDelete(url, 'photo')}
      />
      <View style={styles.textContainer}>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>Godown Address(es) </Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
      </View>
      {renderGodownAddresses()}
      {/* <View style={styles.buttonContainer}>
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
                    onPress={handleSubmit(handleNext, handleValidation)}
                    rightIcon="chevron-forward"
                    buttonSizeStyle={styles.nextButtonSize}
                    buttonStyle={styles.previewButton}
                />
            </View> */}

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
          onPress={handleSubmit(handleNext, handleValidation)}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.previewButton}
        />
      </View>
    </View>
  );
};

export default StepFourScreen;

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
  },
  addressBox: {
    marginTop: 10,
    backgroundColor: theme.colors.olms_primary_white,
    padding: 15,
    borderColor: theme.colors.olms_light_gray_2,
    borderWidth: 1,
    borderRadius: 5,
  },
  insecticideContainer: {
    marginTop: 10,
    backgroundColor: theme.colors.olms_primary_white,
    padding: 15,
    borderColor: theme.colors.olms_light_gray_2,
    borderWidth: 1,
    borderRadius: 5,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 20,
  },
  addButtonContainer: {
    marginTop: 10,
    alignSelf: 'flex-end',
  },
  addButton: {
    width: 170,
  },
  nextButtonSize: {
    width: Platform.OS === 'android' ? 110 : 130,
  },
  buttonText: {
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
  },
  previewButton: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  sectionDescription: {
    fontSize: theme.fontSizes.olms_x_small,
    marginVertical: 5,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
  },
  questionText: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
  },
  textContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  saleTextContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    fontSize: theme.fontSizes.olms_normal,
  },
  bottomTextContainer: {
    marginTop: 10,
    marginBottom: 5,
  },
  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
  },
  title: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8, // Adjust as needed
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  section: {
    marginBottom: -8,
  },
});
