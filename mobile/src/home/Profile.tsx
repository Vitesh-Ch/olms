import React, { useEffect, useState } from "react";
import { Dimensions, StyleSheet, Text, TouchableOpacity, View, ScrollView, Alert, ImageURISource, Image, ImageSourcePropType } from "react-native";
import OLMSLogoHeader from "../shared/components/OLMSLogoHeader";
import { theme } from "../theme/core";
import { useProfile } from "../composable/profile";
import { UserResponse } from "../shared/interfaces/user-response.interface";
import { useKeychain } from "../shared/utilities/async-storage";
import { Applicant } from "../../shared/interfaces/applicant/Applicant.interface";
import { useLoadingSpinner } from "../shared/components/OLMSLoading";
import { showErrorToast, showSuccessToast } from "../shared/utilities/toasts";
import { CommonActions, useNavigation } from "@react-navigation/native";
import { usePreview } from "../composable/Pdf";
import { Document } from "../../shared/interfaces/document/document.interface";
import { decryptAadhaar } from "../../shared/utilities/crypto/aadhaarCryptoUtils";
import { useAuth } from "../composable/auth";

const { width, height } = Dimensions.get('window');

const Profile = () => {
  const navigation = useNavigation();
  const { logout } = useAuth();
  const [profileData, setProfileData] = useState<Applicant | null>(null);
  const [avator, setAvatar] = useState<Document | null>(null);
  const { profileApi } = useProfile();
  const { getItem, removeItem } = useKeychain();
  const { showLoading, hideLoading } = useLoadingSpinner();

  useEffect(() => {
    showLoading();
    const fetchProfile = async () => {
      const rawUserId = (await getItem('responseData')) as UserResponse;
      // console.log('User ID:', rawUserId.userId);
      try {
        const response = await profileApi(rawUserId.userId);
        setProfileData(response);

        if (response?.photo) {
          setAvatar(response?.photo);
        } else {
          setAvatar(null);
        }

      } catch (e) {
        console.log('Error fetching profile details:', e);
      } finally {
        hideLoading();
      }
    };

    fetchProfile();
  }, []);
  


  const userData: Applicant = {
    id: profileData?.id ?? 'N/A',
    photo: avator || undefined,
    fullName: profileData?.fullName ?? 'N/A',
    companyName: profileData?.companyName ?? 'N/A',
    gstNumber: profileData?.gstNumber ?? 'N/A',
    mobileNumber: profileData?.mobileNumber ?? 'N/A',
    emailID: profileData?.emailID ?? 'N/A',
    aadharNumber: profileData?.aadharNumber ?? 'N/A',
    panNumber: profileData?.panNumber ?? 'N/A',
  };
    let decryptedAadhaar = '' as string|null;
    try {
      decryptedAadhaar = userData.aadharNumber
        ? decryptAadhaar(userData.aadharNumber || '')
        : '';
    } catch (error) {
      console.error('Error decrypting Aadhaar:', error);
    }

  const renderProfileDetails = () => {
    const details = [
      { label: 'Mobile number', value: userData.mobileNumber },
      { label: 'Email ID', value: userData.emailID },
      { label: 'Aadhaar no.', value: decryptedAadhaar },
      { label: 'PAN no', value: userData.panNumber },
    ];

    return details.map((detail, index) => {
      return (
        <View key={index} style={styles.detailRow}>
          <Text style={styles.label}>{detail.label}</Text>
          <Text style={styles.value}>{detail.value}</Text>
        </View>
      );
    });
  };

  const handleLogout = () => {
    Alert.alert(
      "Confirm Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          onPress: async () => {
            try {
              await removeItem('responseData');
              showSuccessToast('Logged out successfully');
              logout();
            } catch (e) {
              console.error("Logout error:", e);
              showErrorToast('Something went wrong while logging out');
            }
          },
        },
      ],
      { cancelable: false }
    );
  };

  return (
    <View style={styles.container}>
      <OLMSLogoHeader
        isGradient
        isHeight
        userDetails={{
          ...userData,
          fullName: userData.fullName || 'N/A',
          companyName: userData.companyName || 'N/A',
          gstNumber: userData.gstNumber || 'N/A',
        }}
        onAvatarChange={(newAvatar) => setAvatar(newAvatar)}
      >
        <ScrollView style={styles.detailsContainer}>
          {renderProfileDetails()}
        </ScrollView>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>
      </OLMSLogoHeader>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  detailsContainer: {
    marginHorizontal: width * 0.07,
    marginVertical: height * 0.02,
    borderRadius: 10,
    padding: 15,
  },
  detailRow: {
    marginBottom: height * 0.02,
  },
  label: {
    fontSize: theme.fontSizes.olms_small,
    fontWeight: '600',
    color: theme.colors.olms_light_gray,
  },
  value: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    marginTop: 5,
    fontWeight: '800',
  },
  logoutButton: {
    position: 'absolute',
    bottom: height * 0.02,
    left: width * 0.07,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    backgroundColor: theme.colors.olms_error_red
  },
  logoutText: {
    color: theme.colors.olms_white_smoke,
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: '600',
  },
});

export default Profile;
