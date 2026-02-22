import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View, StyleSheet, Image, Alert, Platform } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import { theme } from '../../theme/core';
import { Document, Upload } from '../../../shared/interfaces/document/document.interface';
import upload from '../assets/uploadIcon.png';
import { pick } from '@react-native-documents/picker';
import { fileCompression } from '../utilities/file-compression';
import { useLoadingSpinner } from './OLMSLoading';

interface OLMSFileUploadItemProps<T extends FieldValues> {
  text: string;
  name: Path<T>;
  control: Control<T>;
  label: string;
  errorMessage?: string | null;
  handleSelectFile: (upload: Upload) => void;
  handleRemoveFile: (name: string) => void;
  fileType?: 'pdf' | 'image' | 'both';
}

const OLMSFileUploadItem = <T extends FieldValues>({
  text,
  name,
  control,
  label,
  errorMessage,
  handleSelectFile,
  handleRemoveFile,
  fileType
}: OLMSFileUploadItemProps<T>) => {
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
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

          return { name: name ?? 'Unknown', base64: base64Url, text : text };
        }),
      );

      const validDocuments = newDocuments.filter((doc) => doc !== null) as Upload[string];

      if (validDocuments.length === 0) return;

      const labeledDocuments = { [label]: validDocuments };

      handleSelectFile(labeledDocuments);
    } catch (error) {
      console.error('File selection error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = (doc: string) => {
    handleRemoveFile(doc);
  };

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
        }, [value]);

        return (
          <View>
            <View style={styles.upload_documents}>
              <TouchableOpacity style={styles.touchableContainer} onPress={handleUploadFile}>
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
          </View>
        );
      }}
    />
  );
};
export default OLMSFileUploadItem;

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
