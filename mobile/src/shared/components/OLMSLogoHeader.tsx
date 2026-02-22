import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import apGovLogo from '../assets/AP-Gov-Logo-mini.png';
import title from '../assets/mini-title.png';
import agriLogo from '../assets/agrilogo.png';
import applicantBackground from '../assets/applicant-background.png';
import authBackgroundImage from '../assets/auth-background.png';
import titleImage from '../assets/title.png';
import LinearGradient from 'react-native-linear-gradient';
import { theme } from '../../theme/core';
import { Asset, launchImageLibrary, MediaType, PhotoQuality } from 'react-native-image-picker';
import camera from '../assets/camera.png';
import { useLoadingSpinner } from './OLMSLoading';
import { useSeeds } from '../../composable/seeds';
import { usePreview } from '../../composable/Pdf';
import { Upload } from '../../../shared/interfaces/document/document.interface';
import { useProfile } from '../../composable/profile';
import { Document } from '../../../shared/interfaces/document/document.interface';
import { Applicant } from '../../../shared/interfaces/applicant/Applicant.interface';
import defaultAvatar from '../assets/avator.png';

const { width, height } = Dimensions.get('window');

type OLMSLogoHeaderProps = {
  children?: React.ReactNode;
  isAuth?: boolean;
  isGradient?: boolean;
  isHeight?: boolean;
  userDetails?: Applicant;
  onAvatarChange?: (newAvatar: Document) => void;

};

const OLMSLogoHeader = ({
  children,
  isAuth,
  isGradient,
  isHeight,
  userDetails,
  onAvatarChange
}: OLMSLogoHeaderProps) => {
  const [avatar, setAvatar] = useState(userDetails?.photo?.url);

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload } = useSeeds();
  const { getPDF } = usePreview();
  const { updateProfilePicture } = useProfile();
  useEffect(() => {
    const loadAvatar = async () => {
      if (userDetails?.photo?.url) {
        const response = await getPDF(userDetails.photo.url);
        if (response?.base64) {
          setAvatar(`data:${response.contentType};base64,${response.base64}`);
        }
      }
    };
    loadAvatar();
  }, [userDetails?.photo?.url]);


  const avatarSource = useMemo(() => {
    return typeof avatar === 'string' ? { uri: avatar } : defaultAvatar;
  }, [avatar]);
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

  const handleAvatarChange = async () => {
    showLoading();
    try {
      const selectedFile = await pickImage();
      if (!selectedFile || !selectedFile.base64) return;

      const fileExtension = selectedFile.type?.split('/')[1] || 'unknown';
      const fileName = selectedFile.fileName || `avatar_${Date.now()}.${fileExtension}`;
      const base64Uri = `data:${selectedFile.type};base64,${selectedFile.base64}`;

      const upload: Upload = {
        avatar: [{ name: fileName, base64: base64Uri }],
      };

      if (!userDetails?.id) {
        throw new Error('User ID is required for file upload');
      }

      const res = await fileUpload(userDetails.id, upload);
      const uploadedAvatar = res?.avatar?.[0];

      if (uploadedAvatar) {
        const uploadedDocument: Document = {
          id: uploadedAvatar.id,
          name: uploadedAvatar.name,
          base64Url: uploadedAvatar.base64Url,
          url: uploadedAvatar.url,
          type: selectedFile.type || 'image/jpeg',
        };

        const updatedUserData = {
          ...userDetails,
          photo: uploadedDocument,
        };

        await updateProfilePicture(userDetails?.id, updatedUserData);

        const response = await getPDF(uploadedAvatar.url);
        if (response) {
          const base64Image = `data:${response.contentType};base64,${response.base64}`;
          setAvatar(base64Image);
          onAvatarChange?.(uploadedDocument);
        }
      }
    } catch (error) {
      console.error('Avatar upload failed:', error);
    } finally {
      hideLoading();
    }
  };

  const hasUserDetails =
    userDetails &&
    (userDetails.fullName || userDetails.gstNumber || userDetails.companyName || userDetails.photo);
  return (
    <ImageBackground
      source={isAuth ? authBackgroundImage : isHeight ? undefined : applicantBackground}
      style={styles.backgroundImage}
      resizeMode="cover">
      {isGradient ? (
        <LinearGradient
          style={[isHeight ? styles.profileContainer : styles.imageContainer]}
          colors={[theme.colors.olms_primary_dark_cyan, theme.colors.olms_success_green]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}>
          <View style={styles.logoRow}>
            <Image source={apGovLogo} style={styles.logoImage} resizeMode="contain" />
            <Image source={titleImage} style={styles.titleImage} resizeMode="contain" />
            <Image source={agriLogo} style={styles.logoImage} resizeMode="contain" />
          </View>

          {isHeight && hasUserDetails && (
            <View style={styles.userProfileContainer}>
              <View style={styles.avatarWithEdit}>
                <Image
                  source={avatarSource}
                  style={styles.avatar}
                />
                <TouchableOpacity style={styles.editButton} onPress={handleAvatarChange}>
                  <Image source={camera} style={styles.camera} />
                </TouchableOpacity>
              </View>
              <View style={styles.detailsContainer}>
                {userDetails?.fullName && (
                  <Text style={styles.nameText}>{userDetails.fullName}</Text>
                )}
                {userDetails?.companyName && (
                  <Text style={styles.detailText}>{userDetails.companyName}</Text>
                )}
                {userDetails?.gstNumber && (
                  <Text style={styles.detailText}>
                    GST : <Text style={styles.gst}>{userDetails.gstNumber}</Text>
                  </Text>
                )}
              </View>
            </View>
          )}
        </LinearGradient>
      ) : (
        <View style={[isHeight ? styles.profileContainer : styles.imageContainer]}>
          <Image source={apGovLogo} style={styles.imageStyle} />
          <Image source={title} style={styles.imageStyle} />
          <Image source={agriLogo} style={styles.imageStyle} />

          {isHeight && hasUserDetails && (
            <View style={styles.userProfileContainer}>
              <Image
                source={typeof avatar === 'string' ? { uri: avatar } : avatar}
                style={styles.avatar}
              />
              <View style={styles.detailsContainer}>
                {userDetails?.fullName && (
                  <Text style={styles.nameText}>{userDetails.fullName}</Text>
                )}
                {userDetails?.companyName && (
                  <Text style={styles.detailText}>{userDetails.companyName}</Text>
                )}
                {userDetails?.gstNumber && (
                  <Text style={styles.detailText}>
                    GST : <Text style={styles.gst}>{userDetails.gstNumber}</Text>
                  </Text>
                )}
              </View>
              <TouchableOpacity style={styles.editButton} onPress={handleAvatarChange}>
                <Image source={camera} style={styles.camera} />
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {children}
    </ImageBackground>
  );
};

export default OLMSLogoHeader;

const styles = StyleSheet.create({
  backgroundImage: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.olms_white_smoke,
  },
  profileContainer: {
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'center',
    width: '100%',
    height: '45%',
    borderBottomLeftRadius: width * 0.18,
    borderBottomRightRadius: width * 0.18,
    marginTop: Platform.OS === 'ios' ? height * 0.07 : 0,
  },
  imageContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    height: '16%',
    borderBottomLeftRadius: width * 0.18,
    borderBottomRightRadius: width * 0.18,
  },
  logoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingTop: height * 0.02,
  },
  logoImage: {
    flex: 1,
    height: height * 0.06,
    marginHorizontal: 5,
  },
  titleImage: {
    flex: 2,
    resizeMode: 'contain',
    transform: [{ scale: 0.75 }],
    opacity: 0.9,
    width: '50%',
  },
  imageStyle: {
    marginHorizontal: width * 0.05,
    marginVertical: height * 0.02,
    alignSelf: 'center',
  },
  userProfileContainer: {
    marginTop: height * 0.02,
    alignItems: 'center',
  },
  avatar: {
    width: width * 0.35,
    height: width * 0.35,
    borderRadius: (width * 0.35) / 2,
    borderWidth: 2,
    borderColor: '#fff',
    marginBottom: height * 0.01,
  },
  detailsContainer: {
    alignItems: 'center',
  },
  nameText: {
    fontSize: theme.fontSizes.olms_medium_large,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'poppins',
  },
  detailText: {
    fontSize: theme.fontSizes.olms_small,
    fontWeight: '700',
    color: '#fff',
    marginTop: 2,
    fontFamily: 'poppins',
  },
  avatarWithEdit: {
    position: 'relative',
    width: width * 0.35,
    height: width * 0.35,
    marginBottom: height * 0.01,
  },
  editButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: width * 0.1,
    height: width * 0.1,
    backgroundColor: theme.colors.olms_off_white,
    borderRadius: (width * 0.1) / 2,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  camera: {
    width: width * 0.06,
    height: width * 0.05,
  },
  gst: {
    color: theme.colors.olms_yellow,
  },
});
