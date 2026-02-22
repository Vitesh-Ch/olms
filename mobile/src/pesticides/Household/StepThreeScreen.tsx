import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useForm, useFieldArray, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import OLMSButton from '../../shared/components/OLMSButton';
import OLMSInputField from '../../shared/components/OLMSInputField';
import OLMSAddressField from '../../shared/components/OLMSAddressField';
import { theme } from '../../theme/core';
import OlmsPdfuploading from '../../shared/components/OLMSPdfUploading';
import {
  addressValidation,
  ageValidation,
  EncryptedAadhaarValidation,
  mobileNumberValidation,
  nameValidation,
} from '../../../shared/validation/validation-schema';
import { NonFumigationApplication } from '../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface';
import { NonFumigationFormData } from '../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { confirmDelete } from '../../shared/utilities/confirm-delete';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OlmsFileUploader from '../../shared/components/OLMSFileUploader';
import upload from '../../shared/assets/upload.png';
import { DocumentSchemaMobile } from '../../../shared/validation/schemas';
import { useSeeds } from '../../composable/seeds';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { Document } from '../../../shared/interfaces/document/document.interface';
import { decryptAadhaar, encryptAadhaar } from '../../../shared/utilities/crypto/aadhaarCryptoUtils';
import AadhaarInputField from '../../shared/components/AadhaarInputField';

interface Step {
  nextStep: (data: Partial<NonFumigationFormData>) => void;
  prevStep: () => void;
  formData: NonFumigationApplication;
}

const PremisesLicenseScreen: React.FC<Step> = ({ nextStep, prevStep, formData }) => {
  const addressOfPremises = formData?.formData?.nonFumigationAddressOfPremises ?? {};
  const responsiblePersonObj = formData?.formData?.responsiblePerson ?? {};
  const responsiblePerson = Object.values(responsiblePersonObj);
  const safteyEpquipmemtDoc = formData?.formData?.safteyEpquipmemtDocument ?? null;
  const shopPhoto = formData?.formData?.photoOfShop ?? null;
  const {  deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const decryptedResponsiblePerson = responsiblePerson.map(person => ({
    ...person,
    aadharNumber:
      person.aadharNumber != null && person.aadharNumber !== null
        ? decryptAadhaar(person.aadharNumber)
        : undefined,
  }));
  const responsiblePersonSchema = z.object({
    nameOfPerson: z.string().min(1, 'Name is required'),
    age: ageValidation(),
    designation: nameValidation('Designation is required'),
    mobileNumber: mobileNumberValidation(),
    aadharNumber: EncryptedAadhaarValidation(),
    qualification: z.string().min(1, 'Qualification is required'),
    personPhoto: z
      .custom<z.infer<typeof DocumentSchemaMobile>>()
      .refine((value) => !!value?.name?.trim(), {
        message: 'Photo  is required',
      }),
    reqDocs: z
      .custom<z.infer<typeof DocumentSchemaMobile>>()
      .refine((value) => !!value?.name?.trim(), {
        message: 'Document  is required',
      }),
  });

  const formSchema = z.object({
    nonFumigationAddressOfPremises:addressValidation(false ,true, false, true, false, true),
    photoOfShop: z
      .custom<z.infer<typeof DocumentSchemaMobile>>()
      .refine((value) => !!value?.name?.trim(), {
        message: 'Photo  is required',
      }),
    responsiblePerson: z.array(responsiblePersonSchema),
    safteyEpquipmemtDocument: z
      .custom<z.infer<typeof DocumentSchemaMobile>>()
      .refine((value) => !!value?.name?.trim(), {
        message: 'Document  is required',
      }),
  });

  const _defaultValues: Partial<NonFumigationFormData> = {
    nonFumigationAddressOfPremises: {
      doorNo: addressOfPremises?.doorNo || '',
      location: addressOfPremises?.location || '',
      district: addressOfPremises?.district || '',
      subDivision: addressOfPremises?.subDivision || '',
      mmc: addressOfPremises?.mmc || '',
      vtc: addressOfPremises?.vtc || '',
      pinCode: addressOfPremises?.pinCode || '',
    },
    photoOfShop: shopPhoto || ({} as Document),
    responsiblePerson:
      decryptedResponsiblePerson.length > 0
        ? decryptedResponsiblePerson
        : [
            {
              nameOfPerson: '',
              age: 0,
              mobileNumber: '',
              aadharNumber: '',
              personPhoto: {} as Document,
              designation: '',
              qualification: '',
              reqDocs: {} as Document,
            },
          ],
    safteyEpquipmemtDocument: safteyEpquipmemtDoc || '',
  };

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
    watch,
  } = useForm({
    resolver: zodResolver(formSchema),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
  }, [reset, addressOfPremises, decryptedResponsiblePerson, safteyEpquipmemtDoc, shopPhoto]);
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'responsiblePerson',
  });


  const isLastOperatorComplete = () => {
    const currentOperators = watch('responsiblePerson') || [];
    if (currentOperators.length === 0) return false;
    const lastOperator = currentOperators[currentOperators.length - 1];
    return (
      lastOperator.nameOfPerson.trim() &&
      lastOperator.age &&
      lastOperator.mobileNumber &&
      lastOperator.aadharNumber &&
      lastOperator.personPhoto &&
      lastOperator.designation &&
      lastOperator.qualification &&
      lastOperator.reqDocs
    );
  };

const handleNext = async (data: Partial<NonFumigationFormData>) => {
    // Encrypt Aadhaar numbers for responsible persons before submission
    const encryptedData = {
      ...data,
      responsiblePerson: data.responsiblePerson?.map(person => ({
        ...person,
        aadharNumber: person.aadharNumber ? encryptAadhaar(person.aadharNumber) : '',
      })),
    };
    nextStep(encryptedData);
  };

  const handlePrevious = () => {
    prevStep();
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  const handleImageDelete = (url: string, label: string) => {
    if (!url || !formData?.id) return;
    showLoading();
    try {
      const id = formData?.id;
      const application: any = {
        ...formData,
        formData: {
          ...formData.formData,
          applicantDetails: {
            ...formData.formData.applicantDetails,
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

  const renderResponsiblePersons = () => {
    return fields.map((field, index) => {
      return (
        <View key={field.id} style={styles.responsiblePersonContainer}>
          <View style={styles.rowHeader}>
            <Text style={styles.title}>Person {index + 1}</Text>
            {index > 0 && (
              <View style={styles.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this responsible person ${index + 1}?`,
                      () => remove(index),
                    )
                  }
                />
              </View>
            )}
          </View>

          <OLMSInputField
            label="Name of a person"
            control={control}
            name={`responsiblePerson.${index}.nameOfPerson`}
            errorMessage={errors?.responsiblePerson?.[index]?.nameOfPerson?.message}
          />

          <OLMSInputField
            label="Age"
            control={control}
            name={`responsiblePerson.${index}.age`}
            errorMessage={errors?.responsiblePerson?.[index]?.age?.message}
            keyboardType="numeric"
          />
          <OLMSInputField
            label="Mobile number"
            control={control}
            maxlength={10}
            name={`responsiblePerson.${index}.mobileNumber`}
            errorMessage={errors?.responsiblePerson?.[index]?.mobileNumber?.message}
            keyboardType="numeric"
          />
        
          <AadhaarInputField
            label="Aadhaar number"
            control={control}
            name={`responsiblePerson.${index}.aadharNumber`}
            errorMessage={
              typeof errors.responsiblePerson?.[index]?.aadharNumber === 'object' &&
              errors.responsiblePerson?.[index]?.aadharNumber
                ? (errors.responsiblePerson[index].aadharNumber as { message?: string }).message ?? undefined
                : undefined
            }
            editable={true}
          />
          <OLMSInputField
            label="Designation"
            control={control}
            name={`responsiblePerson.${index}.designation`}
            errorMessage={errors?.responsiblePerson?.[index]?.designation?.message}
          />
          <OLMSInputField
            label="Qualification"
            control={control}
            name={`responsiblePerson.${index}.qualification`}
            errorMessage={errors?.responsiblePerson?.[index]?.qualification?.message}
          />

          <OlmsFileUploader
            imageSource={upload}
            title="Upload Person Photo"
            subTitle="Passport size photo is preferable"
            description="Supported formats: .jpeg, .jpg, .png"
            control={control}
            name={`responsiblePerson.${index}.personPhoto`}
            errorMessage={errors?.responsiblePerson?.[index]?.personPhoto?.message}
            label="photo"
            id={formData?.id || ''}
            onRemove={(url) => handleImageDelete(url, 'photo')}
          />

          <OlmsPdfuploading
            label="reqDocs"
            control={control}
            name={`responsiblePerson.${index}.reqDocs`}
            application={formData}
            title="Upload related documents"
            subTitle="Upload the Copy of Affidavit of the Person Responsible for Day to Day Administration & Legal Matters on NJS on worth of Rs.20/-"
            description="supported formats: .pdf"
            errorMessage={errors?.responsiblePerson?.[index]?.reqDocs?.message}
          />

          {index === fields.length - 1 && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add New"
                onPress={() =>
                  append({
                    nameOfPerson: '',
                    age: 0,
                    designation: '',
                    qualification: '',
                    mobileNumber: '',
                    aadharNumber: '',
                    personPhoto: {} as Document,
                    reqDocs: {} as Document,
                  })
                }
                disabled={!isLastOperatorComplete()}
                buttonSizeStyle={styles.nextButtonSize}
                buttonStyle={styles.buttonText}
              />
            </View>
          )}
        </View>
      );
    });
  };

  return (
    <View style={styles.formContainer}>
      <OLMSAddressField
        control={control}
        namePrefix={'nonFumigationAddressOfPremises'}
        title="Address of the premises for which the license is applied for "
        errors={errors.nonFumigationAddressOfPremises}
      />

      <OlmsFileUploader
        imageSource={upload}
        title="Upload Shop photo"
        subTitle="Passport size photo is preferable"
        description="Supported formats: .jpeg, .jpg, .png"
        control={control}
        name="photoOfShop"
        errorMessage={errors.photoOfShop?.message}
        label="photo"
        id={formData?.id || ''}
        onRemove={(url) => handleImageDelete(url, 'photo')}
      />

      <View style={styles.textContainer}>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>
            Name(s) of the Responsible Person(s) for Day to Day Administration & Legal Matters
            <Text style={styles.requiredIcon}>*</Text>
          </Text>
          
        </View>
      </View>

      {renderResponsiblePersons()}

      <Text style={styles.title}>
        Details of the safety equipment, antidotes and all other essential facilities
        <Text style={styles.requiredIcon}>*</Text>
      </Text>

      <OlmsPdfuploading
        label="safteyEpquipmemtDoc"
        control={control}
        name="safteyEpquipmemtDocument"
        application={formData}
        title="Upload related documents"
        subTitle="Upload the Copy of Statement on essential fumigation/safety equipments, inspection and sampling kits for restricted insecticides"
        description="supported formats: .pdf"
        errorMessage={errors?.safteyEpquipmemtDocument?.message}
      />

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
        <OLMSButton
          title={'Next'}
          onPress={handleSubmit(handleNext, handleValidation)}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.previewButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    padding: 20,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 20,
    marginBottom: 10,
  },
  responsiblePersonContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  addButton: {
    backgroundColor: '#4CAF50',
    marginBottom: 20,
  },

  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 40,
    marginBottom: 40,
  },
  addButtonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
    marginTop: 20,
  },
  removeButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 1,
  },
  previewButton: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  nextButtonSize: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
    marginRight: Platform.OS === 'android' ? 0 : 20,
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
  textContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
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
});

export default PremisesLicenseScreen;
