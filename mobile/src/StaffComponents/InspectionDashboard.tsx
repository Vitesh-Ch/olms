import React from 'react';
import {
  SafeAreaView,
  Text,
  View,
  Modal,
  TouchableOpacity,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
} from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import { useEffect, useState, useRef } from 'react';
import { MenuProvider } from 'react-native-popup-menu';
import OLMSLogoHeader from '../shared/components/OLMSLogoHeader';
import OLMSSearchField from '../shared/components/OLMSSearchField';
import { useLoadingSpinner } from '../shared/components/OLMSLoading';
import {
  ApplicationStatus,
  StepStatus,
} from '../../shared/interfaces/applicationStatus/applicationStatus.interface';
import { useStaff } from '../composable/staff';
import { useAuth } from '../composable/auth';
import { LicenseStyles as styles } from '../license/LicenseStyles';
import { SubCategory } from '../../shared/utilities/enum/type';
import OLMSButton from '../shared/components/OLMSButton';
import { Department } from '../../shared/utilities/enum/department';
import { StackNavigationProp } from '@react-navigation/stack';
import { StaffStackParamList } from '../routes/StaffStackParam';
import { useNavigation, useRoute, RouteProp, useFocusEffect } from '@react-navigation/native';
import { Category } from '../../shared/utilities/enum/category';
import { Level } from '../../shared/utilities/enum/level';
import { HouseHoldInspection } from '../../shared/utilities/enum/houseHoldInspection';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../theme/core';
import { showErrorToast } from '../shared/utilities/toasts';
import { useSeasonalInspections } from '../composable/seasonalInspection';
import {
  SeasonalInspectionDetails,
  SeasonsInspectionReport,
} from '../../shared/interfaces/seasonal/SeasonalInspection.interface';

type InspectionDashboardNavigationProp = StackNavigationProp<StaffStackParamList>;

type InspectionTab = 'normal' | 'seasonal';

type InspectionDashboardRouteProp = RouteProp<StaffStackParamList, 'InspectionDashboard'>;

export default function InspectionDashboard() {
  const route = useRoute<InspectionDashboardRouteProp>();
  const [search, setSearch] = useState<string>('');
  const [licenses, setLicenses] = useState<ApplicationStatus[]>([] as ApplicationStatus[]);
  const [showInspectionTypeModal, setShowInspectionTypeModal] = useState(false);
  const [selectedInspectionType, setSelectedInspectionType] = useState<HouseHoldInspection | null>(
    null,
  );
  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
  const [isSeasonalInspection, setIsSeasonalInspection] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [activeTab, setActiveTab] = useState<InspectionTab>('normal');
  const [selectedDepartment, setSelectedDepartment] = useState<string | null>(null);
  const [isSeasonalDropdownOpen, setIsSeasonalDropdownOpen] = useState(false);
  const [selectedSeedsLevel, setSelectedSeedsLevel] = useState<string | null>(null);
  const [isSeedsLevelDropdownOpen, setIsSeedsLevelDropdownOpen] = useState(false);
  const [selectedPesticidesLevel, setSelectedPesticidesLevel] = useState<string | null>(null);
  const [isPesticidesLevelDropdownOpen, setIsPesticidesLevelDropdownOpen] = useState(false);
  const [selectedPesticidesSubOption, setSelectedPesticidesSubOption] = useState<string | null>(
    null,
  );
  const [isPesticidesSubOptionDropdownOpen, setIsPesticidesSubOptionDropdownOpen] = useState(false);
  const [showSeasonalListView, setShowSeasonalListView] = useState(false);
  const [seasonalSelectedCategory, setSeasonalSelectedCategory] = useState<string | null>(null);
  const [seasonalSelectedLevel, setSeasonalSelectedLevel] = useState<string | null>(null);
  const [seasonalSelectedSubOption, setSeasonalSelectedSubOption] = useState<string | null>(null);
  const [karifExpanded, setKarifExpanded] = useState<boolean>(true);
  const [rabiExpanded, setRabiExpanded] = useState<boolean>(false);
  const [seasonalInspectionData, setSeasonalInspectionData] = useState<SeasonsInspectionReport[]>(
    [],
  );
  const [showPopover, setShowPopover] = useState<boolean>(false);
  const [selectedItemForPopover, setSelectedItemForPopover] =
    useState<SeasonalInspectionDetails | null>(null);
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { getStaffInspections } = useStaff();
  const { staffId, staff, logout } = useAuth();
  const {
    fetchCompletedInspections,
    pickRandomLicenseToSeasonalInspection,
    deleteSeasonalInspection,
  } = useSeasonalInspections();
  const navigation = useNavigation<InspectionDashboardNavigationProp>();
  const hasProcessedRefresh = useRef(false);

  useEffect(() => {
    getApplications();
  }, [staffId]);
  const handleSearch = (searchText: string) => {
    setSearch(searchText);
    // Filter licenses based on search text
    if (searchText.trim() === '') {
      // Reset to original data (either API data or mock data)
      if (staffId) {
        // If we have staffId, we should refetch from API
        getApplications();
      } else {
        setLicenses([]);
      }
    } else {
      const currentData = licenses.length > 0 ? licenses : ([] as ApplicationStatus[]);
      const filteredLicenses = currentData.filter(
        (license) =>
          license.applicationId?.toLowerCase().includes(searchText.toLowerCase()) ||
          license.application?.applicationForm?.category
            ?.toLowerCase()
            .includes(searchText.toLowerCase()) ||
          license.application?.applicationForm?.type
            ?.toLowerCase()
            .includes(searchText.toLowerCase()),
      );
      setLicenses(filteredLicenses);
    }
  };

  const getApplications = async () => {
    if (!staffId) {
      console.warn('Staff ID not available');
      return;
    }

    try {
      setIsLoading(true);
      showLoading();
      const response = await getStaffInspections(staffId);

      if (response.success && response.data) {
        setLicenses(response.data);
      } else {
        console.error('Failed to fetch inspections:', response.error);
        // Keep using mock data on error
      }
    } catch (error) {
      console.error('Error fetching inspections:', error);
      showErrorToast('Error fetching inspections');
      // Keep using mock data on error
      // setLicenses(applicationStatusData);
    } finally {
      setIsLoading(false);
      hideLoading();
    }
  };

  const startInspection = (licenses: ApplicationStatus) => {
    try {
      if (licenses.application?.applicationForm?.department === Department.FERTILIZERS) {
        if (
          licenses.application.applicationForm.subCategory ===
            SubCategory.MANUFACTURING_A2_LICENSE ||
          licenses.application.applicationForm.subCategory === SubCategory.MANUFACTURING_F_LICENSE
        ) {
          navigation.navigate('FertilizerInspection', { id: licenses.id || '' });
          return;
        } else if (licenses.application.applicationForm.category === Category.RETAIL) {
          navigation.navigate('RetailInspection', { id: licenses.id || '' });
          return;
        } else if (licenses.application.applicationForm.category === Category.WHOLESALE) {
          navigation.navigate('WholesaleInspection', { id: licenses.id || '' });
          return;
        }
      } else if (licenses.application?.applicationForm?.department === Department.PESTICIDES) {
        // Check for Insecticide License with District level
        if (
          licenses.application.applicationForm.category === Category.INSECTICIDE_LICENSE &&
          licenses.application.applicationForm.level === Level.DISTRICT
        ) {
          navigation.navigate('InsecticideInspection', {
            id: licenses.id || '',
            isSeasonal: isSeasonalInspection,
          });
          return;
        } else if (licenses.application.applicationForm.category === Category.MANUFACTURING) {
          navigation.navigate('PesticidesInspection', { id: licenses.id || '' });
          return;
        } else if (licenses.application.applicationForm.category === Category.INSECTICIDE_LICENSE) {
          navigation.navigate('InsecticideInspection', {
            id: licenses.id || '',
            isSeasonal: isSeasonalInspection,
          });
          return;
        } else if (licenses.application.applicationForm.category === Category.BIO_PESTICIDES) {
          navigation.navigate('BioPesticidesInspection', { id: licenses.id || '' });
          return;
        } else if (licenses.application.applicationForm.category === Category.PESTICIDE_HOUSEHOLD) {
          navigation.navigate('PesticidesInspection', { id: licenses.id || '' });
          return;
        } else if (
          licenses.application.applicationForm.category === Category.COMMERCIAL_PCO_NON_FUMIGATION
        ) {
          setSelectedFormId(licenses.id || '');
          setShowInspectionTypeModal(true);
          return;
        } else if (licenses.application.applicationForm.category === Category.PCO) {
          navigation.navigate('PcoInspection', { id: licenses.id || '' });
          return;
        }
      } else if (licenses.application?.applicationForm?.department === Department.SEEDS) {
        navigation.navigate('SeedInspection', { id: licenses.id || '' });
        return;
      }
      console.log('licenses:- ', licenses?.application?.applicationForm?.category);

      // If no matching department/category found, show an alert or handle appropriately
      console.warn(
        'No matching inspection screen found for department:',
        licenses.application?.applicationForm?.department,
      );
      console.warn('Application form data:', licenses.application?.applicationForm);
    } catch (error) {
      console.error('Navigation error:', error);
    }
  };

  const handleInspectionTypeSelect = (inspectionType: HouseHoldInspection) => {
    setSelectedInspectionType(inspectionType);
  };

  const handleContinueInspection = () => {
    if (selectedInspectionType && selectedFormId) {
      navigation.navigate('HouseholdInspection', {
        id: selectedFormId,
        type: selectedInspectionType,
        isSeasonal: isSeasonalInspection,
      });
      setShowInspectionTypeModal(false);
      setSelectedFormId(null);
      setSelectedInspectionType(null);
      setIsSeasonalInspection(false);
    }
  };

  const handleCloseModal = () => {
    setShowInspectionTypeModal(false);
    setSelectedFormId(null);
    setSelectedInspectionType(null);
    setIsSeasonalInspection(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
      // Navigation will automatically happen through the Route component
      // when isAuthenticated becomes false
    } catch (error) {
      console.error('Logout error:', error);
      showErrorToast('Logout failed. Please try again.');
    }
  };

  const confirmLogout = () => {
    Alert.alert('Confirm Logout', 'Are you sure you want to logout?', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: handleLogout,
      },
    ]);
  };

  // Inspection type options
  const inspectionTypeOptions = [
    { label: 'Stock & Use', value: HouseHoldInspection.STOCK_AND_USE },
    { label: 'Sell, Stock/Exhibit for sale/Distribute', value: HouseHoldInspection.SELL_STOCK },
  ];

  // Seasonal inspection category options
  const seasonalCategoryOptions = [
    { label: 'Seeds', value: 'seeds' },
    { label: 'Pesticides', value: 'pesticides' },
    { label: 'Fertilizers', value: 'fertilizers' },
  ];

  // Seeds level options (District/State)
  const seedsLevelOptions = [
    { label: 'District', value: 'district' },
    { label: 'State', value: 'state' },
  ];

  // Pesticides level options (District/State)
  const pesticidesLevelOptions = [
    { label: 'District', value: 'district' },
    { label: 'State', value: 'state' },
  ];

  // Pesticides District sub-options
  const pesticidesDistrictOptions = [
    { label: 'Insecticide license', value: 'insecticide_license' },
    { label: 'PCO Non-FUMIGATION', value: 'pco_non_fumigation' },
  ];

  // Pesticides State sub-options
  const pesticidesStateOptions = [
    { label: 'Manufacturing', value: 'manufacturing' },
    { label: 'Bio-pesticides', value: 'bio_pesticides' },
    { label: 'PCO Fumigation', value: 'pco_fumigation' },
  ];

  // Map dropdown values to enum values
  const mapDepartmentToEnum = (dept: string): Department => {
    const deptLower = dept.toLowerCase();
    if (dept === Department.SEEDS || deptLower === 'seeds') {
      return Department.SEEDS;
    }
    if (dept === Department.PESTICIDES || deptLower === 'pesticides') {
      return Department.PESTICIDES;
    }
    if (dept === Department.FERTILIZERS || deptLower === 'fertilizers') {
      return Department.FERTILIZERS;
    }
    return Department.SEEDS;
  };

  const mapLevelToEnum = (level: string): Level => {
    const levelLower = level.toLowerCase();
    if (level === Level.DISTRICT || levelLower === 'district') {
      return Level.DISTRICT;
    }
    if (level === Level.STATE || levelLower === 'state') {
      return Level.STATE;
    }
    return Level.DISTRICT;
  };

  const mapCategoryToEnum = (category: string): Category => {
    const categoryLower = category.toLowerCase();
    if (category === Category.INSECTICIDE_LICENSE || categoryLower === 'insecticide_license') {
      return Category.INSECTICIDE_LICENSE;
    }
    if (
      category === Category.COMMERCIAL_PCO_NON_FUMIGATION ||
      categoryLower === 'pco_non_fumigation'
    ) {
      return Category.COMMERCIAL_PCO_NON_FUMIGATION;
    }
    if (category === Category.MANUFACTURING || categoryLower === 'manufacturing') {
      return Category.MANUFACTURING;
    }
    if (category === Category.BIO_PESTICIDES || categoryLower === 'bio_pesticides') {
      return Category.BIO_PESTICIDES;
    }
    if (category === Category.PCO || categoryLower === 'pco_fumigation') {
      return Category.PCO;
    }
    return Category.MANUFACTURING;
  };

  // Reusable function to fetch and display seasonal inspections
  const fetchAndDisplaySeasonalInspections = async (
    department: Department,
    category: Category | undefined,
    level: Level | undefined,
    departmentString?: string,
    levelString?: string,
    categoryString?: string,
  ) => {
    try {
      showLoading();

      // Call API to fetch completed inspections
      const response = await fetchCompletedInspections(department, category, level);

      if (response.success && response.data) {
        setSeasonalInspectionData(response.data);
        setShowSeasonalListView(true);

        // Update stored selections if provided
        if (departmentString) {
          setSeasonalSelectedCategory(departmentString);
        }
        if (levelString) {
          setSeasonalSelectedLevel(levelString);
        }
        if (categoryString) {
          setSeasonalSelectedSubOption(categoryString);
        }
      } else {
        // Handle error response
        const errorMessage = response.error?.message || 'Failed to fetch completed inspections';
        const statusCode = response.error?.statusCode;
        const errorDetails = response.error?.responseData;

        console.error('Error fetching seasonal inspections:', {
          message: errorMessage,
          statusCode,
          errorDetails,
          fullError: response.error,
        });

        // Show detailed error message
        const displayMessage = statusCode
          ? `${errorMessage} (Status: ${statusCode})`
          : errorMessage;
        showErrorToast(displayMessage);

        setSeasonalInspectionData([]);
      }
    } catch (error) {
      // Fallback error handling for unexpected errors
      console.error('Unexpected error fetching seasonal inspections:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unexpected error occurred';
      showErrorToast(`Error: ${errorMessage}`);
      setSeasonalInspectionData([]);
    } finally {
      hideLoading();
    }
  };

  // Handle proceed button for seasonal inspections
  const handleSeasonalProceed = async () => {
    let department: Department;
    let category: Category | undefined;
    let level: Level | undefined;
    let departmentString: string | undefined;
    let levelString: string | undefined;
    let categoryString: string | undefined;

    if (selectedDepartment === 'seeds' && selectedSeedsLevel) {
      department = mapDepartmentToEnum(selectedDepartment);
      level = mapLevelToEnum(selectedSeedsLevel);
      departmentString = selectedDepartment;
      levelString = selectedSeedsLevel;
    } else if (
      selectedDepartment === 'pesticides' &&
      selectedPesticidesLevel &&
      selectedPesticidesSubOption
    ) {
      department = mapDepartmentToEnum(selectedDepartment);
      level = mapLevelToEnum(selectedPesticidesLevel);
      category = mapCategoryToEnum(selectedPesticidesSubOption);
      departmentString = selectedDepartment;
      levelString = selectedPesticidesLevel;
      categoryString = selectedPesticidesSubOption;
    } else if (selectedDepartment === 'fertilizers') {
      department = mapDepartmentToEnum(selectedDepartment);
      departmentString = selectedDepartment;
    } else {
      return;
    }

    // Call reusable function
    await fetchAndDisplaySeasonalInspections(
      department,
      category,
      level,
      departmentString,
      levelString,
      categoryString,
    );
  };

  // Handle refresh when coming back from seasonal inspection submission
  useFocusEffect(
    React.useCallback(() => {
      const params = route.params;
      // Check if we have refresh params and haven't processed them yet
      if (
        params?.refreshSeasonalData &&
        params.department &&
        params.level &&
        !hasProcessedRefresh.current
      ) {
        console.log(
          'Refreshing seasonal data after submission - calling handleSeasonalProceed logic:',
          {
            department: params.department,
            category: params.category,
            level: params.level,
          },
        );

        // Mark as processed to prevent loop
        hasProcessedRefresh.current = true;

        // Switch to seasonal tab
        setActiveTab('seasonal');

        // Convert enum values to lowercase for state variables
        const departmentLower =
          params.department === Department.SEEDS
            ? 'seeds'
            : params.department === Department.PESTICIDES
              ? 'pesticides'
              : params.department === Department.FERTILIZERS
                ? 'fertilizers'
                : params.department.toLowerCase();

        const levelLower =
          params.level === Level.DISTRICT
            ? 'district'
            : params.level === Level.STATE
              ? 'state'
              : params.level.toLowerCase();

        const categoryLower = params.category
          ? params.category === Category.INSECTICIDE_LICENSE
            ? 'insecticide_license'
            : params.category === Category.COMMERCIAL_PCO_NON_FUMIGATION
              ? 'pco_non_fumigation'
              : params.category === Category.MANUFACTURING
                ? 'manufacturing'
                : params.category === Category.BIO_PESTICIDES
                  ? 'bio_pesticides'
                  : params.category === Category.PCO
                    ? 'pco_fumigation'
                    : params.category.toLowerCase()
          : undefined;

        // Set the selected department and level states to match the UI
        setSelectedDepartment(departmentLower);
        if (departmentLower === 'seeds' && levelLower) {
          setSelectedSeedsLevel(levelLower);
        } else if (departmentLower === 'pesticides' && levelLower && categoryLower) {
          setSelectedPesticidesLevel(levelLower);
          setSelectedPesticidesSubOption(categoryLower);
        }

        // Map string values to enums
        const department = mapDepartmentToEnum(params.department);
        const category = params.category ? mapCategoryToEnum(params.category) : undefined;
        const level = mapLevelToEnum(params.level);

        // Call the reusable function to refresh seasonal data (same logic as handleSeasonalProceed)
        fetchAndDisplaySeasonalInspections(
          department,
          category,
          level,
          departmentLower,
          levelLower,
          categoryLower,
        );

        // Clear the params after processing to prevent re-triggering
        navigation.setParams({
          refreshSeasonalData: undefined,
          department: undefined,
          category: undefined,
          level: undefined,
        });
      }

      // Reset the flag when screen loses focus (user navigates away)
      return () => {
        if (!route.params?.refreshSeasonalData) {
          hasProcessedRefresh.current = false;
        }
      };
    }, [
      route.params,
      navigation,
      fetchCompletedInspections,
      showLoading,
      hideLoading,
      showErrorToast,
    ]),
  );

  // Handle back button to return to selection view
  const handleSeasonalBack = () => {
    setShowSeasonalListView(false);
    // Keep the selections but hide the list view
  };

  const handleStartInspection = async () => {
    if (!staffId) {
      console.error('Staff ID is not available');
      showErrorToast('Staff ID is not available');
      return;
    }

    try {
      showLoading();
      console.log('Starting inspection - API call initiated');

      let department: Department;
      let category: Category | undefined;
      let level: Level | undefined;

      // Check if we have seasonal category and level selected
      if (seasonalSelectedCategory === 'seeds' && seasonalSelectedLevel) {
        // For seeds: call with department, level (and category if applicable)
        department = mapDepartmentToEnum(seasonalSelectedCategory);
        level = mapLevelToEnum(seasonalSelectedLevel);

        console.log('Calling API for Seeds:', {
          department,
          level,
          category,
        });

        const response = await pickRandomLicenseToSeasonalInspection(
          department,
          category,
          level,
          staffId,
        );

        if (response.success && response.data) {
          console.log('Pick Random License Success Response:', response.data);

          // The API returns SeasonalInspectionDetails directly
          // response.data contains: { id, licenseNumber, firmName, address, validity, isDraft, ... }
          const licenseData = response.data;

          // Check if this is a draft inspection
          if (licenseData.isDraft && licenseData.id) {
            hideLoading();
            // Show alert asking user what to do with the existing draft
            Alert.alert(
              'Draft Found',
              'You already have a pending inspection. What would you like to do?',
              [
                {
                  text: 'Delete Existing',
                  style: 'destructive',
                  onPress: async () => {
                    try {
                      showLoading();
                      console.log('Deleting existing draft inspection:', licenseData.id);

                      // Delete the existing draft
                      if (!licenseData.id) {
                        showErrorToast('Inspection ID is missing');
                        return;
                      }
                      const deleteResponse = await deleteSeasonalInspection(licenseData.id);

                      if (deleteResponse.success) {
                        console.log('Draft deleted successfully, picking new license...');

                        // Call pickRandomLicenseToSeasonalInspection again
                        const newResponse = await pickRandomLicenseToSeasonalInspection(
                          department,
                          category,
                          level,
                          staffId,
                        );

                        if (newResponse.success && newResponse.data) {
                          const newLicenseData = newResponse.data;

                          // Navigate based on level with new license data
                          if (seasonalSelectedLevel === 'district') {
                            navigation.navigate('SeasonalSeedDealerInspection', {
                              licenseData: {
                                id: newLicenseData.id,
                                licenseNumber: newLicenseData.licenseNumber,
                                firmName: newLicenseData.firmName,
                                address: newLicenseData.address,
                                storageAddress: newLicenseData.storageAddress,
                                validity: newLicenseData.validity,
                                inspectionId: newLicenseData.inspectionId || newLicenseData.id,
                                category: newLicenseData.category as string,
                                level: newLicenseData.level as string,
                                department: newLicenseData.department as string,
                                subCategory: newLicenseData.subCategory,
                              },
                            });
                          } else if (seasonalSelectedLevel === 'state') {
                            navigation.navigate('SeasonalSeedStateInspection', {
                              licenseData: {
                                id: newLicenseData.id,
                                licenseNumber: newLicenseData.licenseNumber,
                                firmName: newLicenseData.firmName,
                                address: newLicenseData.address,
                                storageAddress: newLicenseData.storageAddress,
                                validity: newLicenseData.validity,
                                inspectionId: newLicenseData.inspectionId || newLicenseData.id,
                                category: newLicenseData.category as string,
                                level: newLicenseData.level as string,
                                department: newLicenseData.department as string,
                                subCategory: newLicenseData.subCategory,
                              },
                            });
                          }
                        } else {
                          const errorMessage =
                            newResponse.error?.message || 'Failed to pick new license';
                          showErrorToast(errorMessage);
                        }
                      } else {
                        const errorMessage =
                          deleteResponse.error?.message || 'Failed to delete draft';
                        showErrorToast(errorMessage);
                      }
                    } catch (error) {
                      console.error('Error handling delete draft:', error);
                      showErrorToast('Error deleting draft inspection');
                    } finally {
                      hideLoading();
                    }
                  },
                },
                {
                  text: 'Continue',
                  onPress: () => {
                    // Navigate to inspection page with existing draft data
                    if (seasonalSelectedLevel === 'district') {
                      navigation.navigate('SeasonalSeedDealerInspection', {
                        licenseData: {
                          id: licenseData.id,
                          licenseNumber: licenseData.licenseNumber,
                          firmName: licenseData.firmName,
                          address: licenseData.address,
                          storageAddress: licenseData.storageAddress,
                          validity: licenseData.validity,
                          inspectionId: licenseData.inspectionId || licenseData.id,
                          category: licenseData.category as string,
                          level: licenseData.level as string,
                          department: licenseData.department as string,
                          subCategory: licenseData.subCategory,
                        },
                      });
                    } else if (seasonalSelectedLevel === 'state') {
                      navigation.navigate('SeasonalSeedStateInspection', {
                        licenseData: {
                          id: licenseData.id,
                          licenseNumber: licenseData.licenseNumber,
                          firmName: licenseData.firmName,
                          address: licenseData.address,
                          storageAddress: licenseData.storageAddress,
                          validity: licenseData.validity,
                          dateOfLicenseIssue: licenseData.dateOfLicenseIssue,
                          inspectionId: licenseData.inspectionId || licenseData.id,
                          category: licenseData.category as string,
                          level: licenseData.level as string,
                          department: licenseData.department as string,
                          subCategory: licenseData.subCategory,
                        },
                      });
                    }
                  },
                },
              ],
              { cancelable: false },
            );
            return;
          }

          // Navigate based on level with license data
          if (seasonalSelectedLevel === 'district') {
            navigation.navigate('SeasonalSeedDealerInspection', {
              licenseData: {
                id: licenseData.id,
                licenseNumber: licenseData.licenseNumber,
                firmName: licenseData.firmName,
                address: licenseData.address,
                storageAddress: licenseData.storageAddress,
                validity: licenseData.validity,
                inspectionId: licenseData.inspectionId || licenseData.id,
                category: licenseData.category as string,
                level: licenseData.level as string,
                department: licenseData.department as string,
                subCategory: licenseData.subCategory,
              },
            });
          } else if (seasonalSelectedLevel === 'state') {
            navigation.navigate('SeasonalSeedStateInspection', {
              licenseData: {
                id: licenseData.id,
                licenseNumber: licenseData.licenseNumber,
                firmName: licenseData.firmName,
                address: licenseData.address,
                storageAddress: licenseData.storageAddress,
                validity: licenseData.validity,
                dateOfLicenseIssue: licenseData.dateOfLicenseIssue,
                inspectionId: licenseData.inspectionId || licenseData.id,
                category: licenseData.category as string,
                level: licenseData.level as string,
                department: licenseData.department as string,
                subCategory: licenseData.subCategory,
              },
            });
          }
        } else {
          // Handle error response
          const errorMessage = response.error?.message || 'Failed to pick random license';
          const statusCode = response.error?.statusCode;
          const errorDetails = response.error?.responseData;

          console.error('Pick Random License Error Response:', {
            message: errorMessage,
            statusCode,
            errorDetails,
            fullError: response.error,
          });

          showErrorToast(errorMessage);
        }
      } else if (seasonalSelectedCategory === 'fertilizers') {
        // For fertilizers: call with only department (no category and level)
        department = mapDepartmentToEnum(seasonalSelectedCategory);

        const response = await pickRandomLicenseToSeasonalInspection(
          department,
          undefined,
          undefined,
          staffId,
        );

        if (response.success && response.data) {
          const licenseData = response.data;
          if (licenseData.isDraft && licenseData.id) {
            hideLoading();
            // Show alert asking user what to do with the existing draft
            Alert.alert(
              'Draft Found',
              'You already have a pending inspection. What would you like to do?',
              [
                {
                  text: 'Delete Existing',
                  style: 'destructive',
                  onPress: async () => {
                    try {
                      showLoading();
                      // Delete the existing draft
                      if (!licenseData.id) {
                        showErrorToast('Inspection ID is missing');
                        return;
                      }
                      const deleteResponse = await deleteSeasonalInspection(licenseData.id);

                      if (deleteResponse.success) {
                        console.log('Draft deleted successfully, picking new license...');

                        // Call pickRandomLicenseToSeasonalInspection again
                        const newResponse = await pickRandomLicenseToSeasonalInspection(
                          department,
                          category,
                          level,
                          staffId,
                        );

                        if (newResponse.success && newResponse.data) {
                          const newLicenseData = newResponse.data;
                          if (staff?.designation.includes('DAO')) {
                            navigation.navigate('FertilizersSeasonal', {
                              id: newLicenseData.id || '',
                            });
                          } else {
                            navigation.navigate('WholesaleRetailSeasonal', {
                              id: newLicenseData.id || '',
                            });
                          }
                        } else {
                          const errorMessage =
                            newResponse.error?.message || 'Failed to pick new license';
                          showErrorToast(errorMessage);
                        }
                      } else {
                        const errorMessage =
                          deleteResponse.error?.message || 'Failed to delete draft';
                        showErrorToast(errorMessage);
                      }
                    } catch (error) {
                      console.error('Error handling delete draft:', error);
                      showErrorToast('Error deleting draft inspection');
                    } finally {
                      hideLoading();
                    }
                  },
                },
                {
                  text: 'Continue',
                  onPress: () => {
                    // Navigate to inspection page with existing draft data
                    if (staff?.designation.includes('DAO')) {
                      navigation.navigate('FertilizersSeasonal', { id: licenseData.id || '' });
                    } else {
                      navigation.navigate('WholesaleRetailSeasonal', { id: licenseData.id || '' });
                    }
                  },
                },
              ],
              { cancelable: false },
            );
            return;
          }
          if (staff?.designation.includes('DAO')) {
            navigation.navigate('FertilizersSeasonal', { id: response.data.id || '' });
          } else {
            navigation.navigate('WholesaleRetailSeasonal', { id: response.data.id || '' });
          }
        } else {
          // Handle error response
          const errorMessage = response.error?.message || 'Failed to pick random license';
          const statusCode = response.error?.statusCode;
          const errorDetails = response.error?.responseData;

          console.error('Pick Random License Error Response:', {
            message: errorMessage,
            statusCode,
            errorDetails,
            fullError: response.error,
          });

          showErrorToast(errorMessage);
        }
      } else if (seasonalSelectedCategory === 'pesticides') {
        department = mapDepartmentToEnum(seasonalSelectedCategory);
        level = mapLevelToEnum(seasonalSelectedLevel || 'district');
        category = mapCategoryToEnum(seasonalSelectedSubOption || 'insecticide_license');

        const response = await pickRandomLicenseToSeasonalInspection(
          department,
          category,
          level,

          staffId,
        );
        if (response.success && response.data) {
          const licenseData = response.data;

          // Check if this is a draft inspection
          if (licenseData.isDraft && licenseData.id) {
            hideLoading();
            // Show alert asking user what to do with the existing draft
            Alert.alert(
              'Draft Inspection Found',
              'A draft inspection already exists for this license. What would you like to do?',
              [
                {
                  text: 'Delete Draft',
                  style: 'destructive',
                  onPress: async () => {
                    try {
                      showLoading();
                      // Delete the draft and pick a new license
                      const deleteResponse = await deleteSeasonalInspection(licenseData.id || '');
                      if (deleteResponse.success) {
                        // Pick a new license
                        const newResponse = await pickRandomLicenseToSeasonalInspection(
                          department,
                          category,
                          level,
                          staffId,
                        );
                        if (newResponse.success && newResponse.data) {
                          const newLicenseData = newResponse.data;
                          // Navigate based on category
                          if (
                            level === Level.DISTRICT &&
                            category === Category.INSECTICIDE_LICENSE
                          ) {
                            navigation.navigate('InsecticideDealerInspection', {
                              id: newLicenseData.id || '',
                            });
                            hideLoading();
                            return;
                          } else if (category === Category.COMMERCIAL_PCO_NON_FUMIGATION) {
                            // Show inspection type modal for COMMERCIAL_PCO_NON_FUMIGATION
                            setSelectedFormId(newLicenseData.id || '');
                            setIsSeasonalInspection(true);
                            setShowInspectionTypeModal(true);
                            hideLoading();
                            return;
                          }
                        } else {
                          const errorMessage =
                            newResponse.error?.message || 'Failed to pick new license';
                          showErrorToast(errorMessage);
                        }
                      } else {
                        const errorMessage =
                          deleteResponse.error?.message || 'Failed to delete draft';
                        showErrorToast(errorMessage);
                      }
                    } catch (error) {
                      console.error('Error handling delete draft:', error);
                      showErrorToast('Error deleting draft inspection');
                    } finally {
                      hideLoading();
                    }
                  },
                },
                {
                  text: 'Continue',
                  onPress: () => {
                    // For COMMERCIAL_PCO_NON_FUMIGATION, show inspection type modal
                    if (category === Category.COMMERCIAL_PCO_NON_FUMIGATION) {
                      setSelectedFormId(licenseData.id || '');
                      setIsSeasonalInspection(true); // Mark as seasonal inspection
                      setShowInspectionTypeModal(true);
                    } else if (
                      level === Level.DISTRICT &&
                      category === Category.INSECTICIDE_LICENSE
                    ) {
                      navigation.navigate('InsecticideDealerInspection', {
                        id: licenseData.id || '',
                      });
                    } else if (level === Level.STATE && category === Category.BIO_PESTICIDES) {
                      navigation.navigate('BioPesticidesInspection', {
                        id: licenseData.id || '',
                        isSeasonal: true,
                      });
                    } else if (level === Level.STATE && category === Category.PCO) {
                      navigation.navigate('PcoInspection', {
                        id: licenseData.id || '',
                        isSeasonal: true,
                      });
                    } else if (level === Level.STATE && category === Category.MANUFACTURING) {
                      navigation.navigate('manufacturingInspection', {
                        id: licenseData.id || '',
                        isSeasonal: true,
                      });
                    }
                  },
                },
              ],
              { cancelable: false },
            );
            return;
          }

          if (category === Category.COMMERCIAL_PCO_NON_FUMIGATION) {
            if (response.data.id) {
              setSelectedFormId(response.data.id);
              setIsSeasonalInspection(true);
              setShowInspectionTypeModal(true);
            } else {
              showErrorToast('Inspection ID not found in response');
            }
          } else if (level === Level.DISTRICT && category === Category.INSECTICIDE_LICENSE) {
            console.log('HERE IT IS COMING OR NOT');
            navigation.navigate('InsecticideDealerInspection', {
              id: licenseData.id || '',
            });
          } else if (category === Category.MANUFACTURING) {
            navigation.navigate('manufacturingInspection', {
              id: response.data.id || '',
              isSeasonal: true,
            });
          } else if (category === Category.BIO_PESTICIDES) {
            navigation.navigate('BioPesticidesInspection', {
              id: response.data.id || '',
              isSeasonal: true,
            });
          } else if (category === Category.PCO) {
            navigation.navigate('PcoInspection', {
              id: response.data.id || '',
              isSeasonal: true,
            });
          }
        }

        // For other cases or no selection
      }
    } catch (error) {
      // Fallback error handling for unexpected errors
      console.error('Unexpected error in handleStartInspection:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unexpected error occurred';
      showErrorToast(`Error: ${errorMessage}`);
    } finally {
      hideLoading();
    }
  };

  // Check if proceed button should be enabled
  const isProceedEnabled =
    (selectedDepartment === 'seeds' && selectedSeedsLevel !== null) ||
    (selectedDepartment === 'pesticides' &&
      selectedPesticidesLevel !== null &&
      selectedPesticidesSubOption !== null) ||
    selectedDepartment === 'fertilizers';
  const renderLicenses = () => {
    if (licenses.length === 0 && !isLoading) {
      return (
        <View style={[styles.cardContainer, { alignItems: 'center', padding: 20 }]}>
          <Text style={styles.value}>No inspections found</Text>
        </View>
      );
    }

    return licenses.map((license) => (
      <View key={license.id} style={[styles.cardContainer]}>
        <View style={[styles.row, styles.space]}>
          <View style={{ flex: 1 }}>
            <View style={styles.row}>
              <Text style={styles.refNo}>{'Application ID: '}</Text>
              <Text style={styles.refValue}>{license.application?.referenceNo || 'N/A'}</Text>
            </View>
          </View>
        </View>
        <View>
          <Text style={styles.smallText}>
            Last update:{' '}
            {license.updatedTimeStamp
              ? new Date(license.updatedTimeStamp).toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })
              : 'N/A'}
          </Text>
        </View>
        <View style={{ margin: 5 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={styles.key}>Category:</Text>
            <Text style={styles.value}>
              {license?.application?.applicationForm?.department &&
              license?.application?.applicationForm?.subCategory
                ? `${license.application.applicationForm.department} (${license.application.applicationForm.subCategory.replace(/_/g, ' ')})`
                : license?.application?.applicationForm?.category &&
                    license?.application?.applicationForm?.department !== 'SEEDS'
                  ? `${license.application.applicationForm.department} (${license.application.applicationForm.category.replace(/_/g, ' ')})`
                  : license?.application?.applicationForm?.level
                    ? `${license.application.applicationForm.department} (${license.application.applicationForm.level})`
                    : 'N/A'}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={styles.key}>Type:</Text>
            <Text style={styles.value}>
              {`${license.application?.applicationForm?.type}` || 'N/A'}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={styles.key}>Status:</Text>
            <Text
              style={[
                styles.value,
                {
                  color:
                    license.actionTaken.status === 'INSPECTION_PENDING'
                      ? '#FF8C00' // Orange for pending
                      : '#4BBA5C', // Green for other statuses
                },
              ]}>
              {license.actionTaken.status?.replace(/_/g, ' ')}
            </Text>
          </View>
        </View>
        {license.actionTaken.status === StepStatus.INSPECTION_PENDING && (
          <OLMSButton
            title="Start Inspection"
            onPress={() => {
              startInspection(license);
            }}
            buttonSizeStyle={styles.renewalBtn}
            buttonStyle={styles.gradientBtn}
          />
        )}
      </View>
    ));
  };

  const handleViewInspectionPdf = async () => {
    setShowPopover(false);
    if (selectedItemForPopover && selectedDepartment) {
      navigation.navigate('ViewInspectionReport', {
        id: selectedItemForPopover.id,
        licenseNumber: selectedItemForPopover.licenseNumber || '',
        isAddMoreDisabled: selectedItemForPopover.isAddMoreDisabled || false,
        department: selectedDepartment,
      });
    }
  };

  return (
    <MenuProvider skipInstanceCheck={true}>
      <SafeAreaView style={styles.container}>
        <OLMSLogoHeader isGradient={true}>
          <View style={styles.licenseContainer}>
            <View style={dashboardStyles.headerContainer}>
              <Text style={styles.header}>My Inspections</Text>
              <TouchableOpacity
                style={dashboardStyles.profileButton}
                onPress={() => setShowProfileModal(true)}>
                <MaterialCommunityIcons
                  name="account-circle"
                  size={40}
                  color={theme.colors.olms_primary_dark_cyan}
                />
              </TouchableOpacity>
            </View>

            {/* Tabs */}
            <View style={dashboardStyles.tabsContainer}>
              <TouchableOpacity
                style={[dashboardStyles.tab, activeTab === 'normal' && dashboardStyles.activeTab]}
                onPress={() => setActiveTab('normal')}>
                <Text
                  style={[
                    dashboardStyles.tabText,
                    activeTab === 'normal' && dashboardStyles.activeTabText,
                  ]}>
                  Normal Inspection
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[dashboardStyles.tab, activeTab === 'seasonal' && dashboardStyles.activeTab]}
                onPress={() => setActiveTab('seasonal')}>
                <Text
                  style={[
                    dashboardStyles.tabText,
                    activeTab === 'seasonal' && dashboardStyles.activeTabText,
                  ]}>
                  Seasonal Inspections
                </Text>
              </TouchableOpacity>
            </View>

            {/* Tab Content */}
            {activeTab === 'normal' && (
              <>
                <OLMSSearchField value={search} onChangeText={handleSearch} />
                <ScrollView
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={true}
                  contentContainerStyle={{ minHeight: '100%' }}
                  refreshControl={
                    <RefreshControl
                      refreshing={isLoading}
                      onRefresh={getApplications}
                      colors={[theme.colors.olms_primary_dark_cyan]}
                      progressBackgroundColor={theme.colors.olms_primary_white}
                      title="Fetching inspections..."
                      titleColor={theme.colors.olms_primary_dark_cyan}
                    />
                  }>
                  {renderLicenses()}
                </ScrollView>
              </>
            )}

            {activeTab === 'seasonal' && (
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={true}
                style={{ flex: 1 }}>
                {showSeasonalListView ? (
                  // List View with Header and Back Button
                  <View style={dashboardStyles.seasonalContainer}>
                    {/* Header with Back Button and Start Inspection Button */}
                    <View style={dashboardStyles.seasonalHeaderContainer}>
                      <TouchableOpacity
                        onPress={handleSeasonalBack}
                        style={dashboardStyles.backButton}>
                        <MaterialCommunityIcons
                          name="arrow-left"
                          size={24}
                          color={theme.colors.olms_primary_dark_cyan}
                        />
                        <Text style={dashboardStyles.accordionTitle}>
                          {selectedDepartment?.replace(/_/g, ' ').toUpperCase()}
                        </Text>
                      </TouchableOpacity>
                      <OLMSButton
                        title="Start Inspection"
                        onPress={handleStartInspection}
                        buttonSizeStyle={dashboardStyles.startInspectionButtonSize}
                      />
                    </View>

                    {/* List Content with Accordions from API */}
                    <View style={dashboardStyles.seasonalListContainer}>
                      {seasonalInspectionData.length === 0 ? (
                        <View style={dashboardStyles.emptyContainer}>
                          <Text style={dashboardStyles.emptyText}>No inspection reports found</Text>
                        </View>
                      ) : (
                        seasonalInspectionData.map((report, reportIndex) => {
                          const seasonName = report.sesaonName || '';
                          const isKarif =
                            seasonName.toLowerCase().includes('karif') ||
                            seasonName.toLowerCase().includes('kharif');
                          const isRabi = seasonName.toLowerCase().includes('rabi');

                          // Determine if this accordion should be expanded
                          const isExpanded = isKarif
                            ? karifExpanded
                            : isRabi
                              ? rabiExpanded
                              : false;
                          const setExpanded = isKarif
                            ? setKarifExpanded
                            : isRabi
                              ? setRabiExpanded
                              : () => {};

                          return (
                            <View
                              key={reportIndex}
                              style={[
                                dashboardStyles.accordionContainer,
                                reportIndex > 0 && { marginTop: 8 },
                              ]}>
                              <TouchableOpacity
                                style={dashboardStyles.accordionHeader}
                                onPress={() => setExpanded(!isExpanded)}>
                                <Text style={dashboardStyles.accordionTitle}>
                                  {seasonName || `Season ${reportIndex + 1}`}
                                </Text>
                                <View style={dashboardStyles.accordionHeaderRight}>
                                  <Text style={dashboardStyles.accordionCount}>
                                    {report.completedCount}/{report.totalCount}
                                  </Text>
                                  <MaterialCommunityIcons
                                    name={isExpanded ? 'chevron-up' : 'chevron-down'}
                                    size={24}
                                    color={theme.colors.olms_primary_dark_cyan}
                                  />
                                </View>
                              </TouchableOpacity>
                              {isExpanded && (
                                <View style={dashboardStyles.accordionContent}>
                                  {report.seasonalDetails && report.seasonalDetails.length > 0 ? (
                                    report.seasonalDetails.map((item, itemIndex) => {
                                      const addressString = item.address
                                        ? `${item.address.vtc || ''}${item.address.mmc ? ', ' + item.address.mmc : ''}${item.address.district ? ', ' + item.address.district : ''}${item.address.state ? ', ' + item.address.state : ''}${item.address.pinCode ? ' - ' + item.address.pinCode : ''}`
                                        : 'N/A';

                                      return (
                                        <View
                                          key={item.id || itemIndex}
                                          style={dashboardStyles.listItem}>
                                          <View
                                            style={{
                                              flexDirection: 'row',
                                              justifyContent: 'space-between',
                                              alignItems: 'center',
                                            }}>
                                            <View />

                                            {item.status === 'COMPLETED' && (
                                              <TouchableOpacity
                                                onPress={() => {
                                                  setSelectedItemForPopover(item);
                                                  setShowPopover(true);
                                                }}
                                                style={{ padding: 8 }}>
                                                <MaterialCommunityIcons
                                                  name="dots-vertical"
                                                  size={24}
                                                  color={theme.colors.olms_primary_dark_cyan}
                                                />
                                              </TouchableOpacity>
                                            )}
                                          </View>
                                          <View style={dashboardStyles.listItemRow}>
                                            <Text style={dashboardStyles.listItemLabel}>
                                              License Number:
                                            </Text>
                                            <Text style={dashboardStyles.listItemValue}>
                                              {item.licenseNumber || 'N/A'}
                                            </Text>
                                          </View>
                                          <View style={dashboardStyles.listItemRow}>
                                            <Text style={dashboardStyles.listItemLabel}>
                                              Firm Name:
                                            </Text>
                                            <Text style={dashboardStyles.listItemValue}>
                                              {item.firmName || 'N/A'}
                                            </Text>
                                          </View>
                                          <View style={dashboardStyles.listItemRow}>
                                            <Text style={dashboardStyles.listItemLabel}>
                                              Category:
                                            </Text>
                                            <Text style={dashboardStyles.listItemValue}>
                                              {item.category?.replace(/_/g, ' ') || 'N/A'}
                                            </Text>
                                          </View>
                                          <View style={dashboardStyles.listItemRow}>
                                            <Text style={dashboardStyles.listItemLabel}>
                                              Address:
                                            </Text>
                                            <Text style={dashboardStyles.listItemValue}>
                                              {addressString}
                                            </Text>
                                          </View>
                                          <View style={dashboardStyles.listItemRow}>
                                            <Text style={dashboardStyles.listItemLabel}>
                                              Status:
                                            </Text>
                                            <Text
                                              style={[
                                                dashboardStyles.listItemValue,
                                                dashboardStyles[
                                                  `status${item.status}` as keyof typeof dashboardStyles
                                                ] || dashboardStyles.listItemValue,
                                                { flex: 1 },
                                              ]}>
                                              {item.status?.replace(/_/g, ' ') || 'N/A'}
                                            </Text>
                                          </View>
                                        </View>
                                      );
                                    })
                                  ) : (
                                    <View style={dashboardStyles.emptyContainer}>
                                      <Text style={dashboardStyles.emptyText}>
                                        No inspection details found
                                      </Text>
                                    </View>
                                  )}
                                </View>
                              )}
                            </View>
                          );
                        })
                      )}
                    </View>
                  </View>
                ) : (
                  // Selection View with Dropdowns
                  <View style={dashboardStyles.seasonalContainer}>
                    <View
                      style={[
                        dashboardStyles.dropdownContainer,
                        { zIndex: isSeasonalDropdownOpen ? 5000 : 1 },
                      ]}>
                      <Text style={dashboardStyles.dropdownLabel}>Select Category:</Text>
                      <DropDownPicker
                        open={isSeasonalDropdownOpen}
                        value={selectedDepartment}
                        items={seasonalCategoryOptions.map((option) => ({
                          label: option.label,
                          value: option.value,
                        }))}
                        setOpen={(value) => {
                          const isOpen =
                            typeof value === 'function' ? value(isSeasonalDropdownOpen) : value;
                          setIsSeasonalDropdownOpen(isOpen);
                          // Close level dropdown when category dropdown opens
                          if (isOpen) {
                            setIsSeedsLevelDropdownOpen(false);
                          }
                        }}
                        setValue={(value) => {
                          const newValue =
                            typeof value === 'function' ? value(selectedDepartment) : value;
                          setSelectedDepartment(newValue);
                          // Reset all sub-selections when category changes
                          if (newValue !== 'seeds') {
                            setSelectedSeedsLevel(null);
                          }
                          if (newValue !== 'pesticides') {
                            setSelectedPesticidesLevel(null);
                            setSelectedPesticidesSubOption(null);
                          }
                        }}
                        placeholder="Select category"
                        style={dashboardStyles.dropdownStyle}
                        dropDownContainerStyle={[
                          dashboardStyles.dropdownContainerStyle,
                          { zIndex: 5000 },
                        ]}
                        textStyle={dashboardStyles.dropdownTextStyle}
                        labelStyle={dashboardStyles.dropdownLabelStyle}
                        selectedItemContainerStyle={dashboardStyles.dropdownSelectedItemStyle}
                        zIndex={5000}
                        zIndexInverse={1000}
                      />
                    </View>

                    {/* Show seeds level dropdown only when seeds is selected */}
                    {selectedDepartment === 'seeds' && (
                      <View
                        style={[
                          dashboardStyles.dropdownContainer,
                          { marginTop: 16, zIndex: isSeedsLevelDropdownOpen ? 4000 : 1 },
                        ]}>
                        <Text style={dashboardStyles.dropdownLabel}>Select Level:</Text>
                        <DropDownPicker
                          open={isSeedsLevelDropdownOpen}
                          value={selectedSeedsLevel}
                          items={seedsLevelOptions.map((option) => ({
                            label: option.label,
                            value: option.value,
                          }))}
                          setOpen={(value) => {
                            const isOpen =
                              typeof value === 'function' ? value(isSeedsLevelDropdownOpen) : value;
                            setIsSeedsLevelDropdownOpen(isOpen);
                            // Close other dropdowns when level dropdown opens
                            if (isOpen) {
                              setIsSeasonalDropdownOpen(false);
                              setIsPesticidesLevelDropdownOpen(false);
                              setIsPesticidesSubOptionDropdownOpen(false);
                            }
                          }}
                          setValue={setSelectedSeedsLevel}
                          placeholder="Select District or State"
                          style={dashboardStyles.dropdownStyle}
                          dropDownContainerStyle={[
                            dashboardStyles.dropdownContainerStyle,
                            { zIndex: 4000 },
                          ]}
                          textStyle={dashboardStyles.dropdownTextStyle}
                          labelStyle={dashboardStyles.dropdownLabelStyle}
                          selectedItemContainerStyle={dashboardStyles.dropdownSelectedItemStyle}
                          zIndex={4000}
                          zIndexInverse={2000}
                        />
                      </View>
                    )}

                    {/* Show pesticides level dropdown only when pesticides is selected */}
                    {selectedDepartment === 'pesticides' && (
                      <View
                        style={[
                          dashboardStyles.dropdownContainer,
                          { zIndex: isPesticidesLevelDropdownOpen ? 4000 : 1 },
                        ]}>
                        <Text style={dashboardStyles.dropdownLabel}>Select Level:</Text>
                        <DropDownPicker
                          open={isPesticidesLevelDropdownOpen}
                          value={selectedPesticidesLevel}
                          items={pesticidesLevelOptions.map((option) => ({
                            label: option.label,
                            value: option.value,
                          }))}
                          setOpen={(value) => {
                            const isOpen =
                              typeof value === 'function'
                                ? value(isPesticidesLevelDropdownOpen)
                                : value;
                            setIsPesticidesLevelDropdownOpen(isOpen);
                            // Close other dropdowns when level dropdown opens
                            if (isOpen) {
                              setIsSeasonalDropdownOpen(false);
                              setIsSeedsLevelDropdownOpen(false);
                              setIsPesticidesSubOptionDropdownOpen(false);
                            }
                          }}
                          setValue={(value) => {
                            const newValue =
                              typeof value === 'function' ? value(selectedPesticidesLevel) : value;
                            setSelectedPesticidesLevel(newValue);
                            // Reset sub-option when level changes
                            setSelectedPesticidesSubOption(null);
                          }}
                          placeholder="Select District or State"
                          style={dashboardStyles.dropdownStyle}
                          dropDownContainerStyle={[
                            dashboardStyles.dropdownContainerStyle,
                            { zIndex: 4000 },
                          ]}
                          textStyle={dashboardStyles.dropdownTextStyle}
                          labelStyle={dashboardStyles.dropdownLabelStyle}
                          selectedItemContainerStyle={dashboardStyles.dropdownSelectedItemStyle}
                          zIndex={4000}
                          zIndexInverse={2000}
                        />
                      </View>
                    )}

                    {/* Show pesticides sub-option dropdown based on level selection */}
                    {selectedDepartment === 'pesticides' && selectedPesticidesLevel && (
                      <View
                        style={[
                          dashboardStyles.dropdownContainer,
                          { zIndex: isPesticidesSubOptionDropdownOpen ? 3000 : 1 },
                        ]}>
                        <Text style={dashboardStyles.dropdownLabel}>
                          Select {selectedPesticidesLevel === 'district' ? 'District' : 'State'}{' '}
                          Option:
                        </Text>
                        <DropDownPicker
                          open={isPesticidesSubOptionDropdownOpen}
                          value={selectedPesticidesSubOption}
                          items={(selectedPesticidesLevel === 'district'
                            ? pesticidesDistrictOptions
                            : pesticidesStateOptions
                          ).map((option) => ({
                            label: option.label,
                            value: option.value,
                          }))}
                          setOpen={(value) => {
                            const isOpen =
                              typeof value === 'function'
                                ? value(isPesticidesSubOptionDropdownOpen)
                                : value;
                            setIsPesticidesSubOptionDropdownOpen(isOpen);
                            // Close other dropdowns when sub-option dropdown opens
                            if (isOpen) {
                              setIsSeasonalDropdownOpen(false);
                              setIsPesticidesLevelDropdownOpen(false);
                              setIsSeedsLevelDropdownOpen(false);
                            }
                          }}
                          setValue={setSelectedPesticidesSubOption}
                          placeholder={`Select ${selectedPesticidesLevel === 'district' ? 'District' : 'State'} option`}
                          style={dashboardStyles.dropdownStyle}
                          dropDownContainerStyle={[
                            dashboardStyles.dropdownContainerStyle,
                            { zIndex: 3000 },
                          ]}
                          textStyle={dashboardStyles.dropdownTextStyle}
                          labelStyle={dashboardStyles.dropdownLabelStyle}
                          selectedItemContainerStyle={dashboardStyles.dropdownSelectedItemStyle}
                          zIndex={3000}
                          zIndexInverse={3000}
                        />
                      </View>
                    )}

                    {/* Proceed button - show when seeds, pesticides, or fertilizers is selected */}
                    {(selectedDepartment === 'seeds' ||
                      selectedDepartment === 'pesticides' ||
                      selectedDepartment === 'fertilizers') && (
                      <OLMSButton
                        title="Proceed"
                        onPress={handleSeasonalProceed}
                        disabled={!isProceedEnabled}
                        buttonStyle={styles.buttonText}
                        buttonSizeStyle={{
                          marginTop: 20,
                          width: 300,
                        }}
                      />
                    )}
                  </View>
                )}
              </ScrollView>
            )}
          </View>
        </OLMSLogoHeader>

        {/* Profile Modal */}
        <Modal
          visible={showProfileModal}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowProfileModal(false)}>
          <View style={modalStyles.modalOverlay}>
            <View style={modalStyles.modalContainer}>
              <View style={modalStyles.modalHeader}>
                <Text style={modalStyles.modalTitle}>Profile</Text>
                <TouchableOpacity
                  onPress={() => setShowProfileModal(false)}
                  style={modalStyles.closeButton}>
                  <MaterialCommunityIcons
                    name="close"
                    size={24}
                    color={theme.colors.olms_primary_dark_cyan}
                  />
                </TouchableOpacity>
              </View>

              <View style={modalStyles.modalContent}>
                <View style={dashboardStyles.profileSection}>
                  <View style={dashboardStyles.profileAvatar}>
                    <MaterialCommunityIcons
                      name="account"
                      size={48}
                      color={theme.colors.olms_primary_dark_cyan}
                    />
                  </View>

                  <View style={dashboardStyles.profileDetails}>
                    <Text style={dashboardStyles.profileName}>{staff?.name || 'Staff Member'}</Text>
                    <Text style={dashboardStyles.profileRole}>{staff?.role || 'Staff'}</Text>
                  </View>
                </View>

                <View style={dashboardStyles.profileInfo}>
                  <View style={dashboardStyles.infoRow}>
                    <MaterialCommunityIcons
                      name="identifier"
                      size={20}
                      color={theme.colors.olms_primary_dark_cyan}
                    />
                    <Text style={dashboardStyles.infoLabel}>Staff ID:</Text>
                    <Text style={dashboardStyles.infoValue}>{staff?.designation || 'N/A'}</Text>
                  </View>

                  {staff?.lastLoginTime && (
                    <View style={dashboardStyles.infoRow}>
                      <MaterialCommunityIcons
                        name="clock-outline"
                        size={20}
                        color={theme.colors.olms_primary_dark_cyan}
                      />
                      <Text style={dashboardStyles.infoLabel}>Last Login:</Text>
                      <Text style={dashboardStyles.infoValue}>
                        {new Date(staff.lastLoginTime).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Text>
                    </View>
                  )}
                </View>

                <View style={[modalStyles.modalButtonContainer, { alignItems: 'flex-end' }]}>
                  <OLMSButton
                    title="Logout"
                    onPress={confirmLogout}
                    buttonSizeStyle={{ width: 120 }}
                    buttonStyle={dashboardStyles.logoutButtonStyle}
                  />
                </View>
              </View>
            </View>
          </View>
        </Modal>

        {/* Inspection Type Selection Modal */}
        <Modal
          visible={showInspectionTypeModal}
          transparent={true}
          animationType="slide"
          onRequestClose={handleCloseModal}>
          <View style={modalStyles.modalOverlay}>
            <View style={modalStyles.modalContainer}>
              <View style={modalStyles.modalHeader}>
                <Text style={modalStyles.modalTitle}>Select inspection report type</Text>
                <TouchableOpacity onPress={handleCloseModal} style={modalStyles.closeButton}>
                  <MaterialCommunityIcons
                    name="close"
                    size={24}
                    color={theme.colors.olms_primary_dark_cyan}
                  />
                </TouchableOpacity>
              </View>

              <View style={modalStyles.modalContent}>
                <Text style={modalStyles.modalSubtitle}>Choose inspection type</Text>

                {inspectionTypeOptions.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      modalStyles.optionButton,
                      selectedInspectionType === option.value && modalStyles.selectedOptionButton,
                    ]}
                    onPress={() => handleInspectionTypeSelect(option.value)}>
                    <Text
                      style={[
                        modalStyles.optionText,
                        selectedInspectionType === option.value && modalStyles.selectedOptionText,
                      ]}>
                      {option.label}
                    </Text>
                    {selectedInspectionType === option.value && (
                      <MaterialCommunityIcons
                        name="check"
                        size={20}
                        color={theme.colors.olms_primary_white}
                      />
                    )}
                  </TouchableOpacity>
                ))}

                <View style={modalStyles.modalButtonContainer}>
                  <OLMSButton
                    title="Continue"
                    onPress={handleContinueInspection}
                    disabled={!selectedInspectionType}
                    buttonSizeStyle={dashboardStyles.startInspectionButtonSize}
                  />
                </View>
              </View>
            </View>
          </View>
        </Modal>

        {/* Popover Modal for Completed Inspections */}
        <Modal
          visible={showPopover}
          transparent={true}
          animationType="fade"
          onRequestClose={() => {
            setShowPopover(false);
            setSelectedItemForPopover(null);
          }}>
          <TouchableOpacity
            style={modalStyles.modalOverlay}
            activeOpacity={1}
            onPress={() => {
              setShowPopover(false);
              setSelectedItemForPopover(null);
            }}>
            <View style={[modalStyles.modalContainer, { width: '80%', maxWidth: 300 }]}>
              <View style={modalStyles.modalHeader}>
                <Text style={modalStyles.modalTitle}>Options</Text>
                <TouchableOpacity
                  onPress={() => {
                    setShowPopover(false);
                    setSelectedItemForPopover(null);
                  }}
                  style={modalStyles.closeButton}>
                  <MaterialCommunityIcons
                    name="close"
                    size={24}
                    color={theme.colors.olms_primary_dark_cyan}
                  />
                </TouchableOpacity>
              </View>

              <View style={modalStyles.modalContent}>
                {selectedItemForPopover && (
                  <TouchableOpacity
                    style={modalStyles.optionButton}
                    onPress={() => handleViewInspectionPdf()}>
                    <MaterialCommunityIcons
                      name="file-document-outline"
                      size={20}
                      color={theme.colors.olms_primary_dark_cyan}
                    />
                    <Text
                      style={[
                        modalStyles.optionText,
                        { color: theme.colors.olms_primary_dark_cyan, marginLeft: 8 },
                      ]}>
                      View Inspection Report
                    </Text>
                  </TouchableOpacity>
                )}

                {selectedDepartment === 'fertilizers' &&
                  selectedItemForPopover &&
                  !selectedItemForPopover.isAddMoreDisabled && (
                    <TouchableOpacity
                      style={modalStyles.optionButton}
                      onPress={() => {
                        if (selectedItemForPopover) {
                          // Determine which component to navigate to based on staff designation
                          const isDAOOrADA = staff?.designation?.includes('DAO');
                          if (isDAOOrADA) {
                            navigation.navigate('FertilizersSeasonal', {
                              id: selectedItemForPopover.id,
                              isAddMoreMode: true,
                            });
                          } else {
                            navigation.navigate('WholesaleRetailSeasonal', {
                              id: selectedItemForPopover.id,
                              isAddMoreMode: true,
                            });
                          }
                        }
                        setShowPopover(false);
                        setSelectedItemForPopover(null);
                      }}>
                      <MaterialCommunityIcons
                        name="plus-circle-outline"
                        size={20}
                        color={theme.colors.olms_primary_dark_cyan}
                      />
                      <Text
                        style={[
                          modalStyles.optionText,
                          { color: theme.colors.olms_primary_dark_cyan, marginLeft: 8 },
                        ]}>
                        Add more items
                      </Text>
                    </TouchableOpacity>
                  )}
              </View>
            </View>
          </TouchableOpacity>
        </Modal>
      </SafeAreaView>
    </MenuProvider>
  );
}

const modalStyles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  modalContainer: {
    backgroundColor: theme.colors.olms_primary_white,
    borderRadius: 12,
    padding: 20,
    margin: 20,
    width: '90%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold' as const,
    color: theme.colors.olms_primary_dark_cyan,
    flex: 1,
    textAlign: 'center' as const,
  },
  closeButton: {
    padding: 4,
  },
  modalContent: {
    alignItems: 'stretch' as const,
  },
  modalSubtitle: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    marginBottom: 20,
    textAlign: 'center' as const,
  },
  optionButton: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    width: '100%',
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray_2,
    borderRadius: 8,
    backgroundColor: theme.colors.olms_primary_white,
  },
  selectedOptionButton: {
    backgroundColor: theme.colors.olms_primary_dark_cyan,
    borderColor: theme.colors.olms_primary_dark_cyan,
  },
  optionText: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    flex: 1,
  },
  selectedOptionText: {
    color: theme.colors.olms_primary_white,
    fontWeight: '600' as const,
  },
  modalButtonContainer: {
    marginTop: 20,
    width: '100%',
  },
  modalButtonSize: {
    width: '100%',
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  modalButtonStyle: {
    backgroundColor: theme.colors.olms_primary_dark_cyan,
    color: theme.colors.olms_primary_white,
    fontWeight: '600' as const,
  },
});

const dashboardStyles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    marginBottom: 16,
  },
  profileButton: {
    borderRadius: 20,
    borderColor: theme.colors.olms_primary_dark_cyan,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  profileSection: {
    alignItems: 'center' as const,
    marginBottom: 24,
  },
  profileAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.olms_light_gray_2,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    marginBottom: 16,
  },
  profileDetails: {
    alignItems: 'center' as const,
  },
  profileName: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: 'bold' as const,
    color: theme.colors.olms_primary_dark_cyan,
    marginBottom: 4,
  },
  profileRole: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    marginBottom: 2,
  },
  profileDesignation: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_primary_black,
    opacity: 0.8,
  },
  profileInfo: {
    width: '100%',
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  infoLabel: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: '600' as const,
    color: theme.colors.olms_primary_black,
    marginLeft: 12,
    marginRight: 8,
    minWidth: 80,
  },
  infoValue: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_primary_black,
    flex: 1,
  },
  logoutButtonStyle: {
    color: theme.colors.olms_primary_white,
    fontWeight: '600' as const,
  },
  tabsContainer: {
    flexDirection: 'row' as const,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.olms_light_gray_2,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center' as const,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: theme.colors.olms_primary_dark_cyan,
  },
  tabText: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_primary_black,
    fontWeight: '500' as const,
  },
  activeTabText: {
    color: theme.colors.olms_primary_dark_cyan,
    fontWeight: '700' as const,
  },
  seasonalContainer: {
    minHeight: '100%',
  },
  dropdownContainer: {
    marginBottom: 20,
    zIndex: 1000,
  },
  dropdownLabel: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600' as const,
    color: theme.colors.olms_primary_black,
    marginBottom: 8,
  },
  dropdownStyle: {
    backgroundColor: theme.colors.olms_primary_white,
    borderColor: theme.colors.olms_light_gray_2,
    borderRadius: 8,
  },
  dropdownContainerStyle: {
    backgroundColor: theme.colors.olms_primary_white,
    borderColor: theme.colors.olms_light_gray_2,
    borderRadius: 8,
  },
  dropdownTextStyle: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_primary_black,
  },
  dropdownLabelStyle: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_primary_black,
  },
  dropdownSelectedItemStyle: {
    backgroundColor: theme.colors.olms_light_gray_3,
  },
  seasonalContent: {
    marginTop: 20,
    padding: 16,
    backgroundColor: theme.colors.olms_light_gray_3,
    borderRadius: 8,
  },
  seasonalText: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    textAlign: 'center' as const,
  },
  proceedButtonContainer: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  proceedButtonSize: {
    width: '100%',
  },
  proceedButtonStyle: {
    backgroundColor: theme.colors.olms_primary_dark_cyan,
  },
  proceedButtonDisabled: {
    backgroundColor: theme.colors.olms_light_gray_2,
    opacity: 0.6,
  },
  seasonalHeaderContainer: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    marginBottom: 16,
    paddingBottom: 12,
  },
  backButton: {
    padding: 4,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 8,
  },
  seasonalHeaderRight: {
    flex: 1,
    alignItems: 'flex-end' as const,
  },
  startInspectionButtonSize: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  startInspectionButtonStyle: {},
  seasonalListContainer: {
    padding: 8,
  },
  seasonalListText: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    textAlign: 'center' as const,
  },
  accordionContainer: {
    marginBottom: 8,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray_2,
    borderRadius: 8,
    overflow: 'hidden' as const,
  },
  accordionHeader: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    padding: 8,
    backgroundColor: theme.colors.olms_light_gray_3,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.olms_light_gray_2,
  },
  accordionTitle: {
    fontSize: theme.fontSizes.olms_large,
    fontWeight: '700' as const,
    color: theme.colors.olms_primary_dark_cyan,
  },
  accordionHeaderRight: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
  },
  accordionCount: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: '600' as const,
    color: theme.colors.olms_primary_dark_cyan,
    marginRight: 8,
  },
  accordionContent: {
    padding: 2,
    backgroundColor: theme.colors.olms_primary_white,
  },
  listItem: {
    padding: 8,
    marginBottom: 4,
    backgroundColor: theme.colors.olms_light_gray_3,
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.olms_primary_dark_cyan,
  },
  listItemRow: {
    flexDirection: 'row' as const,
    marginBottom: 6,
    flexWrap: 'wrap' as const,
  },
  listItemLabel: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: '600' as const,
    color: theme.colors.olms_primary_black,
    minWidth: 100,
    marginRight: 8,
  },
  listItemValue: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_primary_black,
    flex: 1,
  },
  statusPending: {
    color: '#FF8C00',
    fontWeight: '600' as const,
  },
  statusInProgress: {
    color: '#4169E1',
    fontWeight: '600' as const,
  },
  statusCompleted: {
    color: '#4BBA5C',
    fontWeight: '600' as const,
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  emptyText: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    textAlign: 'center' as const,
    opacity: 0.6,
  },
});
