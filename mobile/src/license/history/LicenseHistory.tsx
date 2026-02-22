import React, { useState, useEffect } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { LicenceStackParamList, RootStackParamList } from '../../routes/RootStackParam';
import { Form } from '../../../shared/interfaces/license/myLicense.interface';
import { useLicenses } from '../../composable/myLicense';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { FormType } from '../../../shared/utilities/enum/type';
import { Department } from '../../../shared/utilities/enum/department';
import OLMSHeader from '../../shared/components/OLMSHeader';
import { theme } from '../../theme/core';
import Ionicons from 'react-native-vector-icons/Ionicons';
import downloadIcon from '../../shared/assets/downloadIcon.png';
import base64 from 'react-native-base64';
import { FormStatus } from '../../../shared/utilities/enum/formStatus';
import { downloadPDF } from '../../shared/utilities/pdf-download';

type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'LicenseHistory'>,
  StackNavigationProp<RootStackParamList>
>;

function LicenseHistory(): React.JSX.Element {
  const [licenses, setLicenses] = useState<Form[]>([]);

  const { getLicenseHistory, getLicenseHistoryPDF } = useLicenses();
  const { showLoading, hideLoading } = useLoadingSpinner();

  const navigation = useNavigation<HomeScreenNavigationProp>();

  const route = useRoute<RouteProp<LicenceStackParamList, 'LicenseHistory'>>();
  const id = route.params?.id;
  const licenseNo = route.params?.licenseNo;

  useEffect(() => {
    const fetchData = async () => {
      try {
        showLoading();
        if (id) {
          const result = await getLicenseHistory(id);
          const updatedlicenses = result.filter(
            (license) => license.status !== FormStatus.IN_PROGRESS,
          );
          setLicenses(updatedlicenses);
        }
      } catch (error) {
        console.error('Error fetching license history:', error);
      } finally {
        hideLoading();
      }
    };

    fetchData();
  }, [id]);

  const handleBack = () => {
    navigation.navigate('UserTabs', {
      screen: 'Licence',
      params: {
        screen: 'MyLicense',
      },
    });
  };

  const handleDownload = async (license: Form) => {
    try {
      showLoading();
      const name = license.status === FormStatus.APPROVED ? 'Form-B' : 'Form-A';
      const result = await getLicenseHistoryPDF(license);
      if (result) {
        const base64String = base64.encode(
          String.fromCharCode(...(Object.values(result) as unknown as number[])),
        );
        const pdfBase64 = `data:application/pdf;base64,${base64String}`;
        await downloadPDF(pdfBase64, name);
      }
    } catch (error) {
      console.error('Error downloading PDF:', error);
    } finally {
      hideLoading();
    }
  };

  const renderLicenses = () =>
    licenses.map((license) => (
      <View key={license.id} style={styles.cardContainer}>
        <View style={[styles.row, styles.space]}>
          <View style={styles.row}>
            <Text style={styles.refNo}>
              {license.type === FormType.LICENSE ? 'Licence no: ' : 'Reference no: '}
            </Text>
            <Text style={styles.refValue}>{license.number}</Text>
          </View>
          <TouchableOpacity onPress={() => handleDownload(license)}>
            <Image source={downloadIcon} />
          </TouchableOpacity>
        </View>
        <View>
          <Text style={styles.smallText}>
            Last update:{' '}
            {license.lastUpdatedDate
              ? new Date(license.lastUpdatedDate).toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })
              : 'N/A'}
          </Text>
        </View>
        <View style={[styles.row, styles.space]}>
          <View>
            <Text style={styles.key}>Category:</Text>
            <Text style={styles.key}>Status:</Text>
          </View>
          <View>
            <Text style={styles.value}>
              {license.department} (
              {license.department === Department.PESTICIDES ? license.category : license.level})
            </Text>
            <Text style={styles.value}>{license.status}</Text>
          </View>
        </View>
      </View>
    ));

  return (
    <OLMSHeader>
      <View style={styles.licenseContainer}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons
            name="chevron-back-outline"
            color={theme.colors.olms_primary_dark_cyan}
            size={20}
          />
          <Text style={styles.back}>Back</Text>
        </TouchableOpacity>
        <View style={styles.row}>
          <Text style={styles.headingText}>{'Licence no: '}</Text>
          {licenseNo && <Text style={styles.headingText}>{licenseNo}</Text>}
        </View>

        <ScrollView keyboardShouldPersistTaps="handled">
          {licenses.length > 0 ? renderLicenses() : <Text>No history found.</Text>}
        </ScrollView>
      </View>
    </OLMSHeader>
  );
}

export default LicenseHistory;

const styles = StyleSheet.create({
  licenseContainer: {
    flex: 1,
    padding: 30,
  },
  header: {
    fontSize: theme.fontSizes.olms_large,
    color: theme.colors.olms_primary_dark_cyan,
    fontWeight: 'bold',
  },
  cardContainer: {
    padding: 10,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 5,
    marginVertical: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 5,
  },
  smallText: {
    fontSize: theme.fontSizes.olms_small,
    fontWeight: 400,
    paddingHorizontal: 10,
    color: theme.colors.olms_light_gray_2,
  },
  space: { justifyContent: 'space-between' },
  refNo: {
    color: theme.colors.olms_dark_teal,
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 500,
  },
  headingText: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
  },
  refValue: {
    color: theme.colors.olms_success_green,
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
  },
  key: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 'bold',
    paddingLeft: 5,
    paddingVertical: 2,
  },
  value: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 500,
    paddingRight: 5,
    paddingVertical: 3,
    width: 150,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  back: {
    color: theme.colors.olms_primary_dark_cyan,
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});
