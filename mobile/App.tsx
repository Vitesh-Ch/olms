import React, { useEffect } from 'react';
import { LogBox } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { Route } from './src/routes/Route';
import { AuthProvider } from './src/composable/auth';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { LoadingSpinnerProvider } from './src/shared/components/OLMSLoading';
import Toast, { BaseToast, BaseToastProps, ErrorToast } from 'react-native-toast-message';
import { theme } from './src/theme/core';

function App(): React.JSX.Element {
  useEffect(() => {
    LogBox.ignoreAllLogs();
    ReactNativeBlobUtil.config({
      trusty: true,
      timeout: 10000,
    });
  }, []);

  const toastConfig = {
    success: (props: BaseToastProps) => (
      <BaseToast
        {...props}
        style={{
          backgroundColor: theme.colors.olms_success_green,
          borderLeftColor: theme.colors.olms_success_green,
          zIndex: 100,
        }}
        text1Style={{
          fontSize: 17,
          color: theme.colors.olms_primary_white,
        }}
        text2Style={{
          fontSize: 14,
          color: theme.colors.olms_primary_white,
          fontWeight: 'bold',
        }}
        contentContainerStyle={{ paddingHorizontal: 15 }}
      />
    ),
    error: (props: BaseToastProps) => (
      <ErrorToast
        {...props}
        style={{
          backgroundColor: theme.colors.olms_error_red,
          borderLeftColor: theme.colors.olms_error_red,
        }}
        text1Style={{
          fontSize: 17,
          color: theme.colors.olms_primary_white,
        }}
        text2Style={{
          fontSize: 14,
          color: theme.colors.olms_primary_white,
          fontWeight: 'bold',
        }}
      />
    ),
  };

  return (
    <AuthProvider>
      <LoadingSpinnerProvider>
        <NavigationContainer>
          <Route />
          <Toast config={toastConfig} />
        </NavigationContainer>
      </LoadingSpinnerProvider>
    </AuthProvider>
  );
}

export default App;
