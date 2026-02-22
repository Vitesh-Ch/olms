import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { NativeModules, Platform, StyleSheet, Text, View } from 'react-native';
import { isValid, z } from 'zod';

import { useWatch } from 'react-hook-form';
import { PesticidesFumigationApplication } from '../../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationApplication';
import { PcoAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/pco/pcoAmendment.interface';
 
import { Document, Upload } from '../../../../shared/interfaces/document/document.interface';
import { dateValidation, nameValidation } from '../../../../shared/validation/validation-schema';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import OLMSButton from '../../../shared/components/OLMSButton';
import { Messages } from '../../../../shared/utilities/messages';
import { theme } from '../../../theme/core';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import { InclusionOrDeletionOfInsecticidesOrPesticidesDocs } from '../../../../shared/interfaces/pesticides/amendment/pco/pcoAllAmendment.interface';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { usePesticides } from '../../../composable/pesticides';
import OLMSMultiSelectField from '../../../shared/components/OLMSMultiSelectField';
import OLMSFButton from '../../../shared/components/OLMSFButton';

interface Step {
  application: PesticidesFumigationApplication;
  nextStep: (data: Partial<PcoAmendmentType>) => void;
  prevStep: () => void;
} 

const insecticideOptions = [
  { label: 'Methyl Bromide', value: 'methylBromide' },
  { label: 'Aluminium Phosphate', value: 'aluminiumPhosphate' },
];

 
const DeletionInsecticide: React.FC<Step> = ({ application,nextStep ,prevStep}) => {
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { fileUpload, deleteUploadFile } = usePesticides();

    const inclusionOfInsecticides = application?.amendmentData?.DeletionOfInsecticides;
    // const existeddetails = (application.formData as PesticidesFumigationFormData)?.fumigationFirmDetails
    const insecticidesFormDate = application?.formData?.insecticideDetails;


  const DocSchema = z.object({
    copyOfPrincipal: z.array(DocumentSchemaMobile).nonempty('Copy of Principle is required'),
    pcOperations: z.array(DocumentSchemaMobile).nonempty('Pest Control Document is required'),
    fumigationEquip: z.array(DocumentSchemaMobile).nonempty('Fugmantation Equip document is required'),
  }); 

  const defaultValues: Partial<PcoAmendmentType> = {
    DeletionOfInsecticides:{
        nameOfInsecticides:inclusionOfInsecticides?.nameOfInsecticides || [],
        proposedMethylBromide: {
              nameOfInsecticide: inclusionOfInsecticides?.proposedMethylBromide?.nameOfInsecticide || '',
              nameOfManufacturer: inclusionOfInsecticides?.proposedMethylBromide?.nameOfManufacturer || '',
              CIBNumber: inclusionOfInsecticides?.proposedMethylBromide?.CIBNumber || '',
              principalCertificateNumber: inclusionOfInsecticides?.proposedMethylBromide?.principalCertificateNumber || '',
              dateOfIssue: inclusionOfInsecticides?.proposedMethylBromide?.dateOfIssue || undefined,
              dateOfValidity: inclusionOfInsecticides?.proposedMethylBromide?.dateOfValidity || undefined,
        },
        proposedAluminumPhosphine:{
            nameOfInsecticide: inclusionOfInsecticides?.proposedAluminumPhosphine?.nameOfInsecticide || '',
              nameOfManufacturer: inclusionOfInsecticides?.proposedAluminumPhosphine?.nameOfManufacturer || '',
              CIBNumber: inclusionOfInsecticides?.proposedAluminumPhosphine?.CIBNumber || '',
              principalCertificateNumber: inclusionOfInsecticides?.proposedAluminumPhosphine?.principalCertificateNumber || '',
              dateOfIssue: inclusionOfInsecticides?.proposedAluminumPhosphine?.dateOfIssue || undefined,
              dateOfValidity: inclusionOfInsecticides?.proposedAluminumPhosphine?.dateOfValidity ||undefined
        },
        requiredDocs: {
            copyOfPrincipal: inclusionOfInsecticides?.requiredDocs?.copyOfPrincipal || [],
            pcOperations:  inclusionOfInsecticides?.requiredDocs?.pcOperations || [],
            fumigationEquip: inclusionOfInsecticides?.requiredDocs?.fumigationEquip || [],
        }
    }
      
  }
  const schema = z.object({
    nameOfInsecticide: nameValidation('Name of Insecticide is required'),
    nameOfManufacturer: nameValidation('Name of Manufacturer is required'),
    CIBNumber: nameValidation('CIB Number is required'),
    principalCertificateNumber: nameValidation('Principal Certificate Number is required'),
    dateOfIssue: dateValidation('Date of Issue is required'),
    dateOfValidity: dateValidation('Date of Validity is required'),
  })

  const validity = z.object({
    DeletionOfInsecticides: z.object({
      nameOfInsecticides: z
           .array(nameValidation('Name Of Insecticide is required'))
           .nonempty('Please select at least one insecticide'),
      requiredDocs: DocSchema
    })
  });

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    clearErrors,
    formState: { errors,isSubmitting,isValid },
  } = useForm({
    resolver: zodResolver(validity),
    mode: 'all',
    defaultValues,
  });
 
  const handleDocumentUpload = async (
     field: keyof InclusionOrDeletionOfInsecticidesOrPesticidesDocs,
     file: Upload,
   ) => {
     if (!file || !application?.id) return;
 
     showLoading();
     try {
       const res = await fileUpload(application.id, file);
       if (res && Array.isArray(res[field])) {
         const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
         const existingDocs = watch(`DeletionOfInsecticides.requiredDocs.${field}`) || [];
         const updatedDocs = [...existingDocs, ...newDocs].filter(
           (doc, index, self) =>
             index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
         );
 
         setValue(`DeletionOfInsecticides.requiredDocs.${field}`, updatedDocs, {
           shouldValidate: true,
         });
         clearErrors(`DeletionOfInsecticides.requiredDocs.${field}`);
       }
     } catch (error) {
       console.error('Upload error:', error);
       console.log('Error uploading file:', error);
     } finally {
       hideLoading();
     }
   };
 
   const handleRemove = async (field: keyof InclusionOrDeletionOfInsecticidesOrPesticidesDocs, fileName: string) => {
     try {
       console.log('File name to remove:', application?.id);
       if (!application?.id) return;
       showLoading();
       const docs = watch(`DeletionOfInsecticides.requiredDocs.${field}`) || [];
       const docToRemove = docs.find((doc) => doc.name === fileName);
 
       const updatedApplication: any = {
         ...application,
         amendmentData: {
           ...application?.amendmentData,
           requiredDocs: {
             ...application?.amendmentData?.DeletionOfInsecticides?.requiredDocs,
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
       if (docToRemove && application.id)
         await deleteUploadFile(docToRemove.url, application.id, updatedApplication);
       setValue(
         `DeletionOfInsecticides.requiredDocs.${field}`,
         docs.filter((doc) => doc.name !== fileName),
       );
     } catch (error) {
       console.error('Remove error:', error);
     } finally {
       hideLoading();
     }
   };
 

  const selectedInsecticide=watch('DeletionOfInsecticides.nameOfInsecticides')
  const selectedLabel =
  insecticideOptions.find((option) => selectedInsecticide?.includes(option.value))?.label || '';

  const submit = (data: Partial<PcoAmendmentType>) => {
  
    console.log(
      'Validated Data for Amendment step of Inclusion Person Responsible Day to Day:',
      data,
    );
    nextStep(data);
  };

    const handleValidation = (errors: unknown) => {
    console.log('step data', JSON.stringify(errors));
  };

  return (
    <View style={styles.formContainer}>
      <Text style={styles.fieldsheader}>
        Pesticide details<Text style={styles.astrick}>*</Text>
      </Text>
      <OLMSMultiSelectField
        label="Choose particular of the insecticide"
        control={control}
        name={`DeletionOfInsecticides.nameOfInsecticides`}
        data={insecticideOptions}
        errorMessage={errors?.DeletionOfInsecticides?.nameOfInsecticides?.message}
      />
{/* 
      {selectedInsecticide === 'methylBromide' && (
        <View>
          <OLMSInputField
            label="Name of Insecticide (Methyl Bromide)"
            control={control}
            name={`inclusionOrDeletionOfInsecticides.proposedMethylBromide.nameOfInsecticide`}
            errorMessage={
              errors?.inclusionOrDeletionOfInsecticides?.proposedMethylBromide?.nameOfInsecticide
                ?.message
            }
          />
          <OLMSInputField
            label="Name of Manufacturer (Methyl Bromide)"
            control={control}
            name={`inclusionOrDeletionOfInsecticides.proposedMethylBromide.nameOfManufacturer`}
            errorMessage={
              errors?.inclusionOrDeletionOfInsecticides?.proposedMethylBromide?.nameOfManufacturer
                ?.message
            }
          />
          <OLMSInputField
            label="CIB Number"
            control={control}
            name="inclusionOrDeletionOfInsecticides.proposedMethylBromide.CIBNumber"
            errorMessage={
              errors?.inclusionOrDeletionOfInsecticides?.proposedMethylBromide?.CIBNumber?.message
            }
          />
          <OLMSInputField
            label="Principal Certificate Number"
            control={control}
            name="inclusionOrDeletionOfInsecticides.proposedMethylBromide.principalCertificateNumber"
            errorMessage={
              errors?.inclusionOrDeletionOfInsecticides?.proposedMethylBromide
                ?.principalCertificateNumber?.message
            }
          />
          <OLMSDatePicker
            label="Date of Issue"
            control={control}
            name="inclusionOrDeletionOfInsecticides.proposedMethylBromide.dateOfIssue"
            errorMessage={
              errors?.inclusionOrDeletionOfInsecticides?.proposedMethylBromide?.dateOfIssue?.message
            }
          />
          <OLMSDatePicker
            label="Date of Validity"
            control={control}
            name="inclusionOrDeletionOfInsecticides.proposedMethylBromide.dateOfValidity"
            errorMessage={
              errors?.inclusionOrDeletionOfInsecticides?.proposedMethylBromide?.dateOfValidity
                ?.message
            }
          />
        </View>
      )}
      {selectedInsecticide === 'aluminiumPhosphate' && (
        <View>
          <OLMSInputField
            label="Name of Insecticide (Aluminium Phosphate)"
            control={control}
            name="inclusionOrDeletionOfInsecticides.proposedAluminumPhosphine.nameOfInsecticide"
            errorMessage={
              errors?.inclusionOrDeletionOfInsecticides?.proposedMethylBromide
                ?.nameOfInsecticide?.message
            }
          />
          <OLMSInputField
            label="Name of Manufacturer (Aluminium Phosphate)"
            control={control}
            name="inclusionOrDeletionOfInsecticides.proposedAluminumPhosphine.nameOfManufacturer"
            errorMessage={
              errors?.inclusionOrDeletionOfInsecticides?.proposedMethylBromide
                ?.nameOfManufacturer?.message
            }
          />
          <OLMSInputField
            label="CIB Number"
            control={control}
            name="inclusionOrDeletionOfInsecticides.proposedAluminumPhosphine.CIBNumber"
            errorMessage={
              errors?.inclusionOrDeletionOfInsecticides?.proposedMethylBromide?.CIBNumber
                ?.message
            }
          />
          <OLMSInputField
            label="Principal Certificate Number"
            control={control}
            name="inclusionOrDeletionOfInsecticides.proposedAluminumPhosphine.principalCertificateNumber"
            errorMessage={
              errors?.inclusionOrDeletionOfInsecticides?.proposedMethylBromide
                ?.principalCertificateNumber?.message
            }
          />
          <OLMSDatePicker
            label="Date of Issue"
            control={control}
            name="inclusionOrDeletionOfInsecticides.proposedAluminumPhosphine.dateOfIssue"
            errorMessage={
              errors?.inclusionOrDeletionOfInsecticides?.proposedMethylBromide?.dateOfIssue
                ?.message
            }
          />

          <OLMSDatePicker
            label="Date of Validity"
            control={control}
            name={`inclusionOrDeletionOfInsecticides.proposedAluminumPhosphine.dateOfValidity`}
            errorMessage={
              errors?.inclusionOrDeletionOfInsecticides?.proposedMethylBromide?.dateOfValidity
                ?.message
            }
          />
        </View>
      )} */}
      <Text style={styles.fieldsheader}>
        List of the required documents <Text style={styles.astrick}>*</Text>
      </Text>
      <Text>Inclusion/Solution of Insecticide/Pesticide</Text>

      <OLMSFileUploadItem
        control={control}
        name={`DeletionOfInsecticides.requiredDocs.copyOfPrincipal`}
        label="copyOfPrincipal"
        text="Upload the Copy of the principal certificate"
        handleSelectFile={(upload) =>
          handleDocumentUpload(
            'copyOfPrincipal' as keyof InclusionOrDeletionOfInsecticidesOrPesticidesDocs,
            upload,
          )
        }
        handleRemoveFile={(name) =>
          handleRemove(
            'copyOfPrincipal' as keyof InclusionOrDeletionOfInsecticidesOrPesticidesDocs,
            name,
          )
        }
        errorMessage={
          errors?.DeletionOfInsecticides?.requiredDocs?.copyOfPrincipal?.message
        }
      />

      <OLMSFileUploadItem
        control={control}
        name="DeletionOfInsecticides.requiredDocs.pcOperations"
        label="pcOperations"
        text="Upload the Copy of Statement showing guiding stock particulars of insecticides used for Fact Control Operations"
        handleSelectFile={(upload) =>
          handleDocumentUpload(
            'pcOperations' as keyof InclusionOrDeletionOfInsecticidesOrPesticidesDocs,
            upload,
          )
        }
        handleRemoveFile={(name) =>
          handleRemove(
            'pcOperations' as keyof InclusionOrDeletionOfInsecticidesOrPesticidesDocs,
            name,
          )
        }
        errorMessage={
          errors?.DeletionOfInsecticides?.requiredDocs?.pcOperations?.message
        }
      />

      <OLMSFileUploadItem
        control={control}
        name="DeletionOfInsecticides.requiredDocs.fumigationEquip"
        label="fumigationEquip"
        text="Upload the Copy of Statement on essential functions/actory equipment, inspection and sampling kits for restricted insecticides"
        handleSelectFile={(upload) =>
          handleDocumentUpload(
            'fumigationEquip' as keyof InclusionOrDeletionOfInsecticidesOrPesticidesDocs,
            upload,
          )
        }
        handleRemoveFile={(name) =>
          handleRemove(
            'fumigationEquip' as keyof InclusionOrDeletionOfInsecticidesOrPesticidesDocs,
            name,
          )
        }
        errorMessage={
          errors?.DeletionOfInsecticides?.requiredDocs?.fumigationEquip?.message
        }
      />

      <View style={styles.textContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.back}
          onPress={() => {
            prevStep();
          }}
          leftIcon="chevron-back"
          disabled={isValid || isSubmitting}
          buttonSizeStyle={styles.prevButtonSize}
          buttonStyle={styles.preButtonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSFButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submit,handleValidation)}
          isValid={isValid}
          //disabled={false}
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.nextButtonText}
        />
      </View>
    </View>
  );
};
 
 
export default DeletionInsecticide;
 
const styles = StyleSheet.create({
  formContainer: {
    width:'100%',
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
  astrick: {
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
  nextButtonSize: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  preButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 45,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  fieldsheader: {
    fontSize: theme.fontSizes.olms_medium,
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
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
    marginBottom: 20,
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
  nextButtonText: {
      marginBottom: Platform.OS === 'android' ? 0 : 20,
      color: theme.colors.olms_primary_white,
      fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    prevButtonSize: {
        width: Platform.OS === 'android' ? 'auto' : 140,
        height: Platform.OS === 'android' ? 50 : 70,
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_normal,
        marginRight: Platform.OS === 'android' ? 0 : 100,
      },
    
});

