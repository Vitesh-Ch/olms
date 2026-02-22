import React, { useState } from 'react';
import {
  SafeAreaView,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { InsecticideDealerInspectionReport } from '../../../../shared/interfaces/pesticides/reports/InsecticideDealerInspectionReport.interface';
import { insecticideDealerInspectionSchema } from '../../../../shared/validation/insepection-reports-schema';
import { Address } from '../../../../shared/interfaces/address/address.interface';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import OLMSYesNoNA from '../../../shared/components/OLMSYesNoNA';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSLogoHeader from '../../../shared/components/OLMSLogoHeader';
import { authStyles } from '../../../auth/auth.style';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import { theme } from '../../../theme/core';

const defaultAddress: Address = {
  doorNo: '',
  location: '',
  district: '',
  mmc: '',
  subDivision: '',
  vtc: '',
  pinCode: '',
  state: '',
  coordinates: '',
};

const InsecticideDealerInspection = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const defaultValues: Partial<InsecticideDealerInspectionReport> = {
    dateOfInspection: new Date(),
    nameOfDealer: '',
    sellingLicenseNo: '',
    address: {
      sellingPoint: defaultAddress,
      storagePoint: defaultAddress,
    },
    saleAndStockPremisesSame: undefined,
    stockPositionAtInspection: '',
    groundBalanceTallying: '',
    stockRegisterMaintained: undefined,
    stockRegisterDetails: '',
    licenseNoMentionedOnInvoices: undefined,
    purchasingFromApprovedSources: undefined,
    priceListExhibited: undefined,
    billsWithBatchAndTradeName: undefined,
    stocksStoredAsPerAct: undefined,
    expiredStocksSegregated: undefined,
    expiredPesticideRegisterMaintained: undefined,
    reportsSentRegularly: undefined,
    formXSubmitted: undefined,
    educationalQualificationComplied: undefined,
    samplesDrawnDetails: '',
    remarks: '',
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<InsecticideDealerInspectionReport>({
    resolver: zodResolver(insecticideDealerInspectionSchema),
    mode: 'onChange',
    defaultValues,
  });

  const stockRegisterMaintained = watch('stockRegisterMaintained');
  const expiredStocksSegregated = watch('expiredStocksSegregated');

  const onSubmit = async (data: InsecticideDealerInspectionReport) => {
    try {
      setIsSubmitting(true);

      
      console.log('========================================');
      console.log('Insecticide Dealer Inspection Report Data:');
      console.log('========================================');
      console.log(JSON.stringify(data, null, 2));
      console.log('========================================');

      Alert.alert('Success', 'Form data saved and printed to console', [
        {
          text: 'OK',
          onPress: () => {
            
          },
        },
      ]);
    } catch (error) {
      console.error('Error saving inspection:', error);
      Alert.alert('Error', 'Failed to save inspection report');
    } finally {
      setIsSubmitting(false);
    }
  };

  const onErrors = (errors: unknown) => {
    console.log('Form errors:', errors);
  };

  const handleBack = () => {
    
  };

  return (
    <SafeAreaView>
      <OLMSLogoHeader isGradient={true}>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={true}>
          <View style={styles.formContainer}>
            <View style={styles.textView}>
              <View style={styles.header}>
                <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                  <MaterialCommunityIcons
                    name="arrow-left"
                    size={24}
                    color={theme.colors.olms_primary_dark_cyan}
                  />
                </TouchableOpacity>
                <Text style={styles.mainHeader}>Insecticide Dealer Inspection Report</Text>
              </View>

              <View style={styles.addressBox}>
                <Text style={styles.fieldsheader}>
                  1. Date of the Inspection
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSDatePicker
                  control={control}
                  name="dateOfInspection"
                  label="Date of Inspection"
                  errorMessage={errors.dateOfInspection?.message}
                />

                <Text style={styles.fieldsheader}>
                  2. Name of the Dealer
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSInputField
                  control={control}
                  label="Name of the Dealer"
                  name="nameOfDealer"
                  errorMessage={errors.nameOfDealer?.message}
                />

                <Text style={styles.fieldsheader}>
                  3. Licence Number
                  <Text style={styles.required}> *</Text>
                </Text>
                <Text style={styles.subFieldsheader}>Selling License No.</Text>
                <OLMSInputField
                  control={control}
                  label="Selling License No."
                  name="sellingLicenseNo"
                  errorMessage={errors.sellingLicenseNo?.message}
                />

                <Text style={styles.fieldsheader}>
                  4. Address
                  <Text style={styles.required}> *</Text>
                </Text>
                <Text style={styles.subFieldsheader}>a) Selling Point</Text>
                <OLMSAddressField control={control} namePrefix="address.sellingPoint" />

                <Text style={styles.subFieldsheader}>b) Storage Point</Text>
                <OLMSAddressField control={control} namePrefix="address.storagePoint" />

                <Text style={styles.fieldsheader}>
                  5. Whether sale and stock premises are the same as mentioned in the license.
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="saleAndStockPremisesSame"
                  question=""
                  errorMessage={errors.saleAndStockPremisesSame?.message}
                  hideNotApplicable={true}
                />

                <Text style={styles.fieldsheader}>
                  6. Stock position at the time of Inspection
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSInputField
                  control={control}
                  label="Stock position at the time of Inspection"
                  name="stockPositionAtInspection"
                  multiline={true}
                  errorMessage={errors.stockPositionAtInspection?.message}
                />

                <Text style={styles.fieldsheader}>
                  7. Whether ground balance of stocks are tallying with reference to the Stock
                  Register, or discrepancy if any
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSInputField
                  control={control}
                  label="Ground balance details"
                  name="groundBalanceTallying"
                  multiline={true}
                  errorMessage={errors.groundBalanceTallying?.message}
                />

                <Text style={styles.fieldsheader}>
                  8. Whether Stock Register in Appendix B, Purchase and Sales Invoices are
                  maintained, If not, give details.
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="stockRegisterMaintained"
                  question=""
                  errorMessage={errors.stockRegisterMaintained?.message}
                  hideNotApplicable={true}
                />
                {stockRegisterMaintained === false && (
                  <OLMSInputField
                    control={control}
                    label="Details (if not maintained)"
                    name="stockRegisterDetails"
                    multiline={true}
                    errorMessage={errors.stockRegisterDetails?.message}
                  />
                )}

                <Text style={styles.fieldsheader}>
                  9. Whether licence No. (Selling) is mentioned on sales invoices.
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="licenseNoMentionedOnInvoices"
                  question=""
                  errorMessage={errors.licenseNoMentionedOnInvoices?.message}
                  hideNotApplicable={true}
                />

                <Text style={styles.fieldsheader}>
                  10. Whether the dealer is purchasing the stocks from approved and authorized
                  sources or not (verify the purchase invoice)
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="purchasingFromApprovedSources"
                  question=""
                  errorMessage={errors.purchasingFromApprovedSources?.message}
                  hideNotApplicable={true}
                />

                <Text style={styles.fieldsheader}>
                  11. Whether the dealer has exhibited price list as per the E.C. Act.
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="priceListExhibited"
                  question=""
                  errorMessage={errors.priceListExhibited?.message}
                  hideNotApplicable={true}
                />

                <Text style={styles.fieldsheader}>
                  12. Whether the bills are being issued to the consumers duly mentioning the batch
                  Nos. and trade name of the insecticide.
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="billsWithBatchAndTradeName"
                  question=""
                  errorMessage={errors.billsWithBatchAndTradeName?.message}
                  hideNotApplicable={true}
                />

                <Text style={styles.fieldsheader}>
                  13. Whether the stocks are stored according to the provisions of the Act and
                  rules.
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="stocksStoredAsPerAct"
                  question=""
                  errorMessage={errors.stocksStoredAsPerAct?.message}
                  hideNotApplicable={true}
                />

                <Text style={styles.fieldsheader}>
                  14. Whether expired Stocks are segregated or not. If so, register of date expired
                  pesticide in Appendix A maintained or not.
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="expiredStocksSegregated"
                  question=""
                  errorMessage={errors.expiredStocksSegregated?.message}
                  hideNotApplicable={true}
                />
                {expiredStocksSegregated === true && (
                  <OLMSYesNoNA
                    control={control}
                    name="expiredPesticideRegisterMaintained"
                    question="Register of date expired pesticide in Appendix A maintained or not"
                    errorMessage={errors.expiredPesticideRegisterMaintained?.message}
                    hideNotApplicable={true}
                  />
                )}

                <Text style={styles.fieldsheader}>
                  15. Whether sending reports regularly to the Licensing Officer or not.
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="reportsSentRegularly"
                  question=""
                  errorMessage={errors.reportsSentRegularly?.message}
                  hideNotApplicable={true}
                />

                <Text style={styles.fieldsheader}>
                  16. Whether Licensee is submitting self certificate in Form.X every year or not.
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="formXSubmitted"
                  question=""
                  errorMessage={errors.formXSubmitted?.message}
                  hideNotApplicable={true}
                />

                <Text style={styles.fieldsheader}>
                  17. Whether licensee complied the requisite educational qualification (or) not.
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSYesNoNA
                  control={control}
                  name="educationalQualificationComplied"
                  question=""
                  errorMessage={errors.educationalQualificationComplied?.message}
                  hideNotApplicable={true}
                />

                <Text style={styles.fieldsheader}>
                  18. Details of Samples drawn
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSInputField
                  control={control}
                  label="Details of Samples drawn"
                  name="samplesDrawnDetails"
                  multiline={true}
                  errorMessage={errors.samplesDrawnDetails?.message}
                />

                <Text style={styles.fieldsheader}>
                  19. Remarks
                  <Text style={styles.required}> *</Text>
                </Text>
                <OLMSInputField
                  control={control}
                  label="Remarks"
                  name="remarks"
                  multiline={true}
                  errorMessage={errors.remarks?.message}
                />

                <View style={styles.submitContainer}>
                  <OLMSButton
                    title="Save"
                    onPress={handleSubmit(onSubmit, onErrors)}
                    buttonStyle={authStyles.buttonText}
                    buttonSizeStyle={authStyles.buttonStyle}
                    disabled={isSubmitting}
                  />
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </OLMSLogoHeader>
    </SafeAreaView>
  );
};

export default InsecticideDealerInspection;

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
  },
  required: { color: theme.colors.olms_error_red },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 10,
  },
  backButton: {
    marginRight: 10,
    padding: 4,
  },
  textView: {
    flexDirection: 'column',
  },
  mainHeader: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    flex: 1,
    textAlign: 'left',
  },
  fieldsheader: {
    fontSize: theme.fontSizes.olms_medium,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
    marginTop: 15,
    marginBottom: 5,
  },
  subFieldsheader: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: '600',
    color: theme.colors.olms_primary_black,
    marginTop: 10,
    marginBottom: 5,
  },
  addressBox: {
    marginTop: 10,
    backgroundColor: theme.colors.olms_primary_white,
    padding: 15,
    borderColor: theme.colors.olms_light_gray_2,
    borderWidth: 1,
    borderRadius: 5,
  },
  submitContainer: {
    marginTop: 30,
    marginBottom: 50,
    alignItems: 'center',
  },
});
