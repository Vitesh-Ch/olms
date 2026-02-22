import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FieldValues, Path, Control, Controller } from 'react-hook-form';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Keyboard,
  ActivityIndicator,
  TextInput,
  ScrollView,
} from 'react-native';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSCheckbox from '../../../../shared/components/OLMSCheckbox';
import OLMSSearchField from '../../../../shared/components/OLMSSearchField';
import { theme } from '../../../../theme/core';
import { styles } from '../../../../theme/stylesheet';

type DropdownItemProps = {
  label: string;
  value: string;
};

type OLMSMultiSelectFieldProps<T extends FieldValues> = {
  label: string;
  data: DropdownItemProps[];
  name: Path<T>;
  control: Control<T>;
  errorMessage?: string | null;
  onSelect?: (values: string[]) => void;
  isDisabled?: boolean;
};

const OLMSA2MultiSelectField = <T extends FieldValues>({
  label,
  data,
  name,
  control,
  errorMessage,
  isDisabled,
}: OLMSMultiSelectFieldProps<T>) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [tempSelectedItems, setTempSelectedItems] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const searchFieldRef = useRef<TextInput>(null);

  const filteredData = useMemo(() => {
    return search.trim()
      ? data.filter((item) => item.label.toLowerCase().includes(search.toLowerCase()))
      : data;
  }, [search, data]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        searchFieldRef.current?.focus();
      }, 300);
    }
  }, [isOpen]);

  const handleSave = (onChange: (value: string[]) => void) => {
    onChange(tempSelectedItems);
    setIsOpen(false);
    Keyboard.dismiss();
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View
        style={{
          zIndex: isOpen ? 1000 : 1,
          marginVertical: 5,
          borderRadius: 8,
        }}>
        <Controller
          control={control}
          name={name}
          render={({ field: { value = [], onChange } }) => {
            const selectedItems: string[] = value;

            // const handleSelectedItems = (selectedValue: string, checked: boolean) => {
            //   setTempSelectedItems((prev) =>
            //     checked ? [...prev, selectedValue] : prev.filter((item) => item !== selectedValue),
            //   );
            // };
            const handleSelectedItems = (selectedValue: string, checked: boolean) => {
              if (selectedValue === 'ALL') {
                const allExceptAll = data.filter(d => d.value !== 'ALL').map(d => d.value);
                setTempSelectedItems(checked ? allExceptAll : []);
              } else {
                setTempSelectedItems((prev) => {
                  const next = checked
                    ? [...prev, selectedValue]
                    : prev.filter((item) => item !== selectedValue);

                  const allExceptAll = data.filter(d => d.value !== 'ALL').map(d => d.value);
                  const allSelected = allExceptAll.every(val => next.includes(val));
                  return allSelected ? allExceptAll : next;
                });
              }
            };
            return (
              <>
                <TouchableOpacity
                  onPress={() => {
                    setIsOpen((prev) => !prev);
                    setLoading(true);
                    setTempSelectedItems(selectedItems);
                    setTimeout(() => setLoading(false), 500);
                  }}
                  activeOpacity={0.7}
                  disabled={isDisabled}>
                  <View
                    style={[
                      dropdownStyles.container,
                      {
                        borderColor: errorMessage
                          ? theme.colors.olms_error_red
                          : theme.colors.olms_light_gray,
                      },
                    ]}>
                    {selectedItems.length > 0 ? (
                      <View>
                        <Text style={dropdownStyles.floatingLabel}>{label}</Text>
                        <Text>
                          {selectedItems
                            .map((value) => {
                              const item = data.find((d) => d.value === value);
                              return item ? item.label : value;
                            })
                            .join(', ')}
                        </Text>
                      </View>
                    ) : (
                      <Text style={dropdownStyles.label}>{label}</Text>
                    )}
                  </View>
                </TouchableOpacity>

                {isOpen && (
                  <View style={dropdownStyles.itemContainer} aria-hidden={!isOpen}>
                    <OLMSSearchField autoFocus={isOpen} value={search} onChangeText={setSearch} />
                    {loading ? (
                      <View style={dropdownStyles.loaderContainer}>
                        <ActivityIndicator size="large" color={theme.colors.olms_primary} />
                      </View>
                    ) : (
                      <ScrollView>
                        {filteredData.length > 0 ? (
                          filteredData.map((item) => (
                            <OLMSCheckbox
                              key={item.value}
                              text={item.label}
                              checked={tempSelectedItems.includes(item.value)}
                              onChange={(checked) => handleSelectedItems(item.value, checked)}
                            />
                          ))
                        ) : (
                          <Text>No results found</Text>
                        )}
                      </ScrollView>
                    )}
                    <View style={{ flexDirection: 'row-reverse' }}>
                      <OLMSButton
                        title="Save"
                        onPress={() => handleSave(onChange)}
                        buttonStyle={styles.buttonText}
                        buttonSizeStyle={dropdownStyles.buttonSize}
                      />
                    </View>
                  </View>
                )}
                {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
              </>
            );
          }}
        />
      </View>
    </TouchableWithoutFeedback>
  );
};

export default OLMSA2MultiSelectField;

const dropdownStyles = StyleSheet.create({
  container: {
    padding: 10,
    borderWidth: 1.5,
    borderRadius: 8,
    minHeight: 50,
    height: 'auto',
    backgroundColor: theme.colors.olms_primary_white,
  },
  itemContainer: {
    marginTop: 10,
    padding: 10,
    backgroundColor: theme.colors.olms_primary_white,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: theme.colors.olms_light_gray,
    height: 350,
    justifyContent: 'center',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatingLabel: {
    color: theme.colors.olms_light_gray,
    fontSize: theme.fontSizes.olms_small,
    top: -5,
  },
  label: {
    color: '#aaa',
    fontWeight: '400',
    fontSize: theme.fontSizes.olms_medium,
    alignItems: 'center',
    marginTop: 5,
  },
  buttonSize: {
    width: 150,
  },
});
