import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Animated, Text } from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import { theme } from '../../theme/core';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Control, Controller, FieldValues, Path } from 'react-hook-form';
import { styles } from '../../theme/stylesheet';
import { scaleFont } from '../utilities/font';

type DropdownItemProps = {
  label: string;
  value: string;
};

type OLMSSelectFieldProps<T extends FieldValues> = {
  label: string;
  placeholder?: string;
  data: DropdownItemProps[];
  name: Path<T>;
  control: Control<T>;
  errorMessage?: string | null;
  onSelect?: (value: string) => void;
  isDisabled?: boolean;
  editable?: boolean;
  openOnSignal?: boolean;
};

const OLMSSelectField = <T extends FieldValues>({
  label,
  placeholder,
  data,
  name,
  control,
  errorMessage,
  onSelect,
  isDisabled = false,
  editable = true,
  openOnSignal = false,
}: OLMSSelectFieldProps<T>) => {
  const [isOpen, setIsOpen] = useState(false);
  const labelPosition = useRef(new Animated.Value(0)).current;

  useEffect(()=>{
    if(openOnSignal){
    setIsOpen(true);
    }
  },[openOnSignal])
  return (
    <View style={[dropdownStyles.dropdownWrapper, { zIndex: isOpen ? 1000 : 1 }]}>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, value } }) => {
          // Sync label animation when value exists
          useEffect(() => {
            Animated.timing(labelPosition, {
              toValue: value ? 1 : isOpen ? 1 : 0,
              duration: 200,
              useNativeDriver: false,
            }).start();
          }, [value, isOpen]);

          return (
            <>
              <Animated.Text
                style={[
                  dropdownStyles.label,editable ? {} : { backgroundColor: theme.colors.olms_light_gray_3 },
                  {
                    top: labelPosition.interpolate({
                      inputRange: [0, 1],
                      outputRange: [15, 3],
                    }),
                    fontSize: labelPosition.interpolate({
                      inputRange: [0, 1],
                      outputRange: [scaleFont (14), scaleFont(11)],
                    }),
                    color: labelPosition.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['#aaa', '#aaa'],
                    }),
                  },
                ]}
                onPress={() => {
                  if (!isDisabled) {
                    setIsOpen(true);
                  }
                }}>
                {label}
              </Animated.Text>

              <DropDownPicker
                style={[
                  dropdownStyles.dropdown,editable ? {} : { backgroundColor: theme.colors.olms_light_gray_3 },
                  {
                    borderColor: errorMessage
                      ? theme.colors.olms_error_red
                      : isOpen
                        ? theme.colors.olms_primary_black
                        : theme.colors.olms_light_gray,
                    height: value && value.length > 25 ? 'auto' : 50,
                  },
                ]}
                items={data}
                open={isOpen}
                value={value}
                disabled={isDisabled || !editable}
                placeholder={placeholder || ''}
                setOpen={setIsOpen}
                setValue={(callback) => {
                  const newValue = typeof callback === 'function' ? callback(value) : callback;
                  if (newValue !== value) {
                    onChange(newValue);
                    onSelect?.(newValue);
                  }
                }}
                searchable
                searchPlaceholder={`Search ${label}...`}
                searchTextInputStyle ={{fontSize :scaleFont(14)}}
                listMode="MODAL"
                modalProps={{
                  animationType: 'slide',
                  presentationStyle: 'overFullScreen',
                }}
                CloseIconComponent={() => (
                  <MaterialCommunityIcons
                    name="close-circle-outline"
                    size={24}
                    color={theme.colors.olms_primary_black}
                    onPress={() => !isDisabled && editable && setIsOpen(false)}
                  />
                )}
              />
              {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
            </>
          );
        }}
      />
    </View>
  );
};

export default OLMSSelectField;

const dropdownStyles = StyleSheet.create({
  dropdownWrapper: {
    marginVertical: 5,
    position: 'relative',
  },
  dropdown: {
    borderWidth: 1.5,
    borderRadius: 8,
    paddingLeft: 12,
    paddingTop: 15,
    backgroundColor: theme.colors.olms_primary_white,
  },
  label: {
    position: 'absolute',
    backgroundColor: 'transparent',
    left: 10,
    zIndex: 9999,
    paddingHorizontal: 5,
  },
});
