import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { theme } from '../../theme/core';

interface GradientButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  customStyle?: ViewStyle;
  customText?: TextStyle;
}

const OLMSButtonField: React.FC<GradientButtonProps> = ({
  title,
  onPress,
  disabled,
  customStyle,
  customText,
}) => {
  return (
    <TouchableOpacity onPress={onPress} disabled={disabled}>
      <View
        style={{
          ...styles.buttonContainer,
          ...{
            borderColor: disabled
              ? theme.colors.olms_light_gray_2
              : theme.colors.olms_success_green,
          },
          ...customStyle,
        }}>
        <Text
          style={{
            ...styles.buttonText,
            ...{
              color: disabled ? theme.colors.olms_light_gray_2 : theme.colors.olms_success_green,
            },
            ...customText,
          }}>
          {title}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default OLMSButtonField;

const styles = StyleSheet.create({
  buttonContainer: {
    borderWidth: 1.5,
    paddingHorizontal: 20,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
    width: 'auto',
    height: 45,
  },
  buttonText: {
    fontFamily: 'Poppins',
    fontSize: theme.fontSizes.olms_medium,
    textAlign: 'center',
    letterSpacing: 0,
    opacity: 1,
  },
});
