import React, { useEffect, useRef, useState } from 'react';
import { View, TextInput, Animated, StyleSheet, Text, TextInputProps } from 'react-native';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import { theme } from '../../theme/core';
import { styles } from '../../theme/stylesheet';

type InputFieldProps<T extends FieldValues> = TextInputProps & {
  label?: string;
  onInput?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  inputValue?: string | number | Document | undefined | null;
  keyboardType?: string;
  errorMessage?: string | null;
  maxlength?: number;
  multiline?: boolean;
  name: Path<T>;
  control: Control<T>;
  editable?: boolean;
  secureTextEntry?: boolean;
};

const OLMSInputField = <T extends FieldValues>({
  label,
  placeholder,
  disabled,
  inputValue,
  keyboardType,
  maxlength,
  errorMessage,
  name,
  control,
  multiline,
  editable = true,
  secureTextEntry
}: InputFieldProps<T>) => {
  const [focused, setIsFocused] = useState(false);
  const labelPosition = useRef(new Animated.Value(inputValue ? 1 : 0)).current;

  const handleFocus = () => {
    setIsFocused(true);
    Animated.timing(labelPosition, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handleBlur = (value: string) => {
    setIsFocused(false);
    if (!value) {
      Animated.timing(labelPosition, {
        toValue: 0,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }
  };

  const labelStyle = {
    top: labelPosition.interpolate({
      inputRange: [0, 1],
      outputRange: multiline ? [20, 1] : [15, 3],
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
      <View style={[inputStyles.container, multiline && inputStyles.multilineContainer, editable ? null : {backgroundColor: theme.colors.olms_light_gray_3}]}>
        <Animated.Text style={[inputStyles.label, labelStyle,editable ? null : {backgroundColor: theme.colors.olms_light_gray_3}]}>{label}</Animated.Text>
        <Controller
          control={control}
          name={name}
          render={({ field: { onChange, onBlur, value } }) => {
            useEffect(() => {
              if (value) {
                labelPosition.setValue(1);
              } else if (!focused) {
                labelPosition.setValue(0);
              }
            }, [value]);

            return (
              <TextInput
                placeholder={placeholder}
                editable={!disabled && editable}
                keyboardType={keyboardType}
                multiline={multiline}
                scrollEnabled={multiline}
                style={[
                  inputStyles.inputField,
                  multiline && inputStyles.multilineInput,
                  {
                    borderColor: errorMessage
                      ? theme.colors.olms_error_red
                      : focused
                        ? theme.colors.olms_success_green
                        : theme.colors.olms_light_gray,
                  },
                ]}
                value={value ? String(value) : ''}
                maxLength={maxlength}
                onChangeText={onChange}
                onFocus={handleFocus}
                onBlur={() => {
                  handleBlur(value);
                  onBlur();
                }}
                secureTextEntry={secureTextEntry}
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
  multilineInput: {
    flex: 1,
    position: 'static',
    textAlignVertical: 'top',
    paddingTop: 30,
    paddingBottom: 10,
    paddingRight: 10,
    opacity: 1,
  },
  multilineContainer: {
    height: 150,
  },
});

export default OLMSInputField;
