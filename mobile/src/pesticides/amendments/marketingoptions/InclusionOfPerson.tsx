import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { useFieldArray, useForm } from 'react-hook-form';
import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import { LeaveLicense } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/updationOfPCBConsent.interface';
import OLMSPreviewCheck from '../../../shared/components/OLMSPreviewCheck';
import {proposedPersonSchema} from '../../../../shared/validation/PesticidesMarketingAmendmentSchema'
import OLMSInputField from '../../../shared/components/OLMSInputField';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { zodResolver } from '@hookform/resolvers/zod';
import { formSchema } from '../../../../shared/validation/PesticidesMarketingAmendmentSchema';
import { PesticidesMarketingAmendments } from '../../../../shared/utilities/enum/amendments';
import { pesticidesMarketingInclusionOfPerson } from '../../../../shared/utilities/document-preview/pesticidesmarketing';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
 
interface PersonData {
  name: string;
  fatherName: string;
  residentialAddress: string;
  age: string;
  mobileNo: string;
  emailId: string;
 
}
type PesticidesMarketingInclusionOfPersonKeys = keyof typeof pesticidesMarketingInclusionOfPerson;
 
 
// Import the schema and interface created
interface Step {
  loanLicenseData?: PersonData;
  nextStep: (data: Partial<PersonData>) => void;
  prevStep: () => void;
  responsibleFor: string;
}
 
interface ProposedPerson {
  name: string;
  fatherName: string;
  residentialAddress: string;
  age: string;
  mobileNo: string;
  emailId: string;
}
 
interface FormValues {
  proposedPersons: ProposedPerson[];
  requiredDocuments: Record<PesticidesMarketingInclusionOfPersonKeys, string>;
}
 
const InclusionOfPerson: React.FC<Step> = ({ responsibleFor,loanLicenseData, nextStep, prevStep }) => {
  const [data, setData] = useState<Uint8Array | null>(null);
  const person: string = responsibleFor;
  if(!person) return ;
  const {
    handleSubmit,
    control,
    reset,
    formState: { errors }
  } = useForm<FormValues>({
    mode: 'onChange',
    resolver: zodResolver(formSchema),
    defaultValues: {
      proposedPersons: [
        {
          name: '',
          fatherName: '',
          residentialAddress: '',
          age: '',
          mobileNo: '',
          emailId: '',
        }
      ],
    }
  });
 
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'proposedPersons',
  });
 
  //reset the values based on responsible person
  useEffect(()=>{
    reset({
      proposedPersons: [
        {
          name: '',
          fatherName: '',
          residentialAddress: '',
          age: '',
          mobileNo: '',
          emailId: '',
        }
      ],
      requiredDocuments:{},
    })
  },[responsibleFor, reset])
 
 
  const submit = (data: FormValues) => {
    // Transform FormValues to Partial<PersonData> if needed
    const transformedData: Partial<PersonData> = data.proposedPersons[0] || {};
    nextStep(transformedData);
  };
 
  function handleDocumentUpload(arg0: string, upload: Upload): void {
    throw new Error('Function not implemented.');
  }
 
  function handleRemove(arg0: string, name: string): void {
    throw new Error('Function not implemented.');
  }
 
  // const handleDocumentUpload = async (field: PesticidesMarketingInclusionOfPersonKeys, file: Upload) => {
  //   if (!file || !applicationId) return; // Replace `applicationId` with your real app ID source
 
  //   showLoading();
  //   try {
  //     const res = await fileUpload(applicationId, file);
 
  //     if (res && Array.isArray(res[field])) {
  //       const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
 
  //       const existingDocs = watch(`requiredDocuments.${field}`) || [];
  //       const updatedDocs = [...existingDocs, ...newDocs].filter(
  //         (doc, index, self) =>
  //           index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
  //       );
 
  //       setValue(`requiredDocuments.${field}`, updatedDocs, { shouldValidate: true });
  //     }
  //   } catch (error) {
  //     console.error('Upload error:', error);
  //   } finally {
  //     hideLoading();
  //   }
  // };
 
  // const handleRemove = async (field: PesticidesMarketingInclusionOfPersonKeys, fileName: string) => {
  //   try {
  //     showLoading();
  //     const docs = watch(`requiredDocuments.${field}`) || [];
  //     const docToRemove = docs.find((doc) => doc.name === fileName);
 
  //     const updatedApplication = {
  //       ...applicationData, // <- Replace with your actual application state/data
  //       formData: {
  //         ...applicationData?.formData,
  //         requiredDocuments: {
  //           ...applicationData?.formData?.requiredDocuments,
  //           [field]: docs.filter((doc) => doc.name !== fileName),
  //         },
  //       },
  //     };
 
  //     if (docToRemove && applicationId) {
  //       await deleteUploadFile(docToRemove.url, applicationId, updatedApplication);
  //     }
 
  //     setValue(
  //       `requiredDocuments.${field}`,
  //       docs.filter((doc) => doc.name !== fileName),
  //     );
  //   } catch (error) {
  //     console.error('Remove error:', error);
  //   } finally {
  //     hideLoading();
  //   }
  // };
 
 
  return (
    <>
      <View style={styles.headingTextContainer}>
        <Text style={styles.headingText}>
          Existing Product Details
        </Text>
      </View>
      <View style={styles.section1}>
        <Text>Endorsment No:</Text>
 
        <OLMSPreviewCheck
          text={person}
          onPress={() => { }}
          fileName="TechnicalDocument"
          pdfBytes={data}
        />
 
      </View>
      <View style={styles.container}> <Text style={styles.fieldsheader}>
        {person}<Text style={styles.requiredIcon}>*</Text>
      </Text>
 
        {fields.map((field, index) => (
          <View key={field.id} style={styles.cardContainer}>
            {fields.length > 1 &&
              <TouchableOpacity onPress={() => remove(index)} style={styles.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red} />
              </TouchableOpacity>
            }
            <Text style={styles.personHeading}>
              Proposed responsible person {index + 1}
            </Text>
            <OLMSInputField
              label="Name of the Person"
              name={`proposedPersons.${index}.name`}
              control={control}
              errorMessage={errors.proposedPersons?.[index]?.name?.message || null}
            />
            <OLMSInputField
              label="Father Name"
              name={`proposedPersons.${index}.fatherName`}
              control={control}
              errorMessage={errors.proposedPersons?.[index]?.fatherName?.message || null}
            />
            <OLMSInputField
              label="Residential Address"
              name={`proposedPersons.${index}.residentialAddress`}
              control={control}
              errorMessage={errors.proposedPersons?.[index]?.residentialAddress?.message || null}
            />
            <OLMSInputField
              label="Age"
              name={`proposedPersons.${index}.age`}
              control={control}
              errorMessage={errors.proposedPersons?.[index]?.age?.message || null}
              keyboardType="numeric"
            />
            <OLMSInputField
              label="Mobile no"
              name={`proposedPersons.${index}.mobileNo`}
              control={control}
              errorMessage={errors.proposedPersons?.[index]?.mobileNo?.message || null}
              keyboardType="numeric"
            />
            <OLMSInputField
              label="Email ID"
              name={`proposedPersons.${index}.emailId`}
              errorMessage={errors.proposedPersons?.[index]?.emailId?.message || null}
              control={control}
            />
            <View style={{ alignSelf: 'flex-end' }}>
              <OLMSButton
                title="Add person"
                onPress={() =>
                  append({
                    name: '',
                    fatherName: '',
                    residentialAddress: '',
                    age: '',
                    mobileNo: '',
                    emailId: '',
                  })
                }
                buttonStyle={{ color: 'white' }}
              />
            </View>
          </View>
 
        ))}
        <View style={styles.container}>
          <Text style={styles.fieldsheader}>
            {person}
            <Text style={styles.requiredIcon}>*</Text>
          </Text>
        </View>
        {Object.entries(pesticidesMarketingInclusionOfPerson).map(([key, text]) => (
          <View key={key}>
            <OLMSFileUploadItem
              control={control}
              name={`requiredDocuments.${key as keyof FormValues['requiredDocuments']}`}
              label={key}
              handleSelectFile={(upload) =>
                handleDocumentUpload(key as PesticidesMarketingInclusionOfPersonKeys, upload)
              }
              handleRemoveFile={(name) =>
                handleRemove(key as PesticidesMarketingInclusionOfPersonKeys, name)
              }
              errorMessage={(errors.requiredDocuments as any)?.[key as keyof FormValues['requiredDocuments']]?.message}
              text={text}  // Pass the mapped text value here
            />
          </View>
        ))}
 
      </View>
      <View style={styles.buttonContainer}>
 
        <OLMSButton
          title={Messages.DisplayMessages.back}
          onPress={() => {
            prevStep();
          }}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.prevButtonSize}
          buttonStyle={styles.preButtonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submit)}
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
});
 
export default InclusionOfPerson;
 
 