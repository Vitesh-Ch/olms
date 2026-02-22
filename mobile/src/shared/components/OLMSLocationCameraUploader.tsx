import React, { useEffect, useState } from 'react';
import { Text, Image, StyleSheet, TouchableOpacity, View, ImageSourcePropType, Alert, Platform, Linking } from 'react-native';
import { launchCamera, MediaType, PhotoQuality, Asset, ImagePickerResponse } from 'react-native-image-picker';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import { styles } from '../../theme/stylesheet';
import { theme } from '../../theme/core';
import { Document, Upload } from '../../../shared/interfaces/document/document.interface';
import Feather from 'react-native-vector-icons/Feather';
import { useLoadingSpinner } from './OLMSLoading';
import { useSeeds } from '../../composable/seeds';
import upload from '../assets/upload.png';
import { usePreview } from '../../composable/Pdf';
import { getCurrentLocation } from '../utilities/locatoinPermission';
import { check, request, PERMISSIONS, RESULTS, openSettings } from 'react-native-permissions';
import OLMSInputField from './OLMSInputField';

interface OLMSLocationCameraUploaderProps<T extends FieldValues> {
  imageSource?: ImageSourcePropType;
  title: string;
  description?: string;
  errorMessage?: string;
  name: Path<T>;    
  latitudeName: Path<T>; 
  longitudeName: Path<T>; 
  control: Control<T>;
  setValue: (name: Path<T>, value: any) => void; 
  id?: string; 
  label?: string; 
  subTitle?: string;
  onRemove?: (url: string, label: string) => void; 
  editable?: boolean;
  applicationData?: any; 
  enableBackendUpload?: boolean; 
}

const OLMSLocationCameraUploader = <T extends FieldValues>({
  title,
  description,
  errorMessage,
  name,
  latitudeName,
  longitudeName,
  control,
  setValue,
  id,
  label,
  subTitle,
  onRemove,
  editable = true,
  applicationData,
  enableBackendUpload = false, 
}: OLMSLocationCameraUploaderProps<T>) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [locationEnabled, setLocationEnabled] = useState<boolean>(false);
  const [localCapturedImage, setLocalCapturedImage] = useState<{
    uri: string;
    base64: string;
    type?: string;
    fileName?: string;
  } | null>(null);

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds(); 
  const { getPDF } = usePreview();

  const checkLocationPermission = async (): Promise<boolean> => {
    try {
      const locationPermission = Platform.OS === 'ios' 
        ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE 
        : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

      const result = await check(locationPermission);
      
      if (result === RESULTS.GRANTED) {
        return true;
      } else if (result === RESULTS.DENIED) {
        const requestResult = await request(locationPermission);
        return requestResult === RESULTS.GRANTED;
      } else {
        return false;
      }
    } catch (error) {
      console.error('Error checking location permission:', error);
      return false;
    }
  };

  const checkCameraPermission = async (): Promise<boolean> => {
    try {
      const cameraPermission = Platform.OS === 'ios'
        ? PERMISSIONS.IOS.CAMERA
        : PERMISSIONS.ANDROID.CAMERA;

      const result = await check(cameraPermission);
      
      if (result === RESULTS.GRANTED) {
        return true;
      } else if (result === RESULTS.DENIED) {
        const requestResult = await request(cameraPermission);
        return requestResult === RESULTS.GRANTED;
      } else {
        return false;
      }
    } catch (error) {
      console.error('Error checking camera permission:', error);
      return false;
    }
  };

  const showLocationPermissionAlert = () => {
    Alert.alert(
      'Location Permission Required',
      'Please enable location services to capture photos with location data. This will redirect you to device settings.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Open Settings',
          onPress: () => {
            openSettings().catch(() => {
              Alert.alert('Error', 'Unable to open settings');
            });
          },
        },
      ],
      { cancelable: false }
    );
  };

  const capturePhoto = async (): Promise<Asset | null> => {
    return new Promise((resolve, reject) => {
      console.log('Launching camera with options...');
      launchCamera(
        {
          mediaType: 'photo' as MediaType,
          quality: 0.7 as PhotoQuality,
          includeBase64: true,
          saveToPhotos: false,
          maxWidth: 1920,
          maxHeight: 1920,
        },
        (response: ImagePickerResponse) => {
          console.log('Camera response:', {
            didCancel: response.didCancel,
            errorMessage: response.errorMessage,
            errorCode: response.errorCode,
            assetsCount: response.assets?.length || 0,
          });

          if (response.didCancel) {
            console.log('User cancelled camera');
            return resolve(null);
          }

          if (response.errorMessage || response.errorCode) {
            const errorMsg = response.errorMessage || `Error code: ${response.errorCode}`;
            console.error('Camera Error:', errorMsg, response.errorCode);
            return reject(new Error(errorMsg));
          }

          if (!response.assets || response.assets.length === 0) {
            console.error('No assets in camera response');
            return reject(new Error('No photo was captured'));
          }

          const asset = response.assets[0];
          if (!asset.base64) {
            console.error('Photo captured but base64 is missing');
            return reject(new Error('Photo data is missing. Please try again.'));
          }

          console.log('Photo captured successfully:', {
            fileName: asset.fileName,
            type: asset.type,
            base64Length: asset.base64?.length || 0,
          });

          resolve(asset);
        },
      );
    });
  };

  const openCamera = async (
    onChange: (value: Document) => void,
    setLatitude: (value: number) => void,
    setLongitude: (value: number) => void,
  ) => {
    try {
      console.log('Checking location permission...');
      const hasLocationPermission = await checkLocationPermission();
      
      if (!hasLocationPermission) {
        console.log('Location permission denied');
        showLocationPermissionAlert();
        return;
      }
      console.log('Location permission granted');

      console.log('Checking camera permission...');
      const hasCameraPermission = await checkCameraPermission();
      
      if (!hasCameraPermission) {
        console.log('Camera permission denied');
        Alert.alert(
          'Camera Permission Required',
          'Please enable camera permission to take photos.',
          [
            {
              text: 'Cancel',
              style: 'cancel',
            },
            {
              text: 'Open Settings',
              onPress: () => {
                openSettings().catch(() => {
                  Alert.alert('Error', 'Unable to open settings');
                });
              },
            },
          ]
        );
        return;
      }
      console.log('Camera permission granted');

      showLoading();
      
      try {
        console.log('Getting current location...');
        const locationData = await getCurrentLocation();
        
        if (!locationData) {
          console.error('Failed to get location data');
          Alert.alert('Error', 'Unable to get location. Please ensure location services are enabled.');
          hideLoading();
          return;
        }
        console.log('Location captured:', locationData);

        console.log('Opening camera...');
        const capturedPhoto = await capturePhoto();
        
        if (!capturedPhoto) {
          console.log('User cancelled camera or no photo captured');
          hideLoading();
          return;
        }

        if (!capturedPhoto.base64) {
          console.error('Photo captured but base64 is missing');
          Alert.alert('Error', 'Photo captured but data is missing. Please try again.');
          hideLoading();
          return;
        }
        console.log('Photo captured successfully');

        setLatitude(locationData.latitude);
        setLongitude(locationData.longitude);
        setLocationEnabled(true);

        const fileExtension = capturedPhoto.type?.split('/')[1] || 'jpeg';
        const fileName = capturedPhoto.fileName || `camera_${Date.now()}.${fileExtension}`;
        const base64Uri = `data:${capturedPhoto.type};base64,${capturedPhoto.base64}`;

        if (enableBackendUpload) {
          if (!id || !label) {
            throw new Error('Application ID and label are required when enableBackendUpload is true');
          }

          const upload: Upload = {
            [label]: [{ name: fileName, base64: base64Uri, text: title }],
          };

          if (!id || id.trim() === '' || id === 'test-application-id-123') {
            console.warn('Warning: Using test application ID. Upload may fail if backend requires valid ID.');
          }

          console.log('Uploading image to backend...', { id, label, fileName });
          
          let res;
          try {
            res = await fileUpload(id, upload);
            console.log('Upload response:', res);
          } catch (uploadError: any) {
            console.error('Upload API call failed:', uploadError);
            throw new Error(`Upload failed: ${uploadError?.response?.data?.message || uploadError?.message || 'Network or server error'}`);
          }
          
          if (res && res[label] && res[label][0]) {
            const uploadedDocument = res[label][0];
            const file: Document = {
              url: uploadedDocument.url,
              type: capturedPhoto.type || 'image/jpeg',
              name: uploadedDocument.name || fileName,
              base64Url: base64Uri,
              label: uploadedDocument.label,
              id: uploadedDocument.id,
            };
            console.log('Image uploaded successfully:', file);
            onChange(file);
          } else {
            console.error('Upload response format is incorrect:', res);
            console.error('Expected structure: res[label][0], where label =', label);
            throw new Error(`Upload response format is incorrect. Expected res["${label}"][0], but got: ${JSON.stringify(res)}. Make sure the application ID is valid.`);
          }
        } else {
          console.log('Local preview mode - storing image locally');
          
          setLocalCapturedImage({
            uri: capturedPhoto.uri || base64Uri,
            base64: capturedPhoto.base64 || '',
            type: capturedPhoto.type || 'image/jpeg',
            fileName: fileName,
          });

          const localFile: Document = {
            url: capturedPhoto.uri || base64Uri, 
            type: capturedPhoto.type || 'image/jpeg',
            name: fileName,
            base64Url: base64Uri,
            label: label || 'photo',
          };
          onChange(localFile);
          
          setSelectedImage(base64Uri);
        }
      } catch (error: any) {
        console.error('Error in camera capture flow:', error);
        const errorMessage = error?.message || 'Unknown error';
        if (errorMessage.includes('location') || errorMessage.includes('Location')) {
          Alert.alert('Location Error', 'Failed to get location. Please ensure location services are enabled and try again.');
        } else if (errorMessage.includes('Camera') || errorMessage.includes('camera')) {
          Alert.alert('Camera Error', 'Failed to open camera. Please ensure camera permission is granted and try again.');
        } else if (errorMessage.includes('Upload') || errorMessage.includes('upload') || errorMessage.includes('network')) {
          Alert.alert('Upload Error', 'Failed to upload image. Please check your internet connection and try again.');
        } else if (errorMessage.includes('response format')) {
          Alert.alert('Upload Error', `Upload failed: ${errorMessage}. Application ID: ${id}`);
        } else {
          Alert.alert('Error', `Failed to capture photo: ${errorMessage}`);
        }
      } finally {
        hideLoading();
      }
    } catch (error: any) {
      console.error('Outer error in openCamera:', error);
      hideLoading();
      Alert.alert('Error', `Failed to start camera: ${error?.message || 'Unknown error'}`);
    }
  };

  const handleRemove = async (url: string, imageLabel: string) => {
    try {
      if (onRemove) {
        onRemove(url, imageLabel);
      } else {
        if (url && id) {
          showLoading();
          try {
            await deleteUploadFile(url, id, applicationData);
            console.log('Image deleted from backend:', url);
          } catch (error) {
            console.error('Error deleting image from backend:', error);
            Alert.alert('Error', 'Failed to delete image from server');
          } finally {
            hideLoading();
          }
        }
      }
    } catch (error) {
      console.error('Error in handleRemove:', error);
    }
  };

  return (
    <>
      <Controller
        control={control}
        name={latitudeName}
        render={({ field: { value: latitudeValue } }) => {
          useEffect(() => {
            if (latitudeValue && typeof latitudeValue === 'number') {
              setLocationEnabled(true);
            }
          }, [latitudeValue]);
          return <></>;
        }}
      />
      <Controller
        control={control}
        name={longitudeName}
        render={() => {
          return <></>;
        }}
      />
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, value } }) => {
          const latitudeValue = control._getWatch(latitudeName);
          const longitudeValue = control._getWatch(longitudeName);

          useEffect(() => {
            const updateImageDisplay = async () => {
              try {
                if (localCapturedImage?.base64) {
                  const imageUri = `data:${localCapturedImage.type || 'image/jpeg'};base64,${localCapturedImage.base64}`;
                  setSelectedImage(imageUri);
                  return;
                }

                if (value?.url || value?.base64Url) {
                  if (value.url?.startsWith('data:') || value.base64Url?.startsWith('data:')) {
                    setSelectedImage(value.base64Url || value.url);
                    return;
                  }

                  if (enableBackendUpload && value.url && !value.url.startsWith('data:')) {
                    try {
                      const response = await getPDF(value.url);
                      if (response && response.base64) {
                        setSelectedImage(`data:${response.contentType};base64,${response.base64}`);
                        return;
                      }
                    } catch (e) {
                      console.error('Error fetching image from backend:', e);
                    }
                  }

                  if (value.url) {
                    setSelectedImage(value.url);
                    return;
                  }
                }

                setSelectedImage(null);
              } catch (e) {
                console.error('Error updating image display:', e);
                if (localCapturedImage?.base64) {
                  setSelectedImage(`data:${localCapturedImage.type || 'image/jpeg'};base64,${localCapturedImage.base64}`);
                } else {
                  setSelectedImage(null);
                }
              }
            };
            updateImageDisplay();
          }, [value, localCapturedImage, enableBackendUpload]);

          useEffect(() => {
            if (latitudeValue && longitudeValue) {
              setLocationEnabled(true);
            }
          }, [latitudeValue, longitudeValue]);

          const handleCameraPress = () => {
            const setLatitudeValue = (val: number) => {
              setValue(latitudeName, val);
            };
            const setLongitudeValue = (val: number) => {
              setValue(longitudeName, val);
            };
            openCamera(onChange, setLatitudeValue, setLongitudeValue);
          };

          const handleRemoveImage = async () => {
            if (value?.url) {
              if (enableBackendUpload && label) {
                await handleRemove(value.url, label);
              }
            }
            setSelectedImage(null);
            setLocalCapturedImage(null);
            onChange({} as Document);
            setValue(latitudeName, undefined);
            setValue(longitudeName, undefined);
            setLocationEnabled(false);
          };

          return (
            <View>
              {locationEnabled && latitudeValue && longitudeValue && (
                <View style={cameraUploaderStyles.locationContainer}>
                  <View style={cameraUploaderStyles.locationInputContainer}>
                    <View style={cameraUploaderStyles.locationInputWrapper}>
                      <OLMSInputField
                        control={control}
                        name={latitudeName}
                        label="Latitude"
                        placeholder=""
                        disabled={true}
                        editable={false}
                        inputValue={latitudeValue?.toFixed(6) || 'N/A'}
                      />
                    </View>
                    <View style={cameraUploaderStyles.locationInputWrapper}>
                      <OLMSInputField
                        control={control}
                        name={longitudeName}
                        label="Longitude"
                        placeholder=""
                        disabled={true}
                        editable={false}
                        inputValue={longitudeValue?.toFixed(6) || 'N/A'}
                      />
                    </View>
                  </View>
                </View>
              )}

              <View
                style={[
                  cameraUploaderStyles.container,
                  errorMessage && !selectedImage ? cameraUploaderStyles.errorBorder : null,
                  editable ? null : { backgroundColor: theme.colors.olms_light_gray_3 },
                ]}
              >
                {selectedImage ? (
                  <View style={cameraUploaderStyles.imageContainer}>
                    <Image source={{ uri: selectedImage }} style={cameraUploaderStyles.uploadedImage} />
                    <View style={cameraUploaderStyles.fileNameContainer}>
                      <Text style={cameraUploaderStyles.fileNames} numberOfLines={1} ellipsizeMode="tail">
                        {value?.name}
                      </Text>
                      {editable && (
                        <TouchableOpacity
                          onPress={handleRemoveImage}
                          style={{ padding: 4 }}>
                          <Feather name="trash" size={20} color="red" />
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                ) : (
                  <TouchableOpacity
                    onPress={handleCameraPress}
                    activeOpacity={0.7}
                    disabled={!editable}
                    style={cameraUploaderStyles.uploadArea}>
                    <Image source={upload} style={cameraUploaderStyles.image} resizeMode="contain" />
                    <Text style={cameraUploaderStyles.heading}>{title}</Text>
                    {subTitle && <Text style={cameraUploaderStyles.subTitle}>{subTitle}</Text>}
                    {description && <Text style={cameraUploaderStyles.description}>{description}</Text>}
                    <View style={cameraUploaderStyles.cameraHint}>
                      <Feather name="camera" size={16} color={theme.colors.olms_success_green} />
                      <Text style={cameraUploaderStyles.cameraHintText}>Camera Only (with location)</Text>
                    </View>
                  </TouchableOpacity>
                )}
                {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
              </View>
            </View>
          );
        }}
      />
    </>
  );
};

const cameraUploaderStyles = StyleSheet.create({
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
    marginTop: 4,
  },
  locationContainer: {
    backgroundColor: theme.colors.olms_light_gray_3,
    padding: 12,
    borderRadius: 5,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.colors.olms_success_green,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  locationLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.olms_success_green,
    marginLeft: 6,
  },
  locationInputContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 10,
  },
  locationInputWrapper: {
    flex: 1,
  },
  cameraHint: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    padding: 6,
    backgroundColor: theme.colors.olms_light_gray_3,
    borderRadius: 4,
  },
  cameraHintText: {
    fontSize: 11,
    color: theme.colors.olms_success_green,
    marginLeft: 4,
    fontWeight: '600',
  },
});

export default OLMSLocationCameraUploader;

