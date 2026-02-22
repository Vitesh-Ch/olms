import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { FieldErrors, useFieldArray, useForm } from 'react-hook-form';
import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSPreviewCheck from '../../../shared/components/OLMSPreviewCheck';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { zodResolver } from '@hookform/resolvers/zod';
import { authorizedPerson } from '../../../../shared/validation/PesticidesMarketingAmendmentSchema';

import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { Upload, Document } from '../../../../shared/interfaces/document/document.interface';
import { PesticidesMarketingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { LicenceStackParamList } from '../../../routes/RootStackParam';
import { RouteProp, useRoute } from '@react-navigation/native';
import { Form } from '../../../../shared/interfaces/license/myLicense.interface';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { useSeeds } from '../../../composable/seeds';
import { InclusionOfAuthorizedPerson, RequiredDocsPersonResponsible, RequiredDocsPersonResponsibleDayToDay } from '../../../../shared/interfaces/pesticides/amendment/marketing/inclusionAndDeletionResponsiblePersonDayToDay';
import { MarketingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { PesticidesMarketingAmendments } from '../../../../shared/utilities/enum/amendments';
import { InclusionOfAuthorizedPersonSchema } from '../../../../shared/utilities/document-preview/pesticidesmarketing';
import { Address } from '../../../../shared/interfaces/address/address.interface';





// Import the schema and interface created
interface Step {
  Application: PesticidesMarketingApplication;
  nextStep: (data: Partial<MarketingAmendmentType>) => void;
  prevStep: () => void;
}


const InclusionOfAuthorizedPersonal: React.FC<Step> = ({ Application, nextStep, prevStep }) => {
  const route = useRoute<RouteProp<LicenceStackParamList, 'PesticidesMarketingingAmendmentLicenseForm'>>();
  const license = route.params?.license as Form;
  const applicationId = license?.id as string;
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();
  const AuthorzitaionPesonalData = Application?.formData?.responsibleAuthorizedPerson
  console.log('AuthorzitaionPesonalData', AuthorzitaionPesonalData);
  const amendmentData = Application?.amendmentData?.inclusionOfAuthorizedPerson || {} as InclusionOfAuthorizedPerson;
 
  const _defaultValues: Partial<MarketingAmendmentType> = {
    inclusionOfAuthorizedPerson:  {
      proposedPerson: amendmentData?.proposedPerson && amendmentData?.proposedPerson.length > 0 ? amendmentData?.proposedPerson : [ 
        {
          name: '',
          fatherName: '',
          designation:  '',
          age:  '',
          mobileNumber:'',
          residentialAddress: '',
          postalAddress: '' as unknown as Address,
          aadharNumber:  '',
        }
      ],
      requiredDocs: {
        copyOfPreviousEndorsement: amendmentData?.requiredDocs?.copyOfPreviousEndorsement ||[] as Document[],
        letterOfRequestingApproval: amendmentData?.requiredDocs?.letterOfRequestingApproval||[] as Document[],
        affidavitFromPerson: amendmentData?.requiredDocs?.affidavitFromPerson||[] as Document[],
        copyOfResolutionBoard: amendmentData?.requiredDocs?.copyOfResolutionBoard|| [] as Document[],
        copiesOfPcs:amendmentData?.requiredDocs?.copiesOfPcs||[] as Document[]
      },
    }
  }


  const {
    handleSubmit,
    control,
    reset,
    formState: { errors },
    watch,
    setValue,
  } = useForm({
    mode: 'onChange',
    resolver: zodResolver(authorizedPerson),
    defaultValues: _defaultValues,
  });

  

 

  useEffect(() => {
      if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
        reset(_defaultValues);
      }
    }, [
      Application,
      reset,
      control._defaultValues,
    ]);



  const submit = (data: Partial<MarketingAmendmentType>) => {
    nextStep(data);
  };

     const handleDocumentUpload = async (field: keyof RequiredDocsPersonResponsible, file: Upload) => {
          if (!file || !Application?.id) return;
      
          showLoading();
          try {
            const res = await fileUpload(Application.id, file);
            if (res && Array.isArray(res[field])) {
              const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
      
              const existingDocs = watch(`inclusionOfAuthorizedPerson.requiredDocs.${field}`) || [];
              const updatedDocs = [...existingDocs, ...newDocs].filter(
                (doc, index, self) =>
                  index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
              );
      
              setValue(`inclusionOfAuthorizedPerson.requiredDocs.${field}`, updatedDocs, { shouldValidate: true });
            }
          } catch (error) {
            console.error('Upload error:', error);
          } finally {
            hideLoading();
          }
        };
    const handleRemove = async (field: keyof RequiredDocsPersonResponsible, fileName: string) => {
           try {
             showLoading();
             const docs = watch(`inclusionOfAuthorizedPerson.requiredDocs.${field}`) || [];
             const docToRemove = docs.find((doc) => doc.name === fileName);
       
             // eslint-disable-next-line @typescript-eslint/no-explicit-any
             const updatedApplication: any = {
               ...Application,
               amendmentData: {
                 ...Application.amendmentData,
                 requiredDocuments: {
                   ...Application?.amendmentData?.inclusionOfAuthorizedPerson?.requiredDocs,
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
             if (docToRemove && Application.id)
               await deleteUploadFile(docToRemove.url, Application.id, updatedApplication);
       
             setValue(
               `inclusionOfAuthorizedPerson.requiredDocs.${field}`,
               docs.filter((doc) => doc.name !== fileName),
             );
           } catch (error) {
             console.error('Remove error:', error);
           } finally {
             hideLoading();
           }
         };
    
      const handleValidations = (errors: unknown) => {
    console.log('validation errors', errors);
  };


  return (
    <>
      <View style={styles.container}>
        <Text style={styles.fieldsheader}>
          Existing details
        </Text>
        <View style={styles.column}>
          <Text style={styles.sectionTitle}>Name of a person </Text>
          <Text>{AuthorzitaionPesonalData?.[0]?.name}</Text>

          <Text style={styles.sectionTitle}>Person Father's name </Text>
          <Text>{AuthorzitaionPesonalData?.[0]?.fatherName}</Text>

          <Text style={styles.sectionTitle}>Age</Text>
          <Text>{AuthorzitaionPesonalData?.[0]?.age}</Text>

          <Text style={styles.sectionTitle}>Designation</Text>
          <Text>{AuthorzitaionPesonalData?.[0]?.designation}</Text>

          <Text style={styles.sectionTitle}>Postal Address</Text>
          <Text>{AuthorzitaionPesonalData?.[0]?.postalAddress}</Text>

          <Text style={styles.sectionTitle}>Phone Number</Text>
          <Text>{AuthorzitaionPesonalData?.[0]?.mobileNumber}</Text>

          <Text style={styles.sectionTitle}>Aadhaar Number</Text>
          <Text>{AuthorzitaionPesonalData?.[0]?.aadharNumber}</Text>
        </View>
        <Text style={styles.fieldsheader}>
          Authorized Person resposible details<Text style={styles.requiredIcon}>*</Text>
        </Text>
        {(watch("inclusionOfAuthorizedPerson.proposedPerson") || []).map((_, idx) => (
          <React.Fragment key={idx}>
        <OLMSInputField
          label="Name of the Person"
          name={`inclusionOfAuthorizedPerson.proposedPerson.${idx}.name`}
          control={control}
          errorMessage={errors.inclusionOfAuthorizedPerson?.proposedPerson?.[idx]?.name?.message}
        />
        <OLMSInputField
          label="Father Name"
          name={`inclusionOfAuthorizedPerson.proposedPerson.${idx}.fatherName`}
          control={control}
          errorMessage={
            errors.inclusionOfAuthorizedPerson?.proposedPerson?.[idx]?.fatherName?.message
          }
        />
        <OLMSInputField
          label="Age"
          name={`inclusionOfAuthorizedPerson.proposedPerson.${idx}.age`}
          control={control}
          errorMessage={errors.inclusionOfAuthorizedPerson?.proposedPerson?.[idx]?.age?.message}
          keyboardType="numeric"
        />
        <OLMSInputField
          label="Designation"
          name={`inclusionOfAuthorizedPerson.proposedPerson.${idx}.designation`}
          control={control}
          errorMessage={
            errors.inclusionOfAuthorizedPerson?.proposedPerson?.[idx]?.designation?.message
          }
        />
        <OLMSInputField
          label="Residential Address"
          name={`inclusionOfAuthorizedPerson.proposedPerson.${idx}.residentialAddress`}
          control={control}
          errorMessage={
            errors.inclusionOfAuthorizedPerson?.proposedPerson?.[idx]?.residentialAddress?.message
          }
        />
        <OLMSInputField
          label="Postal Address"
          name={`inclusionOfAuthorizedPerson.proposedPerson.${idx}.postalAddress`}
          control={control}
          errorMessage={
            errors.inclusionOfAuthorizedPerson?.proposedPerson?.[idx]?.postalAddress?.message
          }
        />
        <OLMSInputField
          label="Phone number"
          name={`inclusionOfAuthorizedPerson.proposedPerson.${idx}.mobileNumber`}
          control={control}
          errorMessage={
            errors.inclusionOfAuthorizedPerson?.proposedPerson?.[idx]?.mobileNumber?.message
          }
          maxLength={10}
          keyboardType="numeric"
        />
        <OLMSInputField
          label="Aadhaar number"
          name={`inclusionOfAuthorizedPerson.proposedPerson.${idx}.aadharNumber`}
          control={control}
          errorMessage={
            errors.inclusionOfAuthorizedPerson?.proposedPerson?.[idx]?.aadharNumber?.message
          }
          maxLength={12}
          keyboardType="numeric"
        />
          </React.Fragment>
        ))}
      </View>

      <Text style={styles.fieldsheader}>
        List of Required Documents<Text style={styles.requiredIcon}>*</Text>
      </Text>
      <Text style={styles.heading}>
        {
          PesticidesMarketingAmendments.INCLUSION_OF_AUTHORIZED_PERSONNEL_TO_SIGN_ON_PRINCIPAL_CERTIFICATE
        }
      </Text>

      {Object.entries(InclusionOfAuthorizedPersonSchema).map(([key, text]) => (
        <View key={key}>
          <OLMSFileUploadItem
            control={control}
            text={text}
            name={`inclusionOfAuthorizedPerson.requiredDocs.${key as keyof RequiredDocsPersonResponsible}`}
            label={key}
            handleSelectFile={(upload) =>
              handleDocumentUpload(key as keyof RequiredDocsPersonResponsible, upload)
            }
            handleRemoveFile={(name) =>
              handleRemove(key as keyof RequiredDocsPersonResponsible, name)
            }
            errorMessage={
              errors.inclusionOfAuthorizedPerson?.requiredDocs?.[
                key as keyof RequiredDocsPersonResponsible
              ]?.message
            }
          />
        </View>
      ))}

      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.back}
          onPress={prevStep}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.prevButtonSize}
          buttonStyle={styles.preButtonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submit, handleValidations)}
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.nextButtonText}
        />
      </View>
    </>
  );
};


const styles = StyleSheet.create({
  container: {
    padding: 10,
  },
  cardContainer: {
    backgroundColor: '#F5F5F5',
    padding: 10,
    marginVertical: 8,
    borderRadius: 6,
  },
  fieldsheader: {
    fontSize: theme.fontSizes.olms_large,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 10,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  closeIcon: {
    alignSelf: 'flex-end'
  },
  personHeading: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 5,
  },
  headingTextContainer: {
    flexDirection: 'row',
    marginBottom: 10,
    marginTop: 20,
  },
  headingText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 600,
    color: theme.colors.olms_dark_teal,
  },
  heading:{
    marginTop:8,
    marginBottom:4,
    fontWeight:500
},
  section1: {
    marginTop: 10,
    backgroundColor: '#F5F5F5',
    padding: 15,
    marginBottom: 10,
    borderRadius: 5,
  },

  section: {
    marginVertical: 10,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginBottom: 5,
  },
  sectionData: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_light_gray,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  nextButtonSize: {
    width: 100,
  },
  prevButtonSize: {
    width: Platform.OS === 'android' ? 100 : 140,
    height: Platform.OS === 'android' ? 50 : 70,
    borderWidth: 1,
    borderColor: theme.colors.olms_success_green,
  },
  nextButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  preButtonText: {
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',

  },
     column: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    marginBottom: 10,
  },
});

export default InclusionOfAuthorizedPersonal;


