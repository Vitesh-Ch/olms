import React, { useEffect, useRef, useState } from 'react';
import { View, TextInput, Animated, StyleSheet, Text } from 'react-native';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import { theme } from '../../theme/core';
import { styles } from '../../theme/stylesheet';
import { maskAadhaar } from '../../../shared/utilities/crypto/aadhaarCryptoUtils';

type AadhaarInputFieldProps<T extends FieldValues> = {
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  errorMessage?: string | null;
  name: Path<T>;
  control: Control<T>;
  editable?: boolean;
};

const AadhaarInputField = <T extends FieldValues>({
  label = 'Enter Aadhaar Number',
  placeholder,
  disabled,
  errorMessage,
  name,
  control,
  editable = true,
}: AadhaarInputFieldProps<T>) => {
  const [focused, setIsFocused] = useState(false);
  const [displayValue, setDisplayValue] = useState('');
  const labelPosition = useRef(new Animated.Value(0)).current;

  // Sync label position and display value with form value
  useEffect(() => {
    // Initialize or update label position based on form value
    Animated.timing(labelPosition, {
      toValue: displayValue ? 1 : 0,
      duration: 0, // Instant transition on mount or value change
      useNativeDriver: false,
    }).start();
  }, [displayValue]);

  const handleFocus = () => {
    setIsFocused(true);
    Animated.timing(labelPosition, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handleBlur = (value: string, onChange: (value: string) => void) => {
    setIsFocused(false);
    if (!value) {
      Animated.timing(labelPosition, {
        toValue: 0,
        duration: 200,
        useNativeDriver: false,
      }).start();
      setDisplayValue('');
    } else {
      setDisplayValue(maskAadhaar(value)); // Mask on blur
    }
  };

  const handleChange = (text: string, onChange: (value: string) => void) => {
    // Clean input by removing non-digits
    const cleanText = text.replace(/\D/g, '').slice(0, 12);
    setDisplayValue(cleanText);
    onChange(cleanText); // Update form value with unmasked text
  };

  const labelStyle = {
    top: labelPosition.interpolate({
      inputRange: [0, 1],
      outputRange: [15, 3],
    }),
    fontSize: labelPosition.interpolate({
      inputRange: [0, 1],
      outputRange: [14, 11],
    }),
    color: labelPosition.interpolate({
      inputRange: [0, 1],
      outputRange: ['#aaa', theme.colors.olms_light_gray_2],
    }),
  };

  return (
    <>
      <View
        style={[
          inputStyles.container,
          editable ? null : { backgroundColor: theme.colors.olms_light_gray_3 },
        ]}
      >
        <Animated.Text
          style={[
            inputStyles.label,
            labelStyle,
            editable ? null : { backgroundColor: theme.colors.olms_light_gray_3 },
          ]}
        >
          {label}
        </Animated.Text>
        <Controller
          control={control}
          name={name}
          render={({ field: { onChange, onBlur, value } }) => {
            // Sync displayValue with form value on mount or value change
            useEffect(() => {
              setDisplayValue(value ? (focused ? value : maskAadhaar(value)) : '');
            }, [value, focused]);

            return (
              <TextInput
                placeholder={placeholder}
                editable={!disabled && editable}
                keyboardType="numeric"
                style={[
                  inputStyles.inputField,
                  {
                    borderColor: errorMessage
                      ? theme.colors.olms_error_red
                      : focused
                        ? theme.colors.olms_success_green
                        : theme.colors.olms_light_gray,
                  },
                ]}
                value={focused ? value || '' : maskAadhaar(value || '')}
                maxLength={12}
                onChangeText={(text) => handleChange(text, onChange)}
                onFocus={handleFocus}
                onBlur={() => {
                  handleBlur(value || '', onChange);
                  onBlur();
                }}
              />
            );
          }}
        />
      </View>
      {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
    </>
  );
};

const inputStyles = StyleSheet.create({
  container: {
    position: 'relative',
    backgroundColor: theme.colors.olms_primary_white,
    height: 50,
    borderRadius: 8,
    marginVertical: 5,
  },
  label: {
    position: 'absolute',
    left: 10,
    backgroundColor: theme.colors.olms_primary_white,
    color: 'black',
    width: '95%',
  },
  inputField: {
    height: 50,
    borderWidth: 1.5,
    borderRadius: 8,
    paddingLeft: 12,
    paddingTop: 15,
    fontSize: 16,
    color: 'black',
  },
});

export default AadhaarInputField;