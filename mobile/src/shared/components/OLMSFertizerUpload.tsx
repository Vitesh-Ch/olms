import { useEffect, useState } from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  Image,
  Alert,
  Platform,
  Modal,
  Pressable,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import LinearGradient from 'react-native-linear-gradient';
import { theme } from '../../theme/core';
import { Document, Upload } from '../../../shared/interfaces/document/document.interface';
import uploadIcon from '../assets/uploadIcon.png';
import successIcon from '../assets/Fertilizerupload.png';
import { pick } from '@react-native-documents/picker';
import { fileCompression } from '../utilities/file-compression';
import { useLoadingSpinner } from './OLMSLoading';

interface OLMSFertilizerUploadProps<T extends FieldValues> {
  text: string;
  name: Path<T>;
  control: Control<T>;
  label: string;
  errorMessage?: string | null;
  handleSelectFile: (upload: Upload) => void;
  handleRemoveFile: (name: string) => void;
  fileType?: 'pdf' | 'image' | 'both';
  requiredDocs?: number;
  showInstructionModal?: boolean;
  instructionText?: string;
  instructionImage?: any;
}

const OLMSFertilizerUpload = <T extends FieldValues>({
  text,
  name,
  control,
  label,
  errorMessage,
  handleSelectFile,
  handleRemoveFile,
  fileType,
  requiredDocs = 1,
  showInstructionModal = false,
  instructionText = 'Please sign and upload scanned copy below',
  instructionImage,
}: OLMSFertilizerUploadProps<T>) => {
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [docsUploaded, setDocsUploaded] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const { showLoading, hideLoading } = useLoadingSpinner();

  const getFileTypes = (fileTypes: 'image' | 'pdf' | 'both') => {
    if (Platform.OS === 'ios') {
      switch (fileTypes) {
        case 'both':
          return ['public.jpeg', 'public.png', 'com.adobe.pdf'];
        case 'image':
          return ['public.jpeg', 'public.png', 'com.adobe.pdf'];
        case 'pdf':
          return ['com.adobe.pdf'];
      }
    } else {
      switch (fileTypes) {
        case 'image':
          return ['image/jpeg', 'image/png'];
        case 'pdf':
          return ['application/pdf'];
        case 'both':
          return ['image/jpeg', 'image/png', 'application/pdf'];
      }
    }
  };

  const handleUploadFile = async () => {
    try {
      showLoading();
      const fileTypes = fileType ?? 'pdf';
      const result = await pick({
        allowMultiSelection: false,
        type: getFileTypes(fileTypes),
      });

      if (!result || result.length === 0) {
        Alert.alert('No files selected.');
        return;
      }

      const newDocuments = await Promise.all(
        result.map(async (file) => {
          const { name, uri, type } = file;

          if (!uri) {
            return null;
          }

          const fileType = type ?? 'application/octet-stream';
          const base64Url = await fileCompression(uri, fileType);

          return { name: name ?? 'Unknown', base64: base64Url, text: text };
        }),
      );

      const validDocuments = newDocuments.filter((doc) => doc !== null) as Upload[string];

      if (validDocuments.length === 0) return;

      const labeledDocuments = { [label]: validDocuments };

      handleSelectFile(labeledDocuments);
      setDocsUploaded((prev) => prev + 1);
      setModalVisible(false);
    } catch (error) {
      console.error('File selection error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = (doc: string) => {
    handleRemoveFile(doc);
    setDocsUploaded((prev) => Math.max(0, prev - 1));
  };

  const handlePress = () => {
    if (showInstructionModal && !isRequirementMet) {
      setModalVisible(true);
    } else if (!isRequirementMet) {
      handleUploadFile();
    }
  };

  const isRequirementMet = docsUploaded >= requiredDocs;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value } }) => {
        useEffect(() => {
          const normalizeSelectedFiles = (data: Document[] | Document | undefined): string[] => {
            if (Array.isArray(data)) {
              return data.map((doc) => doc.name);
            } else if (data && typeof data === 'object' && 'name' in data) {
              return [data.name];
            }
            return [];
          };
          const normalizedFiles = normalizeSelectedFiles(value);
          setSelectedFiles(normalizedFiles);
          // Sync docsUploaded with actual form value
          setDocsUploaded(normalizedFiles.length);
        }, [value]);

        return (
          <View>
            {/* Instruction Modal with Gradient Background */}
            <Modal
              animationType="slide"
              transparent={true}
              visible={modalVisible}
              onRequestClose={() => setModalVisible(false)}>
              <LinearGradient
                colors={['#4BBA5C', '#0B5F72']}
                style={modalStyles.modalBackground}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}>
                <View style={modalStyles.modalContent}>
                  <View style={modalStyles.flexReverse}>
                    <Ionicons
                      name="close-sharp"
                      size={20}
                      color="#2F4859"
                      onPress={() => setModalVisible(false)}
                    />
                  </View>

                  <View style={modalStyles.alignItemsCenter}>
                    <Text style={modalStyles.modalHeadingText}>{instructionText}</Text>

                    {instructionImage && (
                      <Image
                        source={instructionImage}
                        style={modalStyles.modalImage}
                        resizeMode="contain"
                      />
                    )}

                    <View style={modalStyles.buttonContainer}>
                      <Pressable
                        style={[modalStyles.button, modalStyles.cancelButton]}
                        onPress={() => setModalVisible(false)}>
                        <Text style={modalStyles.buttonText}>Cancel</Text>
                      </Pressable>
                      <Pressable
                        style={[modalStyles.button, modalStyles.uploadButton]}
                        onPress={handleUploadFile}>
                        <Text style={modalStyles.buttonText}>Upload Document</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              </LinearGradient>
            </Modal>

            {/* Main Component */}
            <View style={styles.upload_documents}>
              <TouchableOpacity
                style={styles.touchableContainer}
                onPress={handlePress}
                disabled={isRequirementMet}>
                <View style={styles.upload_left}>
                  <Ionicons
                    name="document-text"
                    size={theme.fontSizes.olms_x_large}
                    color={theme.colors.olms_dark_teal}
                  />
                  <Text style={styles.upload_text}>{text}</Text>
                </View>
                <Image source={isRequirementMet ? uploadIcon : successIcon} />
              </TouchableOpacity>
              {selectedFiles.length > 0 && (
                <View style={styles.documentList}>
                  {selectedFiles.map((doc, index) => (
                    <View key={index} style={styles.documentItem}>
                      <Text style={styles.documentText}>{doc}</Text>
                      <TouchableOpacity onPress={() => handleRemove(doc)}>
                        <Ionicons
                          name="trash-outline"
                          size={theme.fontSizes.olms_normal}
                          color={theme.colors.olms_error_red}
                        />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </View>
            {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
            {!isRequirementMet && requiredDocs > 1 && (
              <Text style={styles.requirementText}>
                {`${requiredDocs - docsUploaded} more document(s) required`}
              </Text>
            )}
          </View>
        );
      }}
    />
  );
};

// Original styles
const styles = StyleSheet.create({
  upload_documents: {
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    backgroundColor: theme.colors.olms_primary_white,
    borderWidth: 1,
    borderColor: theme.colors.olms_primary_dark,
    borderRadius: 5,
    padding: 10,
    width: '100%',
    marginVertical: 5,
  },
  touchableContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  upload_left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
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
    margin: 5,
  },
  documentList: {
    marginTop: 10,
    width: '100%',
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    margin: 5,
  },
  documentText: {
    color: theme.colors.olms_primary_black,
    fontSize: theme.fontSizes.olms_small,
    fontFamily: theme.fonts.olms_regular,
    flex: 1,
  },
  errorText: {
    color: theme.colors.olms_error_red,
    fontSize: theme.fontSizes.olms_small,
    marginBottom: 5,
  },
  requirementText: {
    color: theme.colors.olms_error_red,
    fontSize: theme.fontSizes.olms_small,
    marginBottom: 5,
  },
});

// New modal styles matching VerificationModal
const modalStyles = StyleSheet.create({
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '95%',
  },
  flexReverse: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  alignItemsCenter: {
    alignItems: 'center',
    padding: 10,
  },
  modalHeadingText: {
    color: '#2F4859',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  modalImage: {
    width: 150,
    height: 150,
    marginVertical: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 20,
  },
  button: {
    padding: 12,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '48%',
  },
  cancelButton: {
    backgroundColor: theme.colors.olms_error_red,
  },
  uploadButton: {
    backgroundColor: theme.colors.olms_dark_teal,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default OLMSFertilizerUpload;
