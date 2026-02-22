import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { Document, Upload } from '../../../../../shared/interfaces/document/document.interface';
import {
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
import { Address } from '../../../../../shared/interfaces/address/address.interface';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import { FertilizersWholesaleApplication } from '../../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import {
  FertilizersManufacturingLicenseAmendments,
  RequiredDocsForManufacturingAddress,
} from '../../../../../shared/interfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import { saleUnitDocs } from '../../../../../shared/utilities/document-preview/fertilizers';
import OLMSFButton from '../../../../shared/components/OLMSFButton';
import { FertilizerRetailApplication } from '../../../../../shared/interfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { StepProps } from '../../Marketing Retailer/marketingRetailerAmandments';
import { FertilizersFLicenseAmendments } from '../../../../../shared/utilities/enum/amendments';


const changeInSaleUnit: React.FC<StepProps> = ({ application, nextStep, prevStep, draftApplication, registerSubmit, onDirtyChange }) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = usePesticides();

  const changeInAddressOfManufacturingDetails =
    application?.amendmentData?.changeInAddressOfManufacturingDetails;
  const saleAddress = application?.formData?.saleAddress;
  const changeInSaleUnit = application?.formData?.businessDetails?.nameOfConcern;

  const DocSchema = z.object({
    requestLetter: z.array(DocumentSchemaMobile).nonempty('Copy of Request Letter is required'),
    // challan: z.array(DocumentSchemaMobile).nonempty('Pest Control Document is required'),
    existingFormF: z.array(DocumentSchemaMobile).nonempty('Copy of Form A2 is required'),
    proofOfLeaseDeed: z.array(DocumentSchemaMobile).nonempty('Proof of Lease deed is required'),
    taxReceipt: z.array(DocumentSchemaMobile).nonempty('Tax receipt is required'),
    gstProofOfAddress: z.array(DocumentSchemaMobile).nonempty('GST proof of address is required'),
  });

  const _defaultValues: Partial<FertilizersManufacturingLicenseAmendments> = {
    changeInAddressOfManufacturingDetails: draftApplication?.changeInAddressOfManufacturingDetails ?? {
      existingManufacturingUnit: changeInSaleUnit || '',
      existingManufacturingUnitAddress: saleAddress || ({} as Address),
      proposedManufaturingAddress:
        changeInAddressOfManufacturingDetails?.proposedManufaturingAddress ?? ({} as Address),
      requiredDocs: {
        requestLetter: changeInAddressOfManufacturingDetails?.requiredDocs?.requestLetter || [],
        // challan: changeInAddressOfManufacturingDetails?.requiredDocs?.challan || [],
        existingFormF: changeInAddressOfManufacturingDetails?.requiredDocs?.existingFormF || [],
        proofOfLeaseDeed:
          changeInAddressOfManufacturingDetails?.requiredDocs?.proofOfLeaseDeed || [],
        taxReceipt: changeInAddressOfManufacturingDetails?.requiredDocs?.taxReceipt || [],
        gstProofOfAddress:
          changeInAddressOfManufacturingDetails?.requiredDocs?.gstProofOfAddress || [],
      },
    },
  };
  const schema = z.object({
    firmName: nameValidation('Retail Name is required'),
    address: addressValidation(),
  });

  const validity = z.object({
    changeInAddressOfManufacturingDetails: z.object({
      proposedManufaturingAddress: addressValidation(true, true, false, true, false),
      requiredDocs: DocSchema,
    }),
  });

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    trigger,
    clearErrors,
    formState: { errors, isSubmitting, isValid, isDirty },
    reset
  } = useForm({
    resolver: zodResolver(validity),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    if(onDirtyChange)
    onDirtyChange(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    if (registerSubmit) {
      // wrap your handleSubmit so it both validates & then calls nextStep
      registerSubmit(() =>
        handleSubmit((data) => {
          nextStep('changeInAddressOfManufacturingDetails', { changeInAddressOfManufacturingDetails: data.changeInAddressOfManufacturingDetails });
        })()
      );
    }
  }, [handleSubmit, nextStep, registerSubmit]);



  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
  }, [application, draftApplication, reset]);

    console.log('draft application from change  unit address: ' , draftApplication)

  const handleDocumentUpload = async (
    field: keyof RequiredDocsForManufacturingAddress,
    file: Upload,
  ) => {
    if (!file || !application?.id) {
      console.log('File or application ID is missing:', { file, applicationId: application?.id });
      return;
    }
    console.log('Starting file upload:', { field, file });

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      console.log('File upload response:', res);

      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url ,label}) => ({ name, id, url ,label}));
         const existingDocs =
          watch(`changeInAddressOfManufacturingDetails.requiredDocs.${field}`) || [];


        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );
        console.log('Updated documents after merging:', updatedDocs);

        setValue(`changeInAddressOfManufacturingDetails.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });
        clearErrors(`changeInAddressOfManufacturingDetails.requiredDocs.${field}`);
      } else {
        console.log('No documents found in the response for field:', field);
      }
    } catch (error) {
      console.error('Upload error:', error);
      console.log('Error uploading file:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (
    field: keyof RequiredDocsForManufacturingAddress,
    fileName: string,
  ) => {
    try {
      console.log('File name to remove:', application?.id);
      if (!application?.id) return;
      showLoading();
      const docs = watch(`changeInAddressOfManufacturingDetails.requiredDocs.${field}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.changeInAddressOfManufacturingDetails?.requiredDocs,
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
        `changeInAddressOfManufacturingDetails.requiredDocs.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const renderDocumentBox = () => (
    <View>
      {Object.entries(saleUnitDocs).map(([key, text]) => (
        <View key={key}>
          <OLMSFileUploadItem
            control={control}
            text={text}
            name={`changeInAddressOfManufacturingDetails.requiredDocs.${key as keyof RequiredDocsForManufacturingAddress}`}
            label={key}
            handleSelectFile={(upload) =>
              handleDocumentUpload(key as keyof RequiredDocsForManufacturingAddress, upload)
            }
            handleRemoveFile={(name) =>
              handleRemove(key as keyof RequiredDocsForManufacturingAddress, name)
            }
            errorMessage={
              errors.changeInAddressOfManufacturingDetails?.requiredDocs?.[
                key as keyof RequiredDocsForManufacturingAddress
              ]?.message
            }
          />
        </View>
      ))}
    </View>
  );

  const submit = (data: Partial<FertilizersManufacturingLicenseAmendments>) => {
    console.log(
      'Validated Data for Amendment step of Inclusion Person Responsible Day to Day:',
      data,
    );
    if (data.changeInAddressOfManufacturingDetails) {
      nextStep('changeInAddressOfManufacturingDetails', { changeInAddressOfManufacturingDetails: data.changeInAddressOfManufacturingDetails });
    }
  };

  const handleValidation = (errors: unknown) => {
    console.log('step data', JSON.stringify(errors));
  };

  return (
    <View style={styles.formContainer}>
      <Text style={styles.fieldsheader}>Existing firm details</Text>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Firm Name: </Text>
        <Text>{changeInSaleUnit}</Text>

        <Text style={styles.sectionTitle}>Address of the firm: </Text>
        <Text>
          {' '}
          {saleAddress
            ? `${saleAddress?.doorNo}, ${saleAddress?.location}, ${saleAddress?.district},${saleAddress?.subDivision}, ${saleAddress?.pinCode}`
            : '—'}
        </Text>
      </View>
      <Text style={styles.fieldsheader}>
        Proposed sale unit address <Text style={styles.astrick}>*</Text>
      </Text>
      {/* <OLMSAddressField
        control={control}
        namePrefix={`changeInAddressOfManufacturingDetails.proposedManufaturingAddress`}
        errors={errors.changeInAddressOfManufacturingDetails?.proposedManufaturingAddress}
        // isDisable={false}
        isGeo={false}
      /> */}
      <OLMSAddressField
        control={control}
        namePrefix={`changeInAddressOfManufacturingDetails.proposedManufaturingAddress`}
        errors={errors?.changeInAddressOfManufacturingDetails?.proposedManufaturingAddress}
        onAddressSelect={(data) => {
          setValue(
            `changeInAddressOfManufacturingDetails.proposedManufaturingAddress.coordinates`,
            data?.coordinates,
          );
          trigger(`changeInAddressOfManufacturingDetails.proposedManufaturingAddress.coordinates`);
        }}
        isGeo={true}
      />
      <Text style={styles.fieldsheader}>
        List of the required documents <Text style={styles.astrick}>*</Text>
      </Text>
      <Text>{FertilizersFLicenseAmendments.CHANGE_IN_ADDRESS_OF_MANUFACTURING_UNIT}</Text>
      {renderDocumentBox()}

      <View style={styles.textContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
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
          onPress={handleSubmit(submit, handleValidation)}
          isValid={isValid}
          //disabled={false}
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.nextButtonText}
        />
      </View>
    </View>
  );
};

export default changeInSaleUnit;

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
    width: Platform.OS === 'android' ? 100 : 140,
    height: Platform.OS === 'android' ? 50 : 70,
    borderWidth: 1,
    borderColor: theme.colors.olms_success_green,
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
