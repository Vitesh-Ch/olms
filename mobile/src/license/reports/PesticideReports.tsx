import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import React, { useState } from 'react'
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LicenceStackParamList, RootStackParamList } from '../../routes/RootStackParam';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Form } from '../../../shared/interfaces/license/myLicense.interface';
import OLMSHeader from '../../shared/components/OLMSHeader';
import { theme } from '../../theme/core';
import AppendixBReport from './pesticides/appendixB/AppendixBReport';

type HomeScreenNavigationProp = CompositeNavigationProp<
    BottomTabNavigationProp<LicenceStackParamList, 'PesticideReports'>,
    StackNavigationProp<RootStackParamList>
>;

function PesticideReports(): React.JSX.Element {
    const [activeTab, setActiveTab] = useState('Appendix B');
    const navigation = useNavigation<HomeScreenNavigationProp>();
    const route = useRoute<RouteProp<LicenceStackParamList, 'PesticideReports'>>();
    const license = route.params?.license as Form;
    const tabs = ['Appendix B'];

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
                            style={[styles.tabButton]}
                            onPress={() => setActiveTab(tab)}>
                            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.contentContainer}>
                    {activeTab === 'Appendix B' && <AppendixBReport license={license} />}
                </View>
            </View>
        </OLMSHeader>
    );
}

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
        alignItems: 'flex-start',
        paddingVertical: 5,
        borderRadius: 10,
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
        backgroundColor: '#fff',
    }
});

export default PesticideReports