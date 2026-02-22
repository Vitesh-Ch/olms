import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Platform } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import {
  DetailsOfMachinery,
  EquipmentForQualityControl,
  MachineryEquipmentChecklist,
  PackagingPlantAndEquipment,
  PesticidesManufacturingInspectionReport,
  PesticidesManufacturingReportData,
} from '../../../../../shared/interfaces/pesticides/reports/PesticideInspectionReport.interface';
import { Document } from '../../../../../shared/interfaces/document/document.interface';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import OLMSRadioGroup from '../../../../shared/components/OLMSRadioGroup';
import { theme } from '../../../../theme/core';
import { PesticidesManufacturingAmendmentFormDataType } from '../../../../../shared/interfaces/seeds/seedsTypes';
import { PesticideManufacturingInspectionStepOneSchema } from '../../../../../shared/validation/insepection-reports-schema';
import { SubCategory } from '../../../../../shared/utilities/enum/type';
import MinimumInfrastructure from './MinimumInfrastructure';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { usePesticides } from '../../../../composable/pesticides';
import OLMSFertilizerUpload from '../../../../shared/components/OLMSFertizerUpload';

interface ManufacturingInspectionStepOneProps {
  onNext: (data: Partial<PesticidesManufacturingInspectionReport>) => void;
  onPrev: () => void;
  applicationData: ApplicationStatus;
}

// Validation schema for Step One

const ManufacturingInspectionStepOne: React.FC<ManufacturingInspectionStepOneProps> = ({
  onNext,
  onPrev,
  applicationData,
}) => {
  const [isUnitRegistered, setIsUnitRegistered] = useState<boolean>(false);
  const [hasUnitMade, setHasUnitMade] = useState<boolean>(false);
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { deleteUploadFile } = usePesticides();
  const [detailsOfArrangements, setDetailsOfArrangements] = useState<boolean>(false);
  const formData = applicationData?.application
    ?.formData as PesticidesManufacturingAmendmentFormDataType;
  console.log('formData:', formData);
  console.log('formData?.firmDetails:', formData?.firmDetails);
  console.log('formData?.firmDetails?.firmName:', formData?.firmDetails?.firmName);
  console.log('applicationData?.verificationData:', applicationData?.verificationData);
  console.log(
    'applicationData?.verificationData?.saleInspectionDetails:',
    applicationData?.verificationData?.saleInspectionDetails,
  );
  const saleData = applicationData?.verificationData
    ?.saleInspectionDetails as PesticidesManufacturingReportData;

  const createInfrastructureDefaults = (data?: MachineryEquipmentChecklist) => ({
    feedingChannelChute: data?.feedingChannelChute ?? undefined,
    jawCrusher: data?.jawCrusher ?? undefined,
    rawMaterialFeedTank: data?.rawMaterialFeedTank ?? undefined,
    pulveriser: data?.pulveriser ?? undefined,
    blender: data?.blender ?? undefined,
    siever: data?.siever ?? undefined,
    bagFilter: data?.bagFilter ?? undefined,
    homogenizer: data?.homogenizer ?? undefined,
    ballMill: data?.ballMill ?? undefined,
    weighingMachine: data?.weighingMachine ?? undefined,
    platformBalance: data?.platformBalance ?? undefined,
    vesselWithStirrer: data?.vesselWithStirrer ?? undefined,
    drier: data?.drier ?? undefined,
    coolingMachine: data?.coolingMachine ?? undefined,
    sprayer: data?.sprayer ?? undefined,
    waterTankForLiquid: data?.waterTankForLiquid ?? undefined,
    filter: data?.filter ?? undefined,
  });
  const createQualityControlDefaults = (data?: EquipmentForQualityControl) => ({
    weighingBalance: data?.weighingBalance ?? undefined,
    oven: data?.oven ?? undefined,
    refrigerator: data?.refrigerator ?? undefined,
    phMeter: data?.phMeter ?? undefined,
    spcMeter: data?.spcMeter ?? undefined,
    ghAnalyzer: data?.ghAnalyzer ?? undefined,
    labSGCR: data?.labSGCR ?? undefined,
    pestiRepo: data?.pestiRepo ?? undefined,
    bismForm: data?.bismForm ?? undefined,
    sieveshaker: data?.sieveshaker ?? undefined,
    fumeHood: data?.fumeHood ?? undefined,
    distilPure: data?.distilPure ?? undefined,
    fpApparatus: data?.fpApparatus ?? undefined,
    mpApparatus: data?.mpApparatus ?? undefined,
  });

  const createPackagingDefaults = (data?: PackagingPlantAndEquipment) => ({
    pMachinery: data?.pMachinery ?? undefined,
    fMachine: data?.fMachine ?? undefined,
    wMachine: data?.wMachine ?? undefined,
    bMachine: data?.bMachine ?? undefined,
    sMachine: data?.sMachine ?? undefined,
    lEquipment: data?.lEquipment ?? undefined,
  });

  const form = useForm<PesticidesManufacturingInspectionReport>({
    resolver: zodResolver(
      PesticideManufacturingInspectionStepOneSchema(
        applicationData.application?.applicationForm?.subCategory,
      ),
    ),
    mode: 'onChange',
    defaultValues: {
      saleInspectionDetails: {
        nameOfManufacturingUnit: formData?.firmDetails?.firmName ?? '',
        siteAddress: {
          doorNo: formData?.manufacturingAddress?.doorNo ?? '',
          location: formData?.manufacturingAddress?.location ?? '',
          district: formData?.manufacturingAddress?.district ?? '',
          subDivision: formData?.manufacturingAddress?.subDivision ?? '',
          mmc: formData?.manufacturingAddress?.mmc ?? '',
          vtc: formData?.manufacturingAddress?.vtc ?? '',
          pinCode: formData?.manufacturingAddress?.pinCode ?? '',
        },
        unitRegister: {
          isUnitRegistered: saleData?.unitRegister?.isUnitRegistered ?? false,
          registrationNumber: saleData?.unitRegister?.registrationNumber ?? '',
          yearOfRegistration: saleData?.unitRegister?.yearOfRegistration ?? '',
        },
        isUnitCertifiedByAuthority: saleData?.isUnitCertifiedByAuthority ?? undefined,
        whetherSufficientProvisions: saleData?.whetherSufficientProvisions ?? undefined,
        hasUnitSeparate: saleData?.hasUnitSeparate ?? undefined,
        isMachineryWorking: saleData?.isMachineryWorking ?? undefined,
        whetherBathRoomFacility: saleData?.whetherBathRoomFacility ?? undefined,
        internalAnalysis: Array.isArray(saleData?.internalAnalysis)
          ? true
          : (saleData?.internalAnalysis ?? undefined),
        unitMade: {
          hasUnitMade: saleData?.unitMade?.hasUnitMade ?? undefined,
          unitDescription: saleData?.unitMade?.unitDescription ?? '',
        },
        arrangements: {
          detailsOfArrangements: saleData?.arrangements?.detailsOfArrangements ?? undefined,
          arrangementDetails: saleData?.arrangements?.arrangementDetails ?? '',
        },

        detailsOfMachinery: {
          ecFormulation: saleData?.detailsOfMachinery?.ecFormulation ?? [],
          dpFormulation: saleData?.detailsOfMachinery?.dpFormulation ?? [],
          wpFormulation: saleData?.detailsOfMachinery?.wpFormulation ?? [],
          weedicides: saleData?.detailsOfMachinery?.weedicides ?? [],
          other: saleData?.detailsOfMachinery?.other ?? [],
        },
        pesticidesFormulationDetails: {
          minimumInfrastructure: createInfrastructureDefaults(
            saleData?.pesticidesFormulationDetails?.minimumInfrastructure,
          ),
          epquipmentForQualityControl: createQualityControlDefaults(
            saleData?.pesticidesFormulationDetails?.epquipmentForQualityControl,
          ),
          packagingPlantAndEquipment: createPackagingDefaults(
            saleData?.pesticidesFormulationDetails?.packagingPlantAndEquipment,
          ),
        },
        pesticidesTechnicalDetails: {
          minimumInfrastructure: createInfrastructureDefaults(
            saleData?.pesticidesTechnicalDetails?.minimumInfrastructure,
          ),
          epquipmentForQualityControl: createQualityControlDefaults(
            saleData?.pesticidesTechnicalDetails?.epquipmentForQualityControl,
          ),
          packagingPlantAndEquipment: createPackagingDefaults(
            saleData?.pesticidesTechnicalDetails?.packagingPlantAndEquipment,
          ),
        },
      },
    },
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset,
  } = form;

  // Watch for changes in conditional fields
  const watchedIsUnitRegistered = watch('saleInspectionDetails.unitRegister.isUnitRegistered');
  const watchedHasUnitMade = watch('saleInspectionDetails.unitMade.hasUnitMade');
  const watchedDetailsOfArrangements = watch(
    'saleInspectionDetails.arrangements.detailsOfArrangements',
  );

  // Reset form when applicationData changes
  useEffect(() => {
    if (applicationData?.application?.formData) {
      const updatedDefaultValues = {
        saleInspectionDetails: {
          nameOfManufacturingUnit: formData?.firmDetails?.firmName ?? '',
          siteAddress: {
            doorNo: formData?.manufacturingAddress?.doorNo ?? '',
            location: formData?.manufacturingAddress?.location ?? '',
            district: formData?.manufacturingAddress?.district ?? '',
            subDivision: formData?.manufacturingAddress?.subDivision ?? '',
            mmc: formData?.manufacturingAddress?.mmc ?? '',
            vtc: formData?.manufacturingAddress?.vtc ?? '',
            pinCode: formData?.manufacturingAddress?.pinCode ?? '',
          },
          unitRegister: {
            isUnitRegistered: saleData?.unitRegister?.isUnitRegistered ?? false,
            registrationNumber: saleData?.unitRegister?.registrationNumber ?? '',
            yearOfRegistration: saleData?.unitRegister?.yearOfRegistration ?? '',
          },
          isUnitCertifiedByAuthority: saleData?.isUnitCertifiedByAuthority ?? undefined,
          whetherSufficientProvisions: saleData?.whetherSufficientProvisions ?? undefined,
          hasUnitSeparate: saleData?.hasUnitSeparate ?? undefined,
          isMachineryWorking: saleData?.isMachineryWorking ?? undefined,
          whetherBathRoomFacility: saleData?.whetherBathRoomFacility ?? undefined,
          internalAnalysis: Array.isArray(saleData?.internalAnalysis)
            ? true
            : (saleData?.internalAnalysis ?? undefined),
          unitMade: {
            hasUnitMade: saleData?.unitMade?.hasUnitMade ?? undefined,
            unitDescription: saleData?.unitMade?.unitDescription ?? '',
          },
          arrangements: {
            detailsOfArrangements: saleData?.arrangements?.detailsOfArrangements ?? undefined,
            arrangementDetails: saleData?.arrangements?.arrangementDetails ?? '',
          },
          detailsOfMachinery: {
            ecFormulation: saleData?.detailsOfMachinery?.ecFormulation ?? [],
            dpFormulation: saleData?.detailsOfMachinery?.dpFormulation ?? [],
            wpFormulation: saleData?.detailsOfMachinery?.wpFormulation ?? [],
            weedicides: saleData?.detailsOfMachinery?.weedicides ?? [],
            other: saleData?.detailsOfMachinery?.other ?? [],
          },
          pesticidesFormulationDetails: {
            minimumInfrastructure: createInfrastructureDefaults(
              saleData?.pesticidesFormulationDetails?.minimumInfrastructure,
            ),
            epquipmentForQualityControl: createQualityControlDefaults(
              saleData?.pesticidesFormulationDetails?.epquipmentForQualityControl,
            ),
            packagingPlantAndEquipment: createPackagingDefaults(
              saleData?.pesticidesFormulationDetails?.packagingPlantAndEquipment,
            ),
          },
          pesticidesTechnicalDetails: {
            minimumInfrastructure: createInfrastructureDefaults(
              saleData?.pesticidesTechnicalDetails?.minimumInfrastructure,
            ),
            epquipmentForQualityControl: createQualityControlDefaults(
              saleData?.pesticidesTechnicalDetails?.epquipmentForQualityControl,
            ),
            packagingPlantAndEquipment: createPackagingDefaults(
              saleData?.pesticidesTechnicalDetails?.packagingPlantAndEquipment,
            ),
          },
        },
      };

      console.log('Resetting form with values:', updatedDefaultValues);
      reset(updatedDefaultValues);
    }
  }, [applicationData, formData, saleData, reset]);

  useEffect(() => {
    setIsUnitRegistered(watchedIsUnitRegistered || false);
  }, [watchedIsUnitRegistered]);

  useEffect(() => {
    setHasUnitMade(watchedHasUnitMade || false);
  }, [watchedHasUnitMade]);

  useEffect(() => {
    setDetailsOfArrangements(watchedDetailsOfArrangements || false);
  }, [watchedDetailsOfArrangements]);

  const onSubmit = (data: Partial<PesticidesManufacturingInspectionReport>) => {
    console.log('Step One data:', data);
    onNext(data);
  };

  const handleDocumentUpload = async (
    field: keyof DetailsOfMachinery,
    file: Record<string, unknown>,
  ) => {
    if (!file || !applicationData?.id) {
      return;
    }

    showLoading();
    try {
      console.log('File upload for field:', field, 'file:', file);

      // Get current documents for this field
      const currentDocs = watch(`saleInspectionDetails.detailsOfMachinery.${field}`) || [];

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
      setValue(`saleInspectionDetails.detailsOfMachinery.${field}`, updatedDocs, {
        shouldValidate: true,
      });

      console.log('Document added successfully:', newDoc);
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };
  const handleRemove = async (label: keyof DetailsOfMachinery, fileName: string) => {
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
      <View style={styles.stepContainer}>
        <View style={styles.formContainer}>
          {/* Name of Manufacturing Unit */}
          <Text style={styles.sectionTitle}>Name of the manufacturing unit</Text>

          <OLMSInputField
            name="saleInspectionDetails.nameOfManufacturingUnit"
            control={control}
            label="Name of the Manufacturing Unit"
            errorMessage={errors?.saleInspectionDetails?.nameOfManufacturingUnit?.message}
            //placeholder="Name of the Manufacturing Unit"
            disabled={true}
          />

          {/* Manufacturing Unit Address */}
          <Text style={styles.sectionTitle}>Manufacturing Unit Address</Text>

          <OLMSAddressField
            namePrefix="saleInspectionDetails.siteAddress"
            isPincode={false}
            errors={errors?.saleInspectionDetails?.siteAddress}
            control={control}
          />

          {/* Question 1: Unit Registration */}

          <OLMSRadioGroup
            label="1. Is the Unit registered with DGT/Department of Industries & Commerce?"
            name="saleInspectionDetails.unitRegister.isUnitRegistered"
            control={control}
            trueLabelText="Yes"
            falseLabelText="No"
            //errorMessage={errors?.saleInspectionDetails?.unitRegister?.isUnitRegistered?.message}
          />

          {isUnitRegistered && (
            <>
              <OLMSInputField
                name="saleInspectionDetails.unitRegister.registrationNumber"
                control={control}
                label="Registration number"
                errorMessage={
                  errors?.saleInspectionDetails?.unitRegister?.registrationNumber?.message
                }
                //placeholder="Registration number"
              />

              <OLMSInputField
                name="saleInspectionDetails.unitRegister.yearOfRegistration"
                control={control}
                label="Year of Registration"
                errorMessage={
                  errors?.saleInspectionDetails?.unitRegister?.yearOfRegistration?.message
                }
                //placeholder="Year of Registration"
              />
            </>
          )}

          {/* Question 2: Unit Certification */}

          <OLMSRadioGroup
            label="2. Is the Unit certified by the Authority under Factories Act ?"
            name="saleInspectionDetails.isUnitCertifiedByAuthority"
            control={control}
            trueLabelText="Yes"
            falseLabelText="No"
            //errorMessage={getFieldError('saleInspectionDetails.isUnitCertifiedByAuthority')}
            errorMessage={errors?.saleInspectionDetails?.isUnitCertifiedByAuthority?.message}
          />

          {/* Question 3: Infrastructural Facilities */}
          <Text style={styles.sectionTitle}>3. Infrastructural Facilities *</Text>

          <OLMSRadioGroup
            label="3.1. Whether sufficient provisions have been made for storage of raw material and finished products of EC, WP, DP, Weedicides etc separately."
            name="saleInspectionDetails.whetherSufficientProvisions"
            control={control}
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={errors?.saleInspectionDetails?.whetherSufficientProvisions?.message}
          />

          <OLMSRadioGroup
            label="3.2. Has the Unit separate sheds and machinery required for the formulation of EC, WP, DP, Weedicides etc ?"
            name="saleInspectionDetails.hasUnitSeparate"
            control={control}
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={errors?.saleInspectionDetails?.hasUnitSeparate?.message}
          />

          <OLMSRadioGroup
            label="3.3. Is the machinery in working order ?"
            name="saleInspectionDetails.isMachineryWorking"
            control={control}
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={errors?.saleInspectionDetails?.isMachineryWorking?.message}
          />

          {/* Question 4: Details of Machinery */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>
              4. Details of Machinery (List to be attached)
              <Text style={styles.requiredField}>*</Text>
            </Text>

            <View style={styles.fileUploadContainer}>
              <OLMSFertilizerUpload
                control={control}
                name="saleInspectionDetails.detailsOfMachinery.ecFormulation"
                label="For EC Formulation"
                handleSelectFile={(upload) => handleDocumentUpload('ecFormulation', upload)}
                handleRemoveFile={(name: string) => handleRemove('ecFormulation', name)}
                errorMessage={
                  errors?.saleInspectionDetails?.detailsOfMachinery?.ecFormulation?.message
                }
                text="For EC Formulation"
              />

              <OLMSFertilizerUpload
                control={control}
                name="saleInspectionDetails.detailsOfMachinery.dpFormulation"
                label="For DP Formulation"
                handleSelectFile={(upload) => handleDocumentUpload('dpFormulation', upload)}
                handleRemoveFile={(name: string) => handleRemove('dpFormulation', name)}
                errorMessage={
                  errors?.saleInspectionDetails?.detailsOfMachinery?.dpFormulation?.message
                }
                text="For DP Formulation"
              />

              <OLMSFertilizerUpload
                control={control}
                name="saleInspectionDetails.detailsOfMachinery.wpFormulation"
                label="For WP Formulation"
                handleSelectFile={(upload) => handleDocumentUpload('wpFormulation', upload)}
                handleRemoveFile={(name: string) => handleRemove('wpFormulation', name)}
                errorMessage={
                  errors?.saleInspectionDetails?.detailsOfMachinery?.wpFormulation?.message
                }
                text="For WP Formulation"
              />

              <OLMSFertilizerUpload
                control={control}
                name="saleInspectionDetails.detailsOfMachinery.weedicides"
                label="For Weedicides"
                handleSelectFile={(upload) => handleDocumentUpload('weedicides', upload)}
                handleRemoveFile={(name: string) => handleRemove('weedicides', name)}
                errorMessage={
                  errors?.saleInspectionDetails?.detailsOfMachinery?.weedicides?.message
                }
                text="For Weedicides"
              />

              <OLMSFertilizerUpload
                control={control}
                name="saleInspectionDetails.detailsOfMachinery.other"
                label="For any other"
                handleSelectFile={(upload) => handleDocumentUpload('other', upload)}
                handleRemoveFile={(name: string) => handleRemove('other', name)}
                errorMessage={errors?.saleInspectionDetails?.detailsOfMachinery?.other?.message}
                text="For any other"
              />
            </View>
          </View>

          {/* Question 5: Laboratory Equipment */}
          <Text style={styles.sectionTitle}>
            5. Is the Laboratory equipped as per ISI requirements (List of equipments to be given)
          </Text>

          {/* Pesticide Formulations machinery details */}
          {applicationData.application?.applicationForm?.subCategory !==
            SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS && (
            <>
              <Text style={styles.sectionTitle}>Pesticide Formulations machinery details</Text>
              <MinimumInfrastructure
                control={control}
                infrastructureName="saleInspectionDetails.pesticidesFormulationDetails.minimumInfrastructure"
                equipName="saleInspectionDetails.pesticidesFormulationDetails.epquipmentForQualityControl"
                packagingName="saleInspectionDetails.pesticidesFormulationDetails.packagingPlantAndEquipment"
              />
            </>
          )}

          {/* Pesticide Technicals machinery details */}
          {applicationData.application?.applicationForm?.subCategory !==
            SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS && (
            <>
              <Text style={styles.sectionTitle}>Pesticide Technicals machinery details</Text>
              <MinimumInfrastructure
                control={control}
                infrastructureName="saleInspectionDetails.pesticidesTechnicalDetails.minimumInfrastructure"
                equipName="saleInspectionDetails.pesticidesTechnicalDetails.epquipmentForQualityControl"
                packagingName="saleInspectionDetails.pesticidesTechnicalDetails.packagingPlantAndEquipment"
              />
            </>
          )}

          {/* Question 6: Internal Analysis */}

          <OLMSRadioGroup
            label="6. Internal analysis of pesticides carried out"
            name="saleInspectionDetails.internalAnalysis"
            control={control}
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={errors?.saleInspectionDetails?.internalAnalysis?.message}
          />

          {/* Question 7: Bathroom Facility */}

          <OLMSRadioGroup
            label="7. Whether Bathroom/Toilet facilities have been provided at the site?"
            name="saleInspectionDetails.whetherBathRoomFacility"
            control={control}
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={errors?.saleInspectionDetails?.whetherBathRoomFacility?.message}
          />

          {/* Question 8: Fire-fighting Arrangements */}

          <OLMSRadioGroup
            label="8. Has the Unit made adequate arrangements for fire-fighting devices ?"
            name="saleInspectionDetails.unitMade.hasUnitMade"
            control={control}
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={errors?.saleInspectionDetails?.unitMade?.hasUnitMade?.message}
          />

          {hasUnitMade && (
            <OLMSInputField
              name="saleInspectionDetails.unitMade.unitDescription"
              control={control}
              label="Description"
              errorMessage={errors?.saleInspectionDetails?.unitMade?.unitDescription?.message}
              //placeholder="Enter description"
            />
          )}

          {/* Question 9: Arrangements for Discharge */}

          <OLMSRadioGroup
            label="9. Details of arrangements made for discharge of dust particles, fumes, effluents etc"
            name="saleInspectionDetails.arrangements.detailsOfArrangements"
            control={control}
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={
              errors?.saleInspectionDetails?.arrangements?.detailsOfArrangements?.message
            }
          />

          {detailsOfArrangements && (
            <OLMSInputField
              name="saleInspectionDetails.arrangements.arrangementDetails"
              control={control}
              label="Description"
              errorMessage={
                errors?.saleInspectionDetails?.arrangements?.arrangementDetails?.message
              }
              //placeholder="Enter description"
            />
          )}
        </View>

        <View style={styles.buttonContainer}>
          <OLMSButton
            title="Back"
            onPress={onPrev}
            leftIcon="chevron-back"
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
  stepTitle: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_medium_gray,
    marginBottom: 32,
  },
  formContainer: {
    flex: 1,
  },
  nextButtonSize: {
    width: 100,
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 12,
  },
  requiredField: {
    color: theme.colors.olms_error_red,
  },
  prevButtonSize: {
    width: Platform.OS === 'android' ? 'auto' : 140,
    height: Platform.OS === 'android' ? 50 : 70,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
    marginRight: Platform.OS === 'android' ? 0 : 100,
  },
  fileUploadContainer: {
    marginTop: 16,
  },
  placeholderContainer: {
    padding: 16,
    backgroundColor: theme.colors.olms_light_gray,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.olms_medium_gray,
    borderStyle: 'dashed',
    marginBottom: 16,
  },
  placeholderText: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_medium_gray,
    textAlign: 'center',
    fontStyle: 'italic',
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
  nextButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  preButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginRight: Platform.OS === 'android' ? 0 : 45,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
});

export default ManufacturingInspectionStepOne;
