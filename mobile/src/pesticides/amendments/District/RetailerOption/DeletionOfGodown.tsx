import { zodResolver } from '@hookform/resolvers/zod';
import React,{useState,useEffect} from 'react';
import { useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { Document, Upload } from '../../../../../shared/interfaces/document/document.interface';
import { DocumentSchemaMobile } from '../../../../../shared/validation/schemas';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { Messages } from '../../../../../shared/utilities/messages';
import { theme } from '../../../../theme/core';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { usePesticides } from '../../../../composable/pesticides';
import OLMSFileUploadItem from '../../../../shared/components/OLMSFileUploadItem';
import { RetailAmendmentType } from '../../../../../shared/interfaces/pesticides/amendment/retail/retailAmendmentType';
import { InsecticideApplication } from '../../../../../shared/interfaces/pesticides/insecticide/insecticideApplication.interface';
import { RequiredDocsForDeletionOfSalePoint } from '../../../../../shared/interfaces/pesticides/amendment/retail/retailAllAmendments';
import { nameValidation } from '../../../../../shared/validation/validation-schema';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';

interface Step {
  application: InsecticideApplication;
  nextStep: (data: Partial<RetailAmendmentType>) => void;
  prevStep: () => void;
}


const DeletionOfGodown: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = usePesticides();
  const deletionOfGodown = application?.amendmentData?.deletionOfGodown;
  const Godowndata = application?.formData?.godownAddress;

  const DocSchema = z.object({
    formII: z.array(DocumentSchemaMobile).nonempty('Copy of Principle is required'),
    affidivateFirm: z.array(DocumentSchemaMobile).nonempty('Pest Control Document is required'),
    ownershipDoc: z.array(DocumentSchemaMobile).nonempty('Fugmantation Equip document is required'),
  });

  const defaultValues: Partial<RetailAmendmentType> = {
    deletionOfGodown: {
      chosenGodownAddress: deletionOfGodown?.chosenGodownAddress || '',
      existingGodownAdress: Godowndata || [],
      requiredDocs: {
        formII: deletionOfGodown?.requiredDocs?.formII || [],
        affidivateFirm: deletionOfGodown?.requiredDocs?.affidivateFirm || [],
        ownershipDoc: deletionOfGodown?.requiredDocs?.ownershipDoc || [],
      },
    },
  };

  const validity = z.object({
    deletionOfGodown: z.object({
      chosenGodownAddress: nameValidation('Godown Address'),
      requiredDocs: DocSchema,
    }),
  });

  const formatGodownOptions = () => {
    if (!Godowndata || !Array.isArray(Godowndata)) return [];

    return Godowndata.map((godown, index) => {
      const address = godown.address;
      const addressText = [address.district, address.state].filter(Boolean).join(', ');

      return {
        label: `Godown ${addressText}`,
        value: JSON.stringify(godown.address),
      };
    });
  };

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    trigger,
    clearErrors,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    resolver: zodResolver(validity),
    mode: 'all',
    defaultValues,
  });
  const [hasSingleStorage, setHasSingleStorage] = useState(false);
  useEffect(() => {
    // Check if there's only one storage address
    if (Godowndata &&
      ((Array.isArray(Godowndata) && Godowndata.length === 1) ||
        (!Array.isArray(Godowndata) && Godowndata))) {
      setHasSingleStorage(true);
    } else {
      setHasSingleStorage(false);
    }
  }, [Godowndata]);
  const handleDocumentUpload = async (
    field: keyof RequiredDocsForDeletionOfSalePoint,
    file: Upload,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
        const existingDocs = watch(`deletionOfGodown.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`deletionOfGodown.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
        clearErrors(`deletionOfGodown.requiredDocs.${field}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      console.log('Error uploading file:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (
    field: keyof RequiredDocsForDeletionOfSalePoint,
    fileName: string,
  ) => {
    try {
      console.log('File name to remove:', application?.id);
      if (!application?.id) return;
      showLoading();
      const docs = watch(`deletionOfGodown.requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.deletionOfGodown?.requiredDocs,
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
        `deletionOfGodown.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const submit = (data: Partial<RetailAmendmentType>) => {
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
       {hasSingleStorage ? (
              <View style={styles.warningContainer}>
                <Text style={styles.warningText}>
                  This license has only one storage stock point and cannot be deleted
                </Text>
              </View>
            ) : (
              <>
      <Text style={styles.fieldsheader}>Existing Godown details</Text>

      <View style={styles.section}>
        <OLMSSelectField
          control={control}
          name="deletionOfGodown.chosenGodownAddress"
          label="Existing Godown Address"
          errorMessage={errors?.deletionOfGodown?.chosenGodownAddress?.message}
          data={formatGodownOptions()}
        />
      </View>
      <Text style={styles.fieldsheader}>
        List of the required documents <Text style={styles.astrick}>*</Text>
      </Text>
      <Text>Addition of Godown in the license</Text>

      <OLMSFileUploadItem
        control={control}
        name={`deletionOfGodown.requiredDocs.formII`}
        label="formII"
        text="Request Letter by the applicant in Form – II"
        handleSelectFile={(upload) =>
          handleDocumentUpload('formII' as keyof RequiredDocsForDeletionOfSalePoint, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('formII' as keyof RequiredDocsForDeletionOfSalePoint, name)
        }
        errorMessage={errors?.deletionOfGodown?.requiredDocs?.formII?.message}
      />

      <OLMSFileUploadItem
        control={control}
        name="deletionOfGodown.requiredDocs.affidivateFirm"
        label="affidivateFirm"
        text="Affidavit by the Firm on 100 Rs. Non Judicial Stamp Paper"
        handleSelectFile={(upload) =>
          handleDocumentUpload('affidivateFirm' as keyof RequiredDocsForDeletionOfSalePoint, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('affidivateFirm' as keyof RequiredDocsForDeletionOfSalePoint, name)
        }
        errorMessage={errors?.deletionOfGodown?.requiredDocs?.affidivateFirm?.message}
      />

      <OLMSFileUploadItem
        control={control}
        name="deletionOfGodown.requiredDocs.ownershipDoc"
        label="ownershipDoc"
        text="Ownership Document / Rental Agreement for Sale / Sale Deed for the proposed premises"
        handleSelectFile={(upload) =>
          handleDocumentUpload('ownershipDoc' as keyof RequiredDocsForDeletionOfSalePoint, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('ownershipDoc' as keyof RequiredDocsForDeletionOfSalePoint, name)
        }
        errorMessage={errors?.deletionOfGodown?.requiredDocs?.ownershipDoc?.message}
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
        <OLMSButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submit, handleValidation)}
          //disabled={false}
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.nextButtonText}
        />
      </View>
       </>
                                            )}
    </View>
  );
};

export default DeletionOfGodown;

const styles = StyleSheet.create({
  formContainer: {
    width: '100%',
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
  addressBox: {
    marginTop: 10,
    backgroundColor: theme.colors.olms_light_gray_3,
    padding: 15,
    borderColor: theme.colors.olms_light_gray_2,
    borderWidth: 1,
    borderRadius: 5,
  },
  closeIcon: {
    flexDirection: 'row-reverse',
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
  section: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    marginBottom: 10,
  },
  bottomTextContainer: {
    marginTop: 10,
    marginBottom: 5,
  },
  addButtonContainer: {
    marginTop: 10,
    alignSelf: 'flex-end',
  },
  addButton: {
    width: 170,
  },
  questionText: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
  },
  previewButton: {
    color: theme.colors.olms_medium_gray,
  },
      warningContainer: {
        backgroundColor: '#FFF3E0',
        padding: 15,
        borderRadius: 5,
        marginVertical: 130,
        borderLeftWidth: 4,
        borderLeftColor: 'red',
    },
    warningText: {
      color: 'red',
      fontSize: theme.fontSizes.olms_medium,
    },
});
