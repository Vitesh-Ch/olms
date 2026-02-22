import React, { useEffect, useState } from 'react';
import { Text, Image, StyleSheet, TouchableOpacity, View, ImageSourcePropType } from 'react-native';
import { launchImageLibrary, MediaType, PhotoQuality, Asset } from 'react-native-image-picker';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import { styles } from '../../theme/stylesheet';
import { theme } from '../../theme/core';
import { Document, Upload } from '../../../shared/interfaces/document/document.interface';
import Feather from 'react-native-vector-icons/Feather';
import { useLoadingSpinner } from './OLMSLoading';
import { useSeeds } from '../../composable/seeds';
import upload from '../assets/upload.png';
import { usePreview } from '../../composable/Pdf';

interface OlmsFileUploaderProps<T extends FieldValues> {
  imageSource?: ImageSourcePropType;
  title: string;
  description?: string;
  errorMessage?: string;
  name: Path<T>;
  control: Control<T>;
  id: string;
  label: string;
  subTitle?: string;
  onRemove?: (url: string) => void;
  editable?: boolean;
  isFertilizers?: boolean;
}

const OlmsFileUploader = <T extends FieldValues>({
  title,
  description,
  errorMessage,
  name,
  control,
  id,
  label,
  subTitle,
  onRemove,
  editable = true,
  isFertilizers,
}: OlmsFileUploaderProps<T>) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload } = useSeeds();
  const { getPDF } = usePreview();

  const pickImage = async (): Promise<Asset | null> => {
    return new Promise((resolve, reject) => {
      launchImageLibrary(
        {
          mediaType: 'photo' as MediaType,
          quality: 0.7 as PhotoQuality,
          includeBase64: true,
        },
        (response) => {
          if (response.didCancel) return resolve(null);
          if (response.errorMessage || response.errorCode) {
            console.error('Image Picker Error:', response.errorMessage || response.errorCode);
            return reject(new Error(response.errorMessage || 'Image picker error'));
          }
          resolve(response.assets?.[0] || null);
        },
      );
    });
  };

  const openGallery = async (onChange: (value: Document) => void) => {
    showLoading();
    try {
      const selectedFile = await pickImage();
      if (!selectedFile || !selectedFile.base64) return;

      const fileExtension = selectedFile.type?.split('/')[1] || 'unknown';
      const fileName = selectedFile.fileName || `image_${Date.now()}.${fileExtension}`;
      const base64Uri = `data:${selectedFile.type};base64,${selectedFile.base64}`;

      const upload: Upload = {
        [label]: [{ name: fileName, base64: base64Uri, text: title }],
      };
      const res = await fileUpload(id, upload);
      if (res && res[label] && res[label][0]) {
        const file: Document = {
          url: res[label][0].url,
          type: selectedFile.type,
          name: fileName,
          base64Url: base64Uri,
          label: res[label][0].label,
        };
        onChange(file);
      }
    } catch (error) {
      console.error('File upload failed:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (url: string) => {
    onRemove?.(url);
  };
  console.log('isFer88tilizers', isFertilizers);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => {
        // Handle both single Document and Document[] types
        const documentValue = Array.isArray(value) ? value[0] : value;
        const documentUrl = documentValue?.url;
        const documentName = documentValue?.name;

        useEffect(() => {
          const fetchData = async () => {
            try {
              if (documentUrl) {
                const response = await getPDF(documentUrl);
                if (response && response.base64) {
                  setSelectedImage(`data:${response.contentType};base64,${response.base64}`);
                } else {
                  setSelectedImage(null);
                }
              } else {
                // No value or no url coming from API/form → treat as no image
                setSelectedImage(null);
              }
            } catch (e) {
              // On any failure, treat as no image so red outline can show when needed
              setSelectedImage(null);
            }
          };
          fetchData();
        }, [documentUrl]);

        return (
          <View
            style={[
              fileUploaderStyles.container,
              isFertilizers && !selectedImage ? fileUploaderStyles.errorBorder : null,
              editable ? null : { backgroundColor: theme.colors.olms_light_gray_3 },
            ]}>
            {selectedImage ? (
              <View style={fileUploaderStyles.imageContainer}>
                <Image source={{ uri: selectedImage }} style={fileUploaderStyles.uploadedImage} />
                <View style={fileUploaderStyles.fileNameContainer}>
                  <Text style={fileUploaderStyles.fileNames} numberOfLines={1} ellipsizeMode="tail">
                    {documentName || 'Untitled Document'}
                  </Text>
                  {editable && (
                    <TouchableOpacity
                      onPress={() => {
                        if (documentUrl) {
                          handleRemove(documentUrl);
                        }
                        setSelectedImage(null);
                        onChange(Array.isArray(value) ? [] : {});
                      }}>
                      <Feather name="trash" size={20} color="red" />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => openGallery(onChange)}
                activeOpacity={0.7}
                disabled={!editable}
                style={fileUploaderStyles.uploadArea}>
                <Image source={upload} style={fileUploaderStyles.image} resizeMode="contain" />
                <Text style={fileUploaderStyles.heading}>{title}</Text>
                {subTitle && (
                  <Text
                    style={[
                      fileUploaderStyles.subTitle,
                      isFertilizers && !selectedImage ? fileUploaderStyles.subTitleError : null,
                    ]}>
                    {subTitle}
                  </Text>
                )}
                {description && <Text style={fileUploaderStyles.description}>{description}</Text>}
              </TouchableOpacity>
            )}
            {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
          </View>
        );
      }}
    />
  );
};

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
  errorBorder: {
    borderColor: theme.colors.olms_error_red,
    borderWidth: 2,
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
    fontSize: 12,
    color: theme.colors.olms_light_gray,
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
    textAlign: 'center',
    color: '#189C77',
  },
  subTitleError: {
    color: theme.colors.olms_error_red,
  },
});

export default OlmsFileUploader;
