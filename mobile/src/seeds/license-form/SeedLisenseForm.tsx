import React, { useState } from 'react';
import { SafeAreaView, Text, View, Animated, StyleSheet } from 'react-native';
import OLMSLogoHeader from '../../shared/components/OLMSLogoHeader';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { theme } from '../../theme/core';

interface SeedLicenseFormProps {
  renderStep: (step: number, handleNext: () => void, handlePrevious: () => void) => JSX.Element;
}

const SeedLicenseForm: React.FC<SeedLicenseFormProps> = ({ renderStep }) => {
  const [selectedNumber, setSelectedNumber] = useState<number>(1);
  const [lineWidth] = useState(new Animated.Value(18));

  const handleNext = () => {
    if (selectedNumber < 7) {
      setSelectedNumber((prev) => prev + 1);
      Animated.timing(lineWidth, {
        toValue: (selectedNumber + 1) * 13,
        duration: 500,
        useNativeDriver: false,
      }).start();
    }
  };

  const handlePrevious = () => {
    if (selectedNumber > 1) {
      setSelectedNumber((prev) => prev - 1);
      Animated.timing(lineWidth, {
        toValue: (selectedNumber - 1) * 13,
        duration: 500,
        useNativeDriver: false,
      }).start();
    }
  };

  const animatedWidth = lineWidth.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <SafeAreaView style={styles.container}>
      <OLMSLogoHeader isGradient={true}>
        <View style={styles.numberContainer}>
          {[1, 2, 3, 4, 5, 6, 7].map((num) => (
            <View key={num} style={styles.shadowContainer}>
              {num < selectedNumber ? (
                <LinearGradient
                  colors={['#4BBA5C', '#008F83']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={styles.circle}>
                  <Ionicons name="checkmark" size={20} color="white" />
                </LinearGradient>
              ) : num === selectedNumber ? (
                <LinearGradient
                  colors={['#4BBA5C', '#008F83']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={styles.circle}>
                  <Text style={styles.numberText}>{num}</Text>
                </LinearGradient>
              ) : (
                <View style={styles.circle}>
                  <Text style={styles.numberText}>{num}</Text>
                </View>
              )}
            </View>
          ))}
        </View>

        <View style={styles.lineContainer}>
          <Animated.View
            style={[styles.animatedLine, { width: animatedWidth, backgroundColor: '#4BBA5C' }]}
          />
        </View>

        {renderStep(selectedNumber, handleNext, handlePrevious)}
      </OLMSLogoHeader>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  numberContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 10,
    paddingTop: 25,
    paddingLeft: 45,
    paddingRight: 45,
  },
  shadowContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 28,
    height: 28,
    borderRadius: 25,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4BBA5C',
    elevation: 20,
  },
  numberText: {
    fontSize: 16,
    color: '#E4E4E4',
    fontWeight: 'bold',
  },
  lineContainer: {
    height: 3,
    width: '100%',
    backgroundColor: '#E4E4E4',
    position: 'relative',
  },
  animatedLine: {
    height: '100%',
  },
  helpTextContainer: {
    marginLeft: 30,
    marginTop: 20,
  },
  helpText: {
    color: theme.colors.olms_success_green,
    fontWeight: 'bold',
    fontSize: theme.fontSizes.olms_medium,
  },
});

export default SeedLicenseForm;
