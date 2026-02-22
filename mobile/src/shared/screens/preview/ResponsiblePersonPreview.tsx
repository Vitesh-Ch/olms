import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Pdf from 'react-native-pdf';
import { useFocusEffect } from '@react-navigation/native';
import { useLoadingSpinner } from '../../components/OLMSLoading';
import { usePreview } from '../../../composable/Pdf';
import { Person } from '../../../../shared/interfaces/person/person.interface';
import base64 from 'react-native-base64';
import OLMSButton from '../../components/OLMSButton';
import { theme } from '../../../theme/core';
import RNFetchBlob from 'react-native-blob-util';
import { Address } from '../../../../shared/interfaces/address/address.interface';

interface ResponsiblePersonPreviewProps {
  person: Person | null;
  firmName: string;
  handleClose: () => void;
  address : Address ;
}

const ResponsiblePersonPreview = ({
  person,
  firmName = 'subash',
  address ,
  handleClose,
}: ResponsiblePersonPreviewProps): React.JSX.Element => {
  const [pdfBase64, setPdfBase64] = useState<string | null>(null);

  const { responsiblePersonPreview } = usePreview();
  const { showLoading, hideLoading } = useLoadingSpinner();
  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        try {
          showLoading();
          if (person && firmName) {
            const result = await responsiblePersonPreview(firmName,address, person);
            console.log('result data is ',result)
            if (result) {
              const base64String = base64.encode(
                String.fromCharCode(...(Object.values(result) as unknown as number[])),
              );
              setPdfBase64(`data:application/pdf;base64,${result}`);
            }
          }
        } catch (error) {
          console.error('Error fetching preview:', error);
        } finally {
          hideLoading();
        }
      };

      fetchData();
    }, [firmName, person]),
  );

  const handleDownload = async () => {
    try {
      if (!pdfBase64 || !/^data:application\/pdf;base64,/.test(pdfBase64)) {
        Alert.alert('Download Failed', 'Invalid PDF data.');
        return;
      }

      const base64Data = pdfBase64.replace(/^data:application\/pdf;base64,/, '');
      const dirs = RNFetchBlob.fs.dirs;
      const path =
        Platform.OS === 'ios'
          ? `${dirs.DocumentDir}/${firmName || 'application-form'}.pdf`
          : `${dirs.DownloadDir}/${firmName || 'application-form'}.pdf`;

      await RNFetchBlob.fs.writeFile(path, base64Data, 'base64');

      if (Platform.OS === 'android') {
        await RNFetchBlob.android.addCompleteDownload({
          title: firmName || 'application-form',
          description: 'File downloaded successfully.',
          mime: 'application/pdf',
          path: path,
          showNotification: true,
        });
      } else if (Platform.OS === 'ios') {
        Alert.alert('Success', 'File saved to Documents folder.');
      }

      Alert.alert('Success', 'File downloaded successfully.');
    } catch (error) {
      console.error('Download error:', error);
      Alert.alert('Error', 'Something went wrong while downloading the file.');
    }
  };

  const buttonRender = () => (
    <View style={styles.buttonContainer}>
      <OLMSButton
        title="Cancel"
        onPress={handleClose}
        buttonSizeStyle={styles.cancelBtnSize}
        buttonStyle={styles.cancelBtnText}
      />
      <OLMSButton
        title="Download"
        onPress={handleDownload}
        buttonSizeStyle={styles.downloadBtnSize}
        buttonStyle={styles.downloadBtnText}
      />
    </View>
  );

  if (!pdfBase64) {
    return (
      <>
        <ActivityIndicator size="large" color="blue" />
        {buttonRender()}
      </>
    );
  }

  return (
    <>
      <View style={styles.pdfContainer}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          horizontal={true}
          contentContainerStyle={styles.pdfScrollView}>
          <Pdf source={{ uri: pdfBase64 }} style={styles.pdf} />
        </ScrollView>
      </View>
      {buttonRender()}
    </>
  );
};

export default ResponsiblePersonPreview;

const styles = StyleSheet.create({
  pdfContainer: {
    height: Dimensions.get('window').height * 0.6,
    width: '100%',
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: 'transparent',
  },
  pdfScrollView: {
    flexDirection: 'column',
  },
  pdf: {
    width: Dimensions.get('window').width * 0.8,
    height: '100%',
    backgroundColor: 'transparent',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignContent: 'center',
  },
  downloadBtnSize: {
    width: 100,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  cancelBtnSize: {
    width: 100,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
    backgroundColor: theme.colors.olms_primary_white,
    borderColor: theme.colors.olms_success_green,
  },
  downloadBtnText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  cancelBtnText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_black,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
});
