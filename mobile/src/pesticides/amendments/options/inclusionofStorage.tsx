import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, Platform } from 'react-native';
import { useForm, useFieldArray } from 'react-hook-form';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { zodResolver } from '@hookform/resolvers/zod';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import { RequiredDocsForStorageStockPoint } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import { inclusionOfStorageStockPoint } from '../../../../shared/interfaces/checkList/pestcides/manufacture/newManufactureCheckList';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { PesticidesManufacturingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { ManufacturingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { z } from 'zod';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { addressValidation } from '../../../../shared/validation/validation-schema';
import { usePesticides } from '../../../composable/pesticides';
import { BioPesticideTypes } from '../../../../shared/interfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface';
import { BioPesticidesApplication } from '../../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesApplication.interface';
import { getDistrictName, getMandalName, getVillageName } from '../../../shared/utilities/formDataAddress';

interface Step {
    application: PesticidesManufacturingApplication | BioPesticidesApplication;
    nextStep: (data: Partial<ManufacturingAmendmentType | BioPesticideTypes>) => void;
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
const InclusionOfStorage: React.FC<Step> = ({ application, nextStep, prevStep }) => {
    const inclusionofStorage = application?.amendmentData?.inclusionOfStorageStockPoint;
    const existedStorageAddress = application?.formData?.storageAddress;
    const addressFields: { key: keyof ExtendedAddress; label: string }[] = [
      { key: "coordinates", label: "Coordinates" },
      { key: "doorNo", label: "Door No" },
      { key: "location", label: "Street/Area/Location" },
      { key: "vtc", label: "Village/Town/City" },
      { key: "mmc", label: "Mandal" },
      { key: "district", label: "District" },
      { key: "pinCode", label: "Pincode" },
    ];
    const defaultValues: Partial<ManufacturingAmendmentType | BioPesticideTypes> = {
        inclusionOfStorageStockPoint:
        {
            proposedStorageAddress: inclusionofStorage?.proposedStorageAddress || [
                {
                    doorNo: '',
                    location: '',
                    vtc: '',
                    mmc: '',
                    district: '',
                    state: '',
                    pinCode: '',

                },
            ],
            requiredDocs: {
                ownershipCertificate: inclusionofStorage?.requiredDocs?.ownershipCertificate || [] as Document[],
                proposedStorageStock: inclusionofStorage?.requiredDocs?.proposedStorageStock || [] as Document[],
                copyOfLicense: inclusionofStorage?.requiredDocs?.copyOfLicense || [] as Document[],
            }
        },
    };
    const StorageAddressInclusionSchema = z.object({
        inclusionOfStorageStockPoint: z.object({
            proposedStorageAddress: z.array(addressValidation(false ,true, false, true, false, true)),
            requiredDocs: z.object({
                ownershipCertificate: z
                    .array(DocumentSchemaMobile)
                    .nonempty('Ownership Certificate document is required'),
                proposedStorageStock: z
                    .array(DocumentSchemaMobile)
                    .nonempty('Proposed Storage Stock document is required'),
                copyOfLicense: z.array(DocumentSchemaMobile).nonempty('Copy Of License document is required'),
            }),
        }),
    });
    const {
        control,
        formState: { errors, isValid, isSubmitting },
        handleSubmit,
        setValue,
        watch
    } = useForm({
        resolver: zodResolver(StorageAddressInclusionSchema),
        mode: 'onChange',
        defaultValues,
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'inclusionOfStorageStockPoint.proposedStorageAddress',
    });
    const submitInclusionStorage = (data: Partial<ManufacturingAmendmentType | BioPesticideTypes>) => {
        console.log('Validated Data:', data);
   
        nextStep(data);
    };
    const { fileUpload, deleteUploadFile } = usePesticides();
    const { showLoading, hideLoading } = useLoadingSpinner();
    const handleFileUpload = async (field: keyof RequiredDocsForStorageStockPoint, file: Upload) => {
        if (!file || !application?.id) return;
        showLoading();
        try {
            const res = await fileUpload(application.id, file);

            if (res && Array.isArray(res[field])) {
                const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
                const existingDocuments = watch(`inclusionOfStorageStockPoint.requiredDocs.${field}`) || [];
                const updatedDocs = [...existingDocuments, ...newDocs].filter(
                    (doc, index, self) =>
                        index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
                );
                setValue(`inclusionOfStorageStockPoint.requiredDocs.${field}`, updatedDocs, {
                    shouldValidate: true,
                });
             
            }
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            hideLoading();
        }
    };

    const handleFileUploadRemove = async (field: keyof RequiredDocsForStorageStockPoint, fileName: string) => {
        try {
            if (!application?.id) return;
            showLoading();
            const docs = watch(`inclusionOfStorageStockPoint.requiredDocs.${field}`) || [];
            const removeDoc = docs.find((doc) => doc.name === fileName);

            const updatedApplication: any = {
                ...application,
                amendmentData: {
                    ...application?.amendmentData,
                    requiredDocs: {
                        ...application?.amendmentData?.inclusionOfStorageStockPoint?.requiredDocs,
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
            setValue(
                `inclusionOfStorageStockPoint.requiredDocs.${field}`,
                docs.filter((doc) => doc.name !== fileName),
            );
        } catch (error) {
            console.error(error);
        } finally {
            hideLoading();
        }
    };

    const handlePrevious = () => {
        prevStep();
    };
    return (
      <View>
        <View style={style.textView}>
          <Text style={style.fieldsheader}>Existing storage address</Text>
        </View>
        <View style={style.section}>
          <Text style={style.sectionTitle}>Existing premises address</Text>
          {existedStorageAddress && typeof existedStorageAddress === "object" ? (
    <View>
      {addressFields.map(({ key, label }) => {
        const value = existedStorageAddress[key];
        if (!value) return null;

        let displayValue = String(value);

        if (key === "district") {
          displayValue = getDistrictName(value ?? "") || displayValue;
        } else if (key === "mmc") {
          displayValue = getMandalName(existedStorageAddress.district ?? "", value ?? "") || displayValue;
        } else if (key === "vtc") {
          displayValue = getVillageName(
            existedStorageAddress.district ?? "",
            existedStorageAddress.mmc ?? "",
            value ?? ""
          ) || displayValue;
        }
        
        return (
          <Text style={style.sectionData} key={key}>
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

        <View style={style.headingTextContainer}>
          <Text style={style.headingText}>
            Proposed Storage Address
            <Text style={{ color: 'red' }}> *</Text>
          </Text>
        </View>

        {/* Render each firm name + address block */}
        {fields.map((field, index) => (
          <View key={field.id} style={style.insideAddress}>
            <View style={style.removeContainer}>
              <Text style={style.cardHeader}>New Storage address {index + 1}</Text>
              {fields.length > 1 && (
                <TouchableOpacity onPress={() => remove(index)} style={style.closeIcon}>
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={18}
                    color={theme.colors.olms_error_red}
                  />
                </TouchableOpacity>
              )}
            </View>
            <OLMSAddressField
              control={control}
              namePrefix={`inclusionOfStorageStockPoint.proposedStorageAddress.${index}`}
              errors={errors.inclusionOfStorageStockPoint?.proposedStorageAddress?.[index]}
              isDisable={false}
            />
            {index === fields.length - 1 && (
                  <View style={style.addButtonContainer}>
              <OLMSButton
                title={'+ Add storage'}
                onPress={() =>
                  append({
                    doorNo: '',
                    location: '',
                    vtc: '',
                    mmc: '',
                    district: '',
                    state: '',
                    pinCode: '',
                  })
                }
                disabled={false}
                buttonSizeStyle={style.addButton}
                buttonStyle={style.previewButton}
              />
            </View>
            )}
          </View>
        ))}
        <View style={style.headingTextContainer}>
          <Text style={style.headingText}>
            {Messages.DisplayMessages.ammendments.notifiedVarieties.requiredDocuments}
            <Text style={{ color: 'red' }}> *</Text>
          </Text>
        </View>
        <Text style={style.sectionData}>Inclusion of storage Stock Point</Text>
        {inclusionOfStorageStockPoint[0].newManufactureLicense.map((item) => (
          <View key={item.key}>
            <OLMSFileUploadItem
              control={control}
              text={item.text}
              name={`inclusionOfStorageStockPoint.requiredDocs.${item.key as keyof RequiredDocsForStorageStockPoint}`}
              label={`${item.key as keyof RequiredDocsForStorageStockPoint}`}
              handleSelectFile={(upload) =>
                handleFileUpload(`${item.key}` as keyof RequiredDocsForStorageStockPoint, upload)
              }
              handleRemoveFile={(name) =>
                handleFileUploadRemove(
                  `${item.key}` as keyof RequiredDocsForStorageStockPoint,
                  name,
                )
              }
              errorMessage={
                errors.inclusionOfStorageStockPoint?.requiredDocs?.[
                  item.key as keyof RequiredDocsForStorageStockPoint
                ]?.message
              }
            />
          </View>
        ))}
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
            onPress={handleSubmit(submitInclusionStorage)}
            disabled={false}
            buttonSizeStyle={style.nextButtonSize}
            buttonStyle={style.nextButtonText}
          />
        </View>
      </View>
    );
}
const style = StyleSheet.create({
    textView: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    fieldsheader: {
        fontSize: theme.fontSizes.olms_large,
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        color: theme.colors.olms_dark_teal,
        marginTop: 10,
    },
    section: {
        marginTop: 10,
        backgroundColor: '#F5F5F5',
        padding: 15,
        marginBottom: 10,
        borderRadius: 5,
    },
    sectionTitle: {
        fontWeight: 700,
        fontSize: theme.fontSizes.olms_medium,
    },
    sectionData: {
        fontSize: theme.fontSizes.olms_medium,
        marginTop: 5,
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
    addressContainer: { backgroundColor: theme.colors.olms_white_smoke, borderRadius: 10 },
    insideAddress: {
        backgroundColor: theme.colors.olms_white_smoke,
        borderRadius: 10,
        padding: 10,
        width: '100%',
        borderWidth: 1,
        borderColor: theme.colors.olms_light_gray,
        marginTop: 10,
    },
    removeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    requiredIcon: {
        color: theme.colors.olms_error_red,
        marginTop: 5,
        marginLeft: 5,
        fontSize: theme.fontSizes.olms_normal,
    },
    closeIcon: { flexDirection: 'row-reverse' },
    cardHeader: {
        textAlign: 'left',
        fontSize: theme.fontSizes.olms_medium,
        letterSpacing: 0,
        color: theme.colors.olms_primary_black,
        opacity: 1,
        marginTop: 5,
    },
  addButton: {
    width: 170,
  },
 nextButtonSize: {

  },
  nextButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
        marginBottom: 20,
    },
    prevButtonSize: {
        width: Platform.OS === 'android' ? 'auto' : 140,
        height: Platform.OS === 'android' ? 50 : 70,
        color: theme.colors.olms_primary_white,
        fontSize: theme.fontSizes.olms_normal,
        marginRight: Platform.OS === 'android' ? 0 : 100,
    },
    preButtonText: {
      color: theme.colors.olms_primary_white,
      fontWeight: Platform.OS === 'android' ? '500' : '600',
    },
    previewButton: {
        paddingLeft: Platform.OS === 'android' ? 10 : 30,
        paddingRight: Platform.OS === 'android' ? 10 : 20,
        marginBottom: Platform.OS === 'android' ? 0 : 20,
        marginLeft: Platform.OS === 'android' ? 0 : -20,
        color: theme.colors.olms_primary_white,
        fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  addButtonContainer: {
    marginTop: 10,
    alignSelf: 'flex-end',
  },
});
export default InclusionOfStorage;


