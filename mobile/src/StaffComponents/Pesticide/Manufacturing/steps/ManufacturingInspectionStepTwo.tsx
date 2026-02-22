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
import { Document } from '../../../../../shared/interfaces/document/document.interface';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { theme } from '../../../../theme/core';
import OLMSRadioGroup from '../../../../shared/components/OLMSRadioGroup';
import { PesticideManufacturingInspectionStepTwoSchema } from '../../../../../shared/validation/insepection-reports-schema';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OLMSDatePicker from '../../../../shared/components/OLMSDatePicker';
import OLMSFertilizerUpload from '../../../../shared/components/OLMSFertizerUpload';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { usePesticides } from '../../../../composable/pesticides';

interface ManufacturingInspectionStepTwoProps {
  onNext: (data: Partial<PesticidesManufacturingInspectionReport>) => void;
  onPrev: () => void;
  applicationData: ApplicationStatus;
}

const ManufacturingInspectionStepTwo: React.FC<ManufacturingInspectionStepTwoProps> = ({
  onNext,
  onPrev,
  applicationData,
}) => {
  const [anyContractFormulation, setAnyContractFormulation] = useState<boolean>(false);
  const [areProductsManufactured, setAreProductsManufactured] = useState<boolean>(false);
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { deleteUploadFile } = usePesticides();
  const saleData = applicationData?.verificationData
    ?.saleInspectionDetails as PesticidesManufacturingReportData;

  const _defaultValues: Partial<PesticidesManufacturingReportData> = {
    expertStaffConnected:
      saleData?.expertStaffConnected?.length > 0
        ? saleData.expertStaffConnected
        : [
            {
              name: '',
              qualification: '',
              experience: '',
              residentialAddress: '',
              otherStaff: '',
            },
          ],
    responsiblePersonNominated:
      saleData?.responsiblePersonNominated?.length > 0
        ? saleData.responsiblePersonNominated
        : [
            {
              name: '',
              fatherName: '',
              qualification: '',
              experience: '',
              residentialAddress: '',
            },
          ],
    anyContractFormulation: saleData?.anyContractFormulation ?? undefined,
    contractDescription: saleData?.contractDescription || '',
    areProductsManufactured: saleData?.areProductsManufactured ?? undefined,
    sourceProcurementOfTGM: saleData?.sourceProcurementOfTGM || {
      testingFacilityOfTGM: '',
      noOfTestsCarriedOut: '',
      frequencyTests: '',
    },
    bioPesticideFormulatedList: saleData?.bioPesticideFormulatedList || [],
    periodFrom: saleData?.periodFrom || '',
    periodTo: saleData?.periodTo || '',
  };

  const form = useForm<PesticidesManufacturingInspectionReport>({
    resolver: zodResolver(PesticideManufacturingInspectionStepTwoSchema),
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

  // Field arrays for dynamic staff management
  const {
    fields: expertStaffFields,
    append: appendExpertStaff,
    remove: removeExpertStaff,
  } = useFieldArray({
    control,
    name: 'saleInspectionDetails.expertStaffConnected',
  });

  const {
    fields: responsiblePersonFields,
    append: appendResponsiblePerson,
    remove: removeResponsiblePerson,
  } = useFieldArray({
    control,
    name: 'saleInspectionDetails.responsiblePersonNominated',
  });

  // Watch for changes in conditional fields
  const watchedAnyContractFormulation = watch('saleInspectionDetails.anyContractFormulation');
  const watchedAreProductsManufactured = watch('saleInspectionDetails.areProductsManufactured');

  React.useEffect(() => {
    setAnyContractFormulation(watchedAnyContractFormulation || false);
  }, [watchedAnyContractFormulation]);

  React.useEffect(() => {
    setAreProductsManufactured(watchedAreProductsManufactured || false);
  }, [watchedAreProductsManufactured]);

  const onSubmit = (data: PesticidesManufacturingInspectionReport) => {
    console.log('Step Two data:', data);
    onNext(data);
  };

  const getFieldError = (fieldPath: string): string | undefined => {
    const fieldPathArray = fieldPath.split('.');
    let error: Record<string, unknown> | unknown = errors;

    for (const path of fieldPathArray) {
      if (error && typeof error === 'object' && path in error) {
        error = (error as Record<string, unknown>)[path];
      } else {
        return undefined;
      }
    }

    return (error as { message?: string })?.message;
  };

  const handleDocumentUpload = async (
    field: 'bioPesticideFormulatedList',
    file: Record<string, unknown>,
  ) => {
    if (!file || !applicationData?.id) {
      return;
    }

    showLoading();
    try {
      console.log('File upload for field:', field, 'file:', file);

      // Get current documents for this field
      const currentDocs = (watch(`saleInspectionDetails.${field}`) as Document[]) || [];

      // Create new document object
      const newDoc: Document = {
        id: `temp-${Date.now()}`,
        name: (file.name as string) || 'Uploaded File',
        url: (file.uri as string) || (file.path as string) || '',
        type: (file.type as string) || 'PDF',
        label: field,
      };

      // Add new document to the list
      const updatedDocs: Document[] = [...currentDocs, newDoc];

      // Update form value
      setValue(`saleInspectionDetails.${field}`, updatedDocs, { shouldValidate: true });

      console.log('Document added successfully:', newDoc);
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: 'bioPesticideFormulatedList', fileName: string) => {
    try {
      showLoading();
      const docs = (watch(`saleInspectionDetails.${field}`) as Document[]) || [];
      const docToRemove = docs.find((doc: Document) => doc.name === fileName);

      // Remove document from the list
      const updatedDocs = docs.filter((doc: Document) => doc.name !== fileName);

      // Update form value
      setValue(`saleInspectionDetails.${field}`, updatedDocs, { shouldValidate: true });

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

  // Helper functions for validation
  const isExpertStaffEntryValid = (index: number): boolean => {
    const staff = watch(`saleInspectionDetails.expertStaffConnected.${index}`);
    return !!(
      staff?.name?.trim() &&
      staff?.qualification?.trim() &&
      staff?.experience?.trim() &&
      staff?.residentialAddress?.trim() &&
      staff?.otherStaff?.trim()
    );
  };

  const isResponsiblePersonEntryValid = (index: number): boolean => {
    const person = watch(`saleInspectionDetails.responsiblePersonNominated.${index}`);
    return !!(
      person?.name?.trim() &&
      person?.fatherName?.trim() &&
      person?.qualification?.trim() &&
      person?.experience?.trim() &&
      person?.residentialAddress?.trim()
    );
  };

  const confirmDelete = (message: string, onConfirm: () => void) => {
    Alert.alert('Confirm Delete', message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onConfirm },
    ]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.stepContainer}>
        <View style={styles.formContainer}>
          {/* Expert Staff Connected */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>
              10. Expert staff connected with the manufacturing
            </Text>

            {expertStaffFields.map((field, index) => (
              <View key={field.id} style={styles.staffSection}>
                <View style={styles.staffHeader}>
                  <Text style={styles.staffTitle}>Expert Staff {index + 1}</Text>
                  {expertStaffFields.length > 1 && (
                    <TouchableOpacity
                      onPress={() =>
                        confirmDelete(
                          `Are you sure you want to delete Expert Staff ${index + 1}?`,
                          () => removeExpertStaff(index),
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
                  name={`saleInspectionDetails.expertStaffConnected.${index}.name`}
                  control={control}
                  label="Name"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.expertStaffConnected.${index}.name`,
                  )}
                  //placeholder="Enter name"
                />

                <OLMSInputField
                  name={`saleInspectionDetails.expertStaffConnected.${index}.qualification`}
                  control={control}
                  label="Qualification"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.expertStaffConnected.${index}.qualification`,
                  )}
                  //placeholder="Enter qualification"
                />

                <OLMSInputField
                  name={`saleInspectionDetails.expertStaffConnected.${index}.experience`}
                  control={control}
                  label="Experience"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.expertStaffConnected.${index}.experience`,
                  )}
                  //  placeholder="Enter experience"
                />

                <OLMSInputField
                  name={`saleInspectionDetails.expertStaffConnected.${index}.residentialAddress`}
                  control={control}
                  label="Residential Address"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.expertStaffConnected.${index}.residentialAddress`,
                  )}
                  // placeholder="Enter residential address"
                />

                <OLMSInputField
                  name={`saleInspectionDetails.expertStaffConnected.${index}.otherStaff`}
                  control={control}
                  label="Other Staff"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.expertStaffConnected.${index}.otherStaff`,
                  )}
                  //placeholder="Enter other staff details"
                />
              </View>
            ))}
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add Expert Staff"
                onPress={() =>
                  appendExpertStaff({
                    name: '',
                    qualification: '',
                    experience: '',
                    residentialAddress: '',
                    otherStaff: '',
                  })
                }
                disabled={
                  expertStaffFields.length > 0 &&
                  !isExpertStaffEntryValid(expertStaffFields.length - 1)
                }
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
              />
            </View>
          </View>

          {/* Responsible Person Nominated */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>11. Responsible Person nominated</Text>

            {responsiblePersonFields.map((field, index) => (
              <View key={field.id} style={styles.staffSection}>
                <View style={styles.staffHeader}>
                  <Text style={styles.staffTitle}>Responsible Person {index + 1}</Text>
                  {responsiblePersonFields.length > 1 && (
                    <TouchableOpacity
                      onPress={() =>
                        confirmDelete(
                          `Are you sure you want to delete Responsible Person ${index + 1}?`,
                          () => removeResponsiblePerson(index),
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
                  name={`saleInspectionDetails.responsiblePersonNominated.${index}.name`}
                  control={control}
                  label="Name"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.responsiblePersonNominated.${index}.name`,
                  )}
                  // placeholder="Enter name"
                />

                <OLMSInputField
                  name={`saleInspectionDetails.responsiblePersonNominated.${index}.fatherName`}
                  control={control}
                  label="Father Name"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.responsiblePersonNominated.${index}.fatherName`,
                  )}
                  // placeholder="Enter father name"
                />

                <OLMSInputField
                  name={`saleInspectionDetails.responsiblePersonNominated.${index}.qualification`}
                  control={control}
                  label="Qualification"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.responsiblePersonNominated.${index}.qualification`,
                  )}
                  //placeholder="Enter qualification"
                />

                <OLMSInputField
                  name={`saleInspectionDetails.responsiblePersonNominated.${index}.experience`}
                  control={control}
                  label="Experience"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.responsiblePersonNominated.${index}.experience`,
                  )}
                  placeholder="Enter experience"
                />

                <OLMSInputField
                  name={`saleInspectionDetails.responsiblePersonNominated.${index}.residentialAddress`}
                  control={control}
                  label="Residential Address"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.responsiblePersonNominated.${index}.residentialAddress`,
                  )}
                  //placeholder="Enter residential address"
                />
              </View>
            ))}
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add Responsible Person"
                onPress={() =>
                  appendResponsiblePerson({
                    name: '',
                    fatherName: '',
                    qualification: '',
                    experience: '',
                    residentialAddress: '',
                  })
                }
                disabled={
                  responsiblePersonFields.length > 0 &&
                  !isResponsiblePersonEntryValid(responsiblePersonFields.length - 1)
                }
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
              />
            </View>
          </View>

          {/* Contract Formulation */}
          <View style={styles.sectionContainer}>
            <OLMSRadioGroup
              label="12. Are they doing any contract formulation ?"
              name="saleInspectionDetails.anyContractFormulation"
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={getFieldError('saleInspectionDetails.anyContractFormulation')}
            />

            {anyContractFormulation && (
              <OLMSInputField
                name="saleInspectionDetails.contractDescription"
                control={control}
                label="Contract Description"
                errorMessage={getFieldError('saleInspectionDetails.contractDescription')}
                // placeholder="Enter contract description"
              />
            )}
          </View>

          {/* Products Manufactured */}
          <View style={styles.sectionContainer}>
            <OLMSRadioGroup
              label="13. Are the products manufactured by the Unit marketed by any other agency"
              name="saleInspectionDetails.areProductsManufactured"
              control={control}
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={getFieldError('saleInspectionDetails.areProductsManufactured')}
            />

            {areProductsManufactured && (
              <View style={styles.agencySection}>
                <OLMSInputField
                  name="saleInspectionDetails.nameOfAgency"
                  control={control}
                  label="Name of Agency"
                  errorMessage={getFieldError('saleInspectionDetails.nameOfAgency')}
                  //placeholder="Enter agency name"
                />

                <OLMSInputField
                  name="saleInspectionDetails.addressOfAgency"
                  control={control}
                  label="Address of Agency"
                  errorMessage={getFieldError('saleInspectionDetails.addressOfAgency')}
                  //placeholder="Enter agency address"
                />
              </View>
            )}
          </View>

          {/* Source of procurement of TGM */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>
              14. Source of procurement of TGM (Technical Grade Material)
            </Text>
            <View style={styles.tgmSection}>
              <OLMSInputField
                name="saleInspectionDetails.sourceProcurementOfTGM.testingFacilityOfTGM"
                control={control}
                label="Testing facilities for TGM"
                errorMessage={getFieldError(
                  'saleInspectionDetails.sourceProcurementOfTGM.testingFacilityOfTGM',
                )}
                //placeholder="Enter testing facilities"
              />

              <OLMSInputField
                name="saleInspectionDetails.sourceProcurementOfTGM.noOfTestsCarriedOut"
                control={control}
                label="No. Of tests carried out for TGM"
                errorMessage={getFieldError(
                  'saleInspectionDetails.sourceProcurementOfTGM.noOfTestsCarriedOut',
                )}
                //placeholder="Enter number of tests"
              />

              <OLMSInputField
                name="saleInspectionDetails.sourceProcurementOfTGM.frequencyTests"
                control={control}
                label="Frequency of tests"
                errorMessage={getFieldError(
                  'saleInspectionDetails.sourceProcurementOfTGM.frequencyTests',
                )}
                //placeholder="Enter frequency of tests"
              />
            </View>
          </View>

          {/* Quantity of pesticides */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>
              15. Quantity of pesticides (product-wise) formulated (attach list) during the period
            </Text>
            <View style={styles.pesticideSection}>
              <OLMSFertilizerUpload
                control={control}
                name="saleInspectionDetails.bioPesticideFormulatedList"
                label="Bio - pesticides formulated list"
                handleSelectFile={(upload) =>
                  handleDocumentUpload('bioPesticideFormulatedList', upload)
                }
                handleRemoveFile={(name: string) =>
                  handleRemove('bioPesticideFormulatedList', name)
                }
                errorMessage={errors?.saleInspectionDetails?.bioPesticideFormulatedList?.message}
                text="Bio - pesticides formulated list"
              />

              <OLMSDatePicker
                name="saleInspectionDetails.periodFrom"
                control={control}
                label="Period from"
                errorMessage={getFieldError('saleInspectionDetails.periodFrom')}
                //placeholder="Enter period from"
              />

              <OLMSDatePicker
                name="saleInspectionDetails.periodTo"
                control={control}
                label="Period to"
                errorMessage={getFieldError('saleInspectionDetails.periodTo')}
                //placeholder="Enter period to"
              />
            </View>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <OLMSButton
            title="Previous"
            onPress={onPrev}
            buttonSizeStyle={styles.prevButtonSize}
            buttonStyle={styles.preButtonText}
            linearColors={['#FFFFFF', '#FFFFFF']}
            isPrev
          />
          <OLMSButton
            title="Next"
            onPress={handleSubmit(onSubmit)}
            buttonSizeStyle={styles.nextButtonSize}
            buttonStyle={styles.nextButtonText}
          />
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  stepContainer: {
    flex: 1,
    paddingVertical: 20,
  },
  nextButtonSize: {
    width: 100,
  },
  preButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 45,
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
  nextButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  stepTitle: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 8,
  },
  formContainer: {
    flex: 1,
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 16,
  },

  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 32,
    gap: 16,
  },
  primaryButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
  },
  primaryButtonStyle: {
    backgroundColor: theme.colors.olms_primary_dark_cyan,
  },
  secondaryButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
  },
  secondaryButtonStyle: {
    backgroundColor: theme.colors.olms_primary_white,
    borderWidth: 1,
    borderColor: theme.colors.olms_primary_dark_cyan,
  },
  staffSection: {
    marginBottom: 20,
    padding: 16,
    backgroundColor: theme.colors.olms_light_gray_3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.olms_medium_gray,
  },
  staffHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  staffTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    color: theme.colors.olms_primary_dark_cyan,
  },
  addButton: {
    marginTop: 10,
    width: 250,
    marginLeft: 50,
  },
  addButtonStyle: {
    backgroundColor: theme.colors.olms_primary_dark_cyan,
  },
  agencySection: {
    marginTop: 16,
    padding: 16,
    backgroundColor: theme.colors.olms_light_gray,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.olms_medium_gray,
  },
  tgmSection: {
    marginTop: 16,
    padding: 16,
    backgroundColor: theme.colors.olms_light_gray_3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.olms_medium_gray,
  },
  pesticideSection: {
    marginTop: 16,
    padding: 16,
    backgroundColor: theme.colors.olms_light_gray_3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.olms_medium_gray,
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
    alignSelf: 'flex-end',
  },
});

export default ManufacturingInspectionStepTwo;
