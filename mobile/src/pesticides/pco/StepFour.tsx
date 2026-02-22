import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { PesticidesFumigationApplication } from '../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationApplication';
import { PesticidesFumigationFormData } from '../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationFormData';
import {
  addressValidation,
  dateValidation,
  multiSelectValidation,
  nameValidation,
} from '../../../shared/validation/validation-schema';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../../theme/core';
import { Messages } from '../../../shared/utilities/messages';
import OLMSButton from '../../shared/components/OLMSButton';
import OLMSAddressField from '../../shared/components/OLMSAddressField';
import { useEffect, useState } from 'react';
import OLMSInputField from '../../shared/components/OLMSInputField';
import OLMSDatePicker from '../../shared/components/OLMSDatePicker';
import OLMSMultiSelectField from '../../shared/components/OLMSMultiSelectField';
import PreviewCheck from '../../shared/components/OLMSPreviewCheck';
import { usePreview } from '../../composable/Pdf';
import { PesticideCategory } from '../../../shared/utilities/enum/pesticideCategory';
import { DeclarationDetails } from '../../../shared/interfaces/pesticides/manufacturing/declarationDetails.interface';

interface Step {
  nextStep: (data: Partial<PesticidesFumigationFormData>) => void;
  prevStep: () => void;
  pesticidesData: PesticidesFumigationApplication;
}

const StepFour: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const operatorTraningDetails = pesticidesData?.formData?.operatorTrainingDetails ?? [];

  const operatorsData = operatorTraningDetails.map((operator) => ({
    label: operator.nameOfOperator,
    value: operator.nameOfOperator,
  }));

  const pesticideCategory = pesticidesData?.formData?.insecticideDetails?.pesticideCategory || null;

  const addressOfRegisteredOffice = pesticidesData?.formData?.addressOfRegisteredOffice ?? {};
  const addressOfPremises = pesticidesData?.formData?.addressOfPremises ?? {};
  const approvalOfTechnicalExpertise = pesticidesData?.formData?.approvalOfTechnicalExpertise ?? {};
  const detailsOfDeclarationForm = pesticidesData?.formData?.detailsOfDeclarationForm ?? {};
  const insecticidesRelevantInfo = pesticidesData?.formData?.insecticidesRelevantInfo || '';
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const { pesticidesManufactureDeclaration } = usePreview();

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

  const methylBromideAndAluminumPhosphineSchema = z.object({
    stateReferenceNumber: nameValidation('State reference number'),
    nameOfRestrictedInsecticides: nameValidation('Name of restricted insecticides'),
    dateOfIssue: dateValidation('Date of issue'),
    dateOfValidity: dateValidation('Date of validity'),
    operatorDetails: multiSelectValidation('responsible Technical Person'),
  });

  const approvalOfTechnicalExpertiseSchema = z
    .object({
      isTechnicalExpertise: z.boolean().optional().default(false),
      methylBromide: z.any().optional(),
      aluminumPhosphine: z.any().optional(),
    })
    .superRefine((data, ctx) => {
      const shouldValidateMB =
        data.isTechnicalExpertise &&
        (pesticideCategory === PesticideCategory.METHYL_BROMIDE ||
          pesticideCategory === PesticideCategory.BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE);

      const shouldValidateAP =
        data.isTechnicalExpertise &&
        (pesticideCategory === PesticideCategory.ALUMINIUM_PHOSPHINE ||
          pesticideCategory === PesticideCategory.BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE);

      // Validate methylBromide
      if (shouldValidateMB) {
        const result = methylBromideAndAluminumPhosphineSchema.safeParse(data.methylBromide);
        if (!result.success) {
          for (const issue of result.error.issues) {
            ctx.addIssue({
              ...issue,
              path: ['methylBromide', ...issue.path],
            });
          }
        }
      }
      // Validate aluminumPhosphine
      if (shouldValidateAP) {
        const result = methylBromideAndAluminumPhosphineSchema.safeParse(data.aluminumPhosphine);
        if (!result.success) {
          for (const issue of result.error.issues) {
            ctx.addIssue({
              ...issue,
              path: ['aluminumPhosphine', ...issue.path],
            });
          }
        }
      }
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

  const declarationDetailsSchema = z.object({
    name: nameValidation('Name of the person'),
    fatherName: nameValidation('Father name'),
    capacity: nameValidation('Capacity'),
    attestedBy: nameValidation('Verified by'),
  });

  const stepThreeValidation = z.object({
    addressOfRegisteredOffice: addressValidation(false ,true, false, true, false, true),
    addressOfPremises: addressValidation(false ,true, false, true, false, true),
    approvalOfTechnicalExpertise: approvalOfTechnicalExpertiseSchema,
    detailsOfDeclarationForm: declarationDetailsSchema,
    insecticidesRelevantInfo: nameValidation('Insecticides Relevant Info'),
  });

  const {
    control,
    watch,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(stepThreeValidation),
    mode: 'all',
    defaultValues: {
      addressOfRegisteredOffice: {
        doorNo: addressOfRegisteredOffice.doorNo || '',
        location: addressOfRegisteredOffice.location || '',
        district: addressOfRegisteredOffice.district || '',
        subDivision: addressOfRegisteredOffice.subDivision || '',
        mmc: addressOfRegisteredOffice.mmc || '',
        vtc: addressOfRegisteredOffice.vtc || '',
        pinCode: addressOfRegisteredOffice.pinCode || '',
        coordinates: addressOfRegisteredOffice.coordinates || '',
      },
      addressOfPremises: {
        doorNo: addressOfPremises.doorNo || '',
        location: addressOfPremises.location || '',
        district: addressOfPremises.district || '',
        subDivision: addressOfPremises.subDivision || '',
        mmc: addressOfPremises.mmc || '',
        vtc: addressOfPremises.vtc || '',
        pinCode: addressOfPremises.pinCode || '',
        coordinates: addressOfPremises.coordinates || '',
      },
      approvalOfTechnicalExpertise: {
        technicalExpertiseType: approvalOfTechnicalExpertise.technicalExpertiseType || false,
        methylBromide: {
          stateReferenceNumber:
            approvalOfTechnicalExpertise?.methylBromide?.stateReferenceNumber || '',
          nameOfRestrictedInsecticides:
            approvalOfTechnicalExpertise?.methylBromide?.nameOfRestrictedInsecticides || '',
          dateOfIssue: approvalOfTechnicalExpertise?.methylBromide?.dateOfIssue || undefined,
          dateOfValidity: approvalOfTechnicalExpertise?.methylBromide?.dateOfValidity || undefined,
          operatorDetails: approvalOfTechnicalExpertise?.methylBromide?.operatorDetails ?? [],
        },
        aluminumPhosphine: {
          stateReferenceNumber:
            approvalOfTechnicalExpertise?.aluminumPhosphine?.stateReferenceNumber || '',
          nameOfRestrictedInsecticides:
            approvalOfTechnicalExpertise?.aluminumPhosphine?.nameOfRestrictedInsecticides || '',
          dateOfIssue: approvalOfTechnicalExpertise?.aluminumPhosphine?.dateOfIssue || undefined,
          dateOfValidity:
            approvalOfTechnicalExpertise?.aluminumPhosphine?.dateOfValidity || undefined,
          operatorDetails: approvalOfTechnicalExpertise?.aluminumPhosphine?.operatorDetails ?? [],
        },
      },
      insecticidesRelevantInfo: insecticidesRelevantInfo || '',

      detailsOfDeclarationForm: {
        name: detailsOfDeclarationForm?.name || '',
        fatherName: detailsOfDeclarationForm?.fatherName || '',
        capacity: detailsOfDeclarationForm?.capacity || '',
        attestedBy: detailsOfDeclarationForm?.attestedBy || '',
      },
    },
  });

  useEffect(() => {
    const defaultValues = {
      addressOfRegisteredOffice: addressOfRegisteredOffice,
      addressOfPremises: addressOfPremises,
      approvalOfTechnicalExpertise: approvalOfTechnicalExpertise,
      detailsOfDeclarationForm: detailsOfDeclarationForm,
      insecticidesRelevantInfo: insecticidesRelevantInfo,
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [
    addressOfRegisteredOffice,
    addressOfPremises,
    approvalOfTechnicalExpertise,
    detailsOfDeclarationForm,
    insecticidesRelevantInfo,
    reset,
    control._defaultValues,
  ]);

  const handleStepThree = (data: Partial<PesticidesFumigationFormData>) => {
    nextStep(data);
  };

  const handleStepTwoPrevious = () => {
    prevStep();
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', JSON.stringify(errors));
  };

  const handlesPreview = async () => {
    const data = watch('detailsOfDeclarationForm');
    const body = {
      data: [data] as DeclarationDetails[],
      filename: 'Applicant',
    };
    try {
      const res = await pesticidesManufactureDeclaration(body);
      const binaryString = atob(res);
      const binaryLength = binaryString.length;
      const bytes = new Uint8Array(binaryLength);
      for (let i = 0; i < binaryLength; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      setPdfBytes(bytes);
    } catch (error) {
      console.error('Error in handlesPreview:', error);
    }
  };

  const isTechnicalExpertise = watch('approvalOfTechnicalExpertise.technicalExpertiseType');

  const renderDynamicFields = () => {
    switch (pesticideCategory) {
      case PesticideCategory.METHYL_BROMIDE:
        return renderMethylBromide();
      case PesticideCategory.ALUMINIUM_PHOSPHINE:
        return renderAluminumPhosphide();
      case PesticideCategory.BOTH_METHYLBROMIDE_AND_ALUMINIUMPHOSPHINE:
        return (
          <>
            {renderMethylBromide()}
            {renderAluminumPhosphide()}
          </>
        );
      default:
        return null;
    }
  };

  const renderMethylBromide = () => {
    return (
      <View style={styles.chemistCard}>
        <View style={styles.textContainer}>
          <View style={styles.textView}>
            <Text style={styles.fieldsheader}>Methyl Bromide</Text>
          </View>
        </View>

        <OLMSInputField
          label="State Reference Number of Approval"
          control={control}
          name="approvalOfTechnicalExpertise.methylBromide.stateReferenceNumber"
          errorMessage={
            errors?.approvalOfTechnicalExpertise?.methylBromide?.stateReferenceNumber?.message
          }
        />
        <OLMSInputField
          label="Name of restricted insecticides approved"
          control={control}
          name="approvalOfTechnicalExpertise.methylBromide.nameOfRestrictedInsecticides"
          errorMessage={
            errors?.approvalOfTechnicalExpertise?.methylBromide?.nameOfRestrictedInsecticides
              ?.message
          }
        />
        <OLMSDatePicker
          label="Date of Issue"
          name="approvalOfTechnicalExpertise.methylBromide.dateOfIssue"
          control={control}
          errorMessage={errors.approvalOfTechnicalExpertise?.methylBromide?.dateOfIssue?.message}
        />
        <OLMSDatePicker
          label="Date of validity"
          name="approvalOfTechnicalExpertise.methylBromide.dateOfValidity"
          control={control}
          errorMessage={errors.approvalOfTechnicalExpertise?.methylBromide?.dateOfValidity?.message}
        />
        <OLMSMultiSelectField
          label="Responsible technical person or Fumigation Operator"
          data={operatorsData}
          control={control}
          name="approvalOfTechnicalExpertise.methylBromide.operatorDetails"
          errorMessage={
            errors.approvalOfTechnicalExpertise?.methylBromide?.operatorDetails?.message
          }
        />
      </View>
    );
  };

  const renderAluminumPhosphide = () => {
    return (
      <View style={styles.chemistCard}>
        <View style={styles.textContainer}>
          <View style={styles.textView}>
            <Text style={styles.fieldsheader}>Aluminium Phospine</Text>
          </View>
        </View>

        <OLMSInputField
          label="State Reference Number of Approval"
          control={control}
          name="approvalOfTechnicalExpertise.aluminumPhosphine.stateReferenceNumber"
          errorMessage={
            errors?.approvalOfTechnicalExpertise?.aluminumPhosphine?.stateReferenceNumber?.message
          }
        />
        <OLMSInputField
          label="Name of restricted insecticides approved"
          control={control}
          name="approvalOfTechnicalExpertise.aluminumPhosphine.nameOfRestrictedInsecticides"
          errorMessage={
            errors?.approvalOfTechnicalExpertise?.aluminumPhosphine?.nameOfRestrictedInsecticides
              ?.message
          }
        />
        <OLMSDatePicker
          label="Date of Issue"
          name="approvalOfTechnicalExpertise.aluminumPhosphine.dateOfIssue"
          control={control}
          errorMessage={
            errors.approvalOfTechnicalExpertise?.aluminumPhosphine?.dateOfIssue?.message
          }
        />
        <OLMSDatePicker
          label="Date of validity"
          name="approvalOfTechnicalExpertise.aluminumPhosphine.dateOfValidity"
          control={control}
          errorMessage={
            errors.approvalOfTechnicalExpertise?.aluminumPhosphine?.dateOfValidity?.message
          }
        />
        <OLMSMultiSelectField
          label="Responsible technical person or Fumigation Operator"
          data={operatorsData}
          control={control}
          name="approvalOfTechnicalExpertise.aluminumPhosphine.operatorDetails"
          errorMessage={
            errors.approvalOfTechnicalExpertise?.aluminumPhosphine?.operatorDetails?.message
          }
        />
      </View>
    );
  };

  return (
    <View style={styles.formContainer}>
      <View style={{ marginTop: 20, marginBottom: 20 }}>
        <OLMSAddressField
          control={control}
          namePrefix={'addressOfRegisteredOffice'}
          title="Address of the Registered/Zonal/Branch Office"
          errors={errors.addressOfRegisteredOffice}
        />
        <OLMSAddressField
          control={control}
          namePrefix={'addressOfPremises'}
          title="Address of the premises for which the license is applied for"
          errors={errors.addressOfPremises}
        />
      </View>
      <Text style={styles.qDescription}>Whether approval of technical Expertise obtained*</Text>
      <Controller
        control={control}
        name={`approvalOfTechnicalExpertise.technicalExpertiseType`}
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
      {isTechnicalExpertise && renderDynamicFields()}

      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>Any relevant information</Text>
      </View>
      <OLMSInputField
        label="Type text"
        control={control}
        name={`insecticidesRelevantInfo`}
        errorMessage={errors.insecticidesRelevantInfo?.message}
      />
      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>Details of declaration form</Text>
        <Text style={styles.requiredIcon}>*</Text>
      </View>
      <Text style={styles.qDescription}>
        Fill the details, download, and scan on company letter head with respective signature and
        seal, and upload it in the checklist.
      </Text>
      <OLMSInputField
        label="Name of the person"
        control={control}
        name={`detailsOfDeclarationForm.name`}
        errorMessage={errors.detailsOfDeclarationForm?.name?.message}
      />
      <OLMSInputField
        label="Person father’s name"
        control={control}
        name={`detailsOfDeclarationForm.fatherName`}
        errorMessage={errors.detailsOfDeclarationForm?.fatherName?.message}
      />
      <OLMSInputField
        label="Capacity as"
        control={control}
        name={`detailsOfDeclarationForm.capacity`}
        errorMessage={errors.detailsOfDeclarationForm?.capacity?.message}
      />
      <OLMSInputField
        label="Verified or attested by"
        control={control}
        name={`detailsOfDeclarationForm.attestedBy`}
        errorMessage={errors.detailsOfDeclarationForm?.attestedBy?.message}
      />
      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>Must download declaration document</Text>
        <Text style={styles.requiredIcon}>*</Text>
      </View>
      <PreviewCheck
        text="Download declaration doc."
        onPress={() => {
          handlesPreview();
        }}
        pdfBytes={pdfBytes}
        fileName="DeclarationFormDocument"
      />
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
          onPress={handleSubmit(handleStepThree, handleValidation)}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.previewButton}
        />
      </View>
    </View>
  );
};

export default StepFour;
const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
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
    fontSize: theme.fontSizes.olms_medium,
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
  qDescription: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    marginTop: 10,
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
