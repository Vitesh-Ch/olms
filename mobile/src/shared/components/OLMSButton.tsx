import React from 'react';
import { TouchableOpacity, Text, View, TextStyle, ViewStyle, Platform } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { theme } from '../../theme/core';
import { styles } from '../../theme/stylesheet';

interface GradientButtonProps {
  title: string;
  onPress: () => void;
  buttonStyle?: TextStyle;
  buttonSizeStyle?: ViewStyle;
  disabled?: boolean;
  leftIcon?: string;
  rightIcon?: string;
  linearColors?: string[];
  isPrev?: boolean;
  variant?: 'default' | 'remove';
}

const OLMSButton: React.FC<GradientButtonProps> = ({
  title,
  onPress,
  buttonStyle,
  buttonSizeStyle,
  disabled,
  leftIcon,
  rightIcon,
  linearColors,
  isPrev,
  variant = 'default',
}) => {
  const isRemove = variant === 'remove';
  return (
    <View style={styles.buttonContainer}>
      <TouchableOpacity onPress={onPress} disabled={disabled}>
        {isRemove ? (
          <View
            style={{
              ...styles.gradientBackground,
              ...buttonSizeStyle,
              backgroundColor: disabled ? 'gray' : 'red',
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: 8,
            }}>
            <Text
              style={[
                buttonStyle,
                {
                  color: 'white',
                  fontFamily: 'Poppins',
                  fontSize: 14,
                  textAlign: 'center',
                },
              ]}>
              {title}
            </Text>
          </View>
        ) : (
          <LinearGradient
            style={{
              ...styles.gradientBackground,
              ...buttonSizeStyle,
            }}
            colors={
              disabled
                ? [theme.colors.olms_disabled_green, theme.colors.olms_disabled_green]
                : linearColors || [
                    theme.colors.olms_primary_dark_cyan,
                    theme.colors.olms_primary_dark_cyan,
                    theme.colors.olms_success_green,
                  ]
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
              {leftIcon && (
                <Ionicons
                  name={leftIcon}
                  size={20}
                  color={disabled ? 'gray' : '#4BBA5C'}
                  style={{ marginRight: 5, marginBottom: Platform.OS === 'android' ? 0 : 20 }}
                />
              )}
              <Text
                style={[
                  buttonStyle,
                  {
                    color: disabled ? 'black' : isPrev ? '#4BBA5C' : '#fff',
                    fontFamily: 'Poppins',
                    fontSize: 14,
                    textAlign: 'center',
                    letterSpacing: 0,
                    opacity: 1,
                  },
                ]}>
                {title}
              </Text>
              {rightIcon && (
                <Ionicons
                  name={rightIcon}
                  size={20}
                  color={disabled ? 'gray' : isPrev ? '#4BBA5C' : '#fff'}
                  style={{
                    marginLeft: 10,
                    marginBottom: Platform.OS === 'android' ? 0 : 20,
                  }}
                />
              )}
            </View>
          </LinearGradient>
        )}
      </TouchableOpacity>
    </View>
  );
};

export default OLMSButton;
