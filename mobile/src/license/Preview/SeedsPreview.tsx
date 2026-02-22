import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React from 'react';
import { View, StyleSheet, Dimensions, Platform, Text } from 'react-native';
import Pdf from 'react-native-pdf';
import { LicenceStackParamList } from '../../routes/RootStackParam';
import OLMSHeader from '../../shared/components/OLMSHeader';
import OLMSButton from '../../shared/components/OLMSButton';
import { theme } from '../../theme/core';

type FormAScreenProps = {
  route: RouteProp<LicenceStackParamList, 'FormAScreenPreview'>;
  navigation: StackNavigationProp<LicenceStackParamList, 'FormAScreenPreview'>;
};

const FormAScreenPreview: React.FC<FormAScreenProps> = ({ route, navigation }) => {
  const base64 = route.params?.base64 ?? '';
  const fileName = route.params?.fileName ?? '';
  

  const pdfSource = base64.startsWith('data:application/pdf;base64,')
    ? { uri: base64 }
    : { uri: `data:application/pdf;base64,${base64}` };

  return (
    <OLMSHeader>
      <OLMSButton
        title="Go Back"
        onPress={() => navigation.goBack()}
        buttonSizeStyle={styles.backButton}
        buttonStyle={styles.buttonText}
      />
      <View style={styles.horizontalLine} />
      <View style={styles.formAContainer}>
        <Text style={styles.formAText}>{fileName} preview</Text>
      </View>
      <View style={styles.container}>
        <View style={styles.pdfContainer}>
          <Pdf
            source={pdfSource}
            style={styles.pdf}
            onError={(error) => console.log('PDF error:', error)}
          />
        </View>
      </View>
    </OLMSHeader>
  );
};

export default FormAScreenPreview;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.olms_primary_white,
  },
  pdfContainer: {
    height: Dimensions.get('window').height * 0.6,
    width: '100%',
    marginTop: 10,
    padding: 30,
  },
  pdf: {
    flex: 1,
    width: '100%',
  },
  backButton: {
    width: 100,
    marginRight: 280,
    marginTop: 15,
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: '500',
  },
  horizontalLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    width: '100%',
    marginTop: Platform.OS === 'android' ? 10 : 5,
  },
  formAContainer: {
    margin: 20,
  },
  formAText: {
    color: theme.colors.olms_dark_teal,
    fontWeight: 'bold',
    fontSize: theme.fontSizes.olms_normal,
  },
  helloContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  helloText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
  },
});
