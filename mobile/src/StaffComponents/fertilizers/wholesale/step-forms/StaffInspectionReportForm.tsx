import React from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { theme } from '../../../../theme/core';
import { FertilizerWholesaleInspectionReport } from '../../../../../shared/interfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import OLMSButton from '../../../../shared/components/OLMSButton';

interface Props {
  onNext: () => void;
  onPrevious: () => void;
  type: 'wholesale';
}

export default function StaffInspectionReportForm({ onNext, onPrevious, type }: Props) {
  const handleSubmit = () => {
    // TODO: Implement form submission logic with OTP confirmation
    console.log('Submitting inspection report with OTP confirmation');
    onNext();
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        <Text style={styles.placeholderText}>
          Final Inspection Report Form will be implemented here
        </Text>
        <Text style={styles.description}>
          This step will contain the final inspection report form fields with OTP confirmation similar to the web component.
        </Text>
        <Text style={styles.typeText}>
          Type: {type}
        </Text>
      </View>

      <View style={styles.footer}>
        <OLMSButton
          title="Previous"
          onPress={onPrevious}
          buttonSizeStyle={styles.footerButton}
          buttonStyle={styles.previousButton}
        />
        <OLMSButton
          title="Submit with OTP"
          onPress={handleSubmit}
          buttonSizeStyle={styles.footerButton}
          buttonStyle={styles.submitButton}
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
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  placeholderText: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_medium_gray,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  typeText: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_success_green,
    fontWeight: '600',
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 32,
    paddingHorizontal: 20,
  },
  footerButton: {
    width: 140,
    height: 48,
  },
  previousButton: {
    backgroundColor: theme.colors.olms_primary_dark,
  },
  submitButton: {
    backgroundColor: theme.colors.olms_success_green,
  },
});
