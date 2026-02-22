import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import {
  CancelLicenseReqDocs,
  DistrictAmendmentType,
  DocsForFirmSaleAddressChange,
} from '../../../../shared/interfaces/seeds/amendment/amendment.interface';
import { Messages } from '../../../../shared/utilities/messages';
import { useSeeds } from '../../../composable/seeds';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { theme } from '../../../theme/core';
import { formStyles } from '../../steps/formstyles';
import { SeedsDistrictApplication } from '../../../../shared/interfaces/seeds/district/seedsDistrictApplication.interface';
import {
  AmendmentType,
  FormDataType,
  SeedsStateApplicationType,
} from '../../../../shared/interfaces/seeds/seedsTypes';
import { optional, z } from 'zod';
import { addressValidation } from '../../../../shared/validation/validation-schema';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { FirmSaleAddressChangeDocs } from '../../../../shared/utilities/document-preview/seeds-amendments';
import { getDistrictName, getMandalName, getVillageName } from '../../../shared/utilities/formDataAddress';


interface Step {
  application: SeedsDistrictApplication | SeedsStateApplicationType;
  nextStep: (data: Partial<DistrictAmendmentType>) => void;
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

type RequiredDocsFieldPaths = keyof DocsForFirmSaleAddressChange;

const addressFields: { key: keyof ExtendedAddress; label: string }[] = [
  { key: "coordinates", label: "Coordinates" },
  { key: "doorNo", label: "Door No" },
  { key: "location", label: "Street/Area/Location" },
  { key: "vtc", label: "Village/Town/City" },
  { key: "mmc", label: "Mandal" },
  { key: "district", label: "District" },
  { key: "pinCode", label: "Pincode" },
];

const requiredDocsFields: RequiredDocsFieldPaths[] = [
  "requestLetter",
  "originalSeedLicense",
  "affidavit",
  "selfCertified",
  "latestFormD",
  "leaseAgreement",
  "otherDocuments",
];

const ChangeFirmSaleAddress: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const changeFirmSaleAddressData = application?.amendmentData?.changeOfFirmSaleAddress;
  const changeFirmSaleAddressDataFormData = application?.formData?.saleAddress;

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();

  // Helper function to get display value for address fields
  const getAddressDisplayValue = (key: keyof ExtendedAddress, value: string, addressData: ExtendedAddress): string => {
    if (!value) return '';
    
    switch (key) {
      case 'district':
        return getDistrictName(value) || value;
      case 'mmc':
        return getMandalName(addressData.district || '', value) || value;
      case 'vtc':
        return getVillageName(addressData.district || '', addressData.mmc || '', value) || value;
      default:
        return value;
    }
  };

  // Initialize documents state similar to web implementation
  const getInitialDocs = useCallback(
    (data?: DistrictAmendmentType): DocsForFirmSaleAddressChange => ({
      requestLetter:
        data?.changeOfFirmSaleAddress?.requiredDocs?.requestLetter || [],
      originalSeedLicense:
        data?.changeOfFirmSaleAddress?.requiredDocs?.originalSeedLicense || [],
      affidavit: data?.changeOfFirmSaleAddress?.requiredDocs?.affidavit || [],
      selfCertified:
        data?.changeOfFirmSaleAddress?.requiredDocs?.selfCertified || [],
      leaseAgreement:
        data?.changeOfFirmSaleAddress?.requiredDocs?.leaseAgreement || [],
      latestFormD:
        data?.changeOfFirmSaleAddress?.requiredDocs?.latestFormD || [],
      otherDocuments:
        data?.changeOfFirmSaleAddress?.requiredDocs?.otherDocuments || [],
    }),
    []
  );

  const [uploadDocuments, setUploadDocuments] =
    useState<DocsForFirmSaleAddressChange>(() => getInitialDocs(application?.amendmentData));

  const _defaultValues: Partial<DistrictAmendmentType> = {
    changeOfFirmSaleAddress: {
      oldAddress: {
        doorNo: changeFirmSaleAddressDataFormData?.doorNo || '',
        location: changeFirmSaleAddressDataFormData?.location || '',
        district: changeFirmSaleAddressDataFormData?.district || '',
        mmc: changeFirmSaleAddressDataFormData?.mmc || '',
        vtc: changeFirmSaleAddressDataFormData?.vtc || '',
        pinCode: changeFirmSaleAddressDataFormData?.pinCode || '',
        coordinates: changeFirmSaleAddressDataFormData?.coordinates || '',
      },
      address: {
        doorNo: changeFirmSaleAddressData?.address?.doorNo || '',
        location: changeFirmSaleAddressData?.address?.location || '',
        district: changeFirmSaleAddressData?.address?.district || '',
        mmc: changeFirmSaleAddressData?.address?.mmc || '',
        vtc: changeFirmSaleAddressData?.address?.vtc || '',
        pinCode: changeFirmSaleAddressData?.address?.pinCode || '',
        coordinates: changeFirmSaleAddressData?.address?.coordinates || '',
      },
      requiredDocs: changeFirmSaleAddressData?.requiredDocs || ({} as DocsForFirmSaleAddressChange),
    },
  };

  const changeFirmSaleAddressSchema = z.object({
    changeOfFirmSaleAddress: z.object({
      oldAddress: z.object({}).optional(),
      address: addressValidation(true, true, false, true, false, true),
      requiredDocs: z.object(
        Object.fromEntries(
          Object.keys(FirmSaleAddressChangeDocs).map((key) => [
            key,
            key === 'otherDocuments'
              ? z.array(DocumentSchemaMobile).optional()
              : z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
          ]),
        ),
      ),
    }),
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    reset,
    setValue,
    watch,
    trigger,
  } = useForm({
    resolver: zodResolver(changeFirmSaleAddressSchema),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
  }, [changeFirmSaleAddressData, changeFirmSaleAddressDataFormData, control, reset]);

  // Update documents state when amendment data changes (similar to web implementation)
  useEffect(() => {
    const requiredDocs = application?.amendmentData?.changeOfFirmSaleAddress?.requiredDocs;
    if (requiredDocs) {
      setUploadDocuments(getInitialDocs(application?.amendmentData));
      reset({
        ...control._defaultValues,
        changeOfFirmSaleAddress: {
          ...control._defaultValues?.changeOfFirmSaleAddress,
          address: application?.amendmentData?.changeOfFirmSaleAddress?.address || {},
          requiredDocs: requiredDocs || {},
        },
      });
    }
  }, [application?.amendmentData, control, reset, getInitialDocs]);

  const handleDocumentUpload = async (field: keyof DocsForFirmSaleAddressChange, file: Upload) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url ,label}) => ({ name, id, url ,label}));
        const existingDocs = watch(`changeOfFirmSaleAddress.requiredDocs.${field}`) || [];

        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`changeOfFirmSaleAddress.requiredDocs.${field}`, updatedDocs, {
          shouldValidate: true,
        });

        // Update local state similar to web implementation
        setUploadDocuments(prev => ({
          ...prev,
          [field]: updatedDocs,
        }));
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleFileUploadRemove = async (
    field: keyof DocsForFirmSaleAddressChange,
    fileName: string,
  ) => {
    try {
      if (!application?.id) return;
      showLoading();
      const docs = watch(`changeOfFirmSaleAddress.requiredDocs.${field}`) || [];
      const removeDoc = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.changeOfFirmSaleAddress?.requiredDocs,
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

      if (removeDoc && application.id)
        await deleteUploadFile(removeDoc.url, application.id, updatedApplication);
      
      const filteredDocs = docs.filter((doc) => doc.name !== fileName);
      setValue(
        `changeOfFirmSaleAddress.requiredDocs.${field}`,
        filteredDocs,
      );

      // Update local state similar to web implementation
      setUploadDocuments(prev => ({
        ...prev,
        [field]: filteredDocs,
      }));
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  const renderExistingAddress = () => {
    const saleAddress = application?.formData?.saleAddress as ExtendedAddress;
    
    return (
      <View style={style.existingAddressContainer}>
        <Text style={style.existingAddressTitle}>Existing Premises Address</Text>
        <Text style={style.firmName}>{application?.formData?.firmDetails?.firmName}</Text>
        
        {saleAddress && typeof saleAddress === "object" ? (
          <View>
            {addressFields.map(({ key, label }) => {
              const value = saleAddress[key];
              if (!value) return null;
              
              // Get display value using utility functions for district, mandal, and village
              const displayValue = getAddressDisplayValue(key, String(value), saleAddress);
              
              return (
                <View key={key} style={style.addressField}>
                  <Text style={style.addressLabel}>{label}:</Text>
                  <Text style={style.addressValue}>{displayValue}</Text>
                </View>
              );
            })}
          </View>
        ) : (
          <Text style={style.noDataText}>No Address Data Available</Text>
        )}
      </View>
    );
  };

  const renderDocumentBox = () => (
    <View>
      {requiredDocsFields.map((field) => (
        <View key={field}>
          <OLMSFileUploadItem
            control={control}
            text={FirmSaleAddressChangeDocs[field]}
            name={`changeOfFirmSaleAddress.requiredDocs.${field}`}
            label={field}
            handleSelectFile={(upload) =>
              handleDocumentUpload(field, upload)
            }
            handleRemoveFile={(name) =>
              handleFileUploadRemove(field, name)
            }
            errorMessage={
              errors.changeOfFirmSaleAddress?.requiredDocs?.[field]?.message
            }
          />
        </View>
      ))}
    </View>
  );

  const submitFirmSaleAddressChange = (data: Partial<DistrictAmendmentType>) => {
  
    nextStep(data);
  };
  const handleValidation = (errors: unknown) => {
    console.log('errors for step one', JSON.stringify(errors));
  };
  const handlePrevious = () => {
    prevStep();
  };

  return (
    <>
      {/* Existing Address Display - Similar to web implementation */}
      {renderExistingAddress()}
      
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          Proposed Firm Sale Address
          <Text style={{ color: 'red' }}> *</Text>
        </Text>
      </View>
      <OLMSAddressField
        control={control}
        namePrefix={'changeOfFirmSaleAddress.address'}
        errors={errors.changeOfFirmSaleAddress?.address}
        onAddressSelect={(data) => {
          // Update the entire address object, including coordinates
          setValue(`changeOfFirmSaleAddress.address`, {
            ...watch('changeOfFirmSaleAddress.address'), // Preserve existing address fields
            coordinates: data?.coordinates || '', // Update only the coordinates field
          });
          trigger(`changeOfFirmSaleAddress.address`);
        }}
        isGeo
      />
      
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          List of Required Documents
          <Text style={{ color: 'red' }}> *</Text>
        </Text>
      </View>
      <Text style={style.subHeadingText}>
        Change of Firm Sale Address
      </Text>
      {renderDocumentBox()}
      
      <View style={style.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.back}
          onPress={handlePrevious}
          leftIcon="chevron-back"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.buttonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submitFirmSaleAddressChange, handleValidation)}
          rightIcon="chevron-forward"
          // disabled={!isValid || isSubmitting}
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </>
  );
};

const style = StyleSheet.create({
  headingTextContainer: {
    flexDirection: 'row',
    marginBottom: 10,
    marginTop: 20,
  },
  section: {
    marginBottom: 10,
  },
  headingText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 600,
    color: theme.colors.olms_dark_teal,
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
  // New styles for existing address display (similar to web implementation)
  existingAddressContainer: {
    backgroundColor: '#F4F4F4',
    borderRadius: 8,
    padding: 16,
    marginTop: 16,
    marginBottom: 16,
  },
  existingAddressTitle: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: '600',
    color: theme.colors.olms_primary_black,
    marginBottom: 8,
  },
  firmName: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    marginBottom: 12,
  },
  addressField: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  addressLabel: {
    fontSize: theme.fontSizes.olms_small,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginRight: 8,
  },
  addressValue: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_primary_black,
    flex: 1,
  },
  noDataText: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_primary_black,
    fontStyle: 'italic',
  },
  documentItem: {
    marginBottom: 16,
  },
});

export default ChangeFirmSaleAddress;
