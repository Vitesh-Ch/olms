import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { useForm, useFieldArray, FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import {
  PesticidesBioPesticidesInspectionReport,
  PesticidesBioPesticidesReportData,
} from '../../../../../shared/interfaces/pesticides/reports/PesticideInspectionReport.interface';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSRadioGroup from '../../../../shared/components/OLMSRadioGroup';
import { theme } from '../../../../theme/core';
import { bioPesticidesInspectionReport4 } from '../../../../../shared/validation/insepection-reports-schema';
import OLMSFertilizerUpload from '../../../../shared/components/OLMSFertizerUpload';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { usePesticides } from '../../../../composable/pesticides';
import { Upload, Document } from '../../../../../shared/interfaces/document/document.interface';

interface BioPesticidesInspectionStep4Props {
  onNext: (data: Partial<PesticidesBioPesticidesInspectionReport>) => void;
  onPrev: () => void;
  applicationData: ApplicationStatus;
}

const BioPesticidesInspectionStep4: React.FC<BioPesticidesInspectionStep4Props> = ({
  onNext,
  onPrev,
  applicationData,
}) => {
  const saleData = applicationData?.verificationData
    ?.saleInspectionDetails as PesticidesBioPesticidesReportData;
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { deleteUploadFile } = usePesticides();

  const form = useForm<PesticidesBioPesticidesInspectionReport>({
    resolver: zodResolver(bioPesticidesInspectionReport4),
    mode: 'all',
    defaultValues: {
      saleInspectionDetails: {
        inspectionsAndSampleDrawnParticulars: saleData?.inspectionsAndSampleDrawnParticulars || [
          {
            year: '',
            numberOfInspectionsConductedByDAO: '',
            numberOfBatchesManufacturedTechnical: '',
            numberOfSamplesDrawnTechnical: '',
            numberOfSamplesMisbrandedTechnical: '',
            numberOfBatchesManufactured: '',
            numberOfSamplesDrawn: '',
            numberOfSamplesMisbranded: '',
          },
        ],
        getherPremises: saleData?.getherPremises || [],
        inspectingOfficer: saleData?.inspectingOfficer || [
          {
            inspectorName: '',
            inspectorDesignation: '',
            recommended: undefined,
            reason: '',
          },
        ],
      },
    },
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
    setValue,
  } = form;

  // Use field arrays for dynamic forms
  const {
    fields: inspectionFields,
    append: appendInspection,
    remove: removeInspection,
  } = useFieldArray({
    control,
    name: 'saleInspectionDetails.inspectionsAndSampleDrawnParticulars',
  });

  const {
    fields: officerFields,
    append: appendOfficer,
    remove: removeOfficer,
  } = useFieldArray({
    control,
    name: 'saleInspectionDetails.inspectingOfficer',
  });

  useEffect(() => {
    reset({
      saleInspectionDetails: {
        inspectionsAndSampleDrawnParticulars: saleData?.inspectionsAndSampleDrawnParticulars || [
          {
            year: '',
            numberOfInspectionsConductedByDAO: '',
            numberOfBatchesManufacturedTechnical: '',
            numberOfSamplesDrawnTechnical: '',
            numberOfSamplesMisbrandedTechnical: '',
            numberOfBatchesManufactured: '',
            numberOfSamplesDrawn: '',
            numberOfSamplesMisbranded: '',
          },
        ],
        getherPremises: saleData?.getherPremises || [],
        inspectingOfficer: saleData?.inspectingOfficer || [
          {
            inspectorName: '',
            inspectorDesignation: '',
            recommended: undefined,
            reason: '',
          },
        ],
      },
    });
  }, [saleData, reset]);
  const handleDocumentUpload = async (file: Upload) => {
    if (!file || !applicationData?.id) {
      return;
    }

    showLoading();
    try {
      console.log('File upload for getherPremises:', file);

      // Get current documents for getherPremises field
      const currentDocs = watch('saleInspectionDetails.getherPremises') || [];

      // Extract files from Upload object (Upload is a dictionary with field name as key)
      const fieldFiles = file['getherPremises'] || [];
      const newDocs: Document[] = fieldFiles.map((fileItem) => ({
        id: `temp-${Date.now()}-${Math.random()}`,
        name: fileItem.name || 'Uploaded File',
        url: fileItem.base64 || '',
        type: 'PDF',
        label: 'getherPremises',
      }));

      // Add new documents to the list
      const updatedDocs: Document[] = Array.isArray(currentDocs)
        ? [...currentDocs, ...newDocs]
        : newDocs;

      // Update form value
      setValue('saleInspectionDetails.getherPremises', updatedDocs, { shouldValidate: true });

      console.log('Document added successfully:', newDocs);
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };
  const handleRemove = async (fileName: string) => {
    try {
      showLoading();
      const docs = watch('saleInspectionDetails.getherPremises') || [];
      const docToRemove = docs.find((doc: Document) => doc.name === fileName);

      // Remove document from the list
      const updatedDocs = docs.filter((doc: Document) => doc.name !== fileName);

      // Update form value
      setValue('saleInspectionDetails.getherPremises', updatedDocs, { shouldValidate: true });

      // If document has a real URL, try to delete from server
      if (docToRemove?.url && docToRemove.url.startsWith('http') && applicationData.id) {
        try {
          await deleteUploadFile(docToRemove.url, applicationData.id);
        } catch (deleteError) {
          console.error('Failed to delete file from server:', deleteError);
        }
      }

      console.log('Document removed successfully:', fileName);
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const onSubmit = (data: Partial<PesticidesBioPesticidesInspectionReport>) => {
    console.log('BioPesticidesInspectionStep4 data:', data);
    onNext(data);
  };

  const onError = (error: unknown) => {
    console.log('BioPesticidesInspectionStep4 error:', error);
    Alert.alert('Error', 'Please check all required fields');
  };

  const getFieldError = (fieldPath: string): string | undefined => {
    const fieldPathArray = fieldPath.split('.');
    let error: FieldErrors<PesticidesBioPesticidesInspectionReport> | unknown = errors;

    for (const path of fieldPathArray) {
      error = (error as Record<string, unknown>)?.[path];
    }

    return (error as { message?: string })?.message;
  };

  const confirmDelete = (index: number, type: 'inspection' | 'officer') => {
    Alert.alert('Confirm Delete', `Are you sure you want to delete this ${type}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          if (type === 'inspection') {
            removeInspection(index);
          } else {
            removeOfficer(index);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        <View style={styles.content}>
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>23. Inspections and sample drawn particulars</Text>

            <View style={styles.questionContainer}>
              {inspectionFields.map((field, index) => (
                <View key={field.id} style={styles.inspectionItem}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemTitle}>Inspection {index + 1}</Text>
                    {inspectionFields.length > 1 && (
                      <TouchableOpacity
                        onPress={() => confirmDelete(index, 'inspection')}
                        style={styles.deleteButton}>
                        <Text style={styles.deleteButtonText}>Delete</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  <View style={styles.inputGrid}>
                    <OLMSInputField
                      control={control}
                      name={`saleInspectionDetails.inspectionsAndSampleDrawnParticulars.${index}.year`}
                      label="Year"
                      errorMessage={getFieldError(
                        `saleInspectionDetails.inspectionsAndSampleDrawnParticulars.${index}.year`,
                      )}
                    />

                    <OLMSInputField
                      control={control}
                      name={`saleInspectionDetails.inspectionsAndSampleDrawnParticulars.${index}.numberOfInspectionsConductedByDAO`}
                      label="Number of Inspections Conducted"
                      errorMessage={getFieldError(
                        `saleInspectionDetails.inspectionsAndSampleDrawnParticulars.${index}.numberOfInspectionsConductedByDAO`,
                      )}
                    />

                    <OLMSInputField
                      control={control}
                      name={`saleInspectionDetails.inspectionsAndSampleDrawnParticulars.${index}.numberOfBatchesManufacturedTechnical`}
                      label="Number of Batches"
                      errorMessage={getFieldError(
                        `saleInspectionDetails.inspectionsAndSampleDrawnParticulars.${index}.numberOfBatchesManufacturedTechnical`,
                      )}
                    />

                    <OLMSInputField
                      control={control}
                      name={`saleInspectionDetails.inspectionsAndSampleDrawnParticulars.${index}.numberOfSamplesDrawnTechnical`}
                      label="Number of Samples Drawn"
                      errorMessage={getFieldError(
                        `saleInspectionDetails.inspectionsAndSampleDrawnParticulars.${index}.numberOfSamplesDrawnTechnical`,
                      )}
                    />

                    <OLMSInputField
                      control={control}
                      name={`saleInspectionDetails.inspectionsAndSampleDrawnParticulars.${index}.numberOfSamplesMisbrandedTechnical`}
                      label="Number of Samples Misbranded"
                      errorMessage={getFieldError(
                        `saleInspectionDetails.inspectionsAndSampleDrawnParticulars.${index}.numberOfSamplesMisbrandedTechnical`,
                      )}
                    />

                    <OLMSInputField
                      control={control}
                      name={`saleInspectionDetails.inspectionsAndSampleDrawnParticulars.${index}.numberOfBatchesManufactured`}
                      label="Number of Batches Manufactured"
                      errorMessage={getFieldError(
                        `saleInspectionDetails.inspectionsAndSampleDrawnParticulars.${index}.numberOfBatchesManufactured`,
                      )}
                    />

                    <OLMSInputField
                      control={control}
                      name={`saleInspectionDetails.inspectionsAndSampleDrawnParticulars.${index}.numberOfSamplesDrawn`}
                      label="Number of Samples Drawn"
                      errorMessage={getFieldError(
                        `saleInspectionDetails.inspectionsAndSampleDrawnParticulars.${index}.numberOfSamplesDrawn`,
                      )}
                    />

                    <OLMSInputField
                      control={control}
                      name={`saleInspectionDetails.inspectionsAndSampleDrawnParticulars.${index}.numberOfSamplesMisbranded`}
                      label="Number of Samples Misbranded"
                      errorMessage={getFieldError(
                        `saleInspectionDetails.inspectionsAndSampleDrawnParticulars.${index}.numberOfSamplesMisbranded`,
                      )}
                    />
                  </View>
                </View>
              ))}

              <OLMSButton
                title="+ Add Inspection"
                onPress={() =>
                  appendInspection({
                    year: '',
                    numberOfInspectionsConductedByDAO: '',
                    numberOfBatchesManufacturedTechnical: '',
                    numberOfSamplesDrawnTechnical: '',
                    numberOfSamplesMisbrandedTechnical: '',
                    numberOfBatchesManufactured: '',
                    numberOfSamplesDrawn: '',
                    numberOfSamplesMisbranded: '',
                  })
                }
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.addButtonStyle}
              />
            </View>

            <Text style={styles.subSectionTitle}>
              Gather the premises <Text style={styles.requiredText}>*</Text>
            </Text>

            {/* <OlmsFileUploader
              name="saleInspectionDetails.getherPremises"
              control={control}
              label="Upload premises photos"
              selectedFiles={uploadDocuments.getherPremises?.map((doc) => doc.name) || []}
              onFileUpload={(files) => {
                const { handleFilesUpload } = createHandlersForIndex('saleInspectionDetails');
                handleFilesUpload(files, 'getherPremises');
              }}
              onRemove={(doc) => {
                const { handleFilesRemove } = createHandlersForIndex('saleInspectionDetails');
                handleFilesRemove(doc, 'getherPremises', id, applicationData);
              }}
            /> */}

            <OLMSFertilizerUpload
              control={control}
              name="saleInspectionDetails.getherPremises"
              label="getherPremises"
              text="Upload premises photos"
              handleSelectFile={handleDocumentUpload}
              handleRemoveFile={handleRemove}
              errorMessage={getFieldError('saleInspectionDetails.getherPremises')}
            />

            <Text style={styles.subSectionTitle}>
              Details of Inspecting Officer <Text style={styles.requiredText}>*</Text>
            </Text>

            <View style={styles.questionContainer}>
              {officerFields.map((field, index) => {
                const recommendedValue = watch(
                  `saleInspectionDetails.inspectingOfficer.${index}.recommended`,
                );

                return (
                  <View key={field.id} style={styles.officerItem}>
                    <View style={styles.itemHeader}>
                      <Text style={styles.itemTitle}>Officer {index + 1}</Text>
                      {officerFields.length > 1 && (
                        <TouchableOpacity
                          onPress={() => confirmDelete(index, 'officer')}
                          style={styles.deleteButton}>
                          <Text style={styles.deleteButtonText}>Delete</Text>
                        </TouchableOpacity>
                      )}
                    </View>

                    <View style={styles.inputGrid}>
                      <OLMSInputField
                        control={control}
                        name={`saleInspectionDetails.inspectingOfficer.${index}.inspectorName`}
                        label="Name of the inspector"
                        errorMessage={getFieldError(
                          `saleInspectionDetails.inspectingOfficer.${index}.inspectorName`,
                        )}
                      />

                      <OLMSInputField
                        control={control}
                        name={`saleInspectionDetails.inspectingOfficer.${index}.inspectorDesignation`}
                        label="Designation of the inspector"
                        errorMessage={getFieldError(
                          `saleInspectionDetails.inspectingOfficer.${index}.inspectorDesignation`,
                        )}
                      />
                    </View>

                    <Text style={styles.recommendationTitle}>
                      Recommendation of the inspecting officer:
                    </Text>

                    <OLMSRadioGroup
                      control={control}
                      name={`saleInspectionDetails.inspectingOfficer.${index}.recommended`}
                      label=""
                      trueLabelText="Recommended for issue of License"
                      falseLabelText="If No, furnish the reason"
                      errorMessage={getFieldError(
                        `saleInspectionDetails.inspectingOfficer.${index}.recommended`,
                      )}
                    />

                    {recommendedValue === false && (
                      <OLMSInputField
                        control={control}
                        name={`saleInspectionDetails.inspectingOfficer.${index}.reason`}
                        label="Reason"
                        errorMessage={getFieldError(
                          `saleInspectionDetails.inspectingOfficer.${index}.reason`,
                        )}
                        multiline={true}
                      />
                    )}
                  </View>
                );
              })}

              <OLMSButton
                title="+ Add Officer"
                onPress={() =>
                  appendOfficer({
                    inspectorName: '',
                    inspectorDesignation: '',
                    recommended: undefined,
                    reason: '',
                  })
                }
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.addButtonStyle}
              />
            </View>
          </View>
        </View>
      </View>
      <View style={styles.buttonContainer}>
        <OLMSButton
          title="Previous"
          onPress={onPrev}
          buttonSizeStyle={styles.buttonSize}
          buttonStyle={styles.secondaryButtonStyle}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title="Next"
          onPress={handleSubmit(onSubmit, onError)}
          buttonSizeStyle={styles.buttonSize}
          buttonStyle={styles.primaryButtonStyle}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.olms_primary_white,
  },
  content: {
    padding: 20,
  },
  formSection: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 16,
    marginTop: 24,
  },
  subSectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 12,
    marginTop: 24,
  },
  requiredText: {
    color: theme.colors.olms_error_red,
  },
  questionContainer: {
    backgroundColor: theme.colors.olms_light_gray_3,
    padding: 16,
    marginBottom: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: theme.colors.olms_primary_dark,
  },
  inspectionItem: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: theme.colors.olms_primary_white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.olms_primary_dark,
  },
  officerItem: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: theme.colors.olms_primary_white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.olms_primary_dark,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  itemTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    color: theme.colors.olms_primary_black,
  },
  deleteButton: {
    backgroundColor: theme.colors.olms_error_red,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  deleteButtonText: {
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_small,
    fontWeight: '500',
  },
  inputGrid: {
    gap: 16,
  },
  recommendationTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '500',
    color: theme.colors.olms_primary_black,
    marginTop: 16,
    marginBottom: 8,
  },
  addButton: {
    marginTop: 10,
    width: 250,
    marginLeft: 50,
  },
  addButtonStyle: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    gap: 16,
  },
  buttonSize: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  primaryButtonStyle: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  secondaryButtonStyle: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_dark_cyan,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
});

export default BioPesticidesInspectionStep4;
