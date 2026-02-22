import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import {
  PesticidesManufacturingInspectionReport,
  PesticidesManufacturingReportData,
} from '../../../../../shared/interfaces/pesticides/reports/PesticideInspectionReport.interface';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSButton from '../../../../shared/components/OLMSButton';
import { theme } from '../../../../theme/core';
import { PesticideManufacturingInspectionStepThreeSchema } from '../../../../../shared/validation/insepection-reports-schema';
import OLMSRadioGroup from '../../../../shared/components/OLMSRadioGroup';
import OLMSDatePicker from '../../../../shared/components/OLMSDatePicker';
import OLMSMultiSelectField from '../../../../shared/components/OLMSMultiSelectField';
import { IndianStates } from '../../../../../shared/utilities/enum/states';

interface ManufacturingInspectionStepThreeProps {
  onNext: (data: Partial<PesticidesManufacturingInspectionReport>) => void;
  onPrev: () => void;
  applicationData: ApplicationStatus;
}

const ManufacturingInspectionStepThree: React.FC<ManufacturingInspectionStepThreeProps> = ({
  onNext,
  onPrev,
  applicationData,
}) => {
  const saleData = applicationData?.verificationData
    ?.saleInspectionDetails as PesticidesManufacturingReportData;

  const _defaultValues: Partial<PesticidesManufacturingReportData> = {
    hasUnitAdequate: {
      isSufficientArea: saleData?.hasUnitAdequate?.isSufficientArea ?? undefined,
      isSeparatedSections: saleData?.hasUnitAdequate?.isSeparatedSections ?? undefined,
      isVesselsFitted: saleData?.hasUnitAdequate?.isVesselsFitted ?? undefined,
      packingLines: saleData?.hasUnitAdequate?.packingLines ?? undefined,
      sealingLines: saleData?.hasUnitAdequate?.sealingLines ?? undefined,
      sufficientTechnicalManPower:
        saleData?.hasUnitAdequate?.sufficientTechnicalManPower ?? undefined,
    },
    howAreContainersStored: saleData?.howAreContainersStored ?? undefined,
    isDrinkingWater: saleData?.isDrinkingWater ?? undefined,
    areWorkersTrained: saleData?.areWorkersTrained ?? undefined,
    hasUnitProvidedClothing: saleData?.hasUnitProvidedClothing ?? undefined,
    protectiveClothingDetails: saleData?.protectiveClothingDetails ?? '',
    hasUnitMadeArrangements: saleData?.hasUnitMadeArrangements ?? undefined,
    hasFirmValidated: saleData?.hasFirmValidated ?? undefined,
    airDateOfValidity: saleData?.airDateOfValidity ?? undefined,
    waterDateOfValidity: saleData?.waterDateOfValidity ?? undefined,
    hazardousWasteDateOfValidity: saleData?.hazardousWasteDateOfValidity ?? undefined,
    hasUnitApplied: {
      registrationOfNewProducts: saleData?.hasUnitApplied?.registrationOfNewProducts ?? undefined,
      applicationNumber: saleData?.hasUnitApplied?.applicationNumber ?? '',
      dateOfValidity: saleData?.hasUnitApplied?.dateOfValidity ?? undefined,
    },
    securingALicense: {
      securingLicense: saleData?.securingALicense?.securingLicense ?? undefined,
      manufacturingState: saleData?.securingALicense?.manufacturingState ?? [],
      sellingState: saleData?.securingALicense?.sellingState ?? [],
    },
    basicDetails: {
      areMedicalFacilities: saleData?.basicDetails?.areMedicalFacilities ?? undefined,
      hasUnitStandard: saleData?.basicDetails?.hasUnitStandard ?? undefined,
      areWorkersExamined: saleData?.basicDetails?.areWorkersExamined ?? undefined,
      atWhatIntervals: saleData?.basicDetails?.atWhatIntervals ?? '',
      isUnitMaintaining: saleData?.basicDetails?.isUnitMaintaining ?? undefined,
      numberOfPersonsAffected: saleData?.basicDetails?.numberOfPersonsAffected ?? '',
      isMedicalExpert: saleData?.basicDetails?.isMedicalExpert ?? undefined,
      detailsOfMedicalOfficer: {
        name: saleData?.basicDetails?.detailsOfMedicalOfficer?.name ?? '',
        qualification: saleData?.basicDetails?.detailsOfMedicalOfficer?.qualification ?? '',
      },
      howClinicSituated: saleData?.basicDetails?.howClinicSituated ?? '',
      arrangements: saleData?.basicDetails?.arrangements ?? '',
      areAntidotesReadily: saleData?.basicDetails?.areAntidotesReadily ?? undefined,
    },
  };

  const form = useForm<PesticidesManufacturingInspectionReport>({
    resolver: zodResolver(PesticideManufacturingInspectionStepThreeSchema),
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
  } = form;

  // Watch form values for conditional rendering
  const protective = watch('saleInspectionDetails.hasUnitProvidedClothing');
  const hasFirmValidated = watch('saleInspectionDetails.hasFirmValidated');
  const registrationOfNewProducts = watch(
    'saleInspectionDetails.hasUnitApplied.registrationOfNewProducts',
  );
  const securingLicense = watch('saleInspectionDetails.securingALicense.securingLicense');
  const areWorkersExamined = watch('saleInspectionDetails.basicDetails.areWorkersExamined');

  // Indian states options for multi-select
  const indianStatesOptions = Object.values(IndianStates).map((state) => ({
    label: state,
    value: state,
  }));

  const onSubmit = (data: Partial<PesticidesManufacturingInspectionReport>) => {
    console.log('ManufacturingInspectionStepThree data:', data);
    onNext(data);
  };

  const onError = (error: unknown) => {
    console.log('ManufacturingInspectionStepThree error:', error);
    Alert.alert('Error', 'Please check all required fields');
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>
            16. Has the Unit adequate & proper facilities like
          </Text>

          <View style={styles.questionContainer}>
            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.hasUnitAdequate.isSufficientArea"
              label="16.1. Sufficient area for formulation & storage"
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={
                errors.saleInspectionDetails?.hasUnitAdequate?.isSufficientArea?.message
              }
            />

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.hasUnitAdequate.isSeparatedSections"
              label="16.2. Separate sections for liquid/ power/ granules/ herbicides"
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={
                errors.saleInspectionDetails?.hasUnitAdequate?.isSeparatedSections?.message
              }
            />

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.hasUnitAdequate.isVesselsFitted"
              label="16.3. Vessels fitted with stirrers, filter, storage tanks for solvents for liquid formulation."
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={errors.saleInspectionDetails?.hasUnitAdequate?.isVesselsFitted?.message}
            />

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.hasUnitAdequate.packingLines"
              label="16.4. Filling & packing lines for powder, WP formulation, grinding mill Pulverizer, jet mill etc with blenders."
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={errors.saleInspectionDetails?.hasUnitAdequate?.packingLines?.message}
            />

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.hasUnitAdequate.sealingLines"
              label="16.5. Filling & sealing line for formulation and granules, granulated plant with accessories."
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={errors.saleInspectionDetails?.hasUnitAdequate?.sealingLines?.message}
            />

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.hasUnitAdequate.sufficientTechnicalManPower"
              label="16.6. Sufficient technical manpower (Details)."
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={
                errors.saleInspectionDetails?.hasUnitAdequate?.sufficientTechnicalManPower?.message
              }
            />
          </View>

          <OLMSRadioGroup
            control={control}
            name="saleInspectionDetails.howAreContainersStored"
            label="17. How are the used containers/ packing and washing disposed off?"
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={errors.saleInspectionDetails?.howAreContainersStored?.message}
          />

          <OLMSRadioGroup
            control={control}
            name="saleInspectionDetails.isDrinkingWater"
            label="18. Is drinking water facility sufficient for the workers at the factory premises ?"
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={errors.saleInspectionDetails?.isDrinkingWater?.message}
          />

          <OLMSRadioGroup
            control={control}
            name="saleInspectionDetails.areWorkersTrained"
            label="19. Are the workers being trained in safety measures and handling of savory equipments etc?"
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={errors.saleInspectionDetails?.areWorkersTrained?.message}
          />

          <OLMSRadioGroup
            control={control}
            name="saleInspectionDetails.hasUnitProvidedClothing"
            label="20. Has the Unit provided protective clothing to the workers? Detail of protective clothing & respiratory devices being used."
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={errors.saleInspectionDetails?.hasUnitProvidedClothing?.message}
          />

          {protective && (
            <OLMSInputField
              control={control}
              name="saleInspectionDetails.protectiveClothingDetails"
              label="Protective clothing & respiratory devices"
              //placeholder="Enter details of protective clothing & respiratory devices"
              errorMessage={errors.saleInspectionDetails?.protectiveClothingDetails?.message}
            />
          )}

          <OLMSRadioGroup
            control={control}
            name="saleInspectionDetails.hasUnitMadeArrangements"
            label="21. Has the Unit made arrangements for adequate power supply (Electricity)?"
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={errors.saleInspectionDetails?.hasUnitMadeArrangements?.message}
          />

          <OLMSRadioGroup
            control={control}
            name="saleInspectionDetails.hasFirmValidated"
            label="22. Has the firm valid Air/Water/Hazardous waste authorisations/consents from Pollution Control Board, Haryana? If so, the dates of their validity?"
            trueLabelText="Yes"
            falseLabelText="No"
            errorMessage={errors.saleInspectionDetails?.hasFirmValidated?.message}
          />

          {hasFirmValidated && (
            <View style={styles.dateContainer}>
              <OLMSDatePicker
                control={control}
                name="saleInspectionDetails.airDateOfValidity"
                label="Date of firm validity for Air"
                // placeholder="Select date"
                errorMessage={errors.saleInspectionDetails?.airDateOfValidity?.message}
              />

              <OLMSDatePicker
                control={control}
                name="saleInspectionDetails.waterDateOfValidity"
                label="Date of firm validity for Water"
                // placeholder="Select date"
                errorMessage={errors.saleInspectionDetails?.waterDateOfValidity?.message}
              />

              <OLMSDatePicker
                control={control}
                name="saleInspectionDetails.hazardousWasteDateOfValidity"
                label="Date of firm validity for Hazardous waste"
                // placeholder="Select date"
                errorMessage={errors.saleInspectionDetails?.hazardousWasteDateOfValidity?.message}
              />
            </View>
          )}

          <Text style={styles.sectionTitle}>23. Has the Unit applied for</Text>

          <View style={styles.questionContainer}>
            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.hasUnitApplied.registrationOfNewProducts"
              label="23.1. Registration of new products to the Registration Committee, Ministry of Agriculture, Govt. of India. If so, No. & date of application"
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={
                errors.saleInspectionDetails?.hasUnitApplied?.registrationOfNewProducts?.message
              }
            />

            {registrationOfNewProducts && (
              <View style={styles.inputContainer}>
                <OLMSInputField
                  control={control}
                  name="saleInspectionDetails.hasUnitApplied.applicationNumber"
                  label="Number of application"
                  //placeholder="Enter application number"
                  errorMessage={
                    errors.saleInspectionDetails?.hasUnitApplied?.applicationNumber?.message
                  }
                />

                <OLMSDatePicker
                  control={control}
                  name="saleInspectionDetails.hasUnitApplied.dateOfValidity"
                  label="Date of application"
                  //placeholder="Select date"
                  errorMessage={
                    errors.saleInspectionDetails?.hasUnitApplied?.dateOfValidity?.message
                  }
                />
              </View>
            )}

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.securingALicense.securingLicense"
              label="23.2. Securing a licence to manufacture and sale to the Licensing Officer notified/appointed by the State other than Haryana. If so, name of the State."
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={
                errors.saleInspectionDetails?.securingALicense?.securingLicense?.message
              }
            />

            {securingLicense && (
              <View style={styles.inputContainer}>
                <OLMSMultiSelectField
                  control={control}
                  name="saleInspectionDetails.securingALicense.manufacturingState"
                  label="Manufacturing State(s)"
                  data={indianStatesOptions}
                  errorMessage={
                    errors.saleInspectionDetails?.securingALicense?.manufacturingState?.message
                  }
                />

                <OLMSMultiSelectField
                  control={control}
                  name="saleInspectionDetails.securingALicense.sellingState"
                  label="Selling State(s)"
                  data={indianStatesOptions}
                  errorMessage={
                    errors.saleInspectionDetails?.securingALicense?.sellingState?.message
                  }
                />
              </View>
            )}
          </View>

          <Text style={styles.sectionTitle}>21. Has the Unit applied for</Text>

          <View style={styles.questionContainer}>
            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.basicDetails.areMedicalFacilities"
              label="21.1. Are the medical facilities available in the factory premises?"
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={
                errors.saleInspectionDetails?.basicDetails?.areMedicalFacilities?.message
              }
            />

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.basicDetails.hasUnitStandard"
              label="21.2. Has the Unit ISI standard book on symptoms of poisoning and treatment?"
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={errors.saleInspectionDetails?.basicDetails?.hasUnitStandard?.message}
            />

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.basicDetails.areWorkersExamined"
              label="21.3. Are the workers being examined medically periodically? If yes, at what intervals?"
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={errors.saleInspectionDetails?.basicDetails?.areWorkersExamined?.message}
            />

            {areWorkersExamined && (
              <OLMSInputField
                control={control}
                name="saleInspectionDetails.basicDetails.atWhatIntervals"
                label="At what intervals?"
                //placeholder="Enter intervals"
                errorMessage={errors.saleInspectionDetails?.basicDetails?.atWhatIntervals?.message}
              />
            )}

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.basicDetails.isUnitMaintaining"
              label="21.4. Is the Unit maintaining sickness record of its employees?"
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={errors.saleInspectionDetails?.basicDetails?.isUnitMaintaining?.message}
            />

            <Text style={styles.requiredLabel}>
              21.5. Number of persons affected by the Bio - pesticides within three years.
              <Text style={styles.requiredStar}>*</Text>
            </Text>

            <OLMSInputField
              control={control}
              name="saleInspectionDetails.basicDetails.numberOfPersonsAffected"
              label="Number of persons"
              //placeholder="Enter number of persons"
              errorMessage={
                errors.saleInspectionDetails?.basicDetails?.numberOfPersonsAffected?.message
              }
            />

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.basicDetails.isMedicalExpert"
              label="21.6. Is the medical expert of the Unit familiar with Bio - pesticide poisoning?"
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={errors.saleInspectionDetails?.basicDetails?.isMedicalExpert?.message}
            />

            <Text style={styles.requiredLabel}>
              21.7. Details of Medical Officer with qualification.
              <Text style={styles.requiredStar}>*</Text>
            </Text>

            <View style={styles.inputContainer}>
              <OLMSInputField
                control={control}
                name="saleInspectionDetails.basicDetails.detailsOfMedicalOfficer.name"
                label="Name of medical officer"
                // placeholder="Enter name of medical officer"
                errorMessage={
                  errors.saleInspectionDetails?.basicDetails?.detailsOfMedicalOfficer?.name?.message
                }
              />

              <OLMSInputField
                control={control}
                name="saleInspectionDetails.basicDetails.detailsOfMedicalOfficer.qualification"
                label="Qualification"
                //placeholder="Enter qualification"
                errorMessage={
                  errors.saleInspectionDetails?.basicDetails?.detailsOfMedicalOfficer?.qualification
                    ?.message
                }
              />
            </View>

            <Text style={styles.requiredLabel}>
              21.8. How far his clinic is situated.
              <Text style={styles.requiredStar}>*</Text>
            </Text>

            <OLMSInputField
              control={control}
              name="saleInspectionDetails.basicDetails.howClinicSituated"
              label="Distance in Kms"
              //placeholder="Enter distance in kilometers"
              errorMessage={errors.saleInspectionDetails?.basicDetails?.howClinicSituated?.message}
            />

            <Text style={styles.requiredLabel}>
              21.9. What are the arrangements to take the patient to the doctor, if doctor is
              part-time?
              <Text style={styles.requiredStar}>*</Text>
            </Text>

            <OLMSInputField
              control={control}
              name="saleInspectionDetails.basicDetails.arrangements"
              label="Arrangements"
              placeholder="Describe the arrangements"
              errorMessage={errors.saleInspectionDetails?.basicDetails?.arrangements?.message}
              multiline={true}
            />

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.basicDetails.areAntidotesReadily"
              label="21.10. Are the antidotes readily available and facilities for first aid measures including artificial respiration?"
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={
                errors.saleInspectionDetails?.basicDetails?.areAntidotesReadily?.message
              }
            />
          </View>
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
  sectionTitle: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 16,
    marginTop: 24,
  },
  questionContainer: {
    paddingLeft: 20,
  },
  inputContainer: {
    marginTop: 16,
    gap: 16,
  },
  dateContainer: {
    marginTop: 16,
    gap: 16,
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
});

export default ManufacturingInspectionStepThree;
