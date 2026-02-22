import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import { Address } from '../../../../shared/interfaces/address/address.interface';
import { RequiredDocsForFirmNameOrPremises } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/changeOfFirmName.interface';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import OLMSButton from '../../../shared/components/OLMSButton';
import { changeFirmNameAddressSchema } from '../../../../shared/validation/amendments-schema';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { Upload,Document } from '../../../../shared/interfaces/document/document.interface';
import { newManufactureCheckList1 } from '../../../../shared/interfaces/checkList/pestcides/manufacture/newManufactureCheckList';
import { usePesticides } from '../../../composable/pesticides';
import { z } from 'zod';
import { PesticidesFumigationApplication } from '../../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationApplication';
import { PesticidesFumigationFormData } from '../../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationFormData';
import { PcoAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/pco/pcoAmendment.interface';
import OLMSFButton from '../../../shared/components/OLMSFButton';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { nameValidation, addressValidation } from '../../../../shared/validation/validation-schema';

interface Step {
  application: PesticidesFumigationApplication;
  nextStep: (data: Partial<PcoAmendmentType>) => void;
  prevStep: () => void;
} 

const ChangeFirmNameAddress: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const changeFirmName = application?.amendmentData?.changeOfFirmNameOrPremises;
  const existedFirmDetails = (application.formData as PesticidesFumigationFormData)?.fumigationFirmDetails
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = usePesticides();

  const defaultValues: Partial<PcoAmendmentType> = {
    changeOfFirmNameOrPremises: {
      existedFirmName: existedFirmDetails?.firmName || '',
      existedManufacturingAddress: application?.formData?.premisesAddress || ({} as Address),
      proposedFirmName: changeFirmName?.proposedFirmName || '',
      proposedManufacturingAddress: changeFirmName?.proposedManufacturingAddress || ({} as Address),
      requiredDocs: {
        certificateOfIncorporation: changeFirmName?.requiredDocs?.certificateOfIncorporation || [] as Document[],
        ownershipCertificate: changeFirmName?.requiredDocs?.ownershipCertificate || [] as Document[],
        copyOfGST: changeFirmName?.requiredDocs?.copyOfGST || [] as Document[],
        copyOfPAN: changeFirmName?.requiredDocs?.copyOfPAN || [] as Document[],
        copyOfLicense: changeFirmName?.requiredDocs?.copyOfLicense || [] as Document[],
      },
    },
   
  };
  const changeFirmNameAddressSchema = z.object({
    existedFirmName: nameValidation('Firm name'),
    proposedFirmName: nameValidation('Firm name'),
    existedManufacturingAddress: addressValidation(false, true, false, true, false, true),
    proposedManufacturingAddress: addressValidation(false, true, false, true, false, true),
    requiredDocs: z.object({
      certificateOfIncorporation: z
        .array(DocumentSchemaMobile)
        .nonempty('At least one document is required'),
      ownershipCertificate: z
        .array(DocumentSchemaMobile)
        .nonempty('At least one document is required'),
      copyOfGST: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      copyOfPAN: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      copyOfLicense: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    }),
  });
  const data = z.object({
    changeOfFirmNameOrPremises: changeFirmNameAddressSchema
  });

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid, isSubmitting },
    reset,
  } = useForm({
    resolver: zodResolver(data),
    mode: 'onChange',
    defaultValues
  });
  const existedFirmName = useWatch({
    control,
    name: 'changeOfFirmNameOrPremises.existedFirmName',
  });
  const existedManufacturingAddress = useWatch({
    control,
    name: 'changeOfFirmNameOrPremises.existedManufacturingAddress',
  });
  
  useEffect(() => {
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [application, control, reset]);

  const submitFirmNameChange = (data: Partial<PcoAmendmentType>) => {
    console.log('Validated Data for Amendment step of FirmNameChange:', data);
    nextStep(data);
  };
  const handlePrevious = () => {
    prevStep();
  };
  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  }
  const handleFileUpload = async (field: keyof RequiredDocsForFirmNameOrPremises, file: Upload) => {
    if (!file || !application?.id) return;
    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
        const existingDocs = watch(`changeOfFirmNameOrPremises.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );
        setValue(`changeOfFirmNameOrPremises.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleFileUploadRemove = async (field: keyof RequiredDocsForFirmNameOrPremises, fileName: string) => {
      try {
        if (!application?.id) return;
        showLoading();
        const docs = watch(`changeOfFirmNameOrPremises.requiredDocs.${field}`) || [];
        const removeDoc = docs.find((doc) => doc.name === fileName);

        const updatedApplication: any = {
          ...application,
          amendmentData: {
            ...application?.amendmentData,
            requiredDocs: {
              ...application?.amendmentData?.changeOfFirmNameOrPremises?.requiredDocs,
              [field]: docs.reduce((acc: Document[], doc) => {
                if (doc.name === fileName) {
                  return acc;
                } else {
                  return [...acc, doc];
                }
              }, [] as Document[]),
            },
          },
        };

        if (removeDoc && application.id)
        await deleteUploadFile(removeDoc.url, application.id,updatedApplication);
        setValue(
          `changeOfFirmNameOrPremises.requiredDocs.${field}`,
            docs.filter((doc) => doc.name !== fileName),
        );
      } catch (error) {
        console.error(error);
      } finally {
        hideLoading();
      }
    };

  return (
    <>
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.ammendments.changeFirmName.title1}
        </Text>
      </View>
      <View style={style.section}>
        <Text style={style.sectionTitle}>
         Existing Firm Name
        </Text>
        <Text> {existedFirmName || '—'}</Text>
        <Text style={style.sectionTitle}>
          Existing address
        </Text>
        <Text> {existedManufacturingAddress ? `${existedManufacturingAddress.doorNo}, ${existedManufacturingAddress.location}, ${existedManufacturingAddress.district}, ${existedManufacturingAddress.pinCode}` : '—'}</Text>
      </View>
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.ammendments.changeFirmName.title2}
          <Text style={{ color: 'red' }}> *</Text>
        </Text>
      </View>
      <OLMSInputField
        label="Firm name"
        control={control}
        name="changeOfFirmNameOrPremises.proposedFirmName"
        errorMessage={errors.changeOfFirmNameOrPremises?.proposedFirmName?.message}
      />
      <OLMSAddressField
        control={control}
        namePrefix={'changeOfFirmNameOrPremises.proposedManufacturingAddress'}
        errors={errors.changeOfFirmNameOrPremises?.proposedManufacturingAddress}
      />
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.ammendments.notifiedVarieties.requiredDocuments}
          <Text style={{ color: 'red' }}> *</Text>
        </Text>
      </View>
      {newManufactureCheckList1[0].newManufactureLicense.map((item) => (
        <View key={item.key}>
          <OLMSFileUploadItem
            control={control}
            text={item.text}
            name={`changeOfFirmNameOrPremises.requiredDocs.${item.key as keyof RequiredDocsForFirmNameOrPremises}`}
            label={`${item.key as keyof RequiredDocsForFirmNameOrPremises}`}
            handleSelectFile={(upload) =>
              handleFileUpload(`${item.key as keyof RequiredDocsForFirmNameOrPremises}` , upload)
            }
            handleRemoveFile={(name) =>
              handleFileUploadRemove(`${item.key as keyof RequiredDocsForFirmNameOrPremises}`, name)
            }
            errorMessage={
              errors.changeOfFirmNameOrPremises?.requiredDocs?.[item.key as keyof RequiredDocsForFirmNameOrPremises]?.message
            }
          />
        </View>
      ))}
      <View style={style.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.back}
          onPress={handlePrevious}
          leftIcon="chevron-back"
          disabled={isValid || isSubmitting}
          buttonSizeStyle={style.prevButtonSize}
          buttonStyle={style.preButtonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSFButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submitFirmNameChange,handleValidation)}
          isValid={isValid}
          disabled={false}
          buttonSizeStyle={style.nextButtonSize}
          buttonStyle={style.nextButtonText}
        />
      </View>
    </>
  );
};

const style = StyleSheet.create({
  headingTextContainer: {
    flexDirection: 'row',
    marginBottom: 10,
    marginTop: 20,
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
  headingText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 600,
    color: theme.colors.olms_dark_teal,
  },
  boxContainer: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray_2,
    borderRadius: 5,
    padding: 14,
    marginBottom: 20,
    backgroundColor: theme.colors.olms_primary_white,
  },
  nextButtonSize: {
    width: 100,
  },
  prevButtonSize: {
    width: Platform.OS === 'android' ? 'auto' : 140,
    height: Platform.OS === 'android' ? 50 : 70,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
    marginRight: Platform.OS === 'android' ? 0 : 100,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  subHeadingText: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginBottom: 8,
  },
  nextButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  preButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 45,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardSubHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    opacity: 1,
    marginTop: 15,
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
  addButtonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
  },
  addButton: {
    width: '100%',
  },
  previewButton: {
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -30,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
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
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    opacity: 1,
  },
  insideAddress: {
    paddingLeft: 10,
    paddingRight: 10,
    paddingBottom: 10,
    marginRight: 10,
    marginLeft: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_light_white,
  },
});

export default ChangeFirmNameAddress;

