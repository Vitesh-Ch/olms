import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import olmsHeader from '../assets/olms-header.png'
import { theme } from '../../theme/core';

type OLMSHeaderProps = {
  children: React.ReactNode;
};

const OLMSHeader = ({ children }: OLMSHeaderProps) => (
    <View style={styles.backgroundImage}>
        <Image source={olmsHeader} style={styles.imageStyle} />
        {children}
    </View>
);

export default OLMSHeader;

const styles = StyleSheet.create({
  backgroundImage: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.olms_primary_white,
  },
  imageStyle: {
    justifyContent: 'center',
  },
});
