import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Dimensions } from 'react-native';

interface LoadingContextType {
  showLoading: () => void;
  hideLoading: () => void;
}

const LoadingSpinnerContext = createContext<LoadingContextType | undefined>(undefined);

export const LoadingSpinnerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);

  const showLoading = () => setIsLoading(true);
  const hideLoading = () => setIsLoading(false);

  return (
    <LoadingSpinnerContext.Provider value={{ showLoading, hideLoading }}>
      <View style={{ flex: 1 }}>
        {children}

        {isLoading && (
          <View style={styles.overlay}>
            <ActivityIndicator size="large" color="#ffffff" />
          </View>
        )}
      </View>
    </LoadingSpinnerContext.Provider>
  );
};

export const useLoadingSpinner = (): LoadingContextType => {
  const context = useContext(LoadingSpinnerContext);
  if (!context) {
    throw new Error('useLoadingSpinner must be used within a LoadingSpinnerProvider');
  }
  return context;
};

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width,
    height,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
});
