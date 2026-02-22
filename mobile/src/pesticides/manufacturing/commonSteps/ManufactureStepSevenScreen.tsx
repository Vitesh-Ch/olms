import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { Messages } from '../../../../shared/utilities/messages';
import { declarationDetails } from '../../../../shared/validation/validation-schema';
import { usePreview } from '../../../composable/Pdf';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import PreviewCheck from '../../../shared/components/OLMSPreviewCheck';
import { theme } from '../../../theme/core';
import { PesticidesBothApplication } from '../../../../shared/interfaces/pesticides/manufacturing/pesticdesBothApplication.interface';
import { PesticidesBothFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesBothFormData.interface';
import { PesticidesFormulationsFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface';
import { PesticidesTechnicalFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface';
import { PesticidesFormulationsApplication } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface';
import { PesticidesTechnicalApplication } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface';
import { PesticidesLeaveLicenseFormData } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface';
import { PesticidesLeaveLicenseApplcation } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface';
import { BioPesticidesFormData } from '../../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import { BioPesticidesApplication } from '../../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesApplication.interface';
import { DeclarationDetails } from '../../../../shared/interfaces/pesticides/manufacturing/declarationDetails.interface';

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

const ManufactureStepSevenScreen: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {
  const declarationDetailss = pesticidesData?.formData?.declarationDetails || {};
  const stepOneValidation = z.object({
    declarationDetails: declarationDetails,
  });
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const { pesticidesManufactureDeclaration } = usePreview();

  type StepOneFormValues = z.infer<typeof stepOneValidation>;
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<StepOneFormValues>({
    resolver: zodResolver(stepOneValidation),
    mode: 'all',
    defaultValues: {
      declarationDetails: {
        name: declarationDetailss.name || '',
        fatherName: declarationDetailss.fatherName || '',
        capacity: declarationDetailss.capacity || '',
        attestedBy: declarationDetailss.attestedBy || '',
      },
    },
  });

  useEffect(() => {
    const defaultValues = {
      declarationDetails: {
        name: declarationDetailss.name || '',
        fatherName: declarationDetailss.fatherName || '',
        capacity: declarationDetailss.capacity || '',
        attestedBy: declarationDetailss.attestedBy || '',
      },
    };

    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [declarationDetailss, reset]);

  const handleStepSeven = (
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

  const handleStepSevenPrevious = () => {
    prevStep();
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  const handlesPreview = async () => {
    const data = watch('declarationDetails');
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

  return (
    <View style={styles.formContainer}>
      <View style={styles.textView}>
        <Text style={styles.fieldsheader}>
          Details of declaration form
          <Text style={styles.requiredIcon}>*</Text>
        </Text>
        <Text style={styles.description}>
          Fill the details, download, and scan on company letter head with respective signature and
          seal, and upload it in the checklist.
        </Text>
      </View>
      <View style={styles.topMargin}>
        <OLMSInputField
          label="Name Of the Person"
          control={control}
          name="declarationDetails.name"
          errorMessage={errors.declarationDetails?.name?.message}
        />
        <OLMSInputField
          label="Person father's name"
          control={control}
          name="declarationDetails.fatherName"
          errorMessage={errors.declarationDetails?.fatherName?.message}
        />
        <OLMSInputField
          label="Capacity"
          control={control}
          name="declarationDetails.capacity"
          errorMessage={errors.declarationDetails?.capacity?.message}
        />
        <OLMSInputField
          label="Verified or attested by"
          control={control}
          name="declarationDetails.attestedBy"
          errorMessage={errors.declarationDetails?.attestedBy?.message}
        />
        <View style={styles.docs}>
          <Text style={styles.fieldsheader}>
            Must download declaration document
            <Text style={styles.requiredIcon}>*</Text>
          </Text>
          <PreviewCheck
            text="Download declaration doc."
            onPress={() => handlesPreview()}
            pdfBytes={pdfBytes}
            fileName="DeclarationFormDocument"
          />
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handleStepSevenPrevious}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(handleStepSeven, handleValidation)}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.previewButton}
        />
      </View>
    </View>
  );
};

export default ManufactureStepSevenScreen;

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
  },
  textView: {
    flexDirection: 'column',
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
  previewButton: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  description: {
    marginTop: 10,
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
  },
  docs: {
    marginTop: 10,
  },
});
