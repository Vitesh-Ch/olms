import React, { useState } from 'react';
import { Text, TouchableOpacity, View, StyleSheet, Alert, Image } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { pick } from '@react-native-documents/picker';
import { theme } from '../../theme/core';
import { documentSchema } from '../../../shared/validation/validation-schema';
import { Upload } from '../../../shared/interfaces/document/document.interface';
import { fileCompression } from '../utilities/file-compression';
import upload from '../assets/document.png';
interface UploadItemProps {
  text: string;
  onDocumentUpload: (label: string, documents: Upload) => void;
  label: string;
  selectedFiles?: string[];
  onRemove: (doc: string, label: string) => void;
  errorMessage?: string | null;
}

const UploadItem: React.FC<UploadItemProps> = ({
  text,
  onDocumentUpload,
  label,
  selectedFiles,
  onRemove,
  errorMessage,
}) => {
  const [error, setError] = useState<string | null>(null);

  const handleSelectFile = async () => {
    try {
      const result = await pick({
        allowMultiSelection: true,
        type: ['application/pdf'],
      });

      if (!result || result.length === 0) {
        Alert.alert('No files selected.');
        return;
      }

      const newDocuments = await Promise.all(
        result.map(async (file) => {
          const { name, uri, type } = file;

          if (!uri) {
            setError('Invalid file selected.');
            return null;
          }

          const validation = documentSchema.safeParse({ name, uri, type });
          if (!validation.success) {
            setError(validation.error.errors[0].message);
            return null;
          }

          const fileType = type ?? 'application/octet-stream';
          const base64Url = await fileCompression(uri, fileType);

          return { name: name ?? 'Unknown', base64: base64Url };
        }),
      );

      const validDocuments = newDocuments.filter((doc) => doc !== null) as Upload[string];

      if (validDocuments.length === 0) return;

      setError(null);
      const labeledDocuments = { [label]: validDocuments };

      onDocumentUpload(label, labeledDocuments);
    } catch (error) {
      console.error('File selection error:', error);
      setError('Failed to select file. Please try again.');
    }
  };

  // Handle document deletion
  const handleDeleteDocument = (doc: string) => {
    onRemove(doc, label);
  };

  return (
    <View>
      <View style={styles.upload_documents}>
        <TouchableOpacity style={styles.touchableContainer} onPress={handleSelectFile}>
          <View style={styles.upload_left}>
            <Ionicons
              name="document-text"
              size={theme.fontSizes.olms_x_large}
              color={theme.colors.olms_dark_teal}
            />
            <Text style={styles.upload_text}>{text}</Text>
          </View>
          <Image source={upload} />
        </TouchableOpacity>
        {selectedFiles && selectedFiles.length > 0 && (
          <View style={styles.documentList}>
            {selectedFiles.map((doc, index) => (
              <View key={index} style={styles.documentItem}>
                <Text style={styles.documentText}>{doc}</Text>
                <TouchableOpacity onPress={() => handleDeleteDocument(doc)}>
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
      {error && <Text style={styles.errorText}>{error}</Text>}
      {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
    </View>
  );
};

export default UploadItem;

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
});
