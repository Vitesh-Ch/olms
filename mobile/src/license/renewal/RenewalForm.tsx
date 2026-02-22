import React, { useState } from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import OLMSLogoHeader from '../../shared/components/OLMSLogoHeader';

interface RenewalFormProps {
  renderStep: (step: number, handleNext: () => void, handlePrevious: () => void) => JSX.Element;
}

const RenewalForm: React.FC<RenewalFormProps> = ({ renderStep }) => {
  const [selectedNumber, setSelectedNumber] = useState<number>(1);

  const handleNext = () => {
    if (selectedNumber < 3) {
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

export default RenewalForm;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
});
