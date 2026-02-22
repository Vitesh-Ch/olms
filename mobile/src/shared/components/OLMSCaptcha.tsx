import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import GoogleRecaptcha, {
  GoogleRecaptchaRefAttributes,
  GoogleRecaptchaSize
} from 'react-native-google-recaptcha';

type RecaptchaV2CheckboxProps = {
  siteKey: string;
  baseUrl: string;
  onVerify: (token: string) => void;
  shouldOpen: boolean;
  style?: any;
  onClose?: () => void;
};

const RecaptchaV2Checkbox: React.FC<RecaptchaV2CheckboxProps> = ({
  siteKey,
  baseUrl,
  onVerify,
  shouldOpen,
  style,
  onClose
}) => {
  const recaptchaRef = useRef<GoogleRecaptchaRefAttributes>(null);

  useEffect(() => {
    if (shouldOpen) {
      recaptchaRef.current?.open();
    }
  }, [shouldOpen]);

  return (
    <View style={[styles.container, style]}>
      <View style={{ width: '100%',height: '100%',backgroundColor:'red' }}>
        <GoogleRecaptcha
          ref={recaptchaRef}
          siteKey={siteKey}
          baseUrl={baseUrl}
          onVerify={(token) => {
            if (token) {
              onVerify(token);
            } else {
              console.warn('reCAPTCHA token is undefined');
            }
            onClose?.();  
          }}
          onError={(err) => {
            console.warn('reCAPTCHA error:', err);
            onClose?.(); 
          }}
          size = {GoogleRecaptchaSize.NORMAL}
        />
      </View>
    </View>
  );
}  

const styles = StyleSheet.create({
  container: {
  },
});

export default RecaptchaV2Checkbox;
