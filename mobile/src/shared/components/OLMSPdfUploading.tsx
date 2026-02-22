/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from 'react';
import { Text, Image, StyleSheet, TouchableOpacity, View, Alert, Platform } from 'react-native';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import { theme } from '../../theme/core';
import { Document } from '../../../shared/interfaces/document/document.interface';
import Feather from 'react-native-vector-icons/Feather';
import { useLoadingSpinner } from './OLMSLoading';
import { useSeeds } from '../../composable/seeds';
import { pick } from '@react-native-documents/picker';
import { fileCompression } from '../utilities/file-compression';
import { styles } from '../../theme/stylesheet';
import upload from '../assets/upload.png';

interface OlmsPdfuploadingProps<T extends FieldValues> {
  title?: string;
  description: string;
  errorMessage?: string;
  name: Path<T>;
  control: Control<T>;
  application: any;
  label: string;
  subTitle?: string;
}

const OlmsPdfuploading = <T extends FieldValues>({
  title,
  description,
  errorMessage,
  name,
  control,
  application,
  label,
  subTitle,
}: OlmsPdfuploadingProps<T>) => {
  const [selectedFile, setSelectedFile] = useState<{ name: string; url: string } | null>(null);
  const [isPickerActive, setIsPickerActive] = useState(false);

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();
  const MAX_FILE_SIZE = 10 * 1024 * 1024;

  const SelectFile = async (onChange: (value: Document[] | Document) => void) => {
    if (isPickerActive) return;
    setIsPickerActive(true);
    showLoading();

    try {
      const selectedFiles = await pick({
        allowMultiSelection: false,
        type: Platform.OS === 'ios' ? ['com.adobe.pdf'] : ['application/pdf'],
      });

      if (!selectedFiles || selectedFiles.length === 0) {
        console.error('No file selected');
        return;
      }

      const file = selectedFiles[0];
      if (file.size && file.size > MAX_FILE_SIZE) {
        Alert.alert('File size exceeds 10MB. Please select a smaller file.');
        return;
      }
      if (!file.uri) return;

      const base64Url = await fileCompression(file.uri, file.type ?? 'application/octet-stream');
      const document = { name: file.name ?? 'Unknown', base64: base64Url, text: subTitle !== undefined ? subTitle : title };

      const labeledDocuments = { [label]: [document] };

      const res = await fileUpload(application?.id, labeledDocuments);
      if (res?.[label]?.[0]) {
        const fileData: Document = {
          url: res[label][0].url,
          name: res[label][0].name,
          id: res[label][0].id,
          label: title,
        };
        setSelectedFile({
          name: fileData.name,
          url: fileData.url,
        });

        if (Array.isArray(name)) {
          onChange([fileData]);
        } else {
          onChange(fileData);
        }
      }
    } catch (error) {
      console.error('File selection error:', error);
    } finally {
      setIsPickerActive(false);
      hideLoading();
    }
  };

  const handleRemove = (url: string) => {
    if (!url || !application?.id) return;
    showLoading();
    try {
      const id = application?.id;

      const updatedApplication: any = {
        ...application,
        formData: {
          ...application.formData,
          applicantDetails: {
            ...application.formData.applicantDetails,
            photo: {} as Document,
          },
        },
      };
      deleteUploadFile(url, id, updatedApplication);
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => {
        useEffect(() => {
          if (Array.isArray(value)) {
            if (value.length > 0) {
              setSelectedFile({
                name: value.name,
                url: value.url,
              });
            } else {
              setSelectedFile(null);
            }
          } else if (value && typeof value === 'object') {
            if (value && typeof value === 'object' && 'name' in value && 'url' in value) {
              const typedValue = value as { name: string; url: string };
              setSelectedFile({
                name: typedValue.name,
                url: typedValue.url,
              });
            }
          } else {
            setSelectedFile(null);
          }
        }, [value]);
        return (
          <>
            <View style={fileUploaderStyles.container}>
              <TouchableOpacity
                onPress={() => SelectFile(onChange)}
                activeOpacity={0.7}
                style={fileUploaderStyles.uploadArea}
                disabled={isPickerActive}>
                <Image source={upload} style={fileUploaderStyles.image} resizeMode="contain" />
                <Text style={fileUploaderStyles.heading}>{title}</Text>
                {subTitle && <Text style={fileUploaderStyles.subTitle}>{subTitle}</Text>}
                <Text style={fileUploaderStyles.description}>{description}</Text>
              </TouchableOpacity>
              {selectedFile && (
                <View style={fileUploaderStyles.fileNameContainer}>
                  <Text style={fileUploaderStyles.fileNames}>{selectedFile.name}</Text>
                  <TouchableOpacity
                    onPress={() => {
                      handleRemove(value?.url);
                      setSelectedFile(null);
                      onChange(null);
                    }}>
                    <Feather name="trash" size={20} color="red" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
            {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
          </>
        );
      }}
    />
  );
};

export default OlmsPdfuploading;

const fileUploaderStyles = StyleSheet.create({
  container: {
    width: '100%',
    height: 'auto',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#008F83',
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    marginTop: 20,
  },
  uploadArea: {
    alignItems: 'center',
  },
  image: {
    width: 50,
    height: 50,
    marginBottom: 5,
  },
  heading: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
  },
  description: {
    fontSize: 10,
    color: theme.colors.olms_primary_black,
    textAlign: 'center',
    marginTop: 4,
    fontWeight: 'bold',
  },
  fileNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.olms_light_gray_3,
    padding: 8,
    borderRadius: 5,
    marginTop: 8,
    width: '100%',
    justifyContent: 'space-between',
  },
  fileNames: {
    fontSize: 14,
    color: '#000',
    flexShrink: 1,
  },
  imageContainer: {
    alignItems: 'center',
  },
  uploadedImage: {
    width: 150,
    height: 150,
    borderRadius: 5,
  },
  subTitle: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_dark_cyan,
    textAlign: 'center',
  },
});
