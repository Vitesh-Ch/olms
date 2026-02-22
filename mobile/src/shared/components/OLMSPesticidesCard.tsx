import React, { useState } from 'react';
import { Text, TouchableOpacity, TextInput, View, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/AntDesign';
import { theme } from '../../theme/core';
import { Controller, Control, Path, FieldValues } from 'react-hook-form';

interface SelectedCardProps<T extends FieldValues> {
  title: string;
  name: Path<T>;
  control: Control<T>;
  error?: {
    solid?: Record<
      string,
      {
        isAvailabile?: { message?: string };
        count?: { message?: string };
      }
    >;
    liquid?: Record<
      string,
      {
        isAvailabile?: { message?: string };
        count?: { message?: string };
      }
    >;
    wg?: {
      isAvailabile?: { message?: string };
      count?: { message?: string };
    };
  };
}

const categories = {
  Solid: ['DP', 'WG', 'SP'],
  Liquid: ['EC', 'EW', 'SL'],
  WG: ['WG/G'],
};

const SelectionCard = <T extends FieldValues>({
  title,
  control,
  name,
  error,
}: SelectedCardProps<T>) => {
  const [isPlant, setIsPlant] = useState(false);
  const [isOutSide, setIsOutSide] = useState(false);

  const handleNestedChange = <T extends FieldValues>(
    currentValue: T,
    path: string,
    newData: unknown,
  ): T => {
    const paths = path.split('.');
    const newValue = { ...currentValue };
    let current: FieldValues = newValue;
    for (let i = 0; i < paths.length - 1; i++) {
      const part = paths[i] as keyof typeof current;
      if (!current[part]) {
        current[part] = {};
      }
      current = current[part];
    }

    const lastPart = paths[paths.length - 1] as keyof typeof current;
    if (newData === undefined) {
      delete current[lastPart];
    } else {
      current[lastPart] = newData;
    }
    

    return newValue;
  };

 

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => (
        <View
          style={{
            backgroundColor: '#fff',
            borderRadius: 8,
            padding: 15,
            borderWidth: 1,
            borderColor: theme.colors.olms_charcol,
            marginVertical: 10,
          }}>
          <TouchableOpacity style={styles.headerContainer} onPress={() => setIsOutSide(!isOutSide)}>
            <Text style={styles.title}>{title}</Text>
            <Icon name={isOutSide ? 'up' : 'down'} size={16} color="black" style={styles.icon} />
          </TouchableOpacity>
          {isOutSide && (
            <View>
              <View style={styles.container}>
                <TouchableOpacity style={styles.header} onPress={() => setIsPlant(!isPlant)}>
                  <Text style={styles.subTitle}>Solid, DP, WG, SP, etc</Text>
                  <Icon
                    name={isPlant ? 'up' : 'down'}
                    size={16}
                    color="black"
                    style={styles.icon}
                  />
                </TouchableOpacity>
                {isPlant && (
                  <>
                    {Object.entries(categories).map(([category, options]) => (
                      <View key={category} style={styles.categoryContainer}>
                        <Text style={styles.categoryTitle}>{category}</Text>
                        {options.map((option) => {
                          const optionKey = option.toLowerCase();
                          let isSelected = false;
                          let path = '';

                          switch (category) {
                            case 'Solid':
                              path = `solid.${optionKey}`;
                              isSelected = !!value?.solid?.[optionKey];
                              break;
                            case 'Liquid':
                              path = `liquid.${optionKey}`;
                              isSelected = !!value?.liquid?.[optionKey];
                              break;
                            case 'WG':
                              path = 'wg';
                              isSelected = !!value?.wg;
                              break;
                          }

                          return (
                            <TouchableOpacity
                              key={`${category}-${option}`}
                              onPress={() => {
                                let newValue;
                                if (isSelected) {
                                  newValue = handleNestedChange(value, path, undefined);
                                } else {
                                  const newData = { isAvailabile: undefined, count: '' };
                                  newValue = handleNestedChange(value, path, newData);
                                }
                                onChange(newValue);
                              }}
                              style={styles.optionContainer}>
                              <View
                                style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                                {isSelected && <View style={styles.innerBox} />}
                              </View>
                              <Text>{option}</Text>
                             
                            </TouchableOpacity>
                            
                          );
                        })}
                      </View>
                    ))}
                  </>
                )}
              </View>
              
              {!Object.values(value || {}).some(category => Object.keys(category || {}).length > 0) && (
  <Text style={styles.errorText}>Please select at least one option</Text>
)}
                 
              {/* Render Selected Fields */}
              {value?.solid &&
                Object.entries(value.solid).map(([key, val]) => {
                  const solidValue = val as { isAvailabile?: boolean; count?: string };
                  const fieldError = error?.solid?.[key as keyof typeof error.solid];
                  return (
                    <View key={`solid-${key}`} style={styles.selectedFieldContainer}>
                      <Text style={styles.fieldTitle}>Solid {key.toUpperCase()}</Text>
                      <View style={styles.availabilityContainer}>
                        <View style={{ display: 'flex', flexDirection: 'column' }}>
                          <Text style={[styles.label]}>Availability</Text>
                          {fieldError?.isAvailabile?.message && (
                            <Text style={styles.errorText}>{fieldError.isAvailabile.message}</Text>
                          )}
                        </View>
                        <View style={styles.radioGroup}>
                        <TouchableOpacity
                            style={styles.radioButton}
                            onPress={() =>
                              onChange(handleNestedChange(value, `solid.${key}.isAvailabile`, true))
                            }>
                            <View
                              style={[
                                styles.circle,
                                solidValue.isAvailabile === true && styles.selectedCircle,
                              ]}>
                              {solidValue.isAvailabile === true && (
                                <View style={styles.innerCircle} />
                              )}
                            </View>
                            <Text style={styles.radioText}>Yes</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.radioButton}
                            onPress={() =>
                              onChange(
                                handleNestedChange(value, `solid.${key}.isAvailabile`, false),
                              )
                            }>
                            <View
                              style={[
                                styles.circle,
                                solidValue.isAvailabile === false && styles.selectedCircle,
                              ]}>
                              {solidValue.isAvailabile === false && (
                                <View style={styles.innerCircle} />
                              )}
                            </View>
                            <Text style={styles.radioText}>No</Text>
                          </TouchableOpacity>

                          
                        </View>
                      </View>
                      <TextInput
                        placeholder="Number of units"
                        keyboardType="numeric"
                        value={solidValue.count}
                        onChangeText={(text) =>
                          onChange(handleNestedChange(value, `solid.${key}.count`, text))
                        }
                        style={[styles.input, fieldError?.count?.message && styles.errorBorder]}
                      />
                      {fieldError?.count?.message && (
                        <Text style={styles.errorText}>{fieldError.count.message}</Text>
                      )}
                    </View>
                  );
                })}

              {value?.wg && (
                <View key="wg" style={styles.selectedFieldContainer}>
                  <Text style={styles.fieldTitle}>WG/G</Text>
                  <View style={styles.availabilityContainer}>
                    <View style={{ display: 'flex', flexDirection: 'column' }}>
                      <Text style={styles.label}>Availability</Text>
                      {error?.wg?.isAvailabile?.message && (
                        <Text style={styles.errorText}>{error.wg.isAvailabile.message}</Text>
                      )}
                    </View>
                    <View style={styles.radioGroup}>
                    <TouchableOpacity
                        style={styles.radioButton}
                        onPress={() =>
                          onChange({ ...value, wg: { ...value.wg, isAvailabile: true } })
                        }>
                        <View
                          style={[
                            styles.circle,
                            value?.wg?.isAvailabile === true && styles.selectedCircle,
                          ]}>
                          {value?.wg?.isAvailabile === true && <View style={styles.innerCircle} />}
                        </View>
                        <Text style={styles.radioText}>Yes</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.radioButton}
                        onPress={() =>
                          onChange({ ...value, wg: { ...value.wg, isAvailabile: false } })
                        }>
                        <View
                          style={[
                            styles.circle,
                            value?.wg?.isAvailabile === false && styles.selectedCircle,
                          ]}>
                          {value?.wg?.isAvailabile === false && <View style={styles.innerCircle} />}
                        </View>
                        <Text style={styles.radioText}>No</Text>
                      </TouchableOpacity>

                      
                    </View>
                  </View>
                  <TextInput
                    placeholder="Number of units"
                    keyboardType="numeric"
                    value={value.wg.count}
                    onChangeText={(text) =>
                      onChange({ ...value, wg: { ...value.wg, count: text } })
                    }
                    style={[styles.input, error?.wg?.count?.message && styles.errorBorder]}
                  />
                  {error?.wg?.count?.message && (
                    <Text style={styles.errorText}>{error.wg.count.message}</Text>
                  )}
                </View>
              )}

              {value?.liquid &&
                Object.entries(value.liquid).map(([key, val]) => {
                  const liquidValue = val as { isAvailabile?: boolean; count?: string };
                  const fieldError = error?.liquid?.[key as keyof typeof error.liquid];
                  return (
                    <View key={`liquid-${key}`} style={styles.selectedFieldContainer}>
                      <Text style={styles.fieldTitle}>Liquid {key.toUpperCase()}</Text>
                      <View style={styles.availabilityContainer}>
                        <View style={{ display: 'flex', flexDirection: 'column' }}>
                          <Text style={styles.label}>Availability</Text>
                          {fieldError?.isAvailabile?.message && (
                            <Text style={styles.errorText}>{fieldError.isAvailabile.message}</Text>
                          )}
                        </View>
                        <View style={styles.radioGroup}>
                        <TouchableOpacity
                            style={styles.radioButton}
                            onPress={() =>
                              onChange(
                                handleNestedChange(value, `liquid.${key}.isAvailabile`, true),
                              )
                            }>
                            <View
                              style={[
                                styles.circle,
                                liquidValue.isAvailabile === true && styles.selectedCircle,
                              ]}>
                              {liquidValue.isAvailabile === true && (
                                <View style={styles.innerCircle} />
                              )}
                            </View>
                            <Text style={styles.radioText}>Yes</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.radioButton}
                            onPress={() =>
                              onChange(
                                handleNestedChange(value, `liquid.${key}.isAvailabile`, false),
                              )
                            }>
                            <View
                              style={[
                                styles.circle,
                                liquidValue.isAvailabile === false && styles.selectedCircle,
                              ]}>
                              {liquidValue.isAvailabile === false && (
                                <View style={styles.innerCircle} />
                              )}
                            </View>
                            <Text style={styles.radioText}>No</Text>
                          </TouchableOpacity>

                          
                        </View>
                      </View>
                      <TextInput
                        placeholder="Number of units"
                        keyboardType="numeric"
                        value={liquidValue.count}
                        onChangeText={(text) =>
                          onChange(handleNestedChange(value, `liquid.${key}.count`, text))
                        }
                        style={[styles.input, fieldError?.count?.message && styles.errorBorder]}
                      />
                      {fieldError?.count?.message && (
                        <Text style={styles.errorText}>{fieldError.count.message}</Text>
                      )}
                    </View>
                  );
                })}
            </View>
          )}
        </View>
      )}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    width: 'auto',
    height: 'auto',
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray_2,
    borderRadius:5
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    padding: 15,
    marginBottom: 10,
    backgroundColor: theme.colors.olms_primary_white,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray_2,
    borderRadius:5
  },
  title: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
  },
  subTitle: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.olms_light_gray_2,
  },
  icon: {
    top: 6,
    right: 10,
  },
  categoryContainer: {
    marginBottom: 10,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 5,
    marginLeft: 10,
  },
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
    top: 0,
    left: 40,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: 'gray',
    marginRight: 8,
  },
  checkboxSelected: {
    borderColor: '#169C78',
  },
  innerBox: {
    width: 14,
    height: 14,
    backgroundColor: '#169C78',
    borderColor: '#169C78',
    top: 2,
    left: 2,
  },
  selectedFieldContainer: {
    // backgroundColor: '#f9f9f9',
    padding: 10,
    borderRadius: 8,
    marginVertical: 10,
  },
  fieldTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  availabilityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  label: {
    fontSize: 16,
  },
  errorText: {
    color: theme.colors.olms_error_red,
    fontSize: 12,
    marginBottom: 4,
  },
  radioGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioText: {
    marginLeft: 5,
    fontSize: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 8,
    borderRadius: 5,
    marginTop: 5,
    backgroundColor: '#fff',
  },
  errorBorder: {
    borderColor: theme.colors.olms_error_red,
  },
  circle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#888',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 5,
  },
  selectedCircle: {
    borderColor: '#169C78',
  },
  innerCircle: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#169C78',
  },
});

export default SelectionCard;
