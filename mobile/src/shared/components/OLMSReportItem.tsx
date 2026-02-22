import React from 'react';
import { Text, TouchableOpacity, View, StyleSheet, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { theme } from '../../theme/core';
import draftIcon from '../assets/draftIcon.png';

interface UploadItemProps {
  text: string;
  onPress: () => void;
  isDraft?: boolean;
}

const OLMSReportItem: React.FC<UploadItemProps> = ({ text, onPress, isDraft }) => {
  return (
    <View
      style={{
        ...styles.reportContainer,
        ...{
          backgroundColor: isDraft ? theme.colors.olms_primary_white : theme.colors.olms_primary,
        },
      }}>
      <View style={styles.upload_left}>
        <Icon
          name="chart-bar"
          size={theme.fontSizes.olms_x_large}
          color={isDraft ? theme.colors.olms_dark_teal : theme.colors.olms_primary_white}
        />
        <Text
          style={{
            ...styles.upload_text,
            ...{
              color: isDraft ? theme.colors.olms_primary_black : theme.colors.olms_primary_white,
            },
          }}>
          {text}
        </Text>
      </View>
      <TouchableOpacity style={styles.touchableContainer} onPress={onPress}>
        {isDraft ? (
          <Image source={draftIcon} />
        ) : (
          <Ionicons
            name="eye-outline"
            size={theme.fontSizes.olms_x_large}
            color={theme.colors.olms_primary_white}
          />
        )}
      </TouchableOpacity>
    </View>
  );
};

export default OLMSReportItem;

const styles = StyleSheet.create({
  reportContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.olms_primary_dark,
    borderRadius: 5,
    padding: 10,
    marginVertical: 5,
  },
  touchableContainer: {
    alignItems: 'center',
  },
  upload_left: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  upload_text: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '500',
    marginLeft: 10,
  },
});
