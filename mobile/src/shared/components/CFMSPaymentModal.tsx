import React, { useState } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Platform,
  ActivityIndicator,
  Alert,
  View,
  Linking,
} from 'react-native';
import { WebView } from 'react-native-webview';
import ShowModal from '../../shared/components/ShowModal';

interface CFMSPaymentModalProps {
  visible: boolean;
  onClose: () => void;
  htmlContent: string;
  onPaymentSuccess?: () => void;
}

const CFMSPaymentModal: React.FC<CFMSPaymentModalProps> = ({ visible, onClose, htmlContent, onPaymentSuccess }) => {
  const [loading, setLoading] = useState(true);
  // const handleClose = () => {
  //   Alert.alert('Exit Payment', 'Are you sure you want to close the payment screen?', [
  //     { text: 'Cancel', style: 'cancel' },
  //     { 
  //       text: 'Close', 
  //       onPress: () => {
  //         // If payment success callback exists, call it when user manually closes
  //         if (onPaymentSuccess) {
  //           onPaymentSuccess();
  //         }
  //         onClose();
  //       }
  //     },
  //   ]);
  // };

  return (
    <ShowModal visible={visible} onClose={onClose} customStle={styles.modalContainer}>
      <View style={styles.webViewContainer}>
        <WebView
          originWhitelist={['*']}
          source={{ html: htmlContent }}
          javaScriptEnabled
          domStorageEnabled
          onLoadEnd={() => setLoading(false)}
          onNavigationStateChange={(navState) => {
            const url = navState.url;
            // Check for payment success indicators in the URL
            if (url && (url.includes('payment-success') || url.includes('success') || url.includes('payment-response'))) {
              if (onPaymentSuccess) {
                onPaymentSuccess();
              }
            }
          }}
          onError={(e) => {
            console.error('WebView error:', e.nativeEvent);
            setLoading(false);
            Alert.alert('Error', 'Failed to load payment page. Please try again.');
          }}
          onShouldStartLoadWithRequest={(event) => {
            const url = event.url;

            // Check for payment success indicators in the URL
            if (url.includes('payment-success') || url.includes('success') || url.includes('payment-response')) {
              if (onPaymentSuccess) {
                onPaymentSuccess();
              }
              return false;
            }

            if (url.endsWith('.pdf') || url.endsWith('.xlsx') || url.includes('download')) {
              if (Platform.OS === 'android' || Platform.OS === 'ios') {
                Linking.openURL(url);
                return false;
              }
            }
            return true;
          }}
          style={styles.webView}
        />
        {loading && <ActivityIndicator size="large" color="#000" style={styles.loadingIndicator} />}
      </View>

      <TouchableOpacity
        onPress={()=>onClose()}
        style={styles.closeButton}
        accessibilityLabel="Close payment modal"
        accessibilityRole="button">
        <Text style={styles.closeText}>X</Text>
      </TouchableOpacity>
    </ShowModal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    padding: 0,
    width: '100%',
  },
  webViewContainer: {
    flex: 1,
  },
  webView: { flex: 1,
    width: '100%'},
  loadingIndicator: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -20,
    marginTop: -20,
    zIndex: 2,
  },
  closeButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 10,
    right: 20,
    backgroundColor: 'red',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 5,
    zIndex: 3,
  },
  closeText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default CFMSPaymentModal;

