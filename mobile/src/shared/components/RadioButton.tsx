import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Image,
  Dimensions,
  PixelRatio,
  Platform,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

interface ReCaptchaLikeCheckboxProps {
  label: string;
  checked: boolean;
  onPress: () => void;
  checkboxScale?: number;
  recaptchaLogoSource?: any;
  isValid?: boolean;
  disabled?: boolean;
}

const screenWidth = Dimensions.get('window').width;
const scaleFont = (size: number) =>
  Math.round(PixelRatio.roundToNearestPixel(size * PixelRatio.getFontScale()));
const scaleSize = (size: number) => Math.round(PixelRatio.roundToNearestPixel(size));

const ReCaptchaLikeCheckbox: React.FC<ReCaptchaLikeCheckboxProps> = ({
  label,
  checked,
  onPress,
  checkboxScale = 1.0,
  recaptchaLogoSource,
  isValid = true,
  disabled = false,
}) => {
  return (
    <View style={[styles.mainWidgetContainer, { minWidth: screenWidth * 0.8 }]}>
      <View style={styles.touchableArea}>
        <View style={styles.contentRow}>
          <View style={styles.leftSection}>
            <TouchableOpacity
              onPress={disabled ? undefined : onPress}
              activeOpacity={0.8}
              style={styles.checkboxWrapper}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <MaterialIcons
                name={checked ? 'check-box' : 'check-box-outline-blank'}
                size={24 * checkboxScale}
                color={disabled ? '#ccc' : '#007BFF'}
              />
            </TouchableOpacity>

            <Text
              style={[styles.label, disabled && { color: '#aaa' }]}
              numberOfLines={2}
              onPress={disabled ? undefined : onPress}
            >
              {label}
            </Text>
          </View>

          <View style={styles.rightSection}>
            {recaptchaLogoSource && (
              <Image
                source={recaptchaLogoSource}
                style={{
                  width: scaleSize(30),
                  height: scaleSize(30),
                  marginBottom: scaleSize(2),
                }}
                resizeMode="contain"
              />
            )}
            <Text style={styles.recaptchaText}>reCAPTCHA</Text>
            <Text style={styles.privacyTermsText}>Privacy - Terms</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  mainWidgetContainer: {
    backgroundColor: '#F5F5F5',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginVertical: 10,
    alignSelf: 'center',
  },
  touchableArea: {
    padding: 10,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    flex: 1,
  },
  checkboxWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    minWidth: 44,
    minHeight: 50,
  },
  label: {
    fontSize: scaleFont(16),
    color: '#333',
    flexShrink: 1,
    flex: 1,
  },
  rightSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 15,
  },
  recaptchaText: {
    fontSize: scaleFont(10),
    color: '#888',
    lineHeight: scaleFont(12),
  },
  privacyTermsText: {
    fontSize: scaleFont(10),
    color: '#888',
    lineHeight: scaleFont(12),
  },
});

export default ReCaptchaLikeCheckbox;
