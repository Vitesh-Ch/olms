import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { LicenceStackParamList, RootStackParamList } from '../../routes/RootStackParam';
import OLMSHeader from '../../shared/components/OLMSHeader';
import { theme } from '../../theme/core';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FormDReport from './seeds/formD/FormDReport';
import { Form } from '../../../shared/interfaces/license/myLicense.interface';
import ProductionReport from './seeds/production/ProductionReport';
import MarketPlan from './seeds/marketPlan/MarketPlanReport';

type HomeScreenNavigationProp = CompositeNavigationProp<
  // BottomTabNavigationProp<LicenceStackParamList, 'LicenseHistory'>,
  BottomTabNavigationProp<LicenceStackParamList, 'Reports'>,
  StackNavigationProp<RootStackParamList>
>;

function Reports(): React.JSX.Element {
  const [activeTab, setActiveTab] = useState('Form-D');
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const route = useRoute<RouteProp<LicenceStackParamList, 'Reports'>>();
  const license = route.params?.license as Form;
  const isDistrict = license.level === 'DISTRICT';
  const tabs = isDistrict
    ? ['Form-D']
    : ['Form-D', 'Production', 'Market Plan'];

  const handleBack = () => {
    navigation.navigate('UserTabs', {
      screen: 'Licence',
      params: {
        screen: 'MyLicense',
      },
    });
  };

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

        <Text style={styles.title}>My Reports</Text>

        <View style={styles.tabContainer}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tabButton, activeTab === tab && styles.activeTab]}
              onPress={() => setActiveTab(tab)}>
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.contentContainer}>
          {activeTab === 'Form-D' && <FormDReport license={license} />}
          {activeTab === 'Production' && <ProductionReport license={license} />}
          {activeTab === 'Market Plan' && <MarketPlan license={license} />}
        </View>
      </View>
    </OLMSHeader>
  );
}

export default Reports;

const styles = StyleSheet.create({
  licenseContainer: {
    flex: 1,
    padding: 30,
  },
  title: {
    fontSize: theme.fontSizes.olms_large,
    color: theme.colors.olms_dark_teal,
    fontWeight: 'bold',
    marginBottom: 10,
    marginLeft: 5,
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
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#FCFCFC',
    padding: 5,
    borderRadius: 5,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 5,
    borderRadius: 10,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.olms_success_green,
  },
  tabText: {
    fontSize: 16,
    color: theme.colors.olms_light_gray,
  },
  activeTabText: {
    fontWeight: 'bold',
    color: theme.colors.olms_success_green,
  },
  contentContainer: {
    padding: 10,
    backgroundColor: '#fff',
  }
});
