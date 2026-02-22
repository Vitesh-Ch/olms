import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/AntDesign';
import { Controller, Control, Path, FieldValues, FieldErrors } from 'react-hook-form';
import { theme } from '../../theme/core';

interface CardValue {
  title?: string;
  isAvailable?: boolean;
  count?: string;
}

interface CardProps<T extends FieldValues> {
  title: string;
  name: Path<T>;
  control: Control<T>;
  errors?: FieldErrors<T>;
}

const EquipCard = <T extends FieldValues>({ title, control, name, errors }: CardProps<T>) => {
  const [isExpanded, setIsExpanded] = useState(false);



  return (
    <View style={styles.card}>
      <TouchableOpacity style={styles.header} onPress={() => setIsExpanded(!isExpanded)}>
        <Text style={styles.title}>{title}</Text>
        <Icon name={isExpanded ? 'up' : 'down'} size={16} color="black" />
      </TouchableOpacity>

      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, value } }) => {
          const cardValue = value as CardValue | undefined;
    //  console.log('Card Value:', cardValue);
      
          return (
            <View>
              <View style={{ display: isExpanded ? 'flex' : 'none' }}>
                <View style={styles.row}>
                  <View style={{ display: 'flex', flexDirection: 'column' }}>
                    <Text style={[styles.label]}>Availability</Text>
                    {errors?.isAvailable?.message && (
                      <Text style={styles.errorText}>{errors.isAvailable.message as string}</Text>
                    )}
                  </View>
                  <View style={styles.radioGroup}>
                    <TouchableOpacity
                      style={styles.radioButton}
                      onPress={() =>
                        onChange({
                          ...cardValue,
                          title: cardValue?.title || title,
                          isAvailable: true,
                        })
                      }>
                      <View
                        style={[
                          styles.circle,
                          cardValue?.isAvailable === true && styles.selectedCircle,
                        ]}>
                        {cardValue?.isAvailable === true && <View style={styles.innerCircle} />}
                      </View>
                      <Text style={styles.radioText}>Yes</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.radioButton}
                      onPress={() =>
                        onChange({
                          ...cardValue,
                          title:  cardValue?.title || title,
                          isAvailable: false,
                        })
                      }>
                      <View
                        style={[
                          styles.circle,
                          cardValue?.isAvailable === false && styles.selectedCircle,
                        ]}>
                        {cardValue?.isAvailable === false && <View style={styles.innerCircle} />}
                      </View>
                      <Text style={styles.radioText}>No</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <TextInput
                  style={[styles.input, errors?.count?.message && styles.errorBorder]}
                  keyboardType="numeric"
                  placeholder="Enter number"
                  placeholderTextColor="grey"
                  value={cardValue?.count || ''}
                  onChangeText={(text) =>
                    onChange({
                      ...cardValue,
                      title: cardValue?.title || title,
                      count: text,
                    })
                  }
                />
                {errors?.count?.message && (
                  <Text style={styles.errorText}>{errors.count.message as string}</Text>
                )}
              </View>
            </View>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    shadowColor: '#000',
    margin: 8,
    borderWidth: 1,
    borderColor: '#2F4859',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
  radioGroup: {
    flexDirection: 'row',
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  radioText: {
    fontSize: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 8,
    borderRadius: 4,
    marginTop: 10,
  },
  errorText: {
    color: theme.colors.olms_error_red,
    fontSize: 12,
    marginBottom: 4,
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
  errorBorder: {
    borderColor: theme.colors.olms_error_red,
  },
});

export default EquipCard;
