import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { Document, Upload } from '../../../../../shared/interfaces/document/document.interface';
import {
  AadharNumberValidation,
  addressValidation,
  nameValidation,
} from '../../../../../shared/validation/validation-schema';
import { DocumentSchemaMobile } from '../../../../../shared/validation/schemas';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { Messages } from '../../../../../shared/utilities/messages';
import { theme } from '../../../../theme/core';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { usePesticides } from '../../../../composable/pesticides';
import OLMSFileUploadItem from '../../../../shared/components/OLMSFileUploadItem';
import { RetailAmendmentType } from '../../../../../shared/interfaces/pesticides/amendment/retail/retailAmendmentType';
import { InsecticideApplication } from '../../../../../shared/interfaces/pesticides/insecticide/insecticideApplication.interface';
import { Address } from '../../../../../shared/interfaces/address/address.interface';
import { RequiredDocsForChangeOfOwnership } from '../../../../../shared/interfaces/pesticides/amendment/retail/retailAllAmendments';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import { InsecticideFirmDetails, RetailerType } from '../../../../../shared/interfaces/pesticides/insecticide/insecticideFirmDetails.interface';
import { getDistrictName, getMandalName, getVillageName } from '../../../../shared/utilities/formDataAddress';
import { decryptAadhaar } from '../../../../../shared/utilities/crypto/aadhaarCryptoUtils';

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


const ChangeOwnership: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = usePesticides();
  const addressFields: { key: keyof ExtendedAddress; label: string }[] = [
    { key: 'coordinates', label: 'Coordinates' },
    { key: 'doorNo', label: 'Door No' },
    { key: 'location', label: 'Street/Area/Location' },
    { key: 'vtc', label: 'Village/Town/City' },
    { key: 'mmc', label: 'Mandal' },
    { key: 'district', label: 'District' },
    { key: 'pinCode', label: 'Pincode' },
  ];

  const changeOfOwnership = application?.amendmentData?.changeOfOwnership;
  const changeOfOwnershipData = application?.formData?.insecticideFirmDetails;

  const DocSchema = z.object({
    formII: z.array(DocumentSchemaMobile).nonempty('Copy of Principle is required'),
    affidivateFirm: z.array(DocumentSchemaMobile).nonempty('Pest Control Document is required'),
    autherizationDocument: z.array(DocumentSchemaMobile).nonempty('Fugmantation Equip document is required'),
  });

  let decryptedAadhaar = changeOfOwnershipData?.concernAdharNumber || '';
  try {
    decryptedAadhaar = decryptAadhaar(changeOfOwnershipData?.concernAdharNumber || '') || '';
  } catch (error) {
    console.error('Error decrypting Aadhaar:', error);
  }

  const defaultValues: Partial<RetailAmendmentType> = {
    changeOfOwnership: {
      proposedOwnerShipDetails: {
        firmName: changeOfOwnership?.proposedOwnerShipDetails?.firmName || '',
        concernName: changeOfOwnership?.proposedOwnerShipDetails?.concernName || '',
        dealerType: changeOfOwnership?.proposedOwnerShipDetails?.dealerType || ('' as RetailerType),
        concernedPersonName: changeOfOwnership?.proposedOwnerShipDetails?.concernedPersonName || '',
        concernAdharNumber: changeOfOwnership?.proposedOwnerShipDetails?.concernAdharNumber || '',
        address: changeOfOwnership?.proposedOwnerShipDetails || ({} as Address),
      } as InsecticideFirmDetails,
      requiredDocs: {
        formII: changeOfOwnership?.requiredDocs?.formII || [],
        affidivateFirm: changeOfOwnership?.requiredDocs?.affidivateFirm || [],
        autherizationDocument: changeOfOwnership?.requiredDocs?.autherizationDocument || [],
      },
    },
  };
  const schema = z.object({
    firmName: nameValidation('Retail Name is required'),
    //concernName: nameValidation('Dealer Name is required'),
    dealerType: z.string().nonempty('Please select at least one dealer type'),
    concernedPersonName: nameValidation('Concerned Person Name'),
    concernAdharNumber: AadharNumberValidation(),
    address:  addressValidation(false,true,false,true,false,true,true),
  });

  const validity = z.object({
    changeOfOwnership: z.object({
      proposedOwnerShipDetails: schema,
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
    field: keyof RequiredDocsForChangeOfOwnership,
    file: Upload,
  ) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
        const existingDocs = watch(`changeOfOwnership.requiredDocs.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`changeOfOwnership.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
        clearErrors(`changeOfOwnership.requiredDocs.${field}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      console.log('Error uploading file:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof RequiredDocsForChangeOfOwnership, fileName: string) => {
    try {
      console.log('File name to remove:', application?.id);
      if (!application?.id) return;
      showLoading();
      const docs = watch(`changeOfOwnership.requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.changeOfOwnership?.requiredDocs,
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
        `changeOfOwnership.requiredDocs.${field}`,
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
  const FirmType = [
    { label: 'PROPRIETOR', value: RetailerType.PROPRIETOR },
    { label: 'MANAGING_DIRECTO/CEO', value: RetailerType.MANAGING_DIRECTOR },
    { label: 'MANAGING_PARTNER', value: RetailerType.MANAGING_PARTNER },
    { label: 'CONVENER', value: RetailerType.CONVENER },
  ];

  const handleValidation = (errors: unknown) => {
    console.log('step data', JSON.stringify(errors));
  };

  return (
    <View style={styles.formContainer}>
      <Text style={styles.fieldsheader}>
        Existing firm details
      </Text>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Name of the Concerned </Text>
        <Text>{changeOfOwnershipData?.concernName ?? '_'}</Text>

        <Text style={styles.sectionTitle}>Adhar Card No:</Text>
        <Text>{decryptedAadhaar ?? '_'}</Text>

        <Text style={styles.sectionTitle}>Address of the concern:</Text>
        {changeOfOwnershipData && typeof changeOfOwnershipData === 'object' ? (
          <View>
            {addressFields.map(({ key, label }) => {
              const value = changeOfOwnershipData?.address?.[key];
              if (!value) return null;

              let displayValue = String(value);

              if (key === 'district') {
                displayValue = getDistrictName(value ?? '') || displayValue;
              } else if (key === 'mmc') {
                displayValue =
                  getMandalName(changeOfOwnershipData?.address?.district ?? '', value ?? '') ||
                  displayValue;
              } else if (key === 'vtc') {
                displayValue =
                  getVillageName(
                    changeOfOwnershipData?.address?.district ?? '',
                    changeOfOwnershipData?.address?.mmc ?? '',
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
        Proposed ownership details <Text style={styles.astrick}>*</Text>
      </Text>
      <View>
        <OLMSInputField
          control={control}
          name={`changeOfOwnership.proposedOwnerShipDetails.firmName`}
          label="Name of the Firm"
          errorMessage={errors.changeOfOwnership?.proposedOwnerShipDetails?.firmName?.message}
        />
        <OLMSInputField
          control={control}
          name={`changeOfOwnership.proposedOwnerShipDetails.concernedPersonName`}
          label="Name of the Concerned "
          errorMessage={errors.changeOfOwnership?.proposedOwnerShipDetails?.concernedPersonName?.message}
        />

        <OLMSSelectField
          label="Ownership type"
          data={FirmType}
          control={control}
          name="changeOfOwnership.proposedOwnerShipDetails.dealerType"
          errorMessage={errors?.changeOfOwnership?.proposedOwnerShipDetails?.dealerType?.message}
        />
        <OLMSInputField
          control={control}
          name={`changeOfOwnership.proposedOwnerShipDetails.concernAdharNumber`}
          label="Aadhaar number of the concerned"
          errorMessage={errors.changeOfOwnership?.proposedOwnerShipDetails?.concernAdharNumber?.message}
          maxLength={12}
        />
      </View>
      <Text style={styles.fieldsheader}>
        Proposed address of concern <Text style={styles.astrick}>*</Text>
      </Text>
      <OLMSAddressField
        control={control}
        namePrefix={`changeOfOwnership.proposedOwnerShipDetails.address`}
        errors={errors.changeOfOwnership?.proposedOwnerShipDetails?.address}
        isDisable={false}
      />
      <Text style={styles.fieldsheader}>
        List of the required documents <Text style={styles.astrick}>*</Text>
      </Text>
      <Text>Change of Ownership</Text>

      <OLMSFileUploadItem
        control={control}
        name={`changeOfOwnership.requiredDocs.formII`}
        label="formII"
        text="Request Letter by the applicant in Form – II"
        handleSelectFile={(upload) =>
          handleDocumentUpload('formII' as keyof RequiredDocsForChangeOfOwnership, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('formII' as keyof RequiredDocsForChangeOfOwnership, name)
        }
        errorMessage={errors?.changeOfOwnership?.requiredDocs?.formII?.message}
      />

      <OLMSFileUploadItem
        control={control}
        name="changeOfOwnership.requiredDocs.affidivateFirm"
        label="affidivateFirm"
        text="Affidavit by the Proprietor/Partner/Managing Director/Managing Partner on 100 Rs. Non Judicial Stamp Paper"
        handleSelectFile={(upload) =>
          handleDocumentUpload('affidivateFirm' as keyof RequiredDocsForChangeOfOwnership, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('affidivateFirm' as keyof RequiredDocsForChangeOfOwnership, name)
        }
        errorMessage={errors?.changeOfOwnership?.requiredDocs?.affidivateFirm?.message}
      />

      <OLMSFileUploadItem
        control={control}
        name="changeOfOwnership.requiredDocs.autherizationDocument"
        label="autherizationDocument"
        text="Latest SSI/MSME/Partnership Deed/Certificate of Incorporation/Memorandum of Articles of Association/Certificate from the Registrar/Proceedings of the Authorities in case of Govt Institutions"
        handleSelectFile={(upload) =>
          handleDocumentUpload('autherizationDocument' as keyof RequiredDocsForChangeOfOwnership, upload)
        }
        handleRemoveFile={(name) =>
          handleRemove('ownautherizationDocumentershipDoc' as keyof RequiredDocsForChangeOfOwnership, name)
        }
        errorMessage={errors?.changeOfOwnership?.requiredDocs?.autherizationDocument?.message}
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

export default ChangeOwnership;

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
    width: Platform.OS === 'android' ? 100 : 100,
 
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
});