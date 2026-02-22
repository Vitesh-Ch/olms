import React, { useState } from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import OLMSLogoHeader from '../../shared/components/OLMSLogoHeader';

interface ReportProps {
  stepCount: number;
  renderStep: (step: number, handleNext: () => void, handlePrevious: () => void) => JSX.Element;
}

const ReportForm: React.FC<ReportProps> = ({ stepCount, renderStep }) => {
  const [selectedNumber, setSelectedNumber] = useState<number>(1);

  const handleNext = () => {
    if (selectedNumber < stepCount) {
      setSelectedNumber((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (selectedNumber > 1) {
      setSelectedNumber((prev) => prev - 1);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <OLMSLogoHeader isGradient={true}>
        {renderStep(selectedNumber, handleNext, handlePrevious)}
      </OLMSLogoHeader>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
});

export default ReportForm;