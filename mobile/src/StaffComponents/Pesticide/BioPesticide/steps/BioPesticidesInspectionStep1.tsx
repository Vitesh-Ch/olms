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
import { Document } from '../../../../../shared/interfaces/document/document.interface';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import OLMSRadioGroup from '../../../../shared/components/OLMSRadioGroup';
import { theme } from '../../../../theme/core';
import { bioPesticidesInspectionReportSchema1 } from '../../../../../shared/validation/insepection-reports-schema';
import { IndianStates } from '../../../../../shared/utilities/enum/states';
import OlmsMonthYearSelector from '../../../../shared/components/OLMSMonthYearSelector';
import { BioPesticidesFormData } from '../../../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { confirmDelete } from '../../../../shared/utilities/confirm-delete';
import OLMSFertilizerUpload from '../../../../shared/components/OLMSFertizerUpload';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { usePesticides } from '../../../../composable/pesticides';
import { Upload } from '../../../../../shared/interfaces/document/document.interface';

interface BioPesticidesInspectionStep1Props {
  onNext: (data: Partial<PesticidesBioPesticidesInspectionReport>) => void;
  onPrev: () => void;
  applicationData: ApplicationStatus;
}

const BioPesticidesInspectionStep1: React.FC<BioPesticidesInspectionStep1Props> = ({
  onNext,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onPrev,
  applicationData,
}) => {
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { deleteUploadFile } = usePesticides();

  const addressDetails = (
    applicationData.verificationData as PesticidesBioPesticidesInspectionReport
  )?.address;
  const saleData = applicationData?.verificationData
    ?.saleInspectionDetails as PesticidesBioPesticidesReportData;
  // Get values from verificationData first (if exists), then fallback to application data
  const nameOfManufacturingUnitName =
    (applicationData.verificationData as PesticidesBioPesticidesInspectionReport)
      ?.nameOfManufacturingUnit ??
    (applicationData.application?.formData as BioPesticidesFormData)?.firmDetails?.firmName ??
    '';
  const purpose =
    (applicationData.verificationData as PesticidesBioPesticidesInspectionReport)
      ?.purposeOfInspection ??
    applicationData.application?.applicationForm?.type ??
    'Seasonal Inspectioin';

  console.log('applicationData?.verificationData:', applicationData?.verificationData);
  console.log('addressDetails:', addressDetails);
  console.log('nameOfManufacturingUnitName:', nameOfManufacturingUnitName);
  console.log('purpose:', purpose);

  // Debug form initialization
  console.log('Form default values - nameOfManufacturingUnit:', nameOfManufacturingUnitName ?? '');
  console.log('Form default values - purposeOfInspection:', purpose ?? '');
  console.log('Form default values - address:', {
    doorNo: addressDetails?.doorNo ?? '',
    location: addressDetails?.location ?? '',
    district: addressDetails?.district ?? '',
    subDivision: addressDetails?.subDivision ?? '',
    mmc: addressDetails?.mmc ?? '',
    vtc: addressDetails?.vtc ?? '',
    state: IndianStates.ANDHRA_PRADESH,
    pinCode: addressDetails?.pinCode ?? '',
    coordinates: addressDetails?.coordinates ?? '',
  });

  const form = useForm<PesticidesBioPesticidesInspectionReport>({
    resolver: zodResolver(bioPesticidesInspectionReportSchema1),
    mode: 'all',
    defaultValues: {
      nameOfManufacturingUnit: nameOfManufacturingUnitName ?? '',
      purposeOfInspection: purpose ?? '',
      address: {
        doorNo: addressDetails?.doorNo ?? '',
        location: addressDetails?.location ?? '',
        district: addressDetails?.district ?? '',
        subDivision: addressDetails?.subDivision ?? '',
        mmc: addressDetails?.mmc ?? '',
        vtc: addressDetails?.vtc ?? '',
        state: IndianStates.ANDHRA_PRADESH,
        pinCode: addressDetails?.pinCode ?? '',
        coordinates: addressDetails?.coordinates ?? '',
      },
      saleInspectionDetails: {
        registration: {
          departmentOfIndustries: saleData?.registration?.departmentOfIndustries ?? false,
          registrationNumber: saleData?.registration?.registrationNumber ?? '',
          yearOfRegistration: saleData?.registration?.yearOfRegistration ?? '',
        },
        isUnitCertified: saleData?.isUnitCertified ?? false,
        isWhetherSufficientProvision: saleData?.isWhetherSufficientProvision ?? false,
        hasUnitSeparate: saleData?.hasUnitSeparate ?? false,
        isMachineryWorking: saleData?.isMachineryWorking ?? false,
        detailsOfMachinery: {
          forBotanicalBiopesticides: saleData?.detailsOfMachinery?.forBotanicalBiopesticides ?? [],
          forMicrobialBiopesticides: saleData?.detailsOfMachinery?.forMicrobialBiopesticides ?? [],
          forBacculoViruses: saleData?.detailsOfMachinery?.forBacculoViruses ?? [],
          forAnyOther: saleData?.detailsOfMachinery?.forAnyOther ?? [],
        },
        laboratoryEquipment:
          saleData?.laboratoryEquipment?.map((x) => ({
            name: x.name,
            existing: x.existing,
          })) ?? [],
        internalAnalysis: saleData?.internalAnalysis ?? [],
        isBathroomFacility: saleData?.isBathroomFacility ?? false,
        hasUnitMade: {
          hasUnitMade: saleData?.hasUnitMade?.hasUnitMade ?? false,
          unitDescription: saleData?.hasUnitMade?.unitDescription ?? '',
        },
        detailsOfArrangements: {
          detailsOfArrangements: saleData?.detailsOfArrangements?.detailsOfArrangements ?? false,
          arrangementDetails: saleData?.detailsOfArrangements?.arrangementDetails ?? '',
        },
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
    fields: laboratoryFields,
    append: appendLaboratory,
    remove: removeLaboratory,
  } = useFieldArray({
    control,
    name: 'saleInspectionDetails.laboratoryEquipment',
  });

  const {
    fields: analysisFields,
    append: appendAnalysis,
    remove: removeAnalysis,
  } = useFieldArray({
    control,
    name: 'saleInspectionDetails.internalAnalysis',
  });

  useEffect(() => {
    if (
      applicationData?.verificationData &&
      Object.keys(applicationData.verificationData).length > 0
    ) {
      const updatedDefaultValues = {
        nameOfManufacturingUnit: nameOfManufacturingUnitName ?? '',
        purposeOfInspection: purpose ?? '',
        address: {
          doorNo: addressDetails?.doorNo ?? '',
          location: addressDetails?.location ?? '',
          district: addressDetails?.district ?? '',
          subDivision: addressDetails?.subDivision ?? '',
          mmc: addressDetails?.mmc ?? '',
          vtc: addressDetails?.vtc ?? '',
          state: IndianStates.ANDHRA_PRADESH,
          pinCode: addressDetails?.pinCode ?? '',
          coordinates: addressDetails?.coordinates ?? '',
        },
        saleInspectionDetails: {
          registration: {
            departmentOfIndustries: saleData?.registration?.departmentOfIndustries ?? false,
            registrationNumber: saleData?.registration?.registrationNumber ?? '',
            yearOfRegistration: saleData?.registration?.yearOfRegistration ?? '',
          },
          isUnitCertified: saleData?.isUnitCertified ?? false,
          isWhetherSufficientProvision: saleData?.isWhetherSufficientProvision ?? false,
          hasUnitSeparate: saleData?.hasUnitSeparate ?? false,
          isMachineryWorking: saleData?.isMachineryWorking ?? false,
          detailsOfMachinery: {
            forBotanicalBiopesticides:
              saleData?.detailsOfMachinery?.forBotanicalBiopesticides ?? [],
            forMicrobialBiopesticides:
              saleData?.detailsOfMachinery?.forMicrobialBiopesticides ?? [],
            forBacculoViruses: saleData?.detailsOfMachinery?.forBacculoViruses ?? [],
            forAnyOther: saleData?.detailsOfMachinery?.forAnyOther ?? [],
          },
          laboratoryEquipment:
            saleData?.laboratoryEquipment?.map((x) => ({
              name: x.name,
              existing: x.existing,
            })) ?? [],
          internalAnalysis: saleData?.internalAnalysis ?? [],
          isBathroomFacility: saleData?.isBathroomFacility ?? false,
          hasUnitMade: {
            hasUnitMade: saleData?.hasUnitMade?.hasUnitMade ?? false,
            unitDescription: saleData?.hasUnitMade?.unitDescription ?? '',
          },
          detailsOfArrangements: {
            detailsOfArrangements: saleData?.detailsOfArrangements?.detailsOfArrangements ?? false,
            arrangementDetails: saleData?.detailsOfArrangements?.arrangementDetails ?? '',
          },
        },
      };

      console.log('Resetting form with values:', updatedDefaultValues);
      console.log('Address details:', addressDetails);
      console.log(
        'nameOfManufacturingUnit from updatedDefaultValues:',
        updatedDefaultValues.nameOfManufacturingUnit,
      );
      console.log(
        'purposeOfInspection from updatedDefaultValues:',
        updatedDefaultValues.purposeOfInspection,
      );
      console.log('address from updatedDefaultValues:', updatedDefaultValues.address);
      reset(updatedDefaultValues);
    }
  }, [
    applicationData?.verificationData,
    nameOfManufacturingUnitName,
    purpose,
    addressDetails,
    saleData,
    reset,
  ]);

  // Watch form values for conditional rendering
  const departmentOfIndustries = watch('saleInspectionDetails.registration.departmentOfIndustries');
  const hasUnitMade = watch('saleInspectionDetails.hasUnitMade.hasUnitMade');
  const detailsOfArrangements = watch(
    'saleInspectionDetails.detailsOfArrangements.detailsOfArrangements',
  );

  const onSubmit = (data: Partial<PesticidesBioPesticidesInspectionReport>) => {
    console.log('BioPesticidesInspectionStep1 data:', data);
    console.log(
      'BioPesticidesInspectionStep1 - nameOfManufacturingUnit:',
      data.nameOfManufacturingUnit,
    );
    console.log('BioPesticidesInspectionStep1 - purposeOfInspection:', data.purposeOfInspection);
    console.log('BioPesticidesInspectionStep1 - address:', data.address);

    // Get current form values to verify what's being submitted
    const currentValues = form.getValues();
    console.log('BioPesticidesInspectionStep1 - Current form values:', currentValues);
    console.log(
      'BioPesticidesInspectionStep1 - Current nameOfManufacturingUnit:',
      currentValues.nameOfManufacturingUnit,
    );
    console.log(
      'BioPesticidesInspectionStep1 - Current purposeOfInspection:',
      currentValues.purposeOfInspection,
    );
    console.log('BioPesticidesInspectionStep1 - Current address:', currentValues.address);

    onNext(data);
  };

  const onError = (error: unknown) => {
    console.log('BioPesticidesInspectionStep1 error:', error);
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

  const handleDocumentUpload = async (
    field: keyof PesticidesBioPesticidesReportData['detailsOfMachinery'],
    file: Upload,
    label: string,
  ) => {
    if (!file || !applicationData?.id) {
      return;
    }

    showLoading();
    try {
      console.log('File upload for field:', field, 'file:', file, 'label:', label);
      console.log('Upload object keys:', Object.keys(file));

      // Get current documents for this field
      const currentDocs = watch(`saleInspectionDetails.detailsOfMachinery.${field}`) || [];
      console.log('Current docs for field:', field, currentDocs);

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
        label: field,
      }));

      // Add new documents to the list
      const updatedDocs: Document[] = [...currentDocs, ...newDocs];

      // Update form value
      setValue(`saleInspectionDetails.detailsOfMachinery.${field}`, updatedDocs, {
        shouldValidate: true,
      });

      console.log('Document added successfully:', newDocs);
      console.log('Updated documents for field:', field, updatedDocs);

      // Verify the update
      const verifyDocs = watch(`saleInspectionDetails.detailsOfMachinery.${field}`);
      console.log('Verified docs after setValue:', verifyDocs);
    } catch (error) {
      console.error('Upload error:', error);
      Alert.alert('Error', 'Failed to upload file. Please try again.');
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (
    label: keyof PesticidesBioPesticidesReportData['detailsOfMachinery'],
    fileName: string,
  ) => {
    try {
      showLoading();
      const docs = watch(`saleInspectionDetails.detailsOfMachinery.${label}`) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      // Remove document from the list
      const updatedDocs = docs.filter((doc) => doc.name !== fileName);

      // Update form value
      setValue(`saleInspectionDetails.detailsOfMachinery.${label}`, updatedDocs, {
        shouldValidate: true,
      });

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
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Name of Manufacturing Unit</Text>

        <OLMSInputField
          name="nameOfManufacturingUnit"
          control={control}
          label="Name of Manufacturing Unit"
          errorMessage={getFieldError('nameOfManufacturingUnit')}
          disabled={true}
        />

        <Text style={styles.sectionTitle}>Location/Address of the unit</Text>

        <OLMSAddressField
          namePrefix="address"
          //isPincode={false}
          errors={errors?.address}
          control={control}
          isGeo={true}
          isState={true}
          isDisable={true}
        />

        <Text style={styles.sectionTitle}>Purpose of inspection</Text>

        <OLMSInputField
          name="purposeOfInspection"
          control={control}
          label="Purpose of inspection"
          errorMessage={getFieldError('purposeOfInspection')}
          disabled={true}
        />

        <View style={styles.formSection}>
          <OLMSRadioGroup
            control={control}
            name="saleInspectionDetails.registration.departmentOfIndustries"
            label="1. Is the Unit registered with DGT/Department of Industries & Commerce?"
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={getFieldError(
              'saleInspectionDetails.registration.departmentOfIndustries',
            )}
          />

          {departmentOfIndustries && (
            <View style={styles.inputContainer}>
              <OLMSInputField
                control={control}
                name="saleInspectionDetails.registration.registrationNumber"
                label="Registration number"
                errorMessage={getFieldError(
                  'saleInspectionDetails.registration.registrationNumber',
                )}
              />

              <OlmsMonthYearSelector
                control={control}
                name="saleInspectionDetails.registration.yearOfRegistration"
                label="Year of registration"
                onlyYears={true}
                errorMessage={getFieldError(
                  'saleInspectionDetails.registration.yearOfRegistration',
                )}
              />
            </View>
          )}

          <OLMSRadioGroup
            control={control}
            name="saleInspectionDetails.isUnitCertified"
            label="2. Is the Unit certified by the Authority under Factories Act?"
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={getFieldError('saleInspectionDetails.isUnitCertified')}
          />

          <Text style={styles.sectionTitle}>
            3. Infrastructural Facilities<Text style={styles.requiredStar}>*</Text>
          </Text>

          <View style={styles.questionContainer}>
            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.isWhetherSufficientProvision"
              label="3.1. Whether sufficient provisions have been made for storage of raw material and finished products of Botanical Bio pesticides, Microbial biopesticides, Bacculo viruses etc separately."
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={getFieldError('saleInspectionDetails.isWhetherSufficientProvision')}
            />

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.hasUnitSeparate"
              label="3.2. Has the Unit separate sheds and machinery required for the formulation of Botanical Bio pesticides, Microbial biopesticides, Bacculo viruses etc?"
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={getFieldError('saleInspectionDetails.hasUnitSeparate')}
            />

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.isMachineryWorking"
              label="3.3. Is the machinery in working order?"
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={getFieldError('saleInspectionDetails.isMachineryWorking')}
            />
          </View>

          <Text style={styles.sectionTitle}>4. Details of Machinery</Text>

          <Text style={styles.subSectionTitle}>Upload machinery documents</Text>

          <View style={styles.fileUploadContainer}>
            <OLMSFertilizerUpload<PesticidesBioPesticidesInspectionReport>
              control={control}
              name="saleInspectionDetails.detailsOfMachinery.forBotanicalBiopesticides"
              label="For Botanical Bio-pesticides"
              handleSelectFile={(upload) =>
                handleDocumentUpload(
                  'forBotanicalBiopesticides',
                  upload,
                  'For Botanical Bio-pesticides',
                )
              }
              handleRemoveFile={(name) => handleRemove('forBotanicalBiopesticides', name)}
              errorMessage={getFieldError(
                'saleInspectionDetails.detailsOfMachinery.forBotanicalBiopesticides',
              )}
              text="Botanical Bio-pesticides Documents"
            />

            <OLMSFertilizerUpload<PesticidesBioPesticidesInspectionReport>
              control={control}
              name="saleInspectionDetails.detailsOfMachinery.forMicrobialBiopesticides"
              label="For Microbial Bio-pesticides"
              handleSelectFile={(upload) =>
                handleDocumentUpload(
                  'forMicrobialBiopesticides',
                  upload,
                  'For Microbial Bio-pesticides',
                )
              }
              handleRemoveFile={(name) => handleRemove('forMicrobialBiopesticides', name)}
              errorMessage={getFieldError(
                'saleInspectionDetails.detailsOfMachinery.forMicrobialBiopesticides',
              )}
              text="Microbial Bio-pesticides Documents"
            />

            <OLMSFertilizerUpload<PesticidesBioPesticidesInspectionReport>
              control={control}
              name="saleInspectionDetails.detailsOfMachinery.forBacculoViruses"
              label="For Bacculo Viruses"
              handleSelectFile={(upload) =>
                handleDocumentUpload('forBacculoViruses', upload, 'For Bacculo Viruses')
              }
              handleRemoveFile={(name) => handleRemove('forBacculoViruses', name)}
              errorMessage={getFieldError(
                'saleInspectionDetails.detailsOfMachinery.forBacculoViruses',
              )}
              text="Bacculo Viruses Documents"
            />

            <OLMSFertilizerUpload<PesticidesBioPesticidesInspectionReport>
              control={control}
              name="saleInspectionDetails.detailsOfMachinery.forAnyOther"
              label="For Any Other"
              handleSelectFile={(upload) =>
                handleDocumentUpload('forAnyOther', upload, 'For Any Other')
              }
              handleRemoveFile={(name) => handleRemove('forAnyOther', name)}
              errorMessage={getFieldError('saleInspectionDetails.detailsOfMachinery.forAnyOther')}
              text="Any Other Machinery Documents"
            />
          </View>

          <Text style={styles.sectionTitle}>5. Laboratory</Text>

          <Text style={styles.subSectionTitle}>
            Is the Laboratory equipped as per ISI requirements
          </Text>

          {laboratoryFields.map((field, index) => (
            <View key={field.id} style={styles.laboratoryItem}>
              <Text style={styles.itemTitle}>Equipment {index + 1}</Text>
              {laboratoryFields.length > 1 && (
                <TouchableOpacity
                  onPress={() =>
                    confirmDelete(`Are you sure you want to delete Equipment ${index + 1}?`, () =>
                      removeLaboratory(index),
                    )
                  }>
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={18}
                    color={theme.colors.olms_error_red}
                  />
                </TouchableOpacity>
              )}
              <OLMSInputField
                control={control}
                name={`saleInspectionDetails.laboratoryEquipment.${index}.name`}
                label="Equipment Name"
                errorMessage={getFieldError(
                  `saleInspectionDetails.laboratoryEquipment.${index}.name`,
                )}
              />

              <OLMSRadioGroup
                control={control}
                name={`saleInspectionDetails.laboratoryEquipment.${index}.existing`}
                label="Equipment Status"
                trueLabelText="Existing"
                falseLabelText="Not Existing"
                errorMessage={getFieldError(
                  `saleInspectionDetails.laboratoryEquipment.${index}.existing`,
                )}
              />

              {/* <OLMSButton
                title="Remove Equipment"
                onPress={() => removeLaboratory(index)}
                buttonSizeStyle={styles.removeButton}
                buttonStyle={styles.removeButtonStyle}
              /> */}
            </View>
          ))}

          <OLMSButton
            title="+ Add Equipment"
            onPress={() => appendLaboratory({ name: '', existing: false })}
            buttonSizeStyle={styles.addButton}
            buttonStyle={styles.addButtonStyle}
          />

          <Text style={styles.sectionTitle}>
            6. Internal analysis of bio pesticides carried out:
          </Text>

          {analysisFields.map((field, index) => (
            <View key={field.id} style={styles.analysisItem}>
              <Text style={styles.itemTitle}>Bio-Pesticide {index + 1}</Text>
              {analysisFields.length > 1 && (
                <TouchableOpacity
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete Bio-Pesticide ${index + 1}?`,
                      () => removeAnalysis(index),
                    )
                  }>
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={18}
                    color={theme.colors.olms_error_red}
                  />
                </TouchableOpacity>
              )}
              <OLMSInputField
                control={control}
                name={`saleInspectionDetails.internalAnalysis.${index}.nameOfBioPesticides`}
                label="Name of the bio-pesticide"
                errorMessage={getFieldError(
                  `saleInspectionDetails.internalAnalysis.${index}.nameOfBioPesticides`,
                )}
              />
              <OlmsMonthYearSelector
                control={control}
                name={`saleInspectionDetails.internalAnalysis.${index}.year`}
                label="Year"
                onlyYears={true}
                errorMessage={getFieldError(`saleInspectionDetails.internalAnalysis.${index}.year`)}
              />
              <OLMSInputField
                control={control}
                name={`saleInspectionDetails.internalAnalysis.${index}.frequencyOfAnalysis`}
                label="Frequency of Analysis"
                errorMessage={getFieldError(
                  `saleInspectionDetails.internalAnalysis.${index}.frequencyOfAnalysis`,
                )}
              />
              <OLMSInputField
                control={control}
                name={`saleInspectionDetails.internalAnalysis.${index}.analysisResults`}
                label="Analysis Results"
                errorMessage={getFieldError(
                  `saleInspectionDetails.internalAnalysis.${index}.analysisResults`,
                )}
              />
              ß
            </View>
          ))}

          <OLMSButton
            title="+ Add Bio-pesticide"
            onPress={() =>
              appendAnalysis({
                nameOfBioPesticides: '',
                year: '',
                frequencyOfAnalysis: '',
                analysisResults: '',
              })
            }
            buttonSizeStyle={styles.addButton}
            buttonStyle={styles.addButtonStyle}
          />

          <OLMSRadioGroup
            control={control}
            name="saleInspectionDetails.isBathroomFacility"
            label="7. Whether Bathroom/Toilet facilities have been provided at the site?"
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={getFieldError('saleInspectionDetails.isBathroomFacility')}
          />

          <OLMSRadioGroup
            control={control}
            name="saleInspectionDetails.hasUnitMade.hasUnitMade"
            label="8. Has the unit made adequate arrangements for fire-fighting devices?"
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={getFieldError('saleInspectionDetails.hasUnitMade.hasUnitMade')}
          />

          {hasUnitMade && (
            <OLMSInputField
              control={control}
              name="saleInspectionDetails.hasUnitMade.unitDescription"
              label="Describe the fire-fighting arrangements"
              errorMessage={getFieldError('saleInspectionDetails.hasUnitMade.unitDescription')}
              multiline={true}
            />
          )}

          <OLMSRadioGroup
            control={control}
            name="saleInspectionDetails.detailsOfArrangements.detailsOfArrangements"
            label="9. Details of arrangements made for discharge of dust particles, fumes, effluents etc"
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={getFieldError(
              'saleInspectionDetails.detailsOfArrangements.detailsOfArrangements',
            )}
          />

          {detailsOfArrangements && (
            <OLMSInputField
              control={control}
              name="saleInspectionDetails.detailsOfArrangements.arrangementDetails"
              label="Details of system provided"
              errorMessage={getFieldError(
                'saleInspectionDetails.detailsOfArrangements.arrangementDetails',
              )}
              multiline={true}
            />
          )}
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <OLMSButton
          title="Next"
          onPress={() => {
            console.log('Next button pressed');
            console.log('Form errors:', errors);
            console.log('Form is valid:', form.formState.isValid);
            handleSubmit(onSubmit, onError)();
          }}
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
  requiredStar: {
    color: theme.colors.olms_error_red,
  },
  formSection: {
    marginTop: 16,
  },
  questionContainer: {
    paddingLeft: 20,
  },
  inputContainer: {
    marginTop: 16,
    gap: 16,
  },
  fileUploadContainer: {
    marginTop: 16,
    gap: 16,
  },
  laboratoryItem: {
    backgroundColor: theme.colors.olms_light_gray_3,
    padding: 16,
    marginBottom: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: theme.colors.olms_primary_dark_cyan,
  },
  analysisItem: {
    backgroundColor: theme.colors.olms_light_gray_3,
    padding: 16,
    marginBottom: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: theme.colors.olms_medium_gray,
  },
  itemTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    color: theme.colors.olms_primary_black,
    marginBottom: 12,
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
  removeButton: {
    width: '100%',
    marginTop: 8,
  },
  removeButtonStyle: {
    backgroundColor: theme.colors.olms_error_red,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 20,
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

export default BioPesticidesInspectionStep1;
