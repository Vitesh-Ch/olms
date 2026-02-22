import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useFieldArray, useForm } from 'react-hook-form';
import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import { zodResolver } from '@hookform/resolvers/zod';
import { dayTodayAdminstration } from '../../../../shared/validation/PesticidesMarketingAmendmentSchema';
import { pesticidesMarketingInclusionOfPersonDayToDay } from '../../../../shared/utilities/document-preview/pesticidesmarketing';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { Upload, Document } from '../../../../shared/interfaces/document/document.interface';
import { PesticidesMarketingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { useSeeds } from '../../../composable/seeds';
import { RequiredDocsPersonResponsibleDayToDay } from '../../../../shared/interfaces/pesticides/amendment/marketing/inclusionAndDeletionResponsiblePersonDayToDay';
import { MarketingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { PesticidesMarketingAmendments } from '../../../../shared/utilities/enum/amendments';
import { Address } from '../../../../shared/interfaces/address/address.interface';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { decryptAadhaar } from '../../../../shared/utilities/crypto/aadhaarCryptoUtils';

type DropdownItemProps = {
  label: string;
  value: string;
};

// Import the schema and interface created
interface Step {
  Application: PesticidesMarketingApplication;
  nextStep: (data: Partial<MarketingAmendmentType>) => void;
  prevStep: () => void;
}

const InclusionOfPersonResponsibleDayToDayScreen: React.FC<Step> = ({
  Application,
  nextStep,
  prevStep,
}) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();
  const ResponsiblePersondata = Application?.formData?.responsibleDayToDayPerson;
  console.log('data', ResponsiblePersondata);
  const amendmentData = Application?.amendmentData?.inclusionOfPersonResponsibleDayToDay;


  

  const _defaultValues: Partial<MarketingAmendmentType> = {
    inclusionOfPersonResponsibleDayToDay: {
      selectedPerson: amendmentData?.selectedPerson || '',
      chooseThePerson: '',
      proposedPersonResponsibleDayToDay:
        amendmentData?.proposedPersonResponsibleDayToDay &&
        amendmentData?.proposedPersonResponsibleDayToDay.length > 0
          ? amendmentData?.proposedPersonResponsibleDayToDay.map((person) => ({
              ...person,
              postalAddress: { ...person.postalAddress } as Address, // Add the 'as Address' assertion
            }))
          : [
              {
                name: '',
                fatherName: '',
                //postalAddress: '', // Initialize postalAddress as an empty Address object
                age: '',
                mobileNumber: '',
                designation: '',
                aadharNumber: '',
                residentialAddress: '',
              },
            ],

      requiredDocs: {
        copyOfPreviousEndorsement:
          amendmentData?.requiredDocs?.copyOfPreviousEndorsement || ([] as Document[]),
        letterOfRequestingApproval:
          amendmentData?.requiredDocs?.letterOfRequestingApproval || ([] as Document[]),
        copyOfResolutionBoard:
          amendmentData?.requiredDocs?.copyOfResolutionBoard || ([] as Document[]),
        copiesOfPcs: amendmentData?.requiredDocs?.copiesOfPcs || ([] as Document[]),
      },
    },
  };

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors },
    watch,
    setValue,
  } = useForm({
    mode: 'onChange',
    resolver: zodResolver(dayTodayAdminstration),
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
  }, [Application, reset, control._defaultValues]);

  const { fields } = useFieldArray({
    control,
    name: 'inclusionOfPersonResponsibleDayToDay.proposedPersonResponsibleDayToDay',
  });
  const submit = (data: Partial<MarketingAmendmentType>) => {
    nextStep(data);
  };

  const handleDocumentUpload = async (
    field: keyof RequiredDocsPersonResponsibleDayToDay,
    file: Upload,
  ) => {
    if (!file || !Application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(Application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));

        const existingDocs =
          watch(`inclusionOfPersonResponsibleDayToDay.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`inclusionOfPersonResponsibleDayToDay.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (
    field: keyof RequiredDocsPersonResponsibleDayToDay,
    fileName: string,
  ) => {
    try {
      showLoading();
      const docs = watch(`inclusionOfPersonResponsibleDayToDay.requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const updatedApplication: any = {
        ...Application,
        amendmentData: {
          ...Application.amendmentData,
          requiredDocuments: {
            ...Application?.amendmentData?.inclusionOfPersonResponsibleDayToDay?.requiredDocs,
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
        `inclusionOfPersonResponsibleDayToDay.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };
  const renderResponsibePerson = () => {
    return fields.map((field, index) => {
      const selectedPerson = watch(`inclusionOfPersonResponsibleDayToDay.selectedPerson`);
      const personData = ResponsiblePersondata?.find((person) => person?.name === selectedPerson);
      let decryptedAadhaar = personData?.aadharNumber ||'';
      try {
        decryptedAadhaar = decryptAadhaar(personData?.aadharNumber || '') || '';
      } catch (error) {
        console.error('Error decrypting Aadhaar:', error);
      }
      return (
        <View key={field.id} style={styles.column}>
          <View style={styles.removeContainer}>
            <Text style={styles.cardHeader}>Responsible Person </Text>
          </View>

          <OLMSSelectField
            control={control}
            label="Choose Person"
            name={`inclusionOfPersonResponsibleDayToDay.selectedPerson`}
            data={
              ResponsiblePersondata?.map((Rdata) => ({
                label: Rdata?.name || '',
                value: Rdata?.name || '',
              })) || ([] as DropdownItemProps[])
            }
          />

          {personData && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Name of the Person</Text>
              <Text>{personData?.name || '-'}</Text>

              <Text style={styles.sectionTitle}>Father&apos;s Name</Text>
              <Text>{personData?.fatherName || '-'}</Text>

              <Text style={styles.sectionTitle}>Age</Text>
              <Text>{personData?.age || '-'}</Text>

              <Text style={styles.sectionTitle}>Designation</Text>
              <Text>{personData?.designation || '-'}</Text>

              <Text style={styles.sectionTitle}>Postal Address</Text>
              <Text>{personData?.postalAddress || '-'}</Text>

              <Text style={styles.sectionTitle}>Phone No</Text>
              <Text>{personData?.mobileNumber || '-'}</Text>

              <Text style={styles.sectionTitle}>Adhar number</Text>
              <Text>{decryptedAadhaar || '-'}</Text>
            </View>
          )}
        </View>
      );
    });
  };

  return (
    <>
      <View style={styles.container}>
        <Text style={styles.fieldsheader}>Existing details</Text>
        {renderResponsibePerson()}

        <Text style={styles.fieldsheader}>
          Person responsible details<Text style={styles.requiredIcon}>*</Text>
        </Text>

        {watch('inclusionOfPersonResponsibleDayToDay.proposedPersonResponsibleDayToDay')?.map(
          (_, idx) => (
            <View style={styles.cardContainer} key={idx}>
              <OLMSInputField
                label="Name of the Person"
                name={`inclusionOfPersonResponsibleDayToDay.proposedPersonResponsibleDayToDay.${idx}.name`}
                control={control}
                errorMessage={
                  errors.inclusionOfPersonResponsibleDayToDay?.proposedPersonResponsibleDayToDay?.[
                    idx
                  ]?.name?.message || null
                }
              />
              <OLMSInputField
                label="Father Name"
                name={`inclusionOfPersonResponsibleDayToDay.proposedPersonResponsibleDayToDay.${idx}.fatherName`}
                control={control}
                errorMessage={
                  errors.inclusionOfPersonResponsibleDayToDay?.proposedPersonResponsibleDayToDay?.[
                    idx
                  ]?.fatherName?.message || null
                }
              />
              <OLMSInputField
                label="Age"
                name={`inclusionOfPersonResponsibleDayToDay.proposedPersonResponsibleDayToDay.${idx}.age`}
                control={control}
                errorMessage={
                  errors.inclusionOfPersonResponsibleDayToDay?.proposedPersonResponsibleDayToDay?.[
                    idx
                  ]?.age?.message || null
                }
                keyboardType="numeric"
              />
              <OLMSInputField
                label="Designation"
                name={`inclusionOfPersonResponsibleDayToDay.proposedPersonResponsibleDayToDay.${idx}.designation`}
                control={control}
                errorMessage={
                  errors.inclusionOfPersonResponsibleDayToDay?.proposedPersonResponsibleDayToDay?.[
                    idx
                  ]?.designation?.message || null
                }
              />
              <OLMSInputField
                label="Residential Address"
                name={`inclusionOfPersonResponsibleDayToDay.proposedPersonResponsibleDayToDay.${idx}.residentialAddress`}
                control={control}
                errorMessage={
                  errors.inclusionOfPersonResponsibleDayToDay?.proposedPersonResponsibleDayToDay?.[
                    idx
                  ]?.residentialAddress?.message || null
                }
              />
              <OLMSInputField
                label="Postal Address"
                name={`inclusionOfPersonResponsibleDayToDay.proposedPersonResponsibleDayToDay.${idx}.postalAddress`}
                control={control}
                errorMessage={
                  errors.inclusionOfPersonResponsibleDayToDay?.proposedPersonResponsibleDayToDay?.[
                    idx
                  ]?.postalAddress?.message || null
                }
              />
              <OLMSInputField
                label="Phone number"
                name={`inclusionOfPersonResponsibleDayToDay.proposedPersonResponsibleDayToDay.${idx}.mobileNumber`}
                control={control}
                errorMessage={
                  errors.inclusionOfPersonResponsibleDayToDay?.proposedPersonResponsibleDayToDay?.[
                    idx
                  ]?.mobileNumber?.message || null
                }
                keyboardType="numeric"
              />
              <OLMSInputField
                label="Aadhaar number"
                name={`inclusionOfPersonResponsibleDayToDay.proposedPersonResponsibleDayToDay.${idx}.aadharNumber`}
                control={control}
                errorMessage={
                  errors.inclusionOfPersonResponsibleDayToDay?.proposedPersonResponsibleDayToDay?.[
                    idx
                  ]?.aadharNumber?.message || null
                }
              />
            </View>
          ),
        )}

        <Text style={styles.fieldsheader}>
          List of Required Documents<Text style={styles.requiredIcon}>*</Text>
        </Text>
        <Text style={styles.heading}>
          {
            PesticidesMarketingAmendments.INCLUSION_OF_PERSON_RESPONSIBLE_FOR_DAY_TO_DAY_ADMINISTRATION
          }
        </Text>

        {Object.entries(pesticidesMarketingInclusionOfPersonDayToDay).map(([key, text]) => (
          <View key={key}>
            <OLMSFileUploadItem
              control={control}
              text={text}
              name={`inclusionOfPersonResponsibleDayToDay.requiredDocs.${key as keyof RequiredDocsPersonResponsibleDayToDay}`}
              label={key}
              handleSelectFile={(upload) =>
                handleDocumentUpload(key as keyof RequiredDocsPersonResponsibleDayToDay, upload)
              }
              handleRemoveFile={(name) =>
                handleRemove(key as keyof RequiredDocsPersonResponsibleDayToDay, name)
              }
              errorMessage={
                errors.inclusionOfPersonResponsibleDayToDay?.requiredDocs?.[
                  key as keyof RequiredDocsPersonResponsibleDayToDay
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
    marginTop: 5,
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
  addressBox: {
    marginTop: 10,
    backgroundColor: theme.colors.olms_light_gray_2,
    padding: 15,
    borderColor: theme.colors.olms_light_gray_2,
    borderWidth: 1,
    borderRadius: 5,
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
});

export default InclusionOfPersonResponsibleDayToDayScreen;
