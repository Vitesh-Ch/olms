import { Text, View, StyleSheet, Platform } from 'react-native';
import {
  RequiredDocsForResponsiblePerson,
} from '../../../../shared/interfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface';
import { theme } from '../../../theme/core';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { nameValidation } from '../../../../shared/validation/validation-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import OLMSButton from '../../../shared/components/OLMSButton';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import { PesticidesManufacturingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { ManufacturingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { usePesticides } from '../../../composable/pesticides';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import { BioPesticideTypes } from '../../../../shared/interfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface';
import { BioPesticidesApplication } from '../../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesApplication.interface';

interface Step {
  application?: PesticidesManufacturingApplication | BioPesticidesApplication ;
  nextStep: (data: Partial<ManufacturingAmendmentType | BioPesticideTypes>) => void;
  prevStep: () => void;
}
const InclusionPersonLegal: React.FC<Step> = ({
  application,
  nextStep,
  prevStep,
}) => {
  const { fileUpload, deleteUploadFile } = usePesticides();
  const { showLoading, hideLoading } = useLoadingSpinner();
  const inclusionOfResponsibleAndLegalPerson =
    application?.amendmentData?.inclusionOfResponsibleAndLegalPerson;
  const ResponsiblePesonSchema = z.object({
    nameOfPerson: nameValidation('name Of Personis is required'),
    designation: nameValidation('Designation is required'),
    qualification: nameValidation('Qualification is required'),
    experience: nameValidation('Experience is required'),
  });

  const defaultValues: Partial<ManufacturingAmendmentType| BioPesticideTypes> = {
    inclusionOfResponsibleAndLegalPerson: {
      proposedResponsibleAndLegalPerson: {
        nameOfPerson:
        inclusionOfResponsibleAndLegalPerson?.proposedResponsibleAndLegalPerson?.nameOfPerson ||
          '',
        designation:
        inclusionOfResponsibleAndLegalPerson?.proposedResponsibleAndLegalPerson?.designation ||
          '',
        qualification:
        inclusionOfResponsibleAndLegalPerson?.proposedResponsibleAndLegalPerson?.qualification ||
          '',
        experience:
        inclusionOfResponsibleAndLegalPerson?.proposedResponsibleAndLegalPerson?.experience || '',
      },
      requiredDocs: {
        copyOfAuthorisationLetter:
        inclusionOfResponsibleAndLegalPerson?.requiredDocs?. copyOfAuthorisationLetter || [],
        copyOfManufacturingLicense:
        inclusionOfResponsibleAndLegalPerson?.requiredDocs?.copyOfManufacturingLicense || [],
        // bioDataOfChemist:
        // inclusionOfPersonResponsibleForLegalMatters?.requiredDocs?.bioDataOfChemist || [],
        // qualificationCertificate:
        // inclusionOfPersonResponsibleForLegalMatters?.requiredDocs?.qualificationCertificate || [],
        // copyOfAadharCard:
        // inclusionOfPersonResponsibleForLegalMatters?.requiredDocs?.copyOfAadharCard || [],
      },
    },
  };

  const validation = z.object({
    inclusionOfResponsibleAndLegalPerson: z.object({proposedResponsibleAndLegalPerson: ResponsiblePesonSchema,
    requiredDocs: z.object({
      copyOfAuthorisationLetter: z.array(DocumentSchemaMobile).nonempty('Authorization Letter required'),
      copyOfManufacturingLicense: z.array(DocumentSchemaMobile).nonempty('Manufacturing License required'),
      // bioDataOfChemist: z.array(DocumentSchemaMobile).nonempty('Bio-Data of Chemist required'),
      // affidavitChemist: z
      //   .array(DocumentSchemaMobile)
      //   .nonempty('Affidavit of Expert staff required'),
      // qualificationCertificate: z
      //   .array(DocumentSchemaMobile)
      //   .nonempty('Qualification certificate required'),
      // copyOfAadharCard: z.array(DocumentSchemaMobile).nonempty('Copy of Aadhar Card required'),
    }),})
    
  });
 const submitPersonDayToDay = (data: Partial<ManufacturingAmendmentType| BioPesticideTypes>) => {
     console.log('Validated Data for Amendment step of FirmNameChange:', data);
     nextStep(data);
   };
   const handlePrevious = () => {
     prevStep();
   };

  const handleDocumentUpload = async (
    field: keyof RequiredDocsForResponsiblePerson,
    file: Upload,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
        const existingDocs = watch(`inclusionOfResponsibleAndLegalPerson.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`inclusionOfResponsibleAndLegalPerson.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
      console.log('Error uploading file:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof RequiredDocsForResponsiblePerson, fileName: string) => {
    try {
      console.log('File name to remove:', application?.id);
      if (!application?.id) return;
      showLoading();
      const docs = watch(`inclusionOfResponsibleAndLegalPerson.requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.inclusionOfResponsibleAndLegalPerson?.requiredDocs,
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
        `inclusionOfResponsibleAndLegalPerson.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    reset,
    watch,
    setValue,
    getValues,
    trigger,
    clearErrors,
    setError,
  } = useForm({
    resolver: zodResolver(validation),
    mode: 'onChange',
    defaultValues,
  });
  return (
    <View>
      <View style={style.textView}>
        <Text style={style.title}>
          Details of the Person Responsible for Day to Day Administration
        </Text>
      </View>

      <View style={style.cardContent}>
        <OLMSInputField
          label="Name of the Personnel"
          control={control}
          name={`inclusionOfResponsibleAndLegalPerson.proposedResponsibleAndLegalPerson.nameOfPerson`}
          errorMessage={
            errors.inclusionOfResponsibleAndLegalPerson?.proposedResponsibleAndLegalPerson
              ?.nameOfPerson?.message
          }
        />
        <OLMSInputField
          label="Designation"
          control={control}
          name={`inclusionOfResponsibleAndLegalPerson.proposedResponsibleAndLegalPerson.designation`}
          errorMessage={
            errors.inclusionOfResponsibleAndLegalPerson?.proposedResponsibleAndLegalPerson
              ?.designation?.message
          }
        />
        <OLMSInputField
          label="Qualification"
          control={control}
          name={`inclusionOfResponsibleAndLegalPerson.proposedResponsibleAndLegalPerson.qualification`}
          errorMessage={
            errors.inclusionOfResponsibleAndLegalPerson?.proposedResponsibleAndLegalPerson
              ?.qualification?.message
          }
        />
        <OLMSInputField
          label="Experience (in Years and Months)"
          control={control}
          name={`inclusionOfResponsibleAndLegalPerson.proposedResponsibleAndLegalPerson.experience`}
          errorMessage={
            errors.inclusionOfResponsibleAndLegalPerson?.proposedResponsibleAndLegalPerson
              ?.experience?.message
          }
        />
      </View>
      <View>
        <View style={style.chemist}>
          <Text style={style.title}>List of the required documents</Text>
          <Text style={style.astrick}>*</Text>
        </View>
        <Text style={style.description}>
          Inclusin of Person Responsible for Day to Day Administration
        </Text>
      </View>
      <OLMSFileUploadItem
        control={control}
        name={`inclusionOfResponsibleAndLegalPerson.requiredDocs.copyOfAuthorisationLetter`}
        label="copyOfAuthorisationLetter"
        text="Authorization letter"
        handleSelectFile={(upload) =>
          handleDocumentUpload(
            'copyOfAuthorisationLetter' as keyof RequiredDocsForResponsiblePerson,
            upload,
          )
        }
        handleRemoveFile={(name) =>
          handleRemove('copyOfAuthorisationLetter' as keyof RequiredDocsForResponsiblePerson, name)
        }
        errorMessage={
          errors.inclusionOfResponsibleAndLegalPerson?.requiredDocs?.copyOfAuthorisationLetter?.message
        }
      />
      <OLMSFileUploadItem
        control={control}
        name={`inclusionOfResponsibleAndLegalPerson.requiredDocs.copyOfManufacturingLicense`}
        label="copyOfManufacturingLicense"
        text="Copy of Manufacturing License"
        handleSelectFile={(upload) =>
          handleDocumentUpload('copyOfManufacturingLicense' as keyof RequiredDocsForResponsiblePerson, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('copyOfManufacturingLicense' as keyof RequiredDocsForResponsiblePerson, name)
        }
        errorMessage={
          errors.inclusionOfResponsibleAndLegalPerson?.requiredDocs?.copyOfManufacturingLicense?.message   
        }/>
      {/* <OLMSFileUploadItem
        control={control}
        name={`inclusionOfPersonResponsibleForLegalMatters.requiredDocs.bioDataOfChemist`}
        label="bioDataOfChemist"
        text="Bio-Data of the Person Responsible"
        handleSelectFile={(upload) =>
          handleDocumentUpload('bioDataOfChemist' as keyof RequiredDocsForResponsiblePerson, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('bioDataOfChemist' as keyof RequiredDocsForResponsiblePerson, name)
        }
        errorMessage={
          errors.inclusionOfPersonResponsibleForLegalMatters?.requiredDocs?.bioDataOfChemist?.message
        }
      /> */}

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
        <OLMSButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submitPersonDayToDay)}
          disabled={false}
          buttonSizeStyle={style.nextButtonSize}
          buttonStyle={style.nextButtonText}
        />
      </View>
    </View>
  );
};
const style = StyleSheet.create({
  section: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    marginBottom: 10,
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
    width: 150,
    marginTop: 10,
  },
  previewButton: {
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -30,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioLabel: {
    fontSize: theme.fontSizes.olms_medium,
    marginTop: 10,
    marginBottom: 5,
  },
  uploadLabel: {
    fontSize: theme.fontSizes.olms_medium,
    marginTop: 15,
    marginBottom: 5,
    fontWeight: '500',
  },
  chemistBox: {
    backgroundColor: theme.colors.olms_primary_white,
    padding: 10,
    borderRadius: 10,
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
  sectionWithRemove: {
    paddingTop: 25,
  },
  removeButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 1,
  },
  cardContent: {
    marginTop: 15,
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
    marginBottom: 20,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 45,
    paddingVertical: 10,
    width: 'auto',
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
  uploadTitle: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
  },
  chemist: {
    display: 'flex',
    flexDirection: 'row',
  },
  astrick: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  description: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_primary_black,
    fontWeight: '500',
    marginVertical: 6,
  },
  title: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_dark_teal,
    fontWeight: 'bold',
  },
});
export default InclusionPersonLegal;
