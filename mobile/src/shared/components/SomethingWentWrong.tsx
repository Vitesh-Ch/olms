import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../../theme/core';

interface Props {
  title?: string;
  message?: string;
}

export default function SomethingWentWrong({
  title = 'Something went wrong',
  message = 'Please try again or go back to the previous screen.',
}: Props) {
  return (
    <View style={styles.container}>
      <MaterialCommunityIcons name="alert-circle-outline" size={48} color={theme.colors.olms_error_red} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    marginTop: 12,
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
  },
  message: {
    marginTop: 6,
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_medium_gray,
    textAlign: 'center',
  },
});


