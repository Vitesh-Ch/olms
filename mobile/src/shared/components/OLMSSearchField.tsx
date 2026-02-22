import React, { useEffect, useRef } from 'react';
import { View, TextInput, StyleSheet, TextInputProps, Animated } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../../theme/core';

type OLMSSearchFieldProps = TextInputProps & {
  value: string;
  onChangeText: (text: string) => void;
  label?: string;
  autoFocus?: boolean;
};

const OLMSSearchField: React.FC<OLMSSearchFieldProps> = ({
  value,
  onChangeText,
  label = 'Search',
  autoFocus,
  ...props
}) => {
  const labelPosition = useRef(new Animated.Value(0)).current;
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  const handleFocus = () => {
    Animated.timing(labelPosition, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handleBlur = (value: string) => {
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
      outputRange: [12, 3],
    }),
    fontSize: labelPosition.interpolate({
      inputRange: [0, 1],
      outputRange: [16, 11],
    }),
    color: labelPosition.interpolate({
      inputRange: [0, 1],
      outputRange: ['#aaa', theme.colors.olms_light_gray_2],
    }),
  };
  return (
    <View style={styles.container}>
      <Animated.Text style={[styles.label, labelStyle]}>{label}</Animated.Text>
      <TextInput
        style={styles.input}
        ref={inputRef}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={theme.colors.olms_light_gray || '#999'}
        {...props}
        onFocus={handleFocus}
        onBlur={() => {
          handleBlur(value);
        }}
      />
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons
          name="magnify"
          size={24}
          color={theme.colors.olms_primary_black || '#333'}
          style={styles.icon}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    paddingHorizontal: 5,
    marginVertical: 10,
    height: 50,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: theme.colors.olms_primary_black,
    paddingLeft: 10,
    paddingTop: 15,
  },
  iconContainer: {
    padding: 5,
    borderRadius: 5,
    backgroundColor: theme.colors.olms_light_gray_2,
  },
  icon: {
    color: theme.colors.olms_primary_white,
  },
  label: {
    position: 'absolute',
    left: 15,
    backgroundColor: theme.colors.olms_white_smoke,
    color: theme.colors.olms_primary_black,
    fontFamily: theme.fonts.olms_regular,
  },
});

export default OLMSSearchField;
