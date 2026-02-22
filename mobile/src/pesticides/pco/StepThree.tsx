import React from 'react';
import { useEffect, useState } from 'react';
import { PesticidesFumigationApplication } from '../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationApplication';
import { PesticidesFumigationFormData } from '../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationFormData';
import { dateValidation, nameValidation } from '../../../shared/validation/validation-schema';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Messages } from '../../../shared/utilities/messages';
import { theme } from '../../theme/core';
import OLMSInputField from '../../shared/components/OLMSInputField';
import OlmsPdfuploading from '../../shared/components/OLMSPdfUploading';
import OLMSButton from '../../shared/components/OLMSButton';
import { usePreview } from '../../composable/Pdf';
import { Document } from '../../../shared/interfaces/document/document.interface';
import OLMSDatePicker from '../../shared/components/OLMSDatePicker';
import OLMSSelectField from '../../shared/components/OLMSSelectField';
import { Controller } from 'react-hook-form';
import { PesticideCategory } from '../../../shared/interfaces/pesticides/Fumigation/InsecticideDetails';

interface Step {
  nextStep: (data: Partial<PesticidesFumigationFormData>) => void;
  prevStep: () => void;
  pesticidesData: PesticidesFumigationApplication;
}

const StepThree: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const insecticideDetails = pesticidesData?.formData?.insecticideDetails ?? {};
  const restrictedInsecticidePosssession =
    pesticidesData?.formData?.restrictedInsecticidePosssession ?? {};
  const safteyEpquipmemtDoc = pesticidesData?.formData?.safteyEpquipmemtDoc ?? ({} as Document);

  const DocumentSchemaMobile = z.object({
    id: z.string().optional(),
    name: z.string(),
    url: z.string().optional(),
    base64Url: z.string().optional(),
    label: z.string().optional(),
    type: z
      .string()
      .refine((type) => type === 'application/pdf', {
        message: 'Only PDF files are allowed',
      })
      .optional(),
  });

  // Zod validation for CIBNumber - accepts all special characters except @, =, and, *
  const cibNumberValidation = (fieldName: string) =>
    z
      .string()
      .min(1, `${fieldName} is required`)
      .refine(
        (value) => {
          // Check if the value contains any of the restricted characters
          const restrictedChars = ['@', '=', 'and', '*'];
          return !restrictedChars.some((char) => value.includes(char));
        },
        {
          message: `${fieldName} cannot contain @, =, and, or * characters`,
        }
      );
  const insecticideSchema = z.object({
    nameOfInsecticide: nameValidation(' Insecticide name '),
    nameOfManufacturer: nameValidation(' Manufacturer name '),
    CIBNumber: cibNumberValidation('CIB Number'),
    principalCertificateNumber: nameValidation(' Principal certificate number'),
    dateOfIssue: dateValidation('Date of issue'),
    dateOfValidity: dateValidation('Date of validity'),
    uploadDoc: z
      .custom<z.infer<typeof DocumentSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message: 'Copy of the principal certifictes docuemnt is required',
      }),
  });

  const restrictedInsecticidePosssessionSchema = z.object({
    IsrestrictedInsecticides: z.boolean().optional().default(false),
    quantityOfRestrictedInsecticide: nameValidation('Quantity of restricted insecticide'),
    copyOfStatementInsecticides: z
      .custom<z.infer<typeof DocumentSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message:
          'Copy of the Upload the Copy of Statement on essential fumigation/safety equipments, inspection and sampling kits for restricted insecticides docuemnt is required',
      }),
  });

  const insecticideDetailsSchema = z
    .object({
      pesticideCategory: z.nativeEnum(PesticideCategory, {
        required_error: 'Pesticide Category is required',
      }),
      insecticideMethylBromide: insecticideSchema.optional(),
      insecticideAluminumPhosphine: insecticideSchema.optional(),
    })
    .refine(
      (data) => {
        if (
          data.pesticideCategory === PesticideCategory.METHYL_BROMIDE ||
          data.pesticideCategory === PesticideCategory.BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE
        ) {
          return !!data.insecticideMethylBromide;
        }
        if (
          data.pesticideCategory === PesticideCategory.ALUMINIUM_PHOSPHINE ||
          data.pesticideCategory === PesticideCategory.BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE
        ) {
          return !!data.insecticideAluminumPhosphine;
        }
        return true;
      },
      {
        message: 'Required details are missing for the selected pesticide category',
        path: ['insecticideDetails'],
      },
    );

  const stepFourValidation = z.object({
    insecticideDetails: insecticideDetailsSchema,
    restrictedInsecticidePosssession: restrictedInsecticidePosssessionSchema,
    safteyEpquipmemtDoc: z
      .custom<z.infer<typeof DocumentSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message:
          'Copy of the Upload the Copy of Statement on essential fumigation/safety equipments, inspection and sampling kits for restricted insecticides docuemnt is required',
      }),
  });

  const {
    control,
    handleSubmit,
    getValues,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(stepFourValidation),
    mode: 'all',
    defaultValues: {
      insecticideDetails: {
        pesticideCategory: insecticideDetails?.pesticideCategory || undefined,
        insecticideMethylBromide: {
          nameOfInsecticide: insecticideDetails?.insecticideMethylBromide?.nameOfInsecticide || '',
          nameOfManufacturer:
            insecticideDetails?.insecticideMethylBromide?.nameOfManufacturer || '',
          CIBNumber: insecticideDetails?.insecticideMethylBromide?.CIBNumber || '',
          principalCertificateNumber:
            insecticideDetails?.insecticideMethylBromide?.principalCertificateNumber || '',
          dateOfIssue: insecticideDetails?.insecticideMethylBromide?.dateOfIssue || undefined,
          dateOfValidity: insecticideDetails?.insecticideMethylBromide?.dateOfValidity || undefined,
          uploadDoc: insecticideDetails?.insecticideMethylBromide?.uploadDoc || ({} as Document),
        },
        // ],
        insecticideAluminumPhosphine: {
          nameOfInsecticide:
            insecticideDetails?.insecticideAluminumPhosphine?.nameOfInsecticide || '',
          nameOfManufacturer:
            insecticideDetails?.insecticideAluminumPhosphine?.nameOfManufacturer || '',
          CIBNumber: insecticideDetails?.insecticideAluminumPhosphine?.CIBNumber || '',
          principalCertificateNumber:
            insecticideDetails?.insecticideAluminumPhosphine?.principalCertificateNumber || '',
          dateOfIssue: insecticideDetails?.insecticideAluminumPhosphine?.dateOfIssue || undefined,
          dateOfValidity:
            insecticideDetails?.insecticideAluminumPhosphine?.dateOfValidity || undefined,
          uploadDoc:
            insecticideDetails?.insecticideAluminumPhosphine?.uploadDoc || ({} as Document),
        },
      },
      restrictedInsecticidePosssession: {
        IsrestrictedInsecticides:
          restrictedInsecticidePosssession?.IsrestrictedInsecticides || false,
        quantityOfRestrictedInsecticide:
          restrictedInsecticidePosssession?.quantityOfRestrictedInsecticide || '',
        copyOfStatementInsecticides:
          restrictedInsecticidePosssession?.copyOfStatementInsecticides || ({} as Document),
      },
      safteyEpquipmemtDoc: safteyEpquipmemtDoc || ({} as Document),
    },
  });

  useEffect(() => {
    const defaultValues = {
      insecticideDetails: insecticideDetails,
      restrictedInsecticidePosssession: restrictedInsecticidePosssession,
      safteyEpquipmemtDoc: safteyEpquipmemtDoc,
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [insecticideDetails, reset, control._defaultValues]);

  const handleStepFour = (data: Partial<PesticidesFumigationFormData>) => {
    const updatedData: Partial<PesticidesFumigationFormData> = {
      ...data,
      insecticideDetails: {
        ...data.insecticideDetails,
        pesticideCategory:
          data.insecticideDetails?.pesticideCategory || PesticideCategory.METHYL_BROMIDE,
      },
    };

    //console.log('Step Three Data:', JSON.stringify(updatedData));
    nextStep(updatedData);
  };

  const handleStepFourPrevious = () => {
    prevStep();
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', JSON.stringify(errors));
  };

  const pesticideCategoryData = [
    { label: 'Methyl Bromide', value: PesticideCategory.METHYL_BROMIDE },
    { label: 'Aluminum Phosphide', value: PesticideCategory.ALUMINIUM_PHOSPHINE },
    {
      label: 'Both Methyl Bromide & Aluminum Phosphide',
      value: PesticideCategory.BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE,
    },
  ];

  const pesticideCategory = watch('insecticideDetails.pesticideCategory');
  const renderDynamicFields = () => {
    switch (pesticideCategory) {
      case PesticideCategory.METHYL_BROMIDE:
        return renderMethylBromide();
      case PesticideCategory.ALUMINIUM_PHOSPHINE:
        return renderAluminumPhosphine();
      case PesticideCategory.BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE:
        return (
          <>
            {renderMethylBromide()}
            {renderAluminumPhosphine()}
          </>
        );
      default:
        return null;
    }
  };

  const renderMethylBromide = () => {
    return (
      <View>
        <Text style={styles.cardHeader}>Methyl Bromide</Text>
        <OLMSInputField
          label="Name of the Insecticide Formulation"
          control={control}
          name={`insecticideDetails.insecticideMethylBromide.nameOfInsecticide`}
          errorMessage={
            errors.insecticideDetails?.insecticideMethylBromide?.nameOfInsecticide?.message
          }
        />
        <OLMSInputField
          label="Name of the Manufacturer/Importer"
          control={control}
          name={`insecticideDetails.insecticideMethylBromide.nameOfManufacturer`}
          errorMessage={
            errors.insecticideDetails?.insecticideMethylBromide?.nameOfManufacturer?.message
          }
        />
        <OLMSInputField
          label="CIB & RC Number"
          control={control}
          name={`insecticideDetails.insecticideMethylBromide.CIBNumber`}
          errorMessage={errors.insecticideDetails?.insecticideMethylBromide?.CIBNumber?.message}
        />
        <OLMSInputField
          label="Principal cdertificate number"
          control={control}
          name={`insecticideDetails.insecticideMethylBromide.principalCertificateNumber`}
          errorMessage={
            errors.insecticideDetails?.insecticideMethylBromide?.principalCertificateNumber?.message
          }
        />
        <OLMSDatePicker
          label="Date of Issue"
          name={`insecticideDetails.insecticideMethylBromide.dateOfIssue`}
          control={control}
          errorMessage={errors.insecticideDetails?.insecticideMethylBromide?.dateOfIssue?.message}
        />
        <OLMSDatePicker
          label="Date of validity"
          name={`insecticideDetails.insecticideMethylBromide.dateOfValidity`}
          control={control}
          errorMessage={
            errors.insecticideDetails?.insecticideMethylBromide?.dateOfValidity?.message
          }
        />
        <OlmsPdfuploading
          title="Upload the Copy of the principal certifictes"
          description="Supported formats: .pdf"
          control={control}
          name={`insecticideDetails.insecticideMethylBromide.uploadDoc`}
          errorMessage={errors.insecticideDetails?.insecticideMethylBromide?.uploadDoc?.message}
          label="chemistQualified"
          application={pesticidesData}
        />
      </View>
    );
  };

  const renderAluminumPhosphine = () => {
    return (
      <View style={styles.cardPadding}>
        <Text style={styles.cardHeader}>Aluminium Phospide</Text>
        <OLMSInputField
          label="Name of the Insecticide Formulation"
          control={control}
          name={`insecticideDetails.insecticideAluminumPhosphine.nameOfInsecticide`}
          errorMessage={
            errors.insecticideDetails?.insecticideAluminumPhosphine?.nameOfInsecticide?.message
          }
        />
        <OLMSInputField
          label="Name of the Manufacturer/Importer"
          control={control}
          name={`insecticideDetails.insecticideAluminumPhosphine.nameOfManufacturer`}
          errorMessage={
            errors.insecticideDetails?.insecticideAluminumPhosphine?.nameOfManufacturer?.message
          }
        />
        <OLMSInputField
          label="CIB & RC Number"
          control={control}
          name={`insecticideDetails.insecticideAluminumPhosphine.CIBNumber`}
          errorMessage={errors.insecticideDetails?.insecticideAluminumPhosphine?.CIBNumber?.message}
        />
        <OLMSInputField
          label="Principal cdertificate number"
          control={control}
          name={`insecticideDetails.insecticideAluminumPhosphine.principalCertificateNumber`}
          errorMessage={
            errors.insecticideDetails?.insecticideAluminumPhosphine?.principalCertificateNumber
              ?.message
          }
        />
        <OLMSDatePicker
          label="Date of Issue"
          name={`insecticideDetails.insecticideAluminumPhosphine.dateOfIssue`}
          control={control}
          errorMessage={
            errors.insecticideDetails?.insecticideAluminumPhosphine?.dateOfIssue?.message
          }
          allowFutureDates={false}
        />
        <OLMSDatePicker
          label="Date of validity"
          name={`insecticideDetails.insecticideAluminumPhosphine.dateOfValidity`}
          control={control}
          errorMessage={
            errors.insecticideDetails?.insecticideAluminumPhosphine?.dateOfValidity?.message
          }
          allowPastDates={false}

        />
        <OlmsPdfuploading
          title="Upload the Copy of the principal certifictes"
          description="Supported formats: .pdf"
          control={control}
          name={`insecticideDetails.insecticideAluminumPhosphine.uploadDoc`}
          errorMessage={errors.insecticideDetails?.insecticideAluminumPhosphine?.uploadDoc?.message}
          label="chemistQualified"
          application={pesticidesData}
        />
      </View>
    );
  };

  return (
    <View style={styles.formContainer}>
      <View style={styles.textContainer}>
        <View style={styles.textView}>
          <Text style={styles.fieldsheader}>
            Insecticide(s) details in case of license to fumigation{' '}
          </Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
      </View>
      <OLMSSelectField
        label="Choose the Pesticide Category"
        data={pesticideCategoryData}
        control={control}
        name="insecticideDetails.pesticideCategory"
        errorMessage={errors?.insecticideDetails?.pesticideCategory?.message}
      />
      <View style={styles.renderItems}></View>
      {renderDynamicFields()}
      <Text style={styles.qDescription}>
        Whether any quantity of restricted insecticide in possession as on the date of application?
        *
      </Text>
      <Controller
        control={control}
        name={`restrictedInsecticidePosssession.IsrestrictedInsecticides`}
        render={({ field: { onChange, value } }) => (
          <View style={styles.radioButtonContainer}>
            <TouchableOpacity
              style={[
                styles.radioButton,
                value === false ? styles.selectedRadio : styles.unselectedRadio,
              ]}
              onPress={() => onChange(false)}>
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
              onPress={() => onChange(true)}>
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
      <OLMSInputField
        label="Quantity of resticted insceticides in possessions"
        control={control}
        name="restrictedInsecticidePosssession.quantityOfRestrictedInsecticide"
        errorMessage={
          errors?.restrictedInsecticidePosssession?.quantityOfRestrictedInsecticide?.message
        }
      />
      <OlmsPdfuploading
        title="Upload the Copy of Statement showing existing stock particulars of insecticides used for Pest Control Operations"
        description="Supported formats: .pdf"
        control={control}
        name="restrictedInsecticidePosssession.copyOfStatementInsecticides"
        errorMessage={
          errors?.restrictedInsecticidePosssession?.copyOfStatementInsecticides?.message
        }
        label="copyOfStatementInsecticides"
        application={pesticidesData}
      />

      <Text style={styles.qDescription}>
        Details of the safety equipment, antidotes and all other essential facilities
      </Text>
      <OlmsPdfuploading
        title="Upload the Copy of Statement on essential fumigation/safety equipments, inspection and sampling kits for restricted insecticides"
        description="Supported formats: .pdf"
        control={control}
        name="safteyEpquipmemtDoc"
        errorMessage={errors?.safteyEpquipmemtDoc?.message}
        label="safteyEpquipmemtDoc"
        application={pesticidesData}
      />
      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handleStepFourPrevious}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(handleStepFour, handleValidation)}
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
  qDescription: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    marginTop: 10,
  },
  renderItems: {
    paddingBottom: 20,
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
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_large,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    opacity: 1,
    fontWeight: 'bold',
  },
  chemistCard: {
    backgroundColor: theme.colors.olms_light_gray_3,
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
  closeIcon: {
    flexDirection: 'row-reverse',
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
  addButtonContainer: {
    marginTop: 10,
    alignSelf: 'flex-end',
  },
  previewButton: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  addButton: {
    width: 170,
  },
  cardPadding: {
    marginTop: 20,
  },
  radioButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginVertical: 20,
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
});
