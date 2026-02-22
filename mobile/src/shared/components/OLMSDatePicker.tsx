import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Animated, StyleSheet, Modal } from 'react-native';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import { theme } from '../../theme/core';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DateTimePicker, { DateType, useDefaultStyles } from 'react-native-ui-datepicker';

type DatePickerProps<T extends FieldValues> = {
  label?: string;
  name: Path<T>;
  control: Control<T>;
  errorMessage?: string | null;
  disabled?: boolean;
  allowFutureDates?: boolean;
  allowPastDates?: boolean;
};

const OLMSDatePicker = <T extends FieldValues>({
  label,
  name,
  control,
  errorMessage,
  disabled = false,
  allowFutureDates = true,
  allowPastDates = true,
}: DatePickerProps<T>) => {
  const [showPicker, setShowPicker] = useState(false);
  const labelPosition = useRef(new Animated.Value(0)).current;
  const defaultStyles = useDefaultStyles();

  const customStyles = {
    ...defaultStyles,
    header: {
      ...defaultStyles.header,
      borderBottomColor: '#ccc',
      borderBottomWidth: 1,
      paddingBottom: 8,
      marginBottom: 12,
    },
    month: {
      ...defaultStyles.month,
      borderColor: '#ccc',
      borderWidth: 1,
      borderRadius: 5,
    },
    year: {
      ...defaultStyles.year,
      borderColor: '#ccc',
      borderWidth: 1,
      borderRadius: 5,
    },
  };

  const handleDateChange = (date: DateType | undefined, onChange: (value: string) => void) => {
    try {
      if (date instanceof Date && !isNaN(date.getTime())) {
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        const localDateStr = `${yyyy}-${mm}-${dd}`;
        onChange(localDateStr);
        Animated.timing(labelPosition, {
          toValue: 1,
          duration: 200,
          useNativeDriver: false,
        }).start();
      }
    } catch (error) {
      console.error('Date change error:', error);
    } finally {
      setShowPicker(false);
    }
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
      <View style={styles.container}>
        <Animated.Text style={[styles.label, labelStyle]}>{label}</Animated.Text>

        <Controller
          control={control}
          name={name}
          render={({ field: { onChange, value } }) => {
            useEffect(() => {
              if (value) {
                labelPosition.setValue(1);
              } else {
                labelPosition.setValue(0);
              }
            }, [value]);

            const formattedDate = (() => {
              try {
                return value ? new Date(value).toLocaleDateString('en-GB') : '';
              } catch (e) {
                console.error('Error formatting date:', e);
                return '';
              }
            })();

            return (
              <TouchableOpacity
                style={[
                  styles.dateField,
                  {
                    borderColor: errorMessage
                      ? theme.colors.olms_error_red
                      : theme.colors.olms_light_gray,
                  },
                ]}
                onPress={() => !disabled && setShowPicker(true)}
                activeOpacity={0.7}>
                <Text style={[styles.dateText, { color: value ? 'black' : '#aaa' }]}>
                  {formattedDate}
                </Text>

                <Ionicons name="calendar-outline" size={20} color="black" style={styles.icon} />

                {showPicker && (
                  <Modal transparent={true} animationType="slide">
                    <View style={styles.modalContainer}>
                      <View style={styles.modalContent}>
                        <DateTimePicker
                          mode="single"
                          date={value ? new Date(value) : new Date()}
                          minDate={allowPastDates ? undefined : new Date()}
                          maxDate={allowFutureDates ? undefined : new Date()}
                          onChange={({ date }) => {
                            handleDateChange(date, onChange);
                            setShowPicker(false);
                          }}
                          styles={customStyles}
                        />
                        <View style={styles.buttonContainer}>
                          <TouchableOpacity
                            onPress={() => {
                              setShowPicker(false);
                              onChange(value ? new Date(value) : value);
                            }}>
                            <Text style={styles.doneButton}>CANCEL</Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            onPress={() => {
                              setShowPicker(false);
                              handleDateChange(value ?? new Date(), onChange);
                            }}>
                            <Text style={styles.doneButton}>OK</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  </Modal>
                )}
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
    </>
  );
};

const styles = StyleSheet.create({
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
  dateField: {
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
    paddingRight: 35,
    justifyContent: 'space-between',
  },
  dateText: {
    fontSize: 16,
  },
  icon: {
    position: 'absolute',
    right: 10,
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginBottom: 5,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    margin: 20,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    width: '100%',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },
  doneButton: {
    marginRight: 30,
    marginTop: 10,
    fontSize: 16,
    color: 'green',
    fontWeight: 'bold',
  },
});

export default OLMSDatePicker;
