import React, { useEffect, useState } from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  Image,
  Dimensions,
  Platform,
  // Alert,
} from 'react-native';
import Pdf from 'react-native-pdf';
import OLMSButton from './OLMSButton';
import ShowModal from './ShowModal';
// import RNFetchBlob from 'react-native-blob-util';
import base64 from 'react-native-base64';
import { theme } from '../../theme/core';
import preview from '../assets/PreviewIcon.png';
import docs from '../assets/document.png';
import { downloadPDF } from '../utilities/pdf-download';

interface PreviewCheckProps {
  text: string;
  onPress?: () => void;
  pdfBytes?: Uint8Array | null;
  pdfBase64Input?: string;
  fileName: string;
  isActive?: boolean;
}

const PreviewCheck: React.FC<PreviewCheckProps> = ({ text, onPress, pdfBytes, pdfBase64Input, fileName }) => {
  const [pdfBase64, setPdfBase64] = useState<string>();
  const [isModalVisible, setIsModalVisible] = useState(false);

  useEffect(() => {
    if (!isModalVisible) return;
    if (pdfBase64Input) {
      setPdfBase64(`data:application/pdf;base64,${pdfBase64Input}`);
    } else if (pdfBytes) {
      const base64String = base64.encode(
        String.fromCharCode(...(Object.values(pdfBytes) as unknown as number[])),
      );
      setPdfBase64(`data:application/pdf;base64,${base64String}`);
    }
  }, [isModalVisible , pdfBytes, pdfBase64Input]);

  const handlePreviewss = () => {
    if (!pdfBase64) {
      onPress?.(); // fetch if not already loaded
    }
    setIsModalVisible(true);
  };

  const handleDownload = async () => {
    if (pdfBase64) {
      await downloadPDF(pdfBase64, fileName);
    }
    // try {
    //   if (!pdfBase64 || !/^data:application\/pdf;base64,/.test(pdfBase64)) {
    //     Alert.alert('Download Failed', 'Invalid PDF data.');
    //     return;
    //   }

    //   const base64Data = pdfBase64.replace(/^data:application\/pdf;base64,/, '');
    //   const dirs = RNFetchBlob.fs.dirs;
    //   const path =
    //     Platform.OS === 'ios'
    //       ? `${dirs.DocumentDir}/${fileName || 'application-form'}.pdf`
    //       : `${dirs.DownloadDir}/${fileName || 'application-form'}.pdf`;

    //   await RNFetchBlob.fs.writeFile(path, base64Data, 'base64');

    //   if (Platform.OS === 'android') {
    //     RNFetchBlob.android.addCompleteDownload({
    //       title: fileName || 'application-form',
    //       description: 'File downloaded',
    //       mime: 'application/pdf',
    //       path: path,
    //       showNotification: true,
    //     });
    //   }

    //   Alert.alert('Success', 'File downloaded successfully.');
    // } catch (error) {
    //   console.error('Download error:', error);
    //   Alert.alert('Error', 'Something went wrong while downloading the file.');
    // }
  };

  const handleClose = () => {
    setIsModalVisible(false);
    setPdfBase64(undefined);    // ← clear the cached base64 so next open re-fetches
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

  return (
    <View style={styles.upload_documents}>
      <Image source={docs} />
      <Text style={styles.upload_text}>{text}</Text>
      <TouchableOpacity onPress={() => handlePreviewss()}>
        <Image source={preview} />
      </TouchableOpacity>
      <ShowModal visible={isModalVisible} onClose={handleClose}>
        <View style={styles.pdfContainer}>
          {pdfBase64 ? (
            <Pdf source={{ uri: pdfBase64 }} style={styles.pdf} />
          ) : (
            <Text>Loading PDF...</Text>
          )}
        </View>
        {buttonRender()}
      </ShowModal>
    </View>
  );
};

export default PreviewCheck;

const styles = StyleSheet.create({
  upload_documents: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.olms_primary_white,
    borderWidth: 1,
    borderColor: theme.colors.olms_primary_dark,
    borderRadius: 5,
    padding: 10,
    width: '100%',
    marginVertical: 5,
    gap: 10,
  },
  upload_text: {
    color: theme.colors.olms_primary_black,
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '700',
    flex: 1,
    fontFamily: theme.fonts.olms_regular,
    letterSpacing: 0,
    textAlign: 'left',
    opacity: 1,
  },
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
