import { ScrollView, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { useState, useMemo, useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import OLMSFButton from '../../../../shared/components/OLMSFButton';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSRadioGroup from '../../../../shared/components/OLMSRadioGroup';
import { theme } from '../../../../theme/core';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { FertilizerFandA2InspectionReport, GodownInspectionReport } from '../../../../../shared/interfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import OlmsFileUploader from '../../../../shared/components/OLMSFileUploader';
import OLMSMapPicker from '../../../../shared/utilities/googleMaps';
import { godownInspectionSchema } from '../../../../../shared/validation/fertilizers-license-schemas';
import { handleFileRemoveForField } from '../../../helpers/fileHandlers';

interface Props {
  applicationData: ApplicationStatus;
  onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
  onPrevious: () => void;
}

export default function StaffGodownForm({ applicationData, onNext, onPrevious }: Props) {
  const [isMapVisible, setIsMapVisible] = useState(false);
  const [mapIndex, setMapIndex] = useState<number | null>(null);
  const [previousLocation, setPreviousLocation] = useState<{ latitude: number; longitude: number } | null>(null);


  // Extract godown inspection data from API response (following web pattern)
  const godownInspectionData = useMemo(() => {
    const verificationData = applicationData?.verificationData as FertilizerFandA2InspectionReport | undefined;
    
    // If godown inspection details exist in verification data, use them
    if (verificationData?.godownInspectionDetails && Array.isArray(verificationData.godownInspectionDetails)) {
      return verificationData.godownInspectionDetails;
    }
    
    // Fallback: create default godown structure
    const defaultGodown: GodownInspectionReport = {
      id: '1',
      address: {
        doorNo: '', 
        location: '', 
        vtc: '', 
        mmc: '', 
        district: '', 
        subDivision: '', 
        pinCode: '', 
        coordinates: '',
      } as any,
      plinthArea: '',
      isOtherFertilizers: false,
      isSuitabletoStore: false,
      isFertilizerPertains: false,
      plinthAreaPhoto: {} as any,
      additionalInfo: '',
      godownLocation: '',
      isSigned: false,
    };
    
    return [defaultGodown];
  }, [applicationData]);

  const schema = z.object({ godownInspectionDetails: z.array(godownInspectionSchema) });

  const { control, handleSubmit, setValue, formState: { errors, isValid, isDirty, isSubmitting }, watch, reset, trigger } = useForm<{ godownInspectionDetails: GodownInspectionReport[] }>({
    mode: 'onChange',
    resolver: zodResolver(schema),
    defaultValues: { godownInspectionDetails: godownInspectionData },
  });

  // Reset form when godown data changes (following web pattern)
  useEffect(() => {
    reset({
      godownInspectionDetails: godownInspectionData,
    });
   
  }, [godownInspectionData, reset, trigger]);

  const { fields } = useFieldArray({ control, name: 'godownInspectionDetails' });

  const openMapForIndex = (index: number) => {
    const current = watch(`godownInspectionDetails.${index}.godownLocation`) as unknown as string | undefined;
    
    if (current && current.includes(',')) {
      const [latStr, lngStr] = current.split(',').map((s) => s.trim());
      const lat = parseFloat(latStr);
      const lng = parseFloat(lngStr);
      if (!isNaN(lat) && !isNaN(lng)) {
        setPreviousLocation({ latitude: lat, longitude: lng });
      } else {
        setPreviousLocation(null);
      }
    } else {
      setPreviousLocation(null);
    }
    setMapIndex(index);
    setIsMapVisible(true);
  };

  const handleLocationSelect = (location: { latitude: number; longitude: number }) => {
    if (mapIndex === null) return;
    const formatted = `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`;
    setValue(`godownInspectionDetails.${mapIndex}.godownLocation`, formatted, { shouldValidate: true });
    setIsMapVisible(false);
    setMapIndex(null);
  };

  const submit = (values: { godownInspectionDetails: GodownInspectionReport[] }) => {
    const payload: Partial<FertilizerFandA2InspectionReport> = {
      godownInspectionDetails: values.godownInspectionDetails.map((g) => ({ ...g, isSigned: true })),
    };
    onNext(payload);
  };

  return (
    <>
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Godown Inspection</Text>
      {fields.map((field, index) => (
        <View key={field.id} style={styles.card}>
          <Text style={styles.godownTitle}>Godown {index + 1}</Text>
          <OLMSAddressField
            control={control as any}
            namePrefix={`godownInspectionDetails.${index}.address`}
            errors={(errors as any)?.godownInspectionDetails?.[index]?.address}
            setValue={setValue as unknown as (name: string, value: unknown) => void}
            isGeo
            isDisable
            editable={false}
          />
          <View>
            <TouchableOpacity onPress={() => openMapForIndex(index)} activeOpacity={0.7}>
              <View pointerEvents="none">
                <OLMSInputField
                  label={'Inspection godown location (lat, long)'}
                  control={control as any}
                  name={`godownInspectionDetails.${index}.godownLocation` as any}
                  errorMessage={(errors as any)?.godownInspectionDetails?.[index]?.godownLocation?.message as string}
                />
              </View>
            </TouchableOpacity>
          </View>
          <OLMSInputField
            label={'Plinth area in sq. m'}
            control={control as any}
            name={`godownInspectionDetails.${index}.plinthArea` as any}
            keyboardType={'numeric'}
            errorMessage={(errors as any)?.godownInspectionDetails?.[index]?.plinthArea?.message as string}
          />
          <Text style={styles.question}>At the time of inspection of godown is there any other fertilizers</Text>
          <OLMSRadioGroup
            control={control as any}
            name={`godownInspectionDetails.${index}.isOtherFertilizers` as any}
            falseLabelText={'No'}
            trueLabelText={'Yes'}
          />
          <Text style={styles.question}>Whether the godown is suitable for storage</Text>
          <OLMSRadioGroup
            control={control as any}
            name={`godownInspectionDetails.${index}.isSuitabletoStore` as any}
            falseLabelText={'No'}
            trueLabelText={'Yes'}
          />
          <Text style={styles.question}>Whether any other fertiliser pertains to other units/dealer stock in Godown</Text>
          <OLMSRadioGroup
            control={control as any}
            name={`godownInspectionDetails.${index}.isFertilizerPertains` as any}
            falseLabelText={'No'}
            trueLabelText={'Yes'}
          />
          <OlmsFileUploader
            title={'Upload Plinth Area Photo'}
            control={control as any}
            name={`godownInspectionDetails.${index}.plinthAreaPhoto` as any}
            id={applicationData.id || ''}
            label={'plinthAreaPhoto'}
            errorMessage={(errors as any)?.godownInspectionDetails?.[index]?.plinthAreaPhoto?.message as string}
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
              );}}
          />
          <OLMSInputField
            label={'Recommendation of the A.O/ADA'}
            control={control as any}
            name={`godownInspectionDetails.${index}.additionalInfo` as any}
            errorMessage={(errors as any)?.godownInspectionDetails?.[index]?.additionalInfo?.message as string}
            multiline
          />
        </View>
      ))}

      <View style={styles.buttonContainer}>
        <OLMSFButton title={'Next'} onPress={handleSubmit(submit)} buttonSizeStyle={styles.btnSize} buttonStyle={styles.btnText} isValid={isValid} rightIcon='chevron-forward' />
      </View>
    </ScrollView>
    <View>
      <OLMSMapPicker
        visible={isMapVisible}
        onClose={() => setIsMapVisible(false)}
        onLocationSelect={handleLocationSelect}
        previousLocation={previousLocation}
      />
    </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20 },
  title: { fontSize: theme.fontSizes.olms_large, color: theme.colors.olms_dark_teal, fontWeight: 'bold', marginVertical: 10 },
  godownTitle: { fontSize: theme.fontSizes.olms_medium, color: theme.colors.olms_dark_teal, fontWeight: 'bold', marginVertical: 8 },
  card: { backgroundColor: theme.colors.olms_white_smoke, padding: 10, borderRadius: 8, marginTop: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16, marginBottom: 20 },
  btnSize: { width: 150 },
  btnText: { color: theme.colors.olms_primary_white, fontWeight: '600' },
  question: { fontSize: theme.fontSizes.olms_normal, fontWeight: '600', color: theme.colors.olms_primary_black, marginTop: 10 },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 16,
    marginBottom: 20,
    marginHorizontal: 10, // Compensate for container padding
  },
});



