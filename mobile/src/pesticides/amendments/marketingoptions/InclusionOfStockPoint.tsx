
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { Path, useFieldArray, useForm } from 'react-hook-form';
import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';

import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { zodResolver } from '@hookform/resolvers/zod';

import { pesticidesMarketingInclusionOfStoragePoint } from '../../../../shared/utilities/document-preview/pesticidesmarketing';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import { InclusionOfSalePoint, RequiredDocsForSaleStockPoint } from '../../../../shared/interfaces/pesticides/amendment/marketing/inclusionAndDeletionOfStoragePoint'
import locations from '../../../../shared/locations/districts.json';
import { storageAddressSchema } from '../../../../shared/validation/PesticidesMarketingAmendmentSchema';
import { MarketingAmendmentType } from '../../../../shared/interfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { useSeeds } from '../../../composable/seeds';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { PesticidesMarketingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { z } from 'zod';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import { addressSchema } from '../../../../shared/validation/fertilizers-license-schemas';

// type pesticidesMarketingInclusionOfStoragePoint = keyof typeof pesticidesMarketingInclusionOfStoragePoint;

interface Step {
    application: PesticidesMarketingApplication;
    nextStep: (data: Partial<MarketingAmendmentType>) => void;
    prevStep: () => void;
}

const InclusionOfStock: React.FC<Step> = ({ application, nextStep, prevStep }) => {
    const { showLoading, hideLoading } = useLoadingSpinner();
    const { fileUpload, deleteUploadFile } = useSeeds();
    const amendmentApplication = application?.amendmentData?.inclusionOfSalePoint || ({} as InclusionOfSalePoint);
    const districtData = locations.districts.map((district) => ({
        label: district.name,
        value: district.code,
    }));

    const [data, setData] = useState<Uint8Array | null>(null);

    // Define the required documents schema
    const RequiredDocsSchema = z.object({
        copyOfPrevious: z.array(DocumentSchemaMobile).min(1, 'Copy of previous endorsement is required'),
        requestLetter: z.array(DocumentSchemaMobile).min(1, 'Letter requesting inclusion is required'),
        copyOfPesticideinDistrict: z.array(DocumentSchemaMobile).min(1, 'Copy of pesticide license is required'),
        Address: z.array(DocumentSchemaMobile).min(1, 'Address is required'),
        copyOfPc: z.array(DocumentSchemaMobile).min(1, 'Copies of PCs are required'),
        // otherRelevantDocuments: z.array(DocumentSchemaMobile).optional(),
    });

    // Main form schema
    const InclusionOfStoragePointSchema = z.object({
        inclusionOfSalePoint: z.object({
            
            proposedSaleAddress: z.array(addressSchema),
            requiredDocs: RequiredDocsSchema,
        }),
    });

    const _defaultValues: Partial<MarketingAmendmentType> = {
        inclusionOfSalePoint: {
            proposedSaleAddress: amendmentApplication?.proposedSaleAddress || [
                {
                    doorNo: '',
                    state: '',
                    vtc: '',
                    mmc: '',
                    subDivision: '',
                    district: '',
                    pinCode: '',

                },
            ],
            requiredDocs: amendmentApplication?.requiredDocs || {
                copyOfPrevious: [],
                requestLetter: [],
                copyOfPesticideinDistrict: [],
                Address: [],
                copyOfPc: [],
                //otherRelevantDocuments: [],
            },
        }
    };

    const {
        handleSubmit,
        control,
        reset,
        setValue,
        watch,
        formState: { errors }
    } = useForm({
        resolver: zodResolver(InclusionOfStoragePointSchema),
        mode: 'onChange',
        defaultValues: _defaultValues,
    });

    useEffect(() => {
        if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
            reset(_defaultValues, { keepErrors: true, keepDirty: true });
        }
    }, [amendmentApplication, _defaultValues, control, reset]);

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'inclusionOfSalePoint.proposedSaleAddress',
    });

    const handleDocumentUpload = async (
        field: keyof RequiredDocsForSaleStockPoint,
        file: Upload,
    ) => {
        if (!file || !application?.id) return;

        showLoading();
        try {
            const res = await fileUpload(application.id, file);
            if (res && Array.isArray(res[field])) {
                const newDocs = res[field].map(({ name, id, url }) => ({ name, id, url }));
                const existingDocs = watch(`inclusionOfSalePoint.requiredDocs.${field}`) || [];
                const updatedDocs = [...existingDocs, ...newDocs].filter(
                    (doc, index, self) =>
                        index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
                );

                setValue(`inclusionOfSalePoint.requiredDocs.${field}`, updatedDocs, {
                    shouldValidate: true,
                });
            }
        } catch (error) {
            console.error('Upload error:', error);
        } finally {
            hideLoading();
        }
    };

    const handleFileUploadRemove = async (field: keyof  RequiredDocsForSaleStockPoint, fileName: string) => {
       try {
         if (!application?.id) return;
         showLoading();
         const docs = watch(`inclusionOfSalePoint.requiredDocs.${field}`) || [];
         const removeDoc = docs.find((doc) => doc.name === fileName);
   
         const updatedApplication: any = {
           ...application,
           amendmentData: {
             ...application?.amendmentData,
             requiredDocs: {
               ...application?.amendmentData?.inclusionOfSalePoint?.requiredDocs,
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
           `inclusionOfSalePoint.requiredDocs.${field}`,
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

    const handleNext = (data: Partial<MarketingAmendmentType>) => {
        console.log('Form data:', data);
        nextStep(data);
    };

    return (
      <>
        <View style={styles.container}>
          <Text style={styles.fieldsheader}>
            Storage Point Details<Text style={styles.requiredIcon}>*</Text>
          </Text>
          {fields.map((field, index) => {
            const currentFieldValues = watch(`inclusionOfSalePoint.proposedSaleAddress.${index}`);
            const isAddButtonDisabled = !(
              currentFieldValues?.doorNo &&
              currentFieldValues?.state &&
              currentFieldValues?.vtc &&
              currentFieldValues?.mmc &&
              currentFieldValues?.subDivision &&
              currentFieldValues?.district &&
              currentFieldValues?.pinCode
            );

            return (
              <View key={field.id} style={styles.cardContainer}>
                {fields.length > 1 && (
                  <TouchableOpacity onPress={() => remove(index)} style={styles.closeIcon}>
                    <MaterialCommunityIcons
                      name="trash-can-outline"
                      size={18}
                      color={theme.colors.olms_error_red}
                    />
                  </TouchableOpacity>
                )}
                <Text style={styles.personHeading}>Storage address {index + 1}</Text>
                <OLMSAddressField
                  control={control}
                  namePrefix={`inclusionOfSalePoint.proposedSaleAddress.${index}`}
                  errors={errors.inclusionOfSalePoint?.proposedSaleAddress?.[index]}
                />
                <View style={styles.addButtonContainer}>
                  <OLMSButton
                    title="+ Add Address"
                    onPress={() =>
                      append({
                        doorNo: '',
                        state: '',
                        vtc: '',
                        mmc: '',
                        subDivision: '',
                        district: '',
                        pinCode: '',
                      })
                    }
                    buttonSizeStyle={styles.addButton}
                    buttonStyle={styles.addButtonStyle}
                    disabled={isAddButtonDisabled} // Disable the button if fields are incomplete
                  />
                </View>
              </View>
            );
          })}

          <View style={styles.container}>
            <Text style={styles.fieldsheader}>
              List of the required documents
              <Text style={styles.requiredIcon}>*</Text>
            </Text>
            <Text style={{ marginBottom: 10, marginTop: 10 }}>
              Inclusion of Stock/Storage Points
            </Text>
          </View>

          {Object.entries(pesticidesMarketingInclusionOfStoragePoint).map(([key, text]) => (
            <View key={key}>
              <OLMSFileUploadItem
                control={control}
                text={text}
                name={`inclusionOfSalePoint.requiredDocs.${key as keyof RequiredDocsForSaleStockPoint}`}
                label={key}
                handleSelectFile={(upload) =>
                  handleDocumentUpload(key as keyof RequiredDocsForSaleStockPoint, upload)
                }
                handleRemoveFile={(name) =>
                  handleFileUploadRemove(key as keyof RequiredDocsForSaleStockPoint, name)
                }
                errorMessage={
                  errors.inclusionOfSalePoint?.requiredDocs?.[
                    key as keyof RequiredDocsForSaleStockPoint
                  ]?.message as string | undefined
                }
                // isRequired={key !== 'addressOfOffice' && key !== 'otherRelevantDocuments'}
              />
            </View>
          ))}
        </View>

        <View style={styles.buttonContainer}>
          <OLMSButton
            title={Messages.DisplayMessages.back}
            onPress={handlePrevious}
            leftIcon="chevron-back"
            buttonSizeStyle={styles.prevButtonSize}
            buttonStyle={styles.preButtonText}
            linearColors={['#FFFFFF', '#FFFFFF']}
            isPrev
          />
          <OLMSButton
            title={Messages.DisplayMessages.submit}
            onPress={handleSubmit(handleNext)}
            buttonSizeStyle={styles.nextButtonSize}
            buttonStyle={styles.nextButtonText}
          />
        </View>
      </>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 2,
    },
    cardContainer: {
        backgroundColor: '#F5F5F5',
        padding: 10,
        marginVertical: 8,
        borderRadius: 6,
        borderWidth:0.4,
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
    addButton: {
        width: '100%',
        paddingHorizontal: 15,
        marginTop: 10,
    },
    addButtonStyle: {
        //color: theme.colors.olms_primary,
        //borderColor: theme.colors.olms_primary,
        //borderWidth: 1,
    },
    addButtonContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
});

export default InclusionOfStock;

