import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { FieldErrors, set, useFieldArray, useForm } from 'react-hook-form';
import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import { zodResolver } from '@hookform/resolvers/zod';
import { qualityControl } from '../../../../shared/validation/PesticidesMarketingAmendmentSchema';
import { InclusionOfProductsWithInAPSchema, pesticidesMarketingInclusionOfPerson } from '../../../../shared/utilities/document-preview/pesticidesmarketing';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { Upload, Document } from '../../../../shared/interfaces/document/document.interface';
import { PesticidesMarketingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { useSeeds } from '../../../composable/seeds';
import {InclusionOfPersonResponsibleForQualityControl, RequiredDocsPersonResponsible, RequiredDocsPersonResponsibleDayToDay} from '../../../../shared/interfaces/pesticides/amendment/marketing/inclusionAndDeletionResponsiblePersonDayToDay';
import { MarketingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { PesticidesMarketingAmendments } from '../../../../shared/utilities/enum/amendments';
import { Address } from '../../../../shared/interfaces/address/address.interface';
import Icon from 'react-native-vector-icons/Ionicons';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';


interface Step {
  Application: PesticidesMarketingApplication;
  nextStep: (data: Partial<MarketingAmendmentType>) => void;
  prevStep: () => void;
}


const InclusionOfPersonForQualityControl: React.FC<Step> = ({ Application, nextStep, prevStep }) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();
  const amendmentData = Application?.amendmentData?.inclusionOfPersonResponsibleForQualityControl || {} as InclusionOfPersonResponsibleForQualityControl;
  const applicantdata = Application?.formData?.chemistQualification || [];


  const _defaultValues: Partial<MarketingAmendmentType> = {
    inclusionOfPersonResponsibleForQualityControl: {
      chooseThePerson: amendmentData?.chooseThePerson || [],
      existingPersonResponsibleForQualityControl: amendmentData?.existingPersonResponsibleForQualityControl || [],
      proposedPerson: amendmentData?.proposedPerson && amendmentData?.proposedPerson.length > 0 ? amendmentData?.proposedPerson : [
        {
          name: '',
          fatherName: '',
          experience: '',
          designation: '',
          qualification: '',
          mobileNumber: '',
          postalAddress: '',
          aadhaar: '',
        }
      ],
      requiredDocs: amendmentData?.requiredDocs || {
        copyOfPreviousEndorsement: [] as Document[],
        letterOfRequestingApproval: [] as Document[],
        affidavitFromPerson: [] as Document[],
        copyOfResolutionBoard: [] as Document[],
        copiesOfPcs: [] as Document[],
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
    resolver: zodResolver(qualityControl),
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
    // console.log('efwef', data)
    nextStep(data);
  };

  const handleDocumentUpload = async (field: keyof RequiredDocsPersonResponsible, file: Upload) => {
    if (!file || !Application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(Application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));

        const existingDocs = watch(`inclusionOfPersonResponsibleForQualityControl.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`inclusionOfPersonResponsibleForQualityControl.requiredDocs.${field}`, updatedDocs, { shouldValidate: true });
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
        const docs = watch(`inclusionOfPersonResponsibleForQualityControl.requiredDocs.${field}`) || [];
        const docToRemove = docs.find((doc) => doc.name === fileName);
  
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const updatedApplication: any = {
          ...Application,
          amendmentData: {
            ...Application?.amendmentData,
            requiredDocuments: {
              ...Application.amendmentData?.inclusionOfPersonResponsibleForQualityControl?.requiredDocs,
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
          `inclusionOfPersonResponsibleForQualityControl.requiredDocs.${field}`,
          docs.filter((doc) => doc.name !== fileName),
        );
      } catch (error) {
        console.error('Remove error:', error);
      } finally {
        hideLoading();
      }
    };
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'inclusionOfPersonResponsibleForQualityControl.proposedPerson',
  });
  const renderChemistDetails = () => {
    return fields.map((field, index) => {
      const selectedPersonIndex = watch(`inclusionOfPersonResponsibleForQualityControl.chooseThePerson.${index}`);
      
      // Safe check for undefined/empty values - match web implementation
      const selectedPerson = selectedPersonIndex !== undefined && selectedPersonIndex !== '' 
        ? applicantdata[Number(selectedPersonIndex)] 
        : undefined;

      return (
        <View key={field.id} style={[styles.chemistBox, index > 0 && styles.sectionWithRemove]}>
          {index > 0 && (
            <TouchableOpacity style={styles.removeButton} onPress={() => remove(index)}>
              <Icon
                name="trash"
                size={18}
                color={theme.colors.olms_error_red}
                style={{ top: 20, right: 15, color: '#f76060' }}
              />
            </TouchableOpacity>
          )}
          <Text style={styles.qDescription}>Responsible for Quality Control {index + 1}</Text>
          
          <OLMSSelectField
            control={control}
            label="Person"
            data={
              applicantdata?.map((chemist, idx) => ({
                label: `${chemist.name} - ${chemist.manufactureUnit}`,
                value: idx.toString(),
              })) || []
            }
            name={`inclusionOfPersonResponsibleForQualityControl.chooseThePerson.${index}`}
            onSelect={(selectedValue) => {
              // Store the index of selected person - match web implementation
              setValue(`inclusionOfPersonResponsibleForQualityControl.chooseThePerson.${index}`, selectedValue);
            }}
          />

          {selectedPerson && (
            <View style={styles.existingPersonContainer}>
              <Text style={styles.existingPersonTitle}>Existing Person Details</Text>
              <View style={styles.existingPersonDetails}>
                <Text style={styles.sectionTitle}>Name of the Person:</Text>
                <Text style={styles.sectionData}>{selectedPerson.name}</Text>
                <Text style={styles.sectionTitle}>Experience:</Text>
                <Text style={styles.sectionData}>{selectedPerson.experience}</Text>
                <Text style={styles.sectionTitle}>Designation:</Text>
                <Text style={styles.sectionData}>{selectedPerson.designation}</Text>
                <Text style={styles.sectionTitle}>Postal Address:</Text>
                <Text style={styles.sectionData}>{selectedPerson.postalAddress}</Text>
                <Text style={styles.sectionTitle}>Phone Number:</Text>
                <Text style={styles.sectionData}>{selectedPerson.mobileNumber}</Text>
                <Text style={styles.sectionTitle}>Manufacture Unit:</Text>
                <Text style={styles.sectionData}>{selectedPerson.manufactureUnit}</Text>
                <Text style={styles.sectionTitle}>Aadhaar Number:</Text>
                <Text style={styles.sectionData}>{selectedPerson.aadhaar}</Text>
              </View>
            </View>
          )}

          <View style={styles.cardContainer}>
            <OLMSInputField
              label="Name"
              name={`inclusionOfPersonResponsibleForQualityControl.proposedPerson.${index}.name`}
              control={control}
              errorMessage={
                errors.inclusionOfPersonResponsibleForQualityControl?.proposedPerson?.[index]?.name
                  ?.message || null
              }
            />
            <OLMSInputField
              label="Father Name"
              name={`inclusionOfPersonResponsibleForQualityControl.proposedPerson.${index}.fatherName`}
              control={control}
              errorMessage={
                errors.inclusionOfPersonResponsibleForQualityControl?.proposedPerson?.[index]
                  ?.fatherName?.message || null
              }
            />
            <OLMSInputField
              label="Experience"
              name={`inclusionOfPersonResponsibleForQualityControl.proposedPerson.${index}.experience`}
              control={control}
              errorMessage={
                errors.inclusionOfPersonResponsibleForQualityControl?.proposedPerson?.[index]
                  ?.experience?.message || null
              }
            />
            <OLMSInputField
              label="Designation"
              name={`inclusionOfPersonResponsibleForQualityControl.proposedPerson.${index}.designation`}
              control={control}
              errorMessage={
                errors.inclusionOfPersonResponsibleForQualityControl?.proposedPerson?.[index]
                  ?.designation?.message || null
              }
            />
            <OLMSInputField
              label="Qualification"
              name={`inclusionOfPersonResponsibleForQualityControl.proposedPerson.${index}.qualification`}
              control={control}
              errorMessage={
                errors.inclusionOfPersonResponsibleForQualityControl?.proposedPerson?.[index]
                  ?.qualification?.message || null
              }
            />
            <OLMSInputField
              label="Postal Address"
              name={`inclusionOfPersonResponsibleForQualityControl.proposedPerson.${index}.postalAddress`}
              control={control}
              errorMessage={
                errors.inclusionOfPersonResponsibleForQualityControl?.proposedPerson?.[index]
                  ?.postalAddress?.message || null
              }
            />
            <OLMSInputField
              label="Phone Number"
              name={`inclusionOfPersonResponsibleForQualityControl.proposedPerson.${index}.mobileNumber`}
              control={control}
              errorMessage={
                errors.inclusionOfPersonResponsibleForQualityControl?.proposedPerson?.[index]
                  ?.mobileNumber?.message || null
              }
              keyboardType="numeric"
            />
            <OLMSInputField
              label="Aadhaar Number"
              name={`inclusionOfPersonResponsibleForQualityControl.proposedPerson.${index}.aadhaar`}
              control={control}
              errorMessage={
                errors.inclusionOfPersonResponsibleForQualityControl?.proposedPerson?.[index]
                  ?.aadhaar?.message || null
              }
            />
          </View>
          <View style={styles.addButtonContainer}>
            <OLMSButton
              title="+ Add Chemist"
              onPress={() =>
                append({
                  name: '',
                  fatherName: '',
                  experience: '',
                  designation: '',
                  qualification: '',
                  mobileNumber: '',
                  postalAddress: '',
                  aadhaar: '',
                })
              }
              buttonSizeStyle={styles.addButton}
              buttonStyle={styles.previewButton}
            />
          </View>
        </View>
      );
    }
      
    )
  }
  return (
    <>
      <View style={styles.container}>
        <Text style={styles.fieldsheader}>
          Person responsible details<Text style={styles.requiredIcon}>*</Text>
        </Text>
       
          {renderChemistDetails()}
       

        <Text style={styles.fieldsheader}>
          List of Required Documents<Text style={styles.requiredIcon}>*</Text>
        </Text>
        <Text style={styles.heading}>
          {PesticidesMarketingAmendments.INCLUSION_OF_PERSON_RESPONSIBLE_QUALITY_CONTROL}
        </Text>

        {Object.entries(pesticidesMarketingInclusionOfPerson).map(([key, text]) => (
          <View key={key}>
            <OLMSFileUploadItem
              control={control}
              text={text}
              name={`inclusionOfPersonResponsibleForQualityControl.requiredDocs.${key as keyof RequiredDocsPersonResponsible}`}
              label={key}
              handleSelectFile={(upload) =>
                handleDocumentUpload(key as keyof RequiredDocsPersonResponsible, upload)
              }
              handleRemoveFile={(name) =>
                handleRemove(key as keyof RequiredDocsPersonResponsible, name)
              }
              errorMessage={
                errors.inclusionOfPersonResponsibleForQualityControl?.requiredDocs?.[
                  key as keyof RequiredDocsPersonResponsible
                ]?.message
              }
            />
          </View>
        ))}
      </View>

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
    width: '100%',
    padding: 10,
  },
  cardContainer: {
    width: '100%',
    // padding: 10,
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
  sectionWithRemove: {
    paddingTop: 25,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  closeIcon: {
    alignSelf: 'flex-end',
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
  heading: {
    marginTop: 8,
    marginBottom: 4,
    fontWeight: 500,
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
    color: theme.colors.olms_primary_dark,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  nextButtonSize: {
    width: 120,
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
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 45,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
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
  removeButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 1,
  },
  qDescription: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    marginTop: 10,
  },
    addButtonContainer: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
  },
  addButton: {
    width: 150,
    marginTop: 10,
  },
  previewButton: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
    chemistBox: {
      backgroundColor: theme.colors.olms_light_white,
      padding: 10,
      borderRadius: 10,
    },
    existingPersonContainer: {
      marginTop: 16,
      width: '100%',
    },
    existingPersonTitle: {
      fontSize: theme.fontSizes.olms_large,
      fontWeight: 'bold',
      color: theme.colors.olms_dark_teal,
      marginBottom: 8,
    },
    existingPersonDetails: {
      backgroundColor: '#F5F5F5',
      padding: 16,
      borderRadius: 8,
      borderWidth: 2,
      borderColor: '#C1C1C1',
    },
});

export default InclusionOfPersonForQualityControl;


