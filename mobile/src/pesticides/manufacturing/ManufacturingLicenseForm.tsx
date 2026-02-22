import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView, Text, View, Animated, StyleSheet, Dimensions } from 'react-native';
import OLMSLogoHeader from '../../shared/components/OLMSLogoHeader';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');
const CIRCLE_SIZE = 28;
const CONTAINER_PADDING = 20;

interface PesticidesProps {
  stepCount: number;
  renderStep: (step: number, handleNext: () => void, handlePrevious: () => void) => JSX.Element;
}

const PesticidesLicense: React.FC<PesticidesProps> = ({ stepCount, renderStep }) => {
  const [selectedNumber, setSelectedNumber] = useState<number>(1);
  const [progress] = useState(new Animated.Value(5));


  // Reset step to 1 when screen comes into focus (handles navigation back from other screens)
  useFocusEffect(
    useCallback(() => {
      setSelectedNumber(1);
      progress.setValue(5);
    }, [])
  );


  const AVAILABLE_WIDTH = width - CONTAINER_PADDING * 2;
  const STEP_GAP =
    stepCount > 1 ? (AVAILABLE_WIDTH - CIRCLE_SIZE * stepCount) / (stepCount - 1) : 0;

  const handleNext = () => {
    if (selectedNumber < stepCount) {
      setSelectedNumber((prev) => prev + 1);
      Animated.timing(progress, {
        toValue: (selectedNumber * 100) / (stepCount - 1),
        duration: 500,
        useNativeDriver: false,
      }).start();
    }
  };

  const handlePrevious = () => {
    if (selectedNumber > 1) {
      setSelectedNumber((prev) => prev - 1);
      Animated.timing(progress, {
        toValue: ((selectedNumber - 2) * 100) / (stepCount - 1),
        duration: 500,
        useNativeDriver: false,
      }).start();
    }
  };

  const animatedWidth = progress.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <SafeAreaView style={styles.container}>
      <OLMSLogoHeader isGradient={true}>
        <View style={styles.numberContainer}>
          {Array.from({ length: stepCount }, (_, i) => i + 1).map((num) => (
            <View
              key={num}
              style={[styles.shadowContainer, { marginRight: num !== stepCount ? STEP_GAP : 0 }]}>
              {num < selectedNumber ? (
                <LinearGradient colors={['#4BBA5C', '#008F83']} style={styles.circle}>
                  <Ionicons name="checkmark" size={20} color="white" />
                </LinearGradient>
              ) : num === selectedNumber ? (
                <LinearGradient colors={['#4BBA5C', '#008F83']} style={styles.circle}>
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
          <Animated.View style={[styles.animatedLine, { width: animatedWidth }]} />
        </View>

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
  numberContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    paddingHorizontal: CONTAINER_PADDING,
    paddingTop: 25,
    marginBottom: 10,
  },
  shadowContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4BBA5C',
    elevation: 5,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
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
    backgroundColor: '#4BBA5C',
  },
});

export default PesticidesLicense;
