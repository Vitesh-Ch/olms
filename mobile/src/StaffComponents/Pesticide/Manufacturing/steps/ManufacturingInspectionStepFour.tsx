import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import {
  PesticidesManufacturingInspectionReport,
  PesticidesManufacturingReportData,
} from '../../../../../shared/interfaces/pesticides/reports/PesticideInspectionReport.interface';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OlmsFileUploader from '../../../../shared/components/OLMSFileUploader';
import OlmsMonthYearSelector from '../../../../shared/components/OLMSMonthYearSelector';
import { theme } from '../../../../theme/core';
import { PesticideManufacturingInspectionStepFourSchema } from '../../../../../shared/validation/insepection-reports-schema';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { SubCategory } from '../../../../../shared/utilities/enum/type';
import OLMSRadioGroup from '../../../../shared/components/OLMSRadioGroup';
import { usePesticides } from '../../../../composable/pesticides';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';

interface ManufacturingInspectionStepFourProps {
  onNext: (data: Partial<PesticidesManufacturingInspectionReport>) => void;
  onPrev: () => void;
  applicationData: ApplicationStatus;
}

const ManufacturingInspectionStepFour: React.FC<ManufacturingInspectionStepFourProps> = ({
  onNext,
  onPrev,
  applicationData,
}) => {
  const saleData = applicationData?.verificationData
    ?.saleInspectionDetails as PesticidesManufacturingReportData;
  const subCategory = applicationData?.application?.applicationForm?.subCategory as SubCategory;
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { deleteUploadFile } = usePesticides();

  const _defaultValues: Partial<PesticidesManufacturingReportData> = {
    insecticidesAndSampleDrawnParticulars:
      saleData?.insecticidesAndSampleDrawnParticulars?.length > 0
        ? saleData.insecticidesAndSampleDrawnParticulars
        : [
            {
              year: '',
              numberOfInspectionsConductedByDAO: '',
              numberOfBatchesManufacturedTechnical: '',
              numberOfBatchesManufacturedFormulation: '',
              numberOfSamplesDrawnTechnical: '',
              numberOfSamplesDrawnFormulation: '',
              numberOfSamplesMisbrandedTechnical: '',
              numberOfSamplesMisbrandedFormulation: '',
            },
          ],
    gatherPremises: saleData?.gatherPremises ?? ({} as any),
    detailsOfInspectingOfficer:
      saleData?.detailsOfInspectingOfficer?.length > 0
        ? saleData.detailsOfInspectingOfficer
        : [
            {
              inspectorName: '',
              inspectorDesignation: '',
              recommended: undefined,
            },
          ],
    detailsOfInstalled:
      subCategory !== SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS
        ? saleData?.detailsOfInstalled?.length > 0
          ? saleData.detailsOfInstalled
          : [
              {
                formulationType: '',
                installedCapacity: '',
                appcbConsentCapacity: '',
                existingProduction: '',
                balance: '',
                proposedQuantity: '',
                remarks: '',
              },
            ]
        : [],
  };

  const form = useForm<PesticidesManufacturingInspectionReport>({
    resolver: zodResolver(PesticideManufacturingInspectionStepFourSchema(subCategory)),
    mode: 'all',
    defaultValues: {
      saleInspectionDetails: _defaultValues,
    },
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = form;

  // Field arrays for dynamic management
  const {
    fields: inspectionFields,
    append: appendInspection,
    remove: removeInspection,
  } = useFieldArray({
    control,
    name: 'saleInspectionDetails.insecticidesAndSampleDrawnParticulars',
  });

  const {
    fields: officerFields,
    append: appendOfficer,
    remove: removeOfficer,
  } = useFieldArray({
    control,
    name: 'saleInspectionDetails.detailsOfInspectingOfficer',
  });

  const {
    fields: installedFields,
    append: appendInstalled,
    remove: removeInstalled,
  } = useFieldArray({
    control,
    name: 'saleInspectionDetails.detailsOfInstalled',
  });

  // Watch form values for validation
  const inspectionDetailsWatch =
    watch('saleInspectionDetails.insecticidesAndSampleDrawnParticulars') || [];
  const inspectionDetailsIndex = inspectionDetailsWatch.length - 1;
  const inspectionDetailsEntry = inspectionDetailsWatch[inspectionDetailsIndex] || {};
  const isInspectionDetailsEntryValid =
    !!inspectionDetailsEntry.year?.trim() &&
    !!inspectionDetailsEntry.numberOfInspectionsConductedByDAO?.trim() &&
    !!inspectionDetailsEntry.numberOfBatchesManufacturedTechnical?.trim() &&
    !!inspectionDetailsEntry.numberOfBatchesManufacturedFormulation?.trim() &&
    !!inspectionDetailsEntry.numberOfSamplesDrawnTechnical?.trim() &&
    !!inspectionDetailsEntry.numberOfSamplesDrawnFormulation?.trim() &&
    !!inspectionDetailsEntry.numberOfSamplesMisbrandedTechnical?.trim() &&
    !!inspectionDetailsEntry.numberOfSamplesMisbrandedFormulation?.trim();

  const detailsOfInstalledWatch = watch('saleInspectionDetails.detailsOfInstalled') || [];
  const detailsOfInstalledIndex = detailsOfInstalledWatch.length - 1;
  const detailsOfInstalledEntry = detailsOfInstalledWatch[detailsOfInstalledIndex] || {};
  const isDetailsOfInstalledEntryValid =
    !!detailsOfInstalledEntry.formulationType?.trim() &&
    !!detailsOfInstalledEntry.installedCapacity?.trim() &&
    !!detailsOfInstalledEntry.appcbConsentCapacity?.trim() &&
    !!detailsOfInstalledEntry.existingProduction?.trim() &&
    !!detailsOfInstalledEntry.balance?.trim() &&
    !!detailsOfInstalledEntry.proposedQuantity?.trim() &&
    !!detailsOfInstalledEntry.remarks?.trim();

  const getFieldError = (fieldPath: string): string | undefined => {
    const fieldPathArray = fieldPath.split('.');
    let error = errors as any;

    for (const path of fieldPathArray) {
      error = error?.[path];
    }

    return error?.message;
  };

  const confirmDelete = (message: string, onConfirm: () => void) => {
    Alert.alert('Confirm Delete', message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onConfirm },
    ]);
  };

  const onSubmit = (data: Partial<PesticidesManufacturingInspectionReport>) => {
    console.log('ManufacturingInspectionStepFour data:', data);
    onNext(data);
  };

  const onError = (error: unknown) => {
    console.log('ManufacturingInspectionStepFour error:', error);
    Alert.alert('Error', 'Please check all required fields');
  };
  const handleImageDelete = async (url: string, label: string) => {
    if (!url || !applicationData?.id) return;
    showLoading();
    try {
      const id = applicationData?.id;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const application: any = {
        ...applicationData,
        verificationData: {
          ...applicationData.verificationData,
          saleInspectionDetails: {
            ...applicationData.verificationData?.saleInspectionDetails,
            [label]: {} as Document,
          },
        },
      };
      await deleteUploadFile(url, id, application);
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>22. Inspections and sample drawn particulars</Text>

          {/* Inspections and Sample Drawn Particulars */}
          <View style={styles.dynamicSection}>
            {inspectionFields.map((field, index) => (
              <View key={field.id} style={styles.dynamicItem}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>Inspection {index + 1}</Text>
                  {inspectionFields.length > 1 && (
                    <TouchableOpacity
                      onPress={() =>
                        confirmDelete(
                          `Are you sure you want to delete Inspection ${index + 1}?`,
                          () => removeInspection(index),
                        )
                      }>
                      <MaterialCommunityIcons
                        name="trash-can-outline"
                        size={18}
                        color={theme.colors.olms_error_red}
                      />
                    </TouchableOpacity>
                  )}
                </View>

                <OlmsMonthYearSelector
                  control={control}
                  name={`saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.year`}
                  label="Year"
                  onlyYears={true}
                  errorMessage={getFieldError(
                    `saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.year`,
                  )}
                />

                <OLMSInputField
                  control={control}
                  name={`saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfInspectionsConductedByDAO`}
                  label="No.of inspections conducted by (DAO)"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfInspectionsConductedByDAO`,
                  )}
                />

                <OLMSInputField
                  control={control}
                  name={`saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfBatchesManufacturedTechnical`}
                  label="No.of batches manufactured in technical"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfBatchesManufacturedTechnical`,
                  )}
                />

                <OLMSInputField
                  control={control}
                  name={`saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfBatchesManufacturedFormulation`}
                  label="No.of batches manufactured in formulation"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfBatchesManufacturedFormulation`,
                  )}
                />

                <OLMSInputField
                  control={control}
                  name={`saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfSamplesDrawnTechnical`}
                  label="No.of samples drawn for technical"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfSamplesDrawnTechnical`,
                  )}
                />

                <OLMSInputField
                  control={control}
                  name={`saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfSamplesDrawnFormulation`}
                  label="No.of samples drawn for formulation"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfSamplesDrawnFormulation`,
                  )}
                />

                <OLMSInputField
                  control={control}
                  name={`saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfSamplesMisbrandedTechnical`}
                  label="No.of samples misbranded in technical"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfSamplesMisbrandedTechnical`,
                  )}
                />

                <OLMSInputField
                  control={control}
                  name={`saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfSamplesMisbrandedFormulation`}
                  label="No.of samples misbranded in formulation"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.insecticidesAndSampleDrawnParticulars.${index}.numberOfSamplesMisbrandedFormulation`,
                  )}
                />
              </View>
            ))}

            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add Inspection"
                onPress={() =>
                  appendInspection({
                    year: '',
                    numberOfInspectionsConductedByDAO: '',
                    numberOfBatchesManufacturedTechnical: '',
                    numberOfBatchesManufacturedFormulation: '',
                    numberOfSamplesDrawnTechnical: '',
                    numberOfSamplesDrawnFormulation: '',
                    numberOfSamplesMisbrandedTechnical: '',
                    numberOfSamplesMisbrandedFormulation: '',
                  })
                }
                disabled={inspectionFields.length > 0 && !isInspectionDetailsEntryValid}
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.addButtonStyle}
              />
            </View>
          </View>

          {/* Gather Premises */}
          <Text style={styles.requiredLabel}>
            Gather the premises <Text style={styles.requiredStar}>*</Text>
          </Text>

          <OlmsFileUploader
            control={control as any}
            name="saleInspectionDetails.gatherPremises"
            label="gatherPremises"
            title="Gather Premises"
            subTitle="passport size photo is preferrable"
            description="Supported formats: .jpeg, .jpg, .png"
            id={applicationData.id || ''}
            onRemove={(name: any) => handleImageDelete(name, 'gatherPremises')}
            errorMessage={getFieldError('saleInspectionDetails.gatherPremises')}
          />

          {/* Details of Inspecting Officer */}
          <Text style={styles.sectionTitle}>Details of Inspecting Officer</Text>

          <View style={styles.dynamicSection}>
            {officerFields.map((field, index) => (
              <View key={field.id} style={styles.dynamicItem}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>Officer {index + 1}</Text>
                  {officerFields.length > 1 && (
                    <TouchableOpacity
                      onPress={() =>
                        confirmDelete(`Are you sure you want to delete Officer ${index + 1}?`, () =>
                          removeOfficer(index),
                        )
                      }>
                      <MaterialCommunityIcons
                        name="trash-can-outline"
                        size={18}
                        color={theme.colors.olms_error_red}
                      />
                    </TouchableOpacity>
                  )}
                </View>

                <OLMSInputField
                  control={control}
                  name={`saleInspectionDetails.detailsOfInspectingOfficer.${index}.inspectorName`}
                  label="Inspector Name"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.detailsOfInspectingOfficer.${index}.inspectorName`,
                  )}
                />

                <OLMSInputField
                  control={control}
                  name={`saleInspectionDetails.detailsOfInspectingOfficer.${index}.inspectorDesignation`}
                  label="Inspector Designation"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.detailsOfInspectingOfficer.${index}.inspectorDesignation`,
                  )}
                />
                <Text style={styles.subSectionTitle}>
                  Recommendation of the inspecting officer:{' '}
                  <Text style={styles.requiredStar}>*</Text>
                </Text>
                <OLMSRadioGroup
                  control={control}
                  name={`saleInspectionDetails.detailsOfInspectingOfficer.${index}.recommended`}
                  trueLabelText="Yes"
                  falseLabelText="If No, furnish the reason"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.detailsOfInspectingOfficer.${index}.recommended`,
                  )}
                />
                {watch(`saleInspectionDetails.detailsOfInspectingOfficer.${index}.recommended`) ===
                  false && (
                  <OLMSInputField
                    control={control}
                    name={`saleInspectionDetails.detailsOfInspectingOfficer.${index}.reason`}
                    label="Reason"
                    errorMessage={getFieldError(
                      `saleInspectionDetails.detailsOfInspectingOfficer.${index}.reason`,
                    )}
                    multiline={true}
                    numberOfLines={4}
                  />
                )}
              </View>
            ))}

            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add Inspector"
                onPress={() =>
                  appendOfficer({
                    inspectorName: '',
                    inspectorDesignation: '',
                    recommended: undefined,
                  })
                }
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.addButtonStyle}
              />
            </View>
          </View>

          {/* Details of Installed - Only show if not TECHNICALS */}
          {subCategory !== SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS && (
            <>
              <Text style={styles.requiredLabel}>
                Details of Installed <Text style={styles.requiredStar}>*</Text>
              </Text>

              <View style={styles.dynamicSection}>
                {installedFields.map((field, index) => (
                  <View key={field.id} style={styles.dynamicItem}>
                    <View style={styles.itemHeader}>
                      <Text style={styles.itemTitle}>Formulation type {index + 1}</Text>
                      {installedFields.length > 1 && (
                        <TouchableOpacity
                          onPress={() =>
                            confirmDelete(
                              `Are you sure you want to delete Formulation type ${index + 1}?`,
                              () => removeInstalled(index),
                            )
                          }>
                          <MaterialCommunityIcons
                            name="trash-can-outline"
                            size={18}
                            color={theme.colors.olms_error_red}
                          />
                        </TouchableOpacity>
                      )}
                    </View>

                    <OLMSInputField
                      control={control}
                      name={`saleInspectionDetails.detailsOfInstalled.${index}.formulationType`}
                      label="Formulation Type"
                      errorMessage={getFieldError(
                        `saleInspectionDetails.detailsOfInstalled.${index}.formulationType`,
                      )}
                    />

                    <OLMSInputField
                      control={control}
                      name={`saleInspectionDetails.detailsOfInstalled.${index}.installedCapacity`}
                      label="Installed Capacity (KL/MTs)"
                      errorMessage={getFieldError(
                        `saleInspectionDetails.detailsOfInstalled.${index}.installedCapacity`,
                      )}
                    />

                    <OLMSInputField
                      control={control}
                      name={`saleInspectionDetails.detailsOfInstalled.${index}.appcbConsentCapacity`}
                      label="APPCB Consent Capacity (KL/MTs)"
                      errorMessage={getFieldError(
                        `saleInspectionDetails.detailsOfInstalled.${index}.appcbConsentCapacity`,
                      )}
                    />

                    <OLMSInputField
                      control={control}
                      name={`saleInspectionDetails.detailsOfInstalled.${index}.existingProduction`}
                      label="Existing Production (KL/MTs)"
                      errorMessage={getFieldError(
                        `saleInspectionDetails.detailsOfInstalled.${index}.existingProduction`,
                      )}
                    />

                    <OLMSInputField
                      control={control}
                      name={`saleInspectionDetails.detailsOfInstalled.${index}.balance`}
                      label="Balance (KL/MTs)"
                      errorMessage={getFieldError(
                        `saleInspectionDetails.detailsOfInstalled.${index}.balance`,
                      )}
                    />

                    <OLMSInputField
                      control={control}
                      name={`saleInspectionDetails.detailsOfInstalled.${index}.proposedQuantity`}
                      label="Proposed Quantity to be manufactured"
                      errorMessage={getFieldError(
                        `saleInspectionDetails.detailsOfInstalled.${index}.proposedQuantity`,
                      )}
                    />

                    <OLMSInputField
                      control={control}
                      name={`saleInspectionDetails.detailsOfInstalled.${index}.remarks`}
                      label="Remarks"
                      multiline={true}
                      errorMessage={getFieldError(
                        `saleInspectionDetails.detailsOfInstalled.${index}.remarks`,
                      )}
                    />
                  </View>
                ))}

                <View style={styles.addButtonContainer}>
                  <OLMSButton
                    title="+ Add Formulation"
                    onPress={() =>
                      appendInstalled({
                        formulationType: '',
                        installedCapacity: '',
                        appcbConsentCapacity: '',
                        existingProduction: '',
                        balance: '',
                        proposedQuantity: '',
                        remarks: '',
                      })
                    }
                    disabled={installedFields.length > 0 && !isDetailsOfInstalledEntryValid}
                    buttonSizeStyle={styles.addButton}
                    buttonStyle={styles.addButtonStyle}
                  />
                </View>
              </View>
            </>
          )}
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <OLMSButton
          title="Previous"
          onPress={onPrev}
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.primaryButtonStyle}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title="Next"
          onPress={handleSubmit(onSubmit, onError)}
          buttonSizeStyle={styles.nextButtonSize}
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
  subSectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 16,
    marginTop: 24,
  },
  requiredLabel: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 8,
    marginTop: 16,
  },
  requiredStar: {
    color: theme.colors.olms_error_red,
  },
  dynamicSection: {
    marginBottom: 24,
  },
  dynamicItem: {
    marginBottom: 20,
    padding: 16,
    backgroundColor: theme.colors.olms_light_gray_3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.olms_medium_gray,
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
    color: theme.colors.olms_primary_dark_cyan,
  },
  addButtonContainer: {
    alignSelf: 'flex-end',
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
  nextButtonSize: {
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
});

export default ManufacturingInspectionStepFour;
