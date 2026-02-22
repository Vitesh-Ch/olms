import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { theme } from '../../../../theme/core';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { FertilizerWholesaleInspectionReport } from '../../../../../shared/interfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { godownInspectionSchema } from '../../../../../shared/validation/fertilizers-license-schemas';
import { z } from 'zod';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import OLMSRadioGroup from '../../../../shared/components/OLMSRadioGroup';
import OlmsFileUploader from '../../../../shared/components/OLMSFileUploader';
import { handleFileRemoveForField } from '../../../helpers/fileHandlers';
import OLMSMapPicker from '../../../../shared/utilities/googleMaps';
import OLMSFButton from '../../../../shared/components/OLMSFButton';

interface Props {
  applicationData: ApplicationStatus;
  onNext: (data: Partial<FertilizerWholesaleInspectionReport>) => void;
  onPrevious: () => void;
  inspectionData: FertilizerWholesaleInspectionReport;
}

export default function StaffGodownInspection({ applicationData, onNext, onPrevious, inspectionData }: Props) {
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [currentGodownIndex, setCurrentGodownIndex] = useState(0);
  const [geoCoordinates, setGeoCoordinates] = useState<string[]>([]);

  const defaultValues: Partial<FertilizerWholesaleInspectionReport> = {
    godownInspectionDetails: inspectionData?.godownInspectionDetails && inspectionData.godownInspectionDetails.length > 0
      ? inspectionData.godownInspectionDetails
      : [{
        id: '',
        address: {
          vtc: '',
          mmc: '',
          district: '',
        },
        godownLocation: '',
        plinthArea: '',
        isOtherFertilizers: false,
        isSuitabletoStore: false,
        isFertilizerPertains: false,
        plinthAreaPhoto: { name: '', url: '' },
        additionalInfo: '',
        isSigned: false,
      }],
  };

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isValid },
  } = useForm<Partial<FertilizerWholesaleInspectionReport>>({
    resolver: zodResolver(z.object({
      godownInspectionDetails: z.array(godownInspectionSchema),
    })),
    mode: 'all',
    defaultValues,
  });

  useEffect(() => {
    if (inspectionData?.godownInspectionDetails) {
      reset({
        godownInspectionDetails: inspectionData.godownInspectionDetails,
      });
      // Initialize geoCoordinates for each godown
      setGeoCoordinates(
        inspectionData.godownInspectionDetails.map((godown) => godown.godownLocation || '')
      );
    }
  }, [inspectionData, reset]);

  const submit = (values: Partial<FertilizerWholesaleInspectionReport>) => {
    onNext(values);
  };

  const handleLocationPress = (index: number) => {
    setCurrentGodownIndex(index);
    setIsMapOpen(true);
  };

  const handleLocationSelect = (location: { latitude: number; longitude: number }) => {
    const formattedCoordinates = `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`;

    setValue(`godownInspectionDetails.${currentGodownIndex}.godownLocation`, formattedCoordinates, { shouldValidate: true });
    setGeoCoordinates((prev) => {
      const newCoords = [...prev];
      newCoords[currentGodownIndex] = formattedCoordinates;
      return newCoords;
    });
    setIsMapOpen(false);
  };


  return (
    <>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            Godown Inspection
            <Text style={styles.requiredStar}>*</Text>
          </Text>
        </View>

        {(defaultValues.godownInspectionDetails || []).map((godown, index) => (
          <View key={index} style={styles.godownCard}>
            <View style={styles.godownHeader}>
              <Text style={styles.godownTitle}>
                Godown {index + 1}
                <Text style={styles.requiredStar}>*</Text>
              </Text>
            </View>

            {/* Address Section - Read Only */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Address</Text>
              <OLMSAddressField
                control={control as any}
                namePrefix={`godownInspectionDetails.${index}.address`}
                isLocation={true}
                isGeo={true}
                isDisable={true}
                editable={false}
              />
            </View>

            {/* Godown Location Section */}
            <View style={styles.sectionContainer}>
              <TouchableOpacity onPress={() => handleLocationPress(index)} activeOpacity={0.7}>
                <View pointerEvents="none">
                  <OLMSInputField
                    label="Inspection godown location"
                    control={control as any}
                    name={`godownInspectionDetails.${index}.godownLocation`}
                    errorMessage={(errors as any)?.godownInspectionDetails?.[index]?.godownLocation?.message as string}
                  />
                </View>
              </TouchableOpacity>
            </View>

            {/* Plinth Area Section */}
            <View style={styles.sectionContainer}>
              <OLMSInputField
                label="Plinth area in sq. m"
                control={control as any}
                name={`godownInspectionDetails.${index}.plinthArea`}
                keyboardType="numeric"
                errorMessage={(errors as any)?.godownInspectionDetails?.[index]?.plinthArea?.message as string}
              />
            </View>

            {/* Other Fertilizers Question */}
            <View style={styles.sectionContainer}>
              <Text style={styles.questionTitle}>
                At the time of inspection of godown is there any other fertilizers
                <Text style={styles.requiredStar}>*</Text>
              </Text>
              <OLMSRadioGroup
                control={control as any}
                name={`godownInspectionDetails.${index}.isOtherFertilizers`}
                trueLabelText="Yes"
                falseLabelText="No"
                errorMessage={(errors as any)?.godownInspectionDetails?.[index]?.isOtherFertilizers?.message as string}
              />
            </View>

            {/* Suitable for Storage Question */}
            <View style={styles.sectionContainer}>
              <Text style={styles.questionTitle}>
                Whether the godown is suitable for storage
                <Text style={styles.requiredStar}>*</Text>
              </Text>
              <OLMSRadioGroup
                control={control as any}
                name={`godownInspectionDetails.${index}.isSuitabletoStore`}
                trueLabelText="Yes"
                falseLabelText="No"
                errorMessage={(errors as any)?.godownInspectionDetails?.[index]?.isSuitabletoStore?.message as string}
              />
            </View>

            {/* Fertilizer Pertains Question */}
            <View style={styles.sectionContainer}>
              <Text style={styles.questionTitle}>
                Whether any other fertiliser pertains to other units/dealer stock in Godown
                <Text style={styles.requiredStar}>*</Text>
              </Text>
              <OLMSRadioGroup
                control={control as any}
                name={`godownInspectionDetails.${index}.isFertilizerPertains`}
                trueLabelText="Yes"
                falseLabelText="No"
                errorMessage={(errors as any)?.godownInspectionDetails?.[index]?.isFertilizerPertains?.message as string}
              />
            </View>

            {/* File Upload Section */}
            <View style={styles.sectionContainer}>
              <OlmsFileUploader
                title="Upload Plinth Area Photo"
                control={control as any}
                name={`godownInspectionDetails.${index}.plinthAreaPhoto` as any}
                id={applicationData.id || ''}
                label="plinthAreaPhoto"
                subTitle="Upload plinth area photos"
                description="Choose files to upload"
                onRemove={async (docUrl: string) => {
                  await handleFileRemoveForField(
                    {
                      setValue: (name: string, value: unknown, options?: { shouldValidate?: boolean }) =>
                        setValue(name as any, value as any, options as any),
                      clearErrors: () => { },
                    },
                    `godownInspectionDetails.${index}.plinthAreaPhoto`,

                    docUrl,
                    applicationData.id || '',
                    applicationData,
                  );
                }}
                errorMessage={errors?.godownInspectionDetails?.[index]?.plinthAreaPhoto?.message}
              />
            </View>

            {/* Additional Info Section */}
            <View style={styles.sectionContainer}>
              <OLMSInputField
                label="Recommendation of the A.O/ADA"
                control={control as any}
                name={`godownInspectionDetails.${index}.additionalInfo`}
                multiline
                numberOfLines={4}
                errorMessage={(errors as any)?.godownInspectionDetails?.[index]?.additionalInfo?.message as string}
              />
            </View>
          </View>
        ))}

        {/* Footer */}
        <View style={styles.footer}>
          <OLMSFButton title={'Next'} onPress={handleSubmit(submit)} buttonSizeStyle={styles.nextButtonSize} buttonStyle={styles.nextButtonText} isValid={isValid} rightIcon='chevron-forward' />
        </View>
      </ScrollView>

      {/* Map Picker Modal */}
      <OLMSMapPicker
        visible={isMapOpen}
        onClose={() => setIsMapOpen(false)}
        onLocationSelect={handleLocationSelect}
        previousLocation={geoCoordinates[currentGodownIndex] ? (() => {
          const coords = geoCoordinates[currentGodownIndex].split(',').map(c => parseFloat(c.trim()));
          return coords.length === 2 ? { latitude: coords[0], longitude: coords[1] } : null;
        })() : null}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.olms_primary_white,
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: theme.fontSizes.olms_large,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
  },
  requiredStar: {
    color: theme.colors.olms_error_red,
  },
  godownCard: {
    backgroundColor: theme.colors.olms_white_smoke,
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: theme.colors.olms_light_gray,
  },
  godownHeader: {
    marginBottom: 16,
  },
  godownTitle: {
    fontSize: theme.fontSizes.olms_large,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
  },
  sectionContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  questionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_dark,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 32,
    marginBottom: 24,
  },
  nextButtonSize: { width: 130 },
  nextButtonText: { color: theme.colors.olms_primary_white, fontWeight: '600' },
  previousButton: {
    backgroundColor: theme.colors.olms_primary_dark,
  },
});
