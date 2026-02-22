import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useForm } from 'react-hook-form';
import OLMSButton from '../../../shared/components/OLMSButton';
import { theme } from '../../../theme/core';
import { Messages } from '../../../../shared/utilities/messages';
import { LeaveLicense } from '../../../../shared/interfaces/pesticides/amendment/manufacturing/updationOfPCBConsent.interface';
import { PesticidesLeaveLicenseApplcation } from '../../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface';
import { PesticidesManufacturingApplication } from '../../../../shared/interfaces/seeds/seedsTypes';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { Address } from '../../../../shared/interfaces/address/address.interface';




// Import the schema and interface created
interface Step {
  Application?: PesticidesManufacturingApplication;
  nextStep: (data: Partial<LeaveLicense>) => void;
  prevStep?: () => void;
}

const LeaveLicenseStep: React.FC<Step> = ({ Application, nextStep, prevStep }) => {

  const leaveOfLicense = Application?.formData?.manufacturingAddress || {} as Address;
  const formattedAddress = [
    leaveOfLicense.firmName,
    leaveOfLicense.doorNo,
    leaveOfLicense.vtc,
    leaveOfLicense.district,
    leaveOfLicense.state,
    leaveOfLicense.pinCode,
  ].filter(val => val && val.trim() !== '').join(', ');
  
  console.log("firm name : ",   leaveOfLicense.firmName)
   const { showLoading, hideLoading } = useLoadingSpinner();

  const {
    handleSubmit,
  } = useForm({
    mode: 'onChange',
  });


  
  const submitLoanLicense = (data: Partial<LeaveLicense>) => {
    console.log('Validated Data for Loan License:', data);
    nextStep(data);
  };

  return (
    <>
        <View style={styles.headingTextContainer}>
          <Text style={styles.headingText}>
            {Messages.DisplayMessages.ammendments.loanLicense.title}
          </Text>
        </View>
        {leaveOfLicense && (
          <Text>{formattedAddress}</Text>
        )}
       <View style={styles.buttonContainer}>
       
        <OLMSButton
          title={Messages.DisplayMessages.back}
          onPress={() => {
            if (prevStep) prevStep();
          }}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.prevButtonSize}
          buttonStyle={styles.preButtonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submitLoanLicense)}
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.nextButtonText}
        />
       
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  headingTextContainer: {
    flexDirection: 'row',
    marginBottom: 10,
    marginTop: 20,
  },
  headingText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 600,
    color: theme.colors.olms_dark_teal,
  },
  section: {
    marginVertical: 10,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginBottom: 5,
  },
  sectionData: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_light_gray,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  nextButtonSize: {
    width: 100,
  },
  prevButtonSize: {
    width: Platform.OS === 'android' ? 100 : 140,
    height: Platform.OS === 'android' ? 50 : 70,
    borderWidth: 1,
    borderColor: theme.colors.olms_success_green,
  },
  nextButtonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  preButtonText: {
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
    
  },
});

export default LeaveLicenseStep;
