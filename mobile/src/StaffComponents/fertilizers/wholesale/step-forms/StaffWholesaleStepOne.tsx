import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { theme } from '../../../../theme/core';
import { ApplicationStatus } from '../../../../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { FertilizerWholesaleInspectionReport, WholesaleInspectionReportData } from '../../../../../shared/interfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { FertilizersInspectionReport } from '../../../../../shared/interfaces/seeds/seedsTypes';
import { FertilizersWholesaleFormData } from '../../../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { Address } from '../../../../../shared/interfaces/address/address.interface';
import { wholesaleInspectionStep1Schema } from '../../../../../shared/validation/insepection-reports-schema';
import { z } from 'zod';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import OLMSYesNoNA from '../../../../shared/components/OLMSYesNoNA';
import { findLicenseFormById } from '../../../../api/staff/staffInspections';

interface Props {
  applicationData: ApplicationStatus;
  onNext: (data: Partial<FertilizerWholesaleInspectionReport>) => void;
}



export default function StaffWholesaleStepOne({ applicationData, onNext }: Props) {
  const addressDetails = (applicationData.verificationData as FertilizersInspectionReport)?.address;
  const wholesaleData = applicationData.application?.formData as FertilizersWholesaleFormData;
  const storageAddress = (applicationData.application?.formData as FertilizersWholesaleFormData)?.storageAddress;
  const saleData = applicationData?.verificationData?.saleInspectionDetails as WholesaleInspectionReportData;
  // License data prefill (parity with web)
  const licenseId = applicationData.application?.existingLicenseId;
  const [licenseData, setLicenseData] = useState<{ number?: string; validity?: string } | undefined>();

  useEffect(() => {
    const fetchLicense = async () => {
      try {
        if (licenseId) {
          const data = await findLicenseFormById(licenseId);
          setLicenseData(data);
        }
      } catch (err) {
        console.error('Error fetching license for wholesale step 1:', err);
      }
    };
    fetchLicense();
  }, [licenseId]);

  const defaultValues: Partial<FertilizerWholesaleInspectionReport> = {
    wholesaleFirmName: wholesaleData?.businessDetails?.nameOfConcern || '',
    existingLicenseType: licenseData?.number ?? 'N/A',
    existingValidity: licenseData?.validity ?? 'N/A',
    natureOfLicense: wholesaleData?.wholesaleLicenseType || '',
    address: addressDetails ?? {} as Address,
    storageAddress: storageAddress ?? [] as Address[],
    saleInspectionDetails: {
      id: saleData?.id ?? '',
      isDisplayedLicenseCopy: saleData?.isDisplayedLicenseCopy,
      isGodownSuitableForFertilizers: saleData?.isGodownSuitableForFertilizers,
      stockRegisterMaintainedDealer: saleData?.stockRegisterMaintainedDealer,
      businessFetilizersLicenseWithValidity: saleData?.businessFetilizersLicenseWithValidity,
      businessFertilizersNotifiedAuthority: saleData?.businessFertilizersNotifiedAuthority,
      isDealerInvoiceFormM: saleData?.isDealerInvoiceFormM,
      FormMLicenseNumber: saleData?.FormMLicenseNumber,
      encloseDetails: saleData?.encloseDetails || '',
      isDealerMaintainingFormN: saleData?.isDealerMaintainingFormN,
      isStocksUpdated: saleData?.isStocksUpdated,
      isStocksMaintainedGradeWise: saleData?.isStocksMaintainedGradeWise,
      dealerSourceAndInvoice: saleData?.dealerSourceAndInvoice,
      stocksRegisterCertified: saleData?.stocksRegisterCertified,
      notifiedAuthorityInstruction: saleData?.notifiedAuthorityInstruction || '',
      cumulativeSamples: saleData?.cumulativeSamples ?? 0,
      nonStandardSamples: saleData?.nonStandardSamples ?? 0,
      stocksDetainedSeized: saleData?.stocksDetainedSeized ?? [],
      actionOfRectifiableOffences: saleData?.actionOfRectifiableOffences ?? '',
      actionOfNonRectifiableOffences: saleData?.actionOfNonRectifiableOffences ?? '',
      anyPendingCases: saleData?.anyPendingCases ?? false,
      stockRegisterRemarks: saleData?.stockRegisterRemarks ?? '',
    },
  };

  // Determine initial requirement for encloseDetails based on default values
  const requiresEncloseDetailsInitially =
    defaultValues.saleInspectionDetails?.businessFetilizersLicenseWithValidity === false;
  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isValid },
  } = useForm<FertilizerWholesaleInspectionReport>({
    resolver: zodResolver(z.object({
      saleInspectionDetails: wholesaleInspectionStep1Schema(requiresEncloseDetailsInitially),
    })),
    mode: 'all',
    defaultValues,
  });

  const { fields: storageAddressFields } = useFieldArray({
    control,
    name: 'storageAddress',
  });

  useEffect(() => {
    // Rehydrate when application or license data changes (parity with web)
    reset(defaultValues);
  }, [applicationData, reset, licenseData]);

  const checkFormO = watch('saleInspectionDetails.businessFetilizersLicenseWithValidity');
  const checkNotifiedAuthority = watch('saleInspectionDetails.businessFertilizersNotifiedAuthority');

  const submit = (values: FertilizerWholesaleInspectionReport) => {
    // Send only Step-1 fields to avoid wiping deeper nested arrays/fields on backend merge
    const s = values.saleInspectionDetails as WholesaleInspectionReportData;
    const saleInspectionDetails: Partial<WholesaleInspectionReportData> = {
      isDisplayedLicenseCopy: s?.isDisplayedLicenseCopy,
      isGodownSuitableForFertilizers: s?.isGodownSuitableForFertilizers,
      stockRegisterMaintainedDealer: s?.stockRegisterMaintainedDealer,
      businessFetilizersLicenseWithValidity: s?.businessFetilizersLicenseWithValidity,
      businessFertilizersNotifiedAuthority: s?.businessFertilizersNotifiedAuthority,
      notifiedAuthorityInstruction: s?.notifiedAuthorityInstruction,
      isDealerInvoiceFormM: s?.isDealerInvoiceFormM,
      FormMLicenseNumber: s?.FormMLicenseNumber,
      isDealerMaintainingFormN: s?.isDealerMaintainingFormN,
      isStocksUpdated: s?.isStocksUpdated,
      isStocksMaintainedGradeWise: s?.isStocksMaintainedGradeWise,
      dealerSourceAndInvoice: s?.dealerSourceAndInvoice,
      stocksRegisterCertified: s?.stocksRegisterCertified,
      encloseDetails: s?.encloseDetails,
    };
    const payload: Partial<FertilizerWholesaleInspectionReport> = {
      wholesaleFirmName: values.wholesaleFirmName,
      existingLicenseType: values.existingLicenseType,
      existingValidity: values.existingValidity,
      natureOfLicense: values.natureOfLicense,
      address: values.address,
      storageAddress: values.storageAddress,
      saleInspectionDetails: saleInspectionDetails as WholesaleInspectionReportData,
    };
    onNext(payload);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
                  {/* Firm Details Section */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Firm Details</Text>
          <OLMSInputField
            label="Firm Name"
            control={control as any}
            name="wholesaleFirmName"
            disabled={true}
            errorMessage={errors?.wholesaleFirmName?.message as string}
          />
          <OLMSInputField
            label="License Number"
            control={control as any}
            name="existingLicenseType"
            disabled={true}
            errorMessage={errors?.existingLicenseType?.message as string}
          />
          <OLMSInputField
            label="Validity"
            control={control as any}
            name="existingValidity"
            disabled={true}
            errorMessage={errors?.existingValidity?.message as string}
          />
          <OLMSInputField
            label="Nature of License"
            control={control as any}
            name="natureOfLicense"
            disabled={true}
            errorMessage={errors?.natureOfLicense?.message as string}
          />
      </View>

      {/* Address Section */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Address</Text>

          <OLMSAddressField
            control={control as any}
            namePrefix="address"
            isGeo={true}
            isDisable={true}
            editable={false}
          />
      </View>

      {/* Storage Address Section */}
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Address of Storage</Text>
        
          {storageAddressFields.length === 0 ? (
            <Text style={styles.noDataText}>No storage addresses available</Text>
          ) : (
            storageAddressFields.map((field, index) => (
              <View key={field.id} style={styles.storageAddressCard}>
                <Text style={styles.storageAddressTitle}>Address of Storage {index + 1}</Text>
                <View style={styles.inputContainer}>
                <OLMSAddressField
                  control={control as any}
                  namePrefix={`storageAddress.${index}`}
                  isGeo={true}
                  isDisable={true}
                  editable={false}
                />
                </View>
              </View>
            ))
          )}
        
      </View>

      {/* Inspection Questions Section */}
      <View style={styles.sectionContainer}>
          <OLMSYesNoNA
            control={control as any}
            name="saleInspectionDetails.isDisplayedLicenseCopy"
            question="1. Whether Dealer displayed License copy (Form A2)?"
            errorMessage={errors?.saleInspectionDetails?.isDisplayedLicenseCopy?.message as string}
          />

          <OLMSYesNoNA
            control={control as any}
            name="saleInspectionDetails.isGodownSuitableForFertilizers"
            question="2. Is the godown suitable for fertilisers storage?"
            errorMessage={errors?.saleInspectionDetails?.isGodownSuitableForFertilizers?.message as string}
          />

          <OLMSYesNoNA
            control={control as any}
            name="saleInspectionDetails.stockRegisterMaintainedDealer"
            question="3. Check stock registers maintained by the dealer?"
            errorMessage={errors?.saleInspectionDetails?.stockRegisterMaintainedDealer?.message as string}
          />

          <OLMSYesNoNA
            control={control as any}
            name="saleInspectionDetails.businessFetilizersLicenseWithValidity"
            question="4. Check all Form Os for which the dealer is carrying business of fertilizers are included in the License along with validity"
            errorMessage={errors?.saleInspectionDetails?.businessFetilizersLicenseWithValidity?.message as string}
          />

          {checkFormO === false && (
            <OLMSInputField
              label="If no, enclose details"
              control={control as any}
              name="saleInspectionDetails.encloseDetails"
              multiline
              numberOfLines={3}
              errorMessage={errors?.saleInspectionDetails?.encloseDetails?.message as string}
            />
          )}

          <OLMSYesNoNA
            control={control as any}
            name="saleInspectionDetails.businessFertilizersNotifiedAuthority"
            question="5. Is the dealer is carrying business of fertilizers out of Notified Authority jurisdiction?"
            errorMessage={errors?.saleInspectionDetails?.businessFertilizersNotifiedAuthority?.message as string}
          />

          <OLMSInputField
            label="Specify in detail, if any"
            control={control as any}
            name="saleInspectionDetails.notifiedAuthorityInstruction"
            multiline
            numberOfLines={3}
            errorMessage={errors?.saleInspectionDetails?.notifiedAuthorityInstruction?.message as string}
          />

          <OLMSYesNoNA
            control={control as any}
            name="saleInspectionDetails.isDealerInvoiceFormM"
            question="6. Is the dealer issuing invoice in Form M?"
            errorMessage={errors?.saleInspectionDetails?.isDealerInvoiceFormM?.message as string}
          />

          <OLMSYesNoNA
            control={control as any}
            name="saleInspectionDetails.FormMLicenseNumber"
            question="7. Is the Form M contains License Number?"
            errorMessage={errors?.saleInspectionDetails?.FormMLicenseNumber?.message as string}
          />

          <OLMSYesNoNA
            control={control as any}
            name="saleInspectionDetails.isDealerMaintainingFormN"
            question="8. Is the dealer maintaining Form N?"
            errorMessage={errors?.saleInspectionDetails?.isDealerMaintainingFormN?.message as string}
          />

          <OLMSYesNoNA
            control={control as any}
            name="saleInspectionDetails.isStocksUpdated"
            question="9. Are the stocks updated as on date?"
            errorMessage={errors?.saleInspectionDetails?.isStocksUpdated?.message as string}
          />

          <OLMSYesNoNA
            control={control as any}
            name="saleInspectionDetails.isStocksMaintainedGradeWise"
            question="10. Are the stocks are maintained grade wise, company wise in the Stock Register?"
            errorMessage={errors?.saleInspectionDetails?.isStocksMaintainedGradeWise?.message as string}
          />

          <OLMSYesNoNA
            control={control as any}
            name="saleInspectionDetails.dealerSourceAndInvoice"
            question="11. Is the dealer entering source and invoice number in Stock Register?"
            errorMessage={errors?.saleInspectionDetails?.dealerSourceAndInvoice?.message as string}
          />

          <OLMSYesNoNA
            control={control as any}
            name="saleInspectionDetails.stocksRegisterCertified"
            question="12. Did the Stock Register certified?"
            errorMessage={errors?.saleInspectionDetails?.stocksRegisterCertified?.message as string}
          />
        
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <OLMSButton
          title="Next"
          onPress={handleSubmit(submit)}
          buttonSizeStyle={styles.nextButton}
          disabled={!isValid}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.olms_primary_white,
    padding: 20,
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  inputContainer: {
    backgroundColor: theme.colors.olms_white_smoke,
    borderRadius: 8,
    padding: 16,
    borderWidth: 2,
    borderColor: theme.colors.olms_light_gray,
  },
  storageAddressCard: {
    backgroundColor: theme.colors.olms_primary_white,
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
  },
  storageAddressTitle: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  noDataText: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_medium_gray,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  footer: {
    marginTop: 32,
    marginBottom: 24,
    alignItems: 'flex-end',
  },
  nextButton: {
    width: 150,
    height: 48,
  },
});
