import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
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
import { Address } from '../../../../../shared/interfaces/address/address.interface';
import { addressValidation } from '../../../../../shared/validation/validation-schema';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import OLMSRadioGroup from '../../../../shared/components/OLMSRadioGroup';
import { getDistrictName, getMandalName, getVillageName } from '../../../../shared/utilities/formDataAddress';


interface Step {
  application: InsecticideApplication;
  nextStep: (data: Partial<RetailAmendmentType>) => void;
  prevStep: () => void;
}
interface ExtendedAddress {
  coordinates?: string;
  doorNo?: string;
  location?: string;
  vtc?: string;
  mmc?: string;
  district?: string;
  pinCode?: string;
}

const ChangeSalePoint: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = usePesticides();

  const addressFields: { key: keyof ExtendedAddress; label: string }[] = [
    { key: "coordinates", label: "Coordinates" },
    { key: "doorNo", label: "Door No" },
    { key: "location", label: "Street/Area/Location" },
    { key: "vtc", label: "Village/Town/City" },
    { key: "mmc", label: "Mandal" },
    { key: "district", label: "District" },
    { key: "pinCode", label: "Pincode" },
  ];

  const chageOfSalePoint = application?.amendmentData?.changeOfSalePoint;
  const chageOfSalePointData = application?.formData?.salePointAddress?.address;

  const DocSchema = z.object({
    formII: z.array(DocumentSchemaMobile).nonempty('Copy of Principle is required'),
    affidivateFirm: z.array(DocumentSchemaMobile).nonempty('Pest Control Document is required'),
    ownershipDoc: z.array(DocumentSchemaMobile).nonempty('Fugmantation Equip document is required'),
  });

  const defaultValues: Partial<RetailAmendmentType> = {
    changeOfSalePoint: {
      proposedSalePointAddress: {
        address: chageOfSalePoint?.proposedSalePointAddress?.address || {} as Address,
      },
      situatedInResidentialArea: chageOfSalePoint?.situatedInResidentialArea || false,
      foodArticlesInAbovePremises: chageOfSalePoint?.foodArticlesInAbovePremises || false,
      requiredDocs: {
        formII: chageOfSalePoint?.requiredDocs?.formII || [],
        affidivateFirm: chageOfSalePoint?.requiredDocs?.affidivateFirm || [],
        ownershipDoc: chageOfSalePoint?.requiredDocs?.ownershipDoc || [],
      },
    },
  };
  const validity = z.object({
    changeOfSalePoint: z.object({
      proposedSalePointAddress: z.object({
        address: addressValidation(true, true, false, true, false, true),
      }),
      situatedInResidentialArea: z.boolean({ required_error: 'Mandatory selection' }),
      foodArticlesInAbovePremises: z.boolean({ required_error: 'Mandatory selection' }),
      requiredDocs: DocSchema,
    }),
  });

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    resolver: zodResolver(validity),
    mode: 'all',
    defaultValues,
  });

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
        const existingDocs = watch(`changeOfSalePoint.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`changeOfSalePoint.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
        clearErrors(`changeOfSalePoint.requiredDocs.${field}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      console.log('Error uploading file:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof RequiredDocsForDeletionOfSalePoint, fileName: string) => {
    try {
      console.log('File name to remove:', application?.id);
      if (!application?.id) return;
      showLoading();
      const docs = watch(`changeOfSalePoint.requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.changeOfSalePoint?.requiredDocs,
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
        `changeOfSalePoint.requiredDocs.${field}`,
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
      <Text style={styles.fieldsheader}>Existing Sale Point Address Details</Text>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Address of the firm:</Text>
        {chageOfSalePointData && typeof chageOfSalePointData === 'object' ? (
          <View>
            {addressFields.map(({ key, label }) => {
              const value = chageOfSalePointData[key];
              if (!value) return null;

              let displayValue = String(value);

              if (key === 'district') {
                displayValue = getDistrictName(value ?? '') || displayValue;
              } else if (key === 'mmc') {
                displayValue =
                  getMandalName(chageOfSalePointData.district ?? '', value ?? '') || displayValue;
              } else if (key === 'vtc') {
                displayValue =
                  getVillageName(
                    chageOfSalePointData.district ?? '',
                    chageOfSalePointData.mmc ?? '',
                    value ?? '',
                  ) || displayValue;
              }

              return (
                <Text style={styles.sectionData} key={key}>
                  {label}
                  <Text>
                    {' : - '}
                    {displayValue}
                  </Text>
                </Text>
              );
            })}
          </View>
        ) : (
          <Text>No Address Data Available</Text>
        )}
      </View>

      <Text style={styles.fieldsheader}>
        Proposed Stored/stocked address<Text style={styles.astrick}>*</Text>
      </Text>
      <OLMSAddressField
        control={control}
        namePrefix={`changeOfSalePoint.proposedSalePointAddress.address`}
        errors={errors.changeOfSalePoint?.proposedSalePointAddress?.address}
        isDisable={false}
        isGeo={true}
      />

      <View style={styles.bottomTextContainer}>
        <Text style={styles.questionText}>
          Whether any of above premises is situated in residential area
          <Text style={styles.requiredIcon}> *</Text>
        </Text>
      </View>
      <OLMSRadioGroup
        control={control}
        name={`changeOfSalePoint.situatedInResidentialArea`}
        trueLabelText="Yes"
        falseLabelText="No"
      />
      <View style={styles.bottomTextContainer}>
        <Text style={styles.questionText}>
          Whether food articles are also stored in any of the above premises
          <Text style={styles.requiredIcon}> *</Text>
        </Text>
      </View>
      <OLMSRadioGroup
        control={control}
        name={`changeOfSalePoint.foodArticlesInAbovePremises`}
        trueLabelText="Yes"
        falseLabelText="No"
      />
      <Text style={styles.fieldsheader}>
        List of the required documents <Text style={styles.astrick}>*</Text>
      </Text>
      <Text>Change of Sale Point</Text>

      <OLMSFileUploadItem
        control={control}
        name={`changeOfSalePoint.requiredDocs.formII`}
        label="formII"
        text="Request Letter by the applicant in Form – II"
        handleSelectFile={(upload) =>
          handleDocumentUpload('formII' as keyof RequiredDocsForDeletionOfSalePoint, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('formII' as keyof RequiredDocsForDeletionOfSalePoint, name)
        }
        errorMessage={errors?.changeOfSalePoint?.requiredDocs?.formII?.message}
      />

      <OLMSFileUploadItem
        control={control}
        name="changeOfSalePoint.requiredDocs.affidivateFirm"
        label="affidivateFirm"
        text="Affidavit by the Firm on 100 Rs. Non Judicial Stamp Paper"
        handleSelectFile={(upload) =>
          handleDocumentUpload('affidivateFirm' as keyof RequiredDocsForDeletionOfSalePoint, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('affidivateFirm' as keyof RequiredDocsForDeletionOfSalePoint, name)
        }
        errorMessage={errors?.changeOfSalePoint?.requiredDocs?.affidivateFirm?.message}
      />

      <OLMSFileUploadItem
        control={control}
        name="changeOfSalePoint.requiredDocs.ownershipDoc"
        label="ownershipDoc"
        text="Ownership Document / Rental Agreement for Sale / Sale Deed for the proposed premises"
        handleSelectFile={(upload) =>
          handleDocumentUpload('ownershipDoc' as keyof RequiredDocsForDeletionOfSalePoint, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('ownershipDoc' as keyof RequiredDocsForDeletionOfSalePoint, name)
        }
        errorMessage={errors?.changeOfSalePoint?.requiredDocs?.ownershipDoc?.message}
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
    </View>
  );
};

export default ChangeSalePoint;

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
    width: Platform.OS === 'android' ? 110 : 100,


  },
  preButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 45,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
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
  section: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    marginBottom: 10,
  },
  sectionTitle: {
    fontWeight: 700,
    fontSize: theme.fontSizes.olms_medium,
    paddingTop: 10,
  },
  sectionData: {
    fontSize: theme.fontSizes.olms_medium,
    marginTop: 5,
  },
  bottomTextContainer: {
    marginTop: 10,
    marginBottom: 5,
  },
  questionText: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
  },
});
