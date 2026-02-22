import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { theme } from '../../theme/core';

type DocumentType = { name: string };

export const RenderDetailsSection = ({
  data,
  mapping = {},
  excludeKeys = [],
  fieldOrder,
  sectionTitle = 'Details',
}: {
  data?: Record<string, unknown> | Record<string, unknown>[];
  mapping?: Record<string, string>;
  excludeKeys?: string[];
  fieldOrder?: string[];
  sectionTitle?: string;
}) => {
  if (!data || (Array.isArray(data) && data.length === 0) || Object.keys(data).length === 0) {
    console.warn('⚠️ No Data Available');
    return <Text style={{ color: 'red', textAlign: 'center' }}>No Data Available</Text>;
  }

  const getOrderedKeys = (item: Record<string, unknown>) => {
    let keys = fieldOrder
      ? fieldOrder.filter(
          (key) => Object.prototype.hasOwnProperty.call(item, key) && !excludeKeys.includes(key),
        )
      : Object.keys(item).filter((key) => !excludeKeys.includes(key));

    if (item.isConvicted === false) {
      keys = keys.filter((k) => !['convictedDescription', 'convictedDocs'].includes(k));
    }
    return keys;
  };

  const renderValue = (key: string, value: unknown): React.ReactNode => {
    if (value === undefined || value === '' || value === null) {
      return 'N/A';
    }
    if (key === 'isConvicted') {
      return value ? 'YES' : 'NO';
    }
    if (key === 'convictedDocs' && Array.isArray(value)) {
      return (value as DocumentType[]).map((doc) => doc.name).join(', ');
    }
    if (key === 'cropKind' && Array.isArray(value)) {
      return value
        .map((item) =>
          item
            .replace(/_/g, ' ')
            .toLowerCase()
            .replace(
              /^(.)(.*)$/,
              (_: unknown, first: string, rest: string) => first.toUpperCase() + rest,
            ),
        )
        .join(',  ');
    }
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value);
    }
    return value as React.ReactNode;
  };

  return (
    <View style={styles.sectionContainer}>
      {Array.isArray(data) ? (
        <View>
          {data.map((item, index) => (
            <View key={index} style={{ padding: 10 }}>
              <Text style={styles.subHeader}>{`${sectionTitle} ${index + 1}`}</Text>
              <View style={styles.arrayItemContainer}>
                {getOrderedKeys(item).map((key, idx, array) => {
                  const isLast = idx === array.length - 1;
                  return (
                    <View key={key} style={{ paddingVertical: 3 }}>
                      <Text style={styles.dataBoxLabel}>{mapping[key] || key}</Text>
                      <Text style={styles.dataBoxValue}>{renderValue(key, item[key])}</Text>
                      {!isLast && <View style={styles.horizontalLine} />}
                    </View>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      ) : (
        getOrderedKeys(data).map((key, index, array) => {
          const isLast = index === array.length - 1;
          return (
            <View key={key} style={{ paddingVertical: 3 }}>
              <Text style={styles.dataBoxLabel}>{mapping[key] || key}</Text>
              <Text style={styles.dataBoxValue}>{renderValue(key, data[key])}</Text>
              {!isLast && <View style={styles.horizontalLine} />}
            </View>
          );
        })
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  horizontalLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    width: '100%',
    marginTop: Platform.OS === 'android' ? 10 : 5,
  },
  dataBoxLabel: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    textAlign: 'left',
    marginLeft: 10,
    marginBottom: 5,
  },
  dataBoxValue: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    textAlign: 'left',
    marginTop: 5,
    marginLeft: 10,
  },
  sectionContainer: {
    marginBottom: 15,
    backgroundColor: '#fff',
    borderRadius: 8,
    // padding: 10,
  },
  mainHeader: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: '800',
    color: theme.colors.olms_primary_black,
    marginBottom: 15,
    paddingBottom: 5,
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.olms_light_gray_3,
  },
  subHeader: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600',
    color: theme.colors.olms_primary_black,
    marginVertical: 10,
    paddingLeft: 5,
  },
  arrayItemContainer: {
    marginBottom: 20,
    padding: 0,
    backgroundColor: '#f8f8f8',
    borderRadius: 6,
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    textAlign: 'left',
    borderWidth: 1,
  },
});
