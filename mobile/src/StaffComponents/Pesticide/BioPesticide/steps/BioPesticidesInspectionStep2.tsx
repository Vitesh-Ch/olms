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
  SourceProcurementOfTGM,
} from '../../../../../shared/interfaces/pesticides/reports/PesticideInspectionReport.interface';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSRadioGroup from '../../../../shared/components/OLMSRadioGroup';
import OLMSDatePicker from '../../../../shared/components/OLMSDatePicker';
import { theme } from '../../../../theme/core';
import { bioPesticidesInspectionReportSchema2 } from '../../../../../shared/validation/insepection-reports-schema';
import OLMSFertilizerUpload from '../../../../shared/components/OLMSFertizerUpload';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { usePesticides } from '../../../../composable/pesticides';
import { Upload, Document } from '../../../../../shared/interfaces/document/document.interface';
// import { MaterialCommunityIcons } from '@expo/vector-icons';

interface BioPesticidesInspectionStep2Props {
  onNext: (data: Partial<PesticidesBioPesticidesInspectionReport>) => void;
  onPrev: () => void;
  applicationData: ApplicationStatus;
}

const BioPesticidesInspectionStep2: React.FC<BioPesticidesInspectionStep2Props> = ({
  onNext,
  onPrev,
  applicationData,
}) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { deleteUploadFile } = usePesticides();

  const saleData = applicationData?.verificationData
    ?.saleInspectionDetails as PesticidesBioPesticidesReportData;
  console.log('applicationData?.verificationData:', applicationData?.verificationData);
  console.log('saleData:', saleData);
  console.log('saleData?.expertStaffConnected:', saleData?.expertStaffConnected);
  console.log('saleData?.responsiblePersonNominated:', saleData?.responsiblePersonNominated);
  const form = useForm<PesticidesBioPesticidesInspectionReport>({
    resolver: zodResolver(bioPesticidesInspectionReportSchema2),
    mode: 'all',
    defaultValues: {
      saleInspectionDetails: {
        isContractFormulation: saleData?.isContractFormulation ?? false,
        contractFormulationText: saleData?.contractFormulationText ?? '',
        isUnitMarketed: saleData?.isUnitMarketed ?? false,
        nameOfAgency: saleData?.nameOfAgency ?? '',
        addressOfAgency: saleData?.addressOfAgency ?? '',
        sourceProcurementOfTGM: saleData?.sourceProcurementOfTGM ?? ({} as SourceProcurementOfTGM),
        quantityOfBioPesticides: saleData?.quantityOfBioPesticides ?? {
          bioPesticidesFormulatedList:
            saleData?.quantityOfBioPesticides?.bioPesticidesFormulatedList ?? [],
          periodFrom: undefined,
          periodTo: undefined,
          isQuantity: false,
        },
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
                  otherStaff: '',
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

  useEffect(() => {
    if (
      applicationData?.verificationData &&
      Object.keys(applicationData.verificationData).length > 0
    ) {
      const updatedDefaultValues = {
        saleInspectionDetails: {
          isContractFormulation: saleData?.isContractFormulation ?? false,
          contractFormulationText: saleData?.contractFormulationText ?? '',
          isUnitMarketed: saleData?.isUnitMarketed ?? false,
          nameOfAgency: saleData?.nameOfAgency ?? '',
          addressOfAgency: saleData?.addressOfAgency ?? '',
          sourceProcurementOfTGM:
            saleData?.sourceProcurementOfTGM ?? ({} as SourceProcurementOfTGM),
          quantityOfBioPesticides: saleData?.quantityOfBioPesticides ?? {
            bioPesticidesFormulatedList:
              saleData?.quantityOfBioPesticides?.bioPesticidesFormulatedList ?? [],
            periodFrom: saleData?.quantityOfBioPesticides?.periodFrom ?? undefined,
            periodTo: saleData?.quantityOfBioPesticides?.periodTo ?? undefined,
            isQuantity: saleData?.quantityOfBioPesticides?.isQuantity ?? false,
          },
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
                    otherStaff: '',
                  },
                ],
        },
      };

      console.log('Resetting form with values:', updatedDefaultValues);
      reset(updatedDefaultValues);
    }
  }, [applicationData?.verificationData, saleData, reset]);

  // Watch form values for conditional rendering
  const isContractFormulation = watch('saleInspectionDetails.isContractFormulation');
  const isUnitMarketed = watch('saleInspectionDetails.isUnitMarketed');

  const onSubmit = (data: Partial<PesticidesBioPesticidesInspectionReport>) => {
    console.log('BioPesticidesInspectionStep2 data:', data);
    onNext(data);
  };

  const onError = (error: unknown) => {
    console.log('BioPesticidesInspectionStep2 error:', error);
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

  const confirmDelete = (message: string, onConfirm: () => void) => {
    Alert.alert('Confirm Delete', message, [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: onConfirm,
      },
    ]);
  };
  const handleDocumentUpload = async (file: Upload, label: string) => {
    if (!file || !applicationData?.id) {
      return;
    }

    showLoading();
    try {
      console.log('File upload for bioPesticidesFormulatedList, file:', file, 'label:', label);
      console.log('Upload object keys:', Object.keys(file));

      // Get current documents for this field
      const currentDocs =
        watch('saleInspectionDetails.quantityOfBioPesticides.bioPesticidesFormulatedList') || [];
      console.log('Current docs for bioPesticidesFormulatedList:', currentDocs);

      // Extract files from Upload object - OLMSFertilizerUpload uses label as the key
      const fieldFiles = file[label] || [];
      console.log('Extracted fieldFiles for label:', label, fieldFiles);

      if (!fieldFiles || fieldFiles.length === 0) {
        console.error('No files found in upload object for label:', label);
        Alert.alert('Error', 'No files were selected. Please try again.');
        return;
      }

      const newDocs: Document[] = fieldFiles.map((fileItem) => ({
        id: `temp-${Date.now()}-${Math.random()}`,
        name: fileItem.name || 'Uploaded File',
        url: fileItem.base64 || '',
        type: 'PDF',
        label: 'bioPesticidesFormulatedList',
      }));

      // Add new documents to the list
      const updatedDocs: Document[] = [...currentDocs, ...newDocs];

      // Update form value
      setValue(
        'saleInspectionDetails.quantityOfBioPesticides.bioPesticidesFormulatedList',
        updatedDocs,
        { shouldValidate: true },
      );

      console.log('Document added successfully:', newDocs);
      console.log('Updated documents for bioPesticidesFormulatedList:', updatedDocs);

      // Verify the update
      const verifyDocs = watch(
        'saleInspectionDetails.quantityOfBioPesticides.bioPesticidesFormulatedList',
      );
      console.log('Verified docs after setValue:', verifyDocs);
    } catch (error) {
      console.error('Upload error:', error);
      Alert.alert('Error', 'Failed to upload file. Please try again.');
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (fileName: string) => {
    try {
      showLoading();
      const docs =
        watch('saleInspectionDetails.quantityOfBioPesticides.bioPesticidesFormulatedList') || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      // Remove document from the list
      const updatedDocs = docs.filter((doc) => doc.name !== fileName);

      // Update form value
      setValue(
        'saleInspectionDetails.quantityOfBioPesticides.bioPesticidesFormulatedList',
        updatedDocs,
        { shouldValidate: true },
      );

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
  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        <View style={styles.content}>
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>
              10. Expert staff connected with the manufacturing
            </Text>

            {expertStaffFields.map((field, index) => (
              <View key={field.id} style={styles.staffSection}>
                <View style={styles.staffHeader}>
                  <Text style={styles.staffTitle}>Staff {index + 1}</Text>
                  {expertStaffFields.length > 1 && (
                    <TouchableOpacity
                      onPress={() =>
                        confirmDelete(`Are you sure you want to delete Staff ${index + 1}?`, () =>
                          removeExpertStaff(index),
                        )
                      }>
                      <Text style={styles.deleteButton}>Delete</Text>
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
                />

                <OLMSInputField
                  name={`saleInspectionDetails.expertStaffConnected.${index}.qualification`}
                  control={control}
                  label="Qualification"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.expertStaffConnected.${index}.qualification`,
                  )}
                />

                <OLMSInputField
                  name={`saleInspectionDetails.expertStaffConnected.${index}.experience`}
                  control={control}
                  label="Experience"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.expertStaffConnected.${index}.experience`,
                  )}
                />

                <OLMSInputField
                  name={`saleInspectionDetails.expertStaffConnected.${index}.residentialAddress`}
                  control={control}
                  label="Residential Address"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.expertStaffConnected.${index}.residentialAddress`,
                  )}
                />
              </View>
            ))}

            <OLMSButton
              title="+ Add Staff"
              onPress={() =>
                appendExpertStaff({
                  name: '',
                  fatherName: '',
                  qualification: '',
                  experience: '',
                  residentialAddress: '',
                  otherStaff: '',
                  qualificationCertificate: [],
                })
              }
              buttonSizeStyle={styles.addButton}
              buttonStyle={styles.addButtonStyle}
            />

            <Text style={styles.sectionTitle}>11. Responsible Person nominated</Text>

            {responsiblePersonFields.map((field, index) => (
              <View key={field.id} style={styles.staffSection}>
                <View style={styles.staffHeader}>
                  <Text style={styles.staffTitle}>Person {index + 1}</Text>
                  {responsiblePersonFields.length > 1 && (
                    <TouchableOpacity
                      onPress={() =>
                        confirmDelete(`Are you sure you want to delete Person ${index + 1}?`, () =>
                          removeResponsiblePerson(index),
                        )
                      }>
                      <Text style={styles.deleteButton}>Delete</Text>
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
                />

                <OLMSInputField
                  name={`saleInspectionDetails.responsiblePersonNominated.${index}.fatherName`}
                  control={control}
                  label="Father's Name"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.responsiblePersonNominated.${index}.fatherName`,
                  )}
                />

                <OLMSInputField
                  name={`saleInspectionDetails.responsiblePersonNominated.${index}.qualification`}
                  control={control}
                  label="Qualification"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.responsiblePersonNominated.${index}.qualification`,
                  )}
                />

                <OLMSInputField
                  name={`saleInspectionDetails.responsiblePersonNominated.${index}.experience`}
                  control={control}
                  label="Experience"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.responsiblePersonNominated.${index}.experience`,
                  )}
                />

                <OLMSInputField
                  name={`saleInspectionDetails.responsiblePersonNominated.${index}.residentialAddress`}
                  control={control}
                  label="Residential Address"
                  errorMessage={getFieldError(
                    `saleInspectionDetails.responsiblePersonNominated.${index}.residentialAddress`,
                  )}
                />
              </View>
            ))}

            <OLMSButton
              title="+ Add Person"
              onPress={() =>
                appendResponsiblePerson({
                  name: '',
                  fatherName: '',
                  qualification: '',
                  experience: '',
                  residentialAddress: '',
                  otherStaff: '',
                  qualificationCertificate: [],
                })
              }
              buttonSizeStyle={styles.addButton}
              buttonStyle={styles.addButtonStyle}
            />

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.isContractFormulation"
              label="12. Are they doing any contract formulation?"
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={getFieldError('saleInspectionDetails.isContractFormulation')}
            />

            {isContractFormulation && (
              <OLMSInputField
                control={control}
                name="saleInspectionDetails.contractFormulationText"
                label="Details of contract formulation"
                errorMessage={getFieldError('saleInspectionDetails.contractFormulationText')}
                multiline={true}
              />
            )}

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.isUnitMarketed"
              label="13. Are the products manufactured by the Unit marketed by any other agency?"
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={getFieldError('saleInspectionDetails.isUnitMarketed')}
            />

            {isUnitMarketed && (
              <View style={styles.inputContainer}>
                <OLMSInputField
                  control={control}
                  name="saleInspectionDetails.nameOfAgency"
                  label="Name of agency"
                  errorMessage={getFieldError('saleInspectionDetails.nameOfAgency')}
                />

                <OLMSInputField
                  control={control}
                  name="saleInspectionDetails.addressOfAgency"
                  label="Address of agency"
                  errorMessage={getFieldError('saleInspectionDetails.addressOfAgency')}
                />
              </View>
            )}

            <Text style={styles.sectionTitle}>
              14. Source of procurement of TGM (Technical Grade Material)
            </Text>

            <Text style={styles.subSectionTitle}>
              Quality assurance for TGM (Technical Grade Material)
            </Text>

            <View style={styles.inputContainer}>
              <OLMSInputField
                control={control}
                name="saleInspectionDetails.sourceProcurementOfTGM.testingFacilityOfTGM"
                label="Testing facilities for TGM"
                errorMessage={getFieldError(
                  'saleInspectionDetails.sourceProcurementOfTGM.testingFacilityOfTGM',
                )}
              />

              <OLMSInputField
                control={control}
                name="saleInspectionDetails.sourceProcurementOfTGM.noOfTestsCarriedOut"
                label="No. of tests carried out for TGM"
                errorMessage={getFieldError(
                  'saleInspectionDetails.sourceProcurementOfTGM.noOfTestsCarriedOut',
                )}
              />

              <OLMSInputField
                control={control}
                name="saleInspectionDetails.sourceProcurementOfTGM.frequencyTests"
                label="Frequency of tests"
                errorMessage={getFieldError(
                  'saleInspectionDetails.sourceProcurementOfTGM.frequencyTests',
                )}
              />
            </View>

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.quantityOfBioPesticides.isQuantity"
              label="15. Quantity of Bio - pesticides (product-wise) formulated (attach list) during the period"
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={getFieldError(
                'saleInspectionDetails.quantityOfBioPesticides.isQuantity',
              )}
            />

            <OLMSFertilizerUpload<PesticidesBioPesticidesInspectionReport>
              control={control}
              name="saleInspectionDetails.quantityOfBioPesticides.bioPesticidesFormulatedList"
              label="Bio - pesticides formulated list"
              handleSelectFile={(upload) =>
                handleDocumentUpload(upload, 'Bio - pesticides formulated list')
              }
              handleRemoveFile={(name) => handleRemove(name)}
              errorMessage={getFieldError(
                'saleInspectionDetails.quantityOfBioPesticides.bioPesticidesFormulatedList',
              )}
              text="Bio - pesticides formulated list"
            />

            <OLMSDatePicker
              control={control}
              name="saleInspectionDetails.quantityOfBioPesticides.periodFrom"
              label="Period from"
              errorMessage={getFieldError(
                'saleInspectionDetails.quantityOfBioPesticides.periodFrom',
              )}
            />

            <OLMSDatePicker
              control={control}
              name="saleInspectionDetails.quantityOfBioPesticides.periodTo"
              label="Period To"
              errorMessage={getFieldError('saleInspectionDetails.quantityOfBioPesticides.periodTo')}
            />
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
    color: theme.colors.olms_primary_black,
    marginBottom: 12,
  },
  staffSection: {
    backgroundColor: theme.colors.olms_light_gray_3,
    padding: 16,
    marginBottom: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: theme.colors.olms_primary_dark,
  },
  staffHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  staffTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    color: theme.colors.olms_primary_black,
  },
  inputContainer: {
    marginTop: 16,
    gap: 16,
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
  deleteButton: {
    color: theme.colors.olms_error_red,
    fontSize: theme.fontSizes.olms_small,
    fontWeight: '600',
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

export default BioPesticidesInspectionStep2;
