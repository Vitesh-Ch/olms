import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { useForm, FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import {
  PesticidesBioPesticidesInspectionReport,
  PesticidesBioPesticidesReportData,
} from '../../../../../shared/interfaces/pesticides/reports/PesticideInspectionReport.interface';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSRadioGroup from '../../../../shared/components/OLMSRadioGroup';
import { theme } from '../../../../theme/core';

// Define the schema for step 3
const bioPesticidesInspectionReportSchema3 = z.object({
  saleInspectionDetails: z
    .object({
      hasUnitAdequateFacilities: z
        .object({
          isSufficientArea: z.boolean().optional(),
          isSeparatedSections: z.boolean().optional(),
          isVesselsFitted: z.boolean().optional(),
          packingLines: z.boolean().optional(),
          sealingLines: z.boolean().optional(),
          sufficientTechnicalManPower: z.boolean().optional(),
          howContainersDisposed: z.boolean().optional(),
          isDrinkingWaterAvailable: z.boolean().optional(),
          areWorkersTrained: z.boolean().optional(),
          isUnitProvided: z.boolean().optional(),
          protectiveClothingDetails: z.string().optional(),
          isUnitArrangement: z.boolean().optional(),
          basicDetails: z
            .object({
              areMedicalFacilities: z.boolean().optional(),
              hasUnitStandard: z.boolean().optional(),
              areWorkersExamined: z.boolean().optional(),
              atWhatIntervals: z.string().optional(),
              isUnitMaintaining: z.boolean().optional(),
              numberOfPersonsAffected: z.string().optional(),
              isMedicalExpert: z.boolean().optional(),
              detailsOfMedicalOfficer: z
                .object({
                  name: z.string().optional(),
                  qualification: z.string().optional(),
                  qualificationCertificate: z.array(z.unknown()).optional(),
                })
                .optional(),
              howClinicSituated: z.string().optional(),
              arrangements: z.string().optional(),
              areAntidotesReadily: z.string().optional(),
            })
            .optional(),
        })
        .optional(),
    })
    .optional(),
});

interface BioPesticidesInspectionStep3Props {
  onNext: (data: Partial<PesticidesBioPesticidesInspectionReport>) => void;
  onPrev: () => void;
  applicationData: ApplicationStatus;
}

const BioPesticidesInspectionStep3: React.FC<BioPesticidesInspectionStep3Props> = ({
  onNext,
  onPrev,
  applicationData,
}) => {
  const saleData = applicationData?.verificationData
    ?.saleInspectionDetails as PesticidesBioPesticidesReportData;

  const form = useForm<PesticidesBioPesticidesInspectionReport>({
    resolver: zodResolver(bioPesticidesInspectionReportSchema3),
    mode: 'all',
    defaultValues: {
      saleInspectionDetails: {
        hasUnitAdequateFacilities: {
          isSufficientArea: saleData?.hasUnitAdequateFacilities?.isSufficientArea ?? undefined,
          isSeparatedSections:
            saleData?.hasUnitAdequateFacilities?.isSeparatedSections ?? undefined,
          isVesselsFitted: saleData?.hasUnitAdequateFacilities?.isVesselsFitted ?? undefined,
          packingLines: saleData?.hasUnitAdequateFacilities?.packingLines ?? undefined,
          sealingLines: saleData?.hasUnitAdequateFacilities?.sealingLines ?? undefined,
          sufficientTechnicalManPower:
            saleData?.hasUnitAdequateFacilities?.sufficientTechnicalManPower ?? undefined,
          howContainersDisposed: saleData?.hasUnitAdequateFacilities?.howContainersDisposed ?? '',
          isDrinkingWaterAvailable:
            saleData?.hasUnitAdequateFacilities?.isDrinkingWaterAvailable ?? undefined,
          areWorkersTrained: saleData?.hasUnitAdequateFacilities?.areWorkersTrained ?? undefined,
          isUnitProvided: saleData?.hasUnitAdequateFacilities?.isUnitProvided ?? undefined,
          protectiveClothingDetails:
            saleData?.hasUnitAdequateFacilities?.protectiveClothingDetails ?? '',
          isUnitArrangement: saleData?.hasUnitAdequateFacilities?.isUnitArrangement ?? undefined,
          basicDetails: saleData?.hasUnitAdequateFacilities?.basicDetails ?? {
            areMedicalFacilities: undefined,
            hasUnitStandard: undefined,
            areWorkersExamined: undefined,
            atWhatIntervals: '',
            isUnitMaintaining: undefined,
            numberOfPersonsAffected: '',
            isMedicalExpert: undefined,
            detailsOfMedicalOfficer: {
              name: '',
              qualification: '',
              qualificationCertificate: [],
            },
            howClinicSituated: '',
            arrangements: '',
            areAntidotesReadily: undefined,
          },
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
  } = form;

  useEffect(() => {
    reset({
      saleInspectionDetails: {
        hasUnitAdequateFacilities: {
          isSufficientArea: saleData?.hasUnitAdequateFacilities?.isSufficientArea ?? undefined,
          isSeparatedSections:
            saleData?.hasUnitAdequateFacilities?.isSeparatedSections ?? undefined,
          isVesselsFitted: saleData?.hasUnitAdequateFacilities?.isVesselsFitted ?? undefined,
          packingLines: saleData?.hasUnitAdequateFacilities?.packingLines ?? undefined,
          sealingLines: saleData?.hasUnitAdequateFacilities?.sealingLines ?? undefined,
          sufficientTechnicalManPower:
            saleData?.hasUnitAdequateFacilities?.sufficientTechnicalManPower ?? undefined,
          howContainersDisposed: saleData?.hasUnitAdequateFacilities?.howContainersDisposed ?? '',
          isDrinkingWaterAvailable:
            saleData?.hasUnitAdequateFacilities?.isDrinkingWaterAvailable ?? undefined,
          areWorkersTrained: saleData?.hasUnitAdequateFacilities?.areWorkersTrained ?? undefined,
          isUnitProvided: saleData?.hasUnitAdequateFacilities?.isUnitProvided ?? undefined,
          protectiveClothingDetails:
            saleData?.hasUnitAdequateFacilities?.protectiveClothingDetails ?? '',
          isUnitArrangement: saleData?.hasUnitAdequateFacilities?.isUnitArrangement ?? undefined,
          basicDetails: saleData?.hasUnitAdequateFacilities?.basicDetails ?? {
            areMedicalFacilities: undefined,
            hasUnitStandard: undefined,
            areWorkersExamined: undefined,
            atWhatIntervals: '',
            isUnitMaintaining: undefined,
            numberOfPersonsAffected: '',
            isMedicalExpert: undefined,
            detailsOfMedicalOfficer: {
              name: '',
              qualification: '',
              qualificationCertificate: [],
            },
            howClinicSituated: '',
            arrangements: '',
            areAntidotesReadily: undefined,
          },
        },
      },
    });
  }, [saleData, reset]);

  // Watch form values for conditional rendering
  const isUnitProvided = watch('saleInspectionDetails.hasUnitAdequateFacilities.isUnitProvided');
  const areWorkersExamined = watch(
    'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.areWorkersExamined',
  );

  const onSubmit = (data: Partial<PesticidesBioPesticidesInspectionReport>) => {
    console.log('BioPesticidesInspectionStep3 data:', data);
    onNext(data);
  };

  const onError = (error: unknown) => {
    console.log('BioPesticidesInspectionStep3 error:', error);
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

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        <View style={styles.content}>
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>
              16. Has the Unit adequate & proper facilities like
            </Text>

            <View style={styles.questionContainer}>
              <OLMSRadioGroup
                control={control}
                name="saleInspectionDetails.hasUnitAdequateFacilities.isSufficientArea"
                label="16.1. Sufficient area for formulation & storage"
                trueLabelText="Yes"
                falseLabelText="No"
                errorMessage={getFieldError(
                  'saleInspectionDetails.hasUnitAdequateFacilities.isSufficientArea',
                )}
              />

              <OLMSRadioGroup
                control={control}
                name="saleInspectionDetails.hasUnitAdequateFacilities.isSeparatedSections"
                label="16.2. Separate sections for Botanical Bio pesticides, Microbial biopesticides, Bacculo viruses etc"
                trueLabelText="Yes"
                falseLabelText="No"
                errorMessage={getFieldError(
                  'saleInspectionDetails.hasUnitAdequateFacilities.isSeparatedSections',
                )}
              />

              <OLMSRadioGroup
                control={control}
                name="saleInspectionDetails.hasUnitAdequateFacilities.isVesselsFitted"
                label="16.3. Vessels fitted with stirrers, filter, storage tanks for solvents for liquid formulation."
                trueLabelText="Yes"
                falseLabelText="No"
                errorMessage={getFieldError(
                  'saleInspectionDetails.hasUnitAdequateFacilities.isVesselsFitted',
                )}
              />

              <OLMSRadioGroup
                control={control}
                name="saleInspectionDetails.hasUnitAdequateFacilities.packingLines"
                label="16.4. Filling & packing lines for powder, WP formulation, grinding mill Pulverizer, jet mill etc with blenders."
                trueLabelText="Yes"
                falseLabelText="No"
                errorMessage={getFieldError(
                  'saleInspectionDetails.hasUnitAdequateFacilities.packingLines',
                )}
              />

              <OLMSRadioGroup
                control={control}
                name="saleInspectionDetails.hasUnitAdequateFacilities.sealingLines"
                label="16.5. Filling & sealing line for formulation and granules, granulated plant with accessories."
                trueLabelText="Yes"
                falseLabelText="No"
                errorMessage={getFieldError(
                  'saleInspectionDetails.hasUnitAdequateFacilities.sealingLines',
                )}
              />

              <OLMSRadioGroup
                control={control}
                name="saleInspectionDetails.hasUnitAdequateFacilities.sufficientTechnicalManPower"
                label="16.6. Sufficient technical manpower (Details)."
                trueLabelText="Yes"
                falseLabelText="No"
                errorMessage={getFieldError(
                  'saleInspectionDetails.hasUnitAdequateFacilities.sufficientTechnicalManPower',
                )}
              />
            </View>

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.hasUnitAdequateFacilities.howContainersDisposed"
              label="17. How are the used containers/packing and washing disposed off?"
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={getFieldError(
                'saleInspectionDetails.hasUnitAdequateFacilities.howContainersDisposed',
              )}
            />

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.hasUnitAdequateFacilities.isDrinkingWaterAvailable"
              label="18. Is drinking water facility sufficient for the workers at the factory premises?"
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={getFieldError(
                'saleInspectionDetails.hasUnitAdequateFacilities.isDrinkingWaterAvailable',
              )}
            />

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.hasUnitAdequateFacilities.areWorkersTrained"
              label="19. Are the workers being trained in safety measures and handling of savory equipments etc?"
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={getFieldError(
                'saleInspectionDetails.hasUnitAdequateFacilities.areWorkersTrained',
              )}
            />

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.hasUnitAdequateFacilities.isUnitProvided"
              label="20. Has the Unit provided protective clothing to the workers?"
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={getFieldError(
                'saleInspectionDetails.hasUnitAdequateFacilities.isUnitProvided',
              )}
            />

            {isUnitProvided && (
              <OLMSInputField
                control={control}
                name="saleInspectionDetails.hasUnitAdequateFacilities.protectiveClothingDetails"
                label="Detail of protective clothing & respiratory devices being used."
                errorMessage={getFieldError(
                  'saleInspectionDetails.hasUnitAdequateFacilities.protectiveClothingDetails',
                )}
                multiline={true}
              />
            )}

            <OLMSRadioGroup
              control={control}
              name="saleInspectionDetails.hasUnitAdequateFacilities.isUnitArrangement"
              label="21. Has the Unit made arrangements for adequate power supply (Electricity)?"
              trueLabelText="Yes"
              falseLabelText="No"
              errorMessage={getFieldError(
                'saleInspectionDetails.hasUnitAdequateFacilities.isUnitArrangement',
              )}
            />

            <Text style={styles.sectionTitle}>22. Basic Details</Text>

            <View style={styles.questionContainer}>
              <OLMSRadioGroup
                control={control}
                name="saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.areMedicalFacilities"
                label="22.1. Are the medical facilities available in the factory premises?"
                trueLabelText="Yes"
                falseLabelText="No"
                errorMessage={getFieldError(
                  'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.areMedicalFacilities',
                )}
              />

              <OLMSRadioGroup
                control={control}
                name="saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.hasUnitStandard"
                label="22.2. Has the Unit ISI standard book on symptoms of poisoning and treatment?"
                trueLabelText="Yes"
                falseLabelText="No"
                errorMessage={getFieldError(
                  'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.hasUnitStandard',
                )}
              />

              <OLMSRadioGroup
                control={control}
                name="saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.areWorkersExamined"
                label="22.3. Are the workers being examined medically periodically if yes, at what interval?"
                trueLabelText="Yes"
                falseLabelText="No"
                errorMessage={getFieldError(
                  'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.areWorkersExamined',
                )}
              />

              {areWorkersExamined && (
                <OLMSInputField
                  control={control}
                  name="saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.atWhatIntervals"
                  label="At what intervals?"
                  errorMessage={getFieldError(
                    'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.atWhatIntervals',
                  )}
                />
              )}

              <OLMSRadioGroup
                control={control}
                name="saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.isUnitMaintaining"
                label="22.4. Is the Unit maintaining sickness record of its employees?"
                trueLabelText="Yes"
                falseLabelText="No"
                errorMessage={getFieldError(
                  'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.isUnitMaintaining',
                )}
              />
              <Text style={styles.subSectionTitle}>
                22.5. Number of persons affected by the Bio - pesticides within three years.
              </Text>
              <OLMSInputField
                control={control}
                name="saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.numberOfPersonsAffected"
                label="Number of persons affected "
                errorMessage={getFieldError(
                  'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.numberOfPersonsAffected',
                )}
              />

              <OLMSRadioGroup
                control={control}
                name="saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.isMedicalExpert"
                label="22.6. Is the medical expert of the Unit familiar with Bio - pesticide poisoning?"
                trueLabelText="Yes"
                falseLabelText="No"
                errorMessage={getFieldError(
                  'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.isMedicalExpert',
                )}
              />
            </View>

            <Text style={styles.subSectionTitle}>
              22.7. Details of Medical Officer with qualification.
            </Text>

            <OLMSInputField
              control={control}
              name="saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.detailsOfMedicalOfficer.name"
              label="Name of medical officer"
              errorMessage={getFieldError(
                'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.detailsOfMedicalOfficer.name',
              )}
            />

            <OLMSInputField
              control={control}
              name="saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.detailsOfMedicalOfficer.qualification"
              label="Qualification"
              errorMessage={getFieldError(
                'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.detailsOfMedicalOfficer.qualification',
              )}
            />
            <Text style={styles.subSectionTitle}>
              22.8. How far his clinic is situated. Distance in Kms
            </Text>
            <OLMSInputField
              control={control}
              name="saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.howClinicSituated"
              label="Distance in Kms"
              errorMessage={getFieldError(
                'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.howClinicSituated',
              )}
            />

            <Text style={styles.subSectionTitle}>
              22.9. What are the arrangements to take the patient to the doctor, if doctor is
              part-time?
            </Text>
            <OLMSInputField
              control={control}
              name="saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.arrangements"
              label="arrangements of the doctor"
              errorMessage={getFieldError(
                'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.arrangements',
              )}
              multiline={true}
            />

            <Text style={styles.subSectionTitle}>
              22.10. Are the antidotes readily available and facilities for first aid measures
              including artificial respiration?
            </Text>
            <OLMSInputField
              control={control}
              name="saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.areAntidotesReadily"
              label="Are the antidotes readily available and facilities for first aid measures including artificial respiration?"
              errorMessage={getFieldError(
                'saleInspectionDetails.hasUnitAdequateFacilities.basicDetails.areAntidotesReadily',
              )}
              multiline={true}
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
    marginTop: 16,
  },
  questionContainer: {
    backgroundColor: theme.colors.olms_light_gray_3,
    padding: 16,
    marginBottom: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: theme.colors.olms_primary_dark,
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

export default BioPesticidesInspectionStep3;
