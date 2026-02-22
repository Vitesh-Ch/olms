import { useMemo, useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSYesNoNA from '../../../../shared/components/OLMSYesNoNA';
import OLMSDatePicker from '../../../../shared/components/OLMSDatePicker';
import OlmsFileUploader from '../../../../shared/components/OLMSFileUploader';
import { theme } from '../../../../theme/core';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { Address } from '../../../../../shared/interfaces/address/address.interface';
import { FertilizerFandA2InspectionReport } from '../../../../../shared/interfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { fertilizerManufacturingReportSchema1 } from '../../../../../shared/validation/insepection-reports-schema';
import { Type, SubCategory } from '../../../../../shared/utilities/enum/type';
import { getCurrentLocation, requestLocationPermission } from '../../../../shared/utilities/locatoinPermission';
import OLMSMapPicker from '../../../../shared/utilities/googleMaps';
import OLMSFButton from '../../../../shared/components/OLMSFButton';
import ConfirmLinkModal from '../../../../license/ConfirmLicenseModal';
import ShowModal from '../../../../shared/components/ShowModal';
import { findLicenseFormById } from '../../../../api/staff/staffInspections';
import { handleFileRemoveForField } from '../../../helpers/fileHandlers';

// Utility function to format ISO date string to match web display format
const formatDateForDisplay = (isoDateString: string): string => {
    try {
        const date = new Date(isoDateString);
        if (isNaN(date.getTime())) {
            return 'N/A';
        }
        
        // Format: "Thu Aug 01 2030 16:24:37 GMT+0530 (India Standard Time)"
        const options: Intl.DateTimeFormatOptions = {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZoneName: 'long',
            hour12: false
        };
        
        return date.toLocaleString('en-US', options);
    } catch (error) {
        console.error('Error formatting date:', error);
        return 'N/A';
    }
};

interface StepOneProps {
    applicationData: ApplicationStatus;
    onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
  }
  
  type FormValues = Partial<FertilizerFandA2InspectionReport>;
  
  export default function StaffManufacturingStepOne({ applicationData, onNext }: StepOneProps) {
    const report = (applicationData?.verificationData || {}) as Partial<FertilizerFandA2InspectionReport>;
    const formType = applicationData?.application?.applicationForm?.type;
    const subCategory = applicationData?.application?.applicationForm?.subCategory;
    const isNew = formType === Type.NEW;
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [submitData, setSubmitData] = useState<Partial<FertilizerFandA2InspectionReport> | null>(null);

    // Extract firm name like web component does
    let manufacturingFirmName = '';
    if (subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
        if (
            applicationData?.application?.renewalData &&
            (applicationData?.application?.renewalData as any)?.renewalFormData?.praposedData?.manufacturingUnitName
        ) {
            manufacturingFirmName =
                (applicationData?.application?.renewalData as any)?.renewalFormData?.praposedData?.manufacturingUnitName ?? '';
        } else {
            manufacturingFirmName = (applicationData.application?.formData as any)?.firmName ?? '';
        }
    } else {
        // For A2 license
        manufacturingFirmName = (applicationData.application?.formData as any)?.businessDetails?.nameOfConcern ?? '';
    }
    

    // Extract storage address data like web component does
    const A2FstorageAddress = (applicationData.application?.formData as any)?.storageAddress;
    const renewalStorageData = (applicationData.application?.renewalData as any)?.renewalFormData?.praposedData?.storageAddress;
    
    // Use the same logic as web component for storage address
    const storageAddressData = (formType === Type.RENEWAL && renewalStorageData) 
      ? renewalStorageData 
      : A2FstorageAddress ?? [];

    const addressDefault: Address = (report.address as Address) || ({
      doorNo: '',
      location: '',
      vtc: '',
      mmc: '',
      district: '',
      subDivision: '',
      pinCode: '',
      coordinates: '',
    } as unknown as Address);
  
    const storageDefaults: Address[] = storageAddressData && storageAddressData.length
      ? storageAddressData
      : [
          {
            doorNo: '',
            location: '',
            vtc: '',
            mmc: '',
            district: '',
            subDivision: '',
            pinCode: '',
            coordinates: '',
          } as Address,
        ];

    // License data state (placeholder for now - needs API integration)
    const [licenseData, setLicenseData] = useState<{ number?: string; validity?: string } | undefined>();
    
    // Fetch license data if existing license ID exists
    useEffect(() => {
        const fetchLicenseData = async () => {
            try {
                if (applicationData.application?.existingLicenseId) {
                    
                    // Use the new staff API to fetch license data
                    try {
                        const licenseData = await findLicenseFormById(applicationData.application.existingLicenseId);
                        
                        if (licenseData && licenseData.number) {
                            setLicenseData({
                                number: licenseData.number,
                                validity: licenseData.validity ? formatDateForDisplay(licenseData.validity) : 'N/A'
                            });   
                        } else {
                        }
                    } catch (apiError) {
                        
                        // Fallback: try to get license data from application form data
                        const formData = applicationData.application?.formData as any;
                        if (formData?.licenseNumber) {
                            setLicenseData({
                                number: formData.licenseNumber,
                                validity: formData.validity ? formatDateForDisplay(formData.validity) : 'N/A'
                            });
                        } else {
                        }
                    }
                } else {
                }
            } catch (err) {
                console.error('Error fetching license data:', err);
            }
        };
        fetchLicenseData();
    }, [applicationData.application?.existingLicenseId]);
  
    const defaultValues: FormValues = useMemo(() => {
      const values = {
        manufacturingFirmName: manufacturingFirmName || report.manufacturingFirmName || '',
        manufacturingLicenseNumber: licenseData?.number || report.manufacturingLicenseNumber || 'N/A',
        validity: licenseData?.validity || (report.validity ? formatDateForDisplay(String(report.validity)) : 'N/A'),
        marketingLicenseNumber: report.marketingLicenseNumber,
        marketingValidity: (report as any)?.marketingValidity,
        address: addressDefault,
        storageAddress: storageDefaults,
        saleInspectionDetails: {
          siteLocation: report.saleInspectionDetails?.siteLocation || '',
          isDisplayedFAndA2Certificate: report.saleInspectionDetails?.isDisplayedFAndA2Certificate,
          isFirmGrades: report.saleInspectionDetails?.isFirmGrades,
          isListOfProducts: report.saleInspectionDetails?.isListOfProducts,
          isDetailsRawMaterial: report.saleInspectionDetails?.isDetailsRawMaterial,
          externalPhoto: report.saleInspectionDetails?.externalPhoto,
          internalPhoto: report.saleInspectionDetails?.internalPhoto,
          isRawMaterialRegister: report.saleInspectionDetails?.isRawMaterialRegister,
          isManufacturerGoodsRegister: report.saleInspectionDetails?.isManufacturerGoodsRegister,
          isManufacturerLabAnalysisRegister: report.saleInspectionDetails?.isManufacturerLabAnalysisRegister,
          isManufacturerDispatchRegister: report.saleInspectionDetails?.isManufacturerDispatchRegister,
          isManufacturerStockRegister: report.saleInspectionDetails?.isManufacturerStockRegister,
        },
      } as FormValues;
      
      return values;
    }, [applicationData?.verificationData, storageDefaults, addressDefault, manufacturingFirmName, licenseData]);

    const {
      control,
      handleSubmit,
      formState: { errors, isValid },
      setValue,
      watch,
      reset,
    } = useForm<FormValues>({
      resolver: zodResolver(fertilizerManufacturingReportSchema1),
      mode: 'all',
      defaultValues,
    });

    // Reset form when license data changes
    useEffect(() => {
        if (licenseData) {
            reset({
                manufacturingLicenseNumber: licenseData?.number || 'N/A',
                validity: licenseData?.validity || 'N/A',
            });
        }
    }, [licenseData, reset]);
  
    const { fields: storageFields } = useFieldArray({ control, name: 'storageAddress' as any });
  
    // Map picker state
    const [isMapVisible, setIsMapVisible] = useState(false);
    const [previousLocation, setPreviousLocation] = useState<{ latitude: number; longitude: number } | null>(null);

    const openMapForSite = () => {
      const current = watch('saleInspectionDetails.siteLocation') as unknown as string | undefined;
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
      setIsMapVisible(true);
    };

    const handleLocationSelect = (location: { latitude: number; longitude: number }) => {
      const formatted = `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`;
      setValue('saleInspectionDetails.siteLocation' as any, formatted, { shouldValidate: true });
      setIsMapVisible(false);
    };
  
    const submit = (values: FormValues) => {
      const payload: Partial<FertilizerFandA2InspectionReport> = {
        manufacturingFirmName: values.manufacturingFirmName,
        manufacturingLicenseNumber: values.manufacturingLicenseNumber,
        validity: values.validity, // Add validity field
        marketingLicenseNumber: values.marketingLicenseNumber,
        marketingValidity: values.marketingValidity as any,
        address: values.address as Address,
        storageAddress: (values.storageAddress as Address[]) || [],
        saleInspectionDetails: values.saleInspectionDetails,
      };
      
      // For NEW applications, show confirmation modal first
      if (isNew) {
        setSubmitData(payload);
        setShowConfirmModal(true);
      } else {
        // For renewals/amendments, proceed directly
        onNext(payload);
      }
    };

    const handleConfirmSubmit = () => {
      setShowConfirmModal(false);
      if (submitData) {
        onNext(submitData);
      }
    };

    const handleCancelSubmit = () => {
      setShowConfirmModal(false);
      setSubmitData(null);
    };
  
    return (
      <View style={styles.container}>
        <Text style={styles.header}>Inspection form for {applicationData.application?.referenceNo || applicationData.applicationId}</Text>
  
        <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Manufacturing Details</Text></View>
        <Controller
          control={control}
          name={'manufacturingFirmName' as any}
          render={({ field: { value } }) => (
            <OLMSInputField label={'Manufacturing Firm Name'} control={control as any} name={'manufacturingFirmName' as any} disabled={true} />
          )}
        />
        <Controller
          control={control}
          name={'manufacturingLicenseNumber' as any}
          render={() => (
            <OLMSInputField label={'Manufacturing License Number'} control={control as any} name={'manufacturingLicenseNumber' as any} disabled={true} />
          )}
        />

        <Controller
          control={control}
          name={'validity' as any}
          render={() => (
            <OLMSInputField label={'Validity'} control={control as any} name={'validity' as any} disabled={true} />
          )}
        />

        {!isNew && (
          <>
            <OLMSInputField label={'Marketing License Number'} control={control as any} name={'marketingLicenseNumber' as any} />
            <OLMSDatePicker label={'Marketing License Validity'} control={control as any} name={'marketingValidity' as any} />
          </>
        )}
  
        <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Manufacturing Address</Text></View>
        <OLMSAddressField
          control={control as any}
          namePrefix={'address'}
          errors={errors.address as unknown as Record<string, unknown>}
          setValue={setValue as unknown as (name: string, value: unknown) => void}
          isGeo
          isDisable
          editable={false}
        />
  
        <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Storage Addresses</Text></View>
        {storageFields.map((field, index) => (
          <View key={field.id} style={styles.storageCard}>
            <OLMSAddressField
              control={control as any}
              namePrefix={`storageAddress.${index}`}
              errors={errors.storageAddress?.[index] as unknown as Record<string, unknown>}
              setValue={setValue as unknown as (name: string, value: unknown) => void}
              isGeo
              isDisable
              editable={false}
            />
          </View>
        ))}
  
        <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Inspection Site</Text></View>
        <TouchableOpacity onPress={openMapForSite} activeOpacity={0.7}>
          <View pointerEvents="none">
            <OLMSInputField
              label={'Inspection site location (lat, long)'}
              control={control as any}
              name={'saleInspectionDetails.siteLocation' as any}
              errorMessage={errors?.saleInspectionDetails?.siteLocation?.message as string}
            />
          </View>
        </TouchableOpacity>
  
        <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Photos</Text></View>
        <OlmsFileUploader
          title={'Upload external photo'}
          control={control as any}
          name={'saleInspectionDetails.externalPhoto' as any}
          id={applicationData.id || ''}
          label={'externalPhoto'}
          errorMessage={errors?.saleInspectionDetails?.externalPhoto?.message as string}
          onRemove={async (docUrl: string) => {
            await handleFileRemoveForField(
              {
                setValue: (name: string, value: unknown, options?: { shouldValidate?: boolean }) =>
                  setValue(name as any, value as any, options as any),
                clearErrors: () => { },
              },
              `saleInspectionDetails.externalPhoto`,

              docUrl,
              applicationData.id || '',
              applicationData,
            );}}
        />
        <OlmsFileUploader
          title={'Upload internal photo'}
          control={control as any}
          name={'saleInspectionDetails.internalPhoto' as any}
          id={applicationData.id || ''}
          label={'internalPhoto'}
          errorMessage={errors?.saleInspectionDetails?.internalPhoto?.message as string}
          onRemove={async (docUrl: string) => {
            await handleFileRemoveForField(
              {
                setValue: (name: string, value: unknown, options?: { shouldValidate?: boolean }) =>
                  setValue(name as any, value as any, options as any),
                clearErrors: () => { },
              },
              `saleInspectionDetails.internalPhoto`,

              docUrl,
              applicationData.id || '',
              applicationData,
            );}}
        />
  
        <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Registers and Details</Text></View>
        <OLMSYesNoNA
          control={control as any}
          name={'saleInspectionDetails.isDisplayedFAndA2Certificate' as any}
          question={'1. Whether displayed Form “F” “A2” and other certificates?'}
          errorMessage={errors?.saleInspectionDetails?.isDisplayedFAndA2Certificate?.message as string}
        />
        <OLMSYesNoNA
          control={control as any}
          name={'saleInspectionDetails.isFirmGrades' as any}
          question={'2. Is the firm manufacturing Fertiliser Grades as per license issued?'}
          errorMessage={errors?.saleInspectionDetails?.isFirmGrades?.message as string}
        />
        <OLMSYesNoNA
          control={control as any}
          name={'saleInspectionDetails.isListOfProducts' as any}
          question={'3. List of products manufacturing in the unit?'}
          errorMessage={errors?.saleInspectionDetails?.isListOfProducts?.message as string}
        />
        <OLMSYesNoNA
          control={control as any}
          name={'saleInspectionDetails.isDetailsRawMaterial' as any}
          question={'4. Details of raw material purchased and source?'}
          errorMessage={errors?.saleInspectionDetails?.isDetailsRawMaterial?.message as string}
        />
        <OLMSYesNoNA
          control={control as any}
          name={'saleInspectionDetails.isRawMaterialRegister' as any}
          question={'5. Is the Manufacturer maintaining raw Material Register?'}
          errorMessage={errors?.saleInspectionDetails?.isRawMaterialRegister?.message as string}
        />
        <OLMSYesNoNA
          control={control as any}
          name={'saleInspectionDetails.isManufacturerGoodsRegister' as any}
          question={'6. Is the manufacturer maintaining Finished Goods Register?'}
          errorMessage={errors?.saleInspectionDetails?.isManufacturerGoodsRegister?.message as string}
        />
        <OLMSYesNoNA
          control={control as any}
          name={'saleInspectionDetails.isManufacturerLabAnalysisRegister' as any}
          question={'7. Is the Manufacturer maintaining Lab Analysis Register?'}
          errorMessage={errors?.saleInspectionDetails?.isManufacturerLabAnalysisRegister?.message as string}
        />
        <OLMSYesNoNA
          control={control as any}
          name={'saleInspectionDetails.isManufacturerDispatchRegister' as any}
          question={'8. Is the Manufacturer maintaining Dispatch Register?'}
          errorMessage={errors?.saleInspectionDetails?.isManufacturerDispatchRegister?.message as string}
        />
        <OLMSYesNoNA
          control={control}
          name={'saleInspectionDetails.isManufacturerStockRegister' as any}
          question={'9. Is the Manufacturer maintaining Stock Register in Form N?'}
          errorMessage={errors?.saleInspectionDetails?.isManufacturerStockRegister?.message as string}
        />
  
        <View style={styles.footer}>
        <OLMSFButton title={'Next'} onPress={handleSubmit(submit)} buttonSizeStyle={styles.nextButtonSize} buttonStyle={styles.nextButtonText} isValid={isValid} rightIcon='chevron-forward' />
        </View>
        <OLMSMapPicker
          visible={isMapVisible}
          onClose={() => setIsMapVisible(false)}
          onLocationSelect={handleLocationSelect}
          previousLocation={previousLocation}
        />
        <ShowModal visible={showConfirmModal} onClose={handleCancelSubmit}>
          <ConfirmLinkModal
            visible={showConfirmModal}
            text="Once submitted, you cannot make any changes to the report"
            onConfirm={handleConfirmSubmit}
            onCancel={handleCancelSubmit}
            isText={false}
          />
        </ShowModal>
      </View>
    );
  }
  
  const styles = StyleSheet.create({
    container: { paddingHorizontal: 20, paddingBottom: 20 },
    header: { fontSize: theme.fontSizes.olms_large, color: theme.colors.olms_dark_teal, fontWeight: 'bold', marginBottom: 10 },
    sectionHeader: { marginTop: 12, marginBottom: 6 },
    sectionTitle: { fontSize: theme.fontSizes.olms_medium, fontWeight: 'bold' },
    storageCard: { backgroundColor: theme.colors.olms_white_smoke, padding: 10, borderRadius: 8, marginTop: 8 },
    footer: { marginTop: 16, alignItems: 'flex-end' },
    nextButtonSize: { width: 130 },
    nextButtonText: { color: theme.colors.olms_primary_white, fontWeight: '600' },
  });
  

