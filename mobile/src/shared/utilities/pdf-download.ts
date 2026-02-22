import { Alert, Platform } from 'react-native';
import RNFetchBlob from 'react-native-blob-util';

export const downloadPDF = async (pdf: string, fileName?: string) => {
  try {
    if (!pdf || !/^data:application\/pdf;base64,/.test(pdf)) {
      Alert.alert('Download Failed', 'Invalid PDF data.');
      return;
    }

    const base64Data = pdf.replace(/^data:application\/pdf;base64,/, '');
    const dirs = RNFetchBlob.fs.dirs;
    const path =
      Platform.OS === 'ios'
        ? `${dirs.DocumentDir}/${fileName || 'application-form'}.pdf`
        : `${dirs.DownloadDir}/${fileName || 'application-form'}.pdf`;
    await RNFetchBlob.fs.writeFile(path, base64Data, 'base64');

    if (Platform.OS === 'android') {
      await RNFetchBlob.android.addCompleteDownload({
        title: fileName || 'application-form',
        description: 'File downloaded successfully.',
        mime: 'application/pdf',
        path: path,
        showNotification: true,
      });
      Alert.alert('Success', 'File downloaded successfully.');
    } else if (Platform.OS === 'ios') {
      Alert.alert('Success', 'File saved to Documents folder');
    }
  } catch (error) {
    console.error('Download error:', error);
    Alert.alert('Error', 'Download failed');
  }
};
