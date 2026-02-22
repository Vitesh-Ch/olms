import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView, TextInput, Platform } from 'react-native';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import { theme } from '../../theme/core';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface OlmsMonthYearSelectorProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  onlyMonths?: boolean;
  onlyYears?: boolean;
  disabled?: boolean;
  defaultValue?: string;
  errorMessage?: string | null;
}

const OlmsMonthYearSelector = <T extends FieldValues>({
  control,
  name,
  label,
  onlyMonths = false,
  onlyYears = false,
  disabled = false,
  defaultValue,
  errorMessage,
}: OlmsMonthYearSelectorProps<T>) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');

  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const currentYear = new Date().getFullYear();
  const initialYears = Array.from(
    { length: currentYear - 1500 + 1 },
    (_, i) => currentYear - i
  );

  const [displayedYears, setDisplayedYears] = useState<number[]>(initialYears);

  useEffect(() => {
    if (searchValue && onlyYears) {
      const searchNum = parseInt(searchValue);
      if (!isNaN(searchNum) && searchNum >= 1500) {
        const newYears = Array.from(
          { length: 21 },
          (_, i) => searchNum - i
        ).filter((year) => year >= 1500);
        setDisplayedYears(newYears);
      } else {
        setDisplayedYears(initialYears);
      }
    } else {
      setDisplayedYears(initialYears);
    }
  }, [searchValue, onlyYears]);

  const getDisplayValue = (val: string | undefined) => {
    if (!val) return '';
    return val;
  };

  const filteredMonths = months.filter(month =>
    month.toLowerCase().includes(searchValue.toLowerCase())
  );

  const filteredYears = displayedYears.filter(year =>
    year.toString().includes(searchValue)
  );

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue as any}
      render={({ field, fieldState }) => (
        <View style={styles.container}>
          <TouchableOpacity
            style={[
              styles.trigger,
              fieldState.error ? styles.errorTrigger : field.value ? styles.successTrigger : styles.defaultTrigger,
              disabled && styles.disabledTrigger,
            ]}
            onPress={() => !disabled && setIsOpen(true)}
            disabled={disabled}
            activeOpacity={0.7}
          >
            <Text style={[
              styles.triggerText,
              field.value ? styles.selectedText : styles.placeholderText,
            ]}>
              {field.value ? getDisplayValue(field.value) : label}
            </Text>
            <MaterialCommunityIcons
              name="chevron-down"
              size={20}
              color={theme.colors.olms_primary_dark_cyan}
            />
          </TouchableOpacity>

          {fieldState.error && (
            <Text style={styles.errorText}>{fieldState.error.message}</Text>
          )}

          {errorMessage && (
            <Text style={styles.errorText}>{errorMessage}</Text>
          )}

          <Modal
            visible={isOpen}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setIsOpen(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>
                    {onlyYears ? 'Select Year' : 'Select Month'}
                  </Text>
                  <TouchableOpacity
                    onPress={() => setIsOpen(false)}
                    style={styles.closeButton}
                  >
                    <MaterialCommunityIcons
                      name="close"
                      size={24}
                      color={theme.colors.olms_primary_dark_cyan}
                    />
                  </TouchableOpacity>
                </View>

                <View style={styles.searchContainer}>
                  <TextInput
                    style={styles.searchInput}
                    placeholder={`Search ${onlyYears ? 'year' : 'month'}...`}
                    value={searchValue}
                    onChangeText={setSearchValue}
                    placeholderTextColor={theme.colors.olms_light_gray_2}
                  />
                </View>

                <ScrollView style={styles.optionsContainer} showsVerticalScrollIndicator={false}>
                  {onlyYears ? (
                    filteredYears.length > 0 ? (
                      filteredYears.map((year) => (
                        <TouchableOpacity
                          key={year}
                          style={[
                            styles.option,
                            field.value === year.toString() && styles.selectedOption,
                          ]}
                          onPress={() => {
                            field.onChange(year.toString());
                            setIsOpen(false);
                            setSearchValue('');
                          }}
                        >
                          <Text style={[
                            styles.optionText,
                            field.value === year.toString() && styles.selectedOptionText,
                          ]}>
                            {year}
                          </Text>
                          {field.value === year.toString() && (
                            <MaterialCommunityIcons
                              name="check"
                              size={20}
                              color={theme.colors.olms_primary_white}
                            />
                          )}
                        </TouchableOpacity>
                      ))
                    ) : (
                      <Text style={styles.noResultsText}>No year found.</Text>
                    )
                  ) : (
                    filteredMonths.length > 0 ? (
                      filteredMonths.map((month) => (
                        <TouchableOpacity
                          key={month}
                          style={[
                            styles.option,
                            field.value === month && styles.selectedOption,
                          ]}
                          onPress={() => {
                            field.onChange(month);
                            setIsOpen(false);
                            setSearchValue('');
                          }}
                        >
                          <Text style={[
                            styles.optionText,
                            field.value === month && styles.selectedOptionText,
                          ]}>
                            {month}
                          </Text>
                          {field.value === month && (
                            <MaterialCommunityIcons
                              name="check"
                              size={20}
                              color={theme.colors.olms_primary_white}
                            />
                          )}
                        </TouchableOpacity>
                      ))
                    ) : (
                      <Text style={styles.noResultsText}>No month found.</Text>
                    )
                  )}
                </ScrollView>
              </View>
            </View>
          </Modal>
        </View>
      )}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 5,
  },
  trigger: {
    height: 56,
    borderWidth: 1,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: theme.colors.olms_primary_white,
  },
  defaultTrigger: {
    borderColor: theme.colors.olms_light_gray_2,
  },
  successTrigger: {
    borderColor: theme.colors.olms_success_green,
  },
  errorTrigger: {
    borderColor: theme.colors.olms_error_red,
  },
  disabledTrigger: {
    backgroundColor: theme.colors.olms_light_gray_3,
    opacity: 0.6,
  },
  triggerText: {
    fontSize: theme.fontSizes.olms_medium,
    flex: 1,
  },
  selectedText: {
    color: theme.colors.olms_primary_dark_cyan,
    fontWeight: '500',
  },
  placeholderText: {
    color: theme.colors.olms_light_gray_2,
  },
  errorText: {
    color: theme.colors.olms_error_red,
    fontSize: theme.fontSizes.olms_small,
    marginTop: 4,
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: theme.colors.olms_primary_white,
    borderRadius: 12,
    width: '90%',
    maxHeight: '80%',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.olms_light_gray_3,
  },
  modalTitle: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_dark_cyan,
  },
  closeButton: {
    padding: 4,
  },
  searchContainer: {
    marginBottom: 16,
  },
  searchInput: {
    height: 48,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray_2,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: theme.fontSizes.olms_medium,
    backgroundColor: theme.colors.olms_primary_white,
  },
  optionsContainer: {
    maxHeight: 300,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.olms_light_gray_3,
  },
  selectedOption: {
    backgroundColor: theme.colors.olms_primary_dark_cyan,
    borderRadius: 8,
    marginVertical: 2,
  },
  optionText: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_dark_cyan,
  },
  selectedOptionText: {
    color: theme.colors.olms_primary_white,
    fontWeight: '500',
  },
  noResultsText: {
    textAlign: 'center',
    color: theme.colors.olms_light_gray_2,
    fontSize: theme.fontSizes.olms_medium,
    paddingVertical: 20,
  },
});

export default OlmsMonthYearSelector;
