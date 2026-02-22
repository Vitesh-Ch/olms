import RNFS from 'react-native-fs';

export const fileCompression = async (uri: string, type: string): Promise<string> => {
  console.log('File compression started:', type);
  try {
    const base64Data = await RNFS.readFile(uri, 'base64');
    return `data:${type};base64,${base64Data}`;
  } catch (error) {
    console.error('Base64 compression error:', error);
    throw error;
  }
};
