import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Dimensions, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import fertilizerBackground from '../shared/assets/fertilizerBackground.png';
import { styles } from '../theme/stylesheet';
import { Messages } from '../../shared/utilities/messages';
import OLMSSelectField from '../shared/components/OLMSSelectField';
import { set, useForm } from 'react-hook-form';
import { SubCategory } from '../../shared/utilities/enum/type';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { theme } from '../theme/core';
import { FLicenseEnums, ManufacturingA2License } from '../../shared/utilities/enum/fertilizers';
import { findAllFertilizersCategories, getFertilizersDraftLicenses } from '../composable/fertilizers';
import { AllFertilizersCategories, FertilizersSubcategory } from '../../shared/interfaces/fertilizers/products/fertilizersProducts.interface';
import { Category } from '../../shared/utilities/enum/category';
import { Department } from '../../shared/utilities/enum/department';
import { Level } from '../../shared/utilities/enum/level';
import { Type } from '../../shared/utilities/enum/type';
import { ApplicationFormSearchParams } from '../../shared/interfaces/additionalInterfaces/applicationFormSearchParams.interface';
import ShowModal from '../shared/components/ShowModal';
// OLMSButton already imported above
import { FlatList } from 'react-native-gesture-handler';
import { useAuth } from '../composable/auth';
import { showErrorToast } from '../shared/utilities/toasts';
import OLMSButton from '../shared/components/OLMSButton';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { LicenceStackParamList, RootStackParamList, UserTabsParamList } from '../routes/RootStackParam';
import { StackNavigationProp } from '@react-navigation/stack';
import { useLicenses } from '../composable/myLicense';
import DeleteLicenseModal from '../license/DeleteLicenseModal';
import { License } from '../../shared/interfaces/checkList/checkListType';
import OLMSButtonField from '../shared/components/OLMSButtonField';
interface FertilizerModalProps {
  handleSubmit: (
    applicationType: string,
    categoryOption: string,
    fertilizerTypes?: FertilizersSubcategory[]
  ) => Promise<void>;
  handleCloseModal: () => void;
}

type FormValues = {
  fertilizerApplicationType: 'manufacturing' | 'wholesale marketing' | 'retail marketing' | '';
  categoryOptions: string;
  fertilizerTypes: string[];
};

type FertilizerNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<UserTabsParamList, 'Home'>,
  StackNavigationProp<RootStackParamList>
>;

const manufacturingOptions = [
  { label: 'Manufacturing F licence', value: SubCategory.MANUFACTURING_F_LICENSE },
  { label: 'Manufacturing A2 licence', value: SubCategory.MANUFACTURING_A2_LICENSE },
];


// Dynamically sourced lists (A2 & F) will be derived from backend categories

const applicationTypeData = [
  { value: 'manufacturing', label: 'Manufacturing' },
  { value: 'wholesale marketing', label: 'Wholesale Marketing' },
  { value: 'retail marketing', label: 'Retail Marketing' },
];

export default function FertilizersModal({
  handleSubmit,
  handleCloseModal,
}: FertilizerModalProps) {
  const windowHeight = Dimensions.get('window').height;
  const maxHeight = windowHeight * 0.7;
  const navigation = useNavigation<FertilizerNavigationProp>();
  const { deleteLicense } = useLicenses();
  const [showDeletModal, setShowDeleteModal] = useState(false);


  const { control, watch, getValues, setValue, register } = useForm<FormValues>({
    defaultValues: {
      fertilizerApplicationType: '',
      categoryOptions: '',
      fertilizerTypes: [],
    },
  });

  // register manual fields for setValue/watch
  useEffect(() => {
    register('categoryOptions');
    register('fertilizerTypes');
  }, [register]);

  const selectedApplicationType = watch('fertilizerApplicationType');
  const selectedCategoryOption = watch('categoryOptions');
  const selectedTypes = watch('fertilizerTypes');
  const { user } = useAuth();
  // infer applicant id safely; prefer id
  const applicantId = user ? user.id : '';

  // drafts state
  const [drafts, setDrafts] = useState<ApplicationFormSearchParams[]>([]);
  const [selectedDraft, setSelectedDraft] = useState<ApplicationFormSearchParams | null>(null);
  const [showDrafts, setShowDrafts] = useState(false);
  const [isLoadingDrafts, setIsLoadingDrafts] = useState(false);

  // state: dynamic categories fetched from backend
  const [categories, setCategories] = useState<AllFertilizersCategories[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState<boolean>(false);
  const [categoriesError, setCategoriesError] = useState<string | undefined>(undefined);

  const fetchCategories = async () => {
    try {
      setIsLoadingCategories(true);
      setCategoriesError(undefined);
      const result = await findAllFertilizersCategories(true);
      setCategories(result || []);
    } catch (e) {
      setCategoriesError('Failed to fetch categories');
      showErrorToast('Failed to fetch categories');
      console.log('error', e);
      setCategories([]);
    } finally {
      setIsLoadingCategories(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Build dynamic option lists from backend data
  const manufacturingOptionsFlist = useMemo(() => {
    const cat = categories.find((c) => c.name === 'ManufacturingFLicense');
    const subs = cat?.subcategories || [];
    return [{ label: 'All', value: FLicenseEnums.ALL }, ...subs.map((s) => ({ label: s.name, value: s.name as FLicenseEnums }))];
  }, [categories]);

  const manufacturingOptionsA2list = useMemo(() => {
    const cat = categories.find((c) => c.name === 'ManufacturingA2License');
    const subs = cat?.subcategories || [];
    return [{ label: 'All', value: ManufacturingA2License.ALL }, ...subs.map((s) => ({ label: s.name, value: s.name as ManufacturingA2License }))];
  }, [categories]);

  // Reset category & multi-select when application type changes
  useEffect(() => {
    if (selectedApplicationType !== 'manufacturing') {
      setValue('categoryOptions', '');
      setValue('fertilizerTypes', []);
    }
  }, [selectedApplicationType, setValue]);

  // Reset multi-select when category changes
  useEffect(() => {
    setValue('fertilizerTypes', []);
  }, [selectedCategoryOption, setValue]);

  // "Select All" logic in multi-select
  useEffect(() => {
    if (selectedTypes.includes(FLicenseEnums.ALL)) {
      if (selectedCategoryOption === SubCategory.MANUFACTURING_F_LICENSE) {
        const allValues = manufacturingOptionsFlist.map((o) => o.value);
        const isAlreadySelected = allValues.every((v) => selectedTypes.includes(v));
        if (!isAlreadySelected) {
          setValue('fertilizerTypes', allValues);
        }
      }
    }
    if (selectedTypes.includes(ManufacturingA2License.ALL)) {
      if (selectedCategoryOption === SubCategory.MANUFACTURING_A2_LICENSE) {
        const allValues = manufacturingOptionsA2list.map((o) => o.value);
        const isAlreadySelected = allValues.every((v) => selectedTypes.includes(v));
        if (!isAlreadySelected) {
          setValue('fertilizerTypes', allValues);
        }
      }
    }

  }, [selectedTypes, selectedCategoryOption, setValue]);

  const onApply = () => {
    const appType = getValues('fertilizerApplicationType');
    const catOpt = getValues('categoryOptions');
    const fertTypes = getValues('fertilizerTypes');

    // Validate selections
    if (!appType) {
      Alert.alert('Please select an application type');
      return;
    }

    if (appType === 'manufacturing' && !catOpt) {
      Alert.alert('Please select a manufacturing license type');
      return;
    }

    if (appType === 'manufacturing' && fertTypes.length === 0) {
      Alert.alert('Please select at least one fertilizer type');
      return;
    }
    // Map selected UI values to API objects (id, categoryId, name)
    // Normalize selected names by excluding both 'ALL' sentinels
    const selectedNames = (fertTypes || []).filter(
      (t) => t !== FLicenseEnums.ALL && t !== ManufacturingA2License.ALL,
    );
    // In backend categories, manufacturing buckets are named 'ManufacturingFLicense' and 'ManufacturingA2License'
    const categoryName =
      catOpt === SubCategory.MANUFACTURING_F_LICENSE
        ? 'ManufacturingFLicense'
        : 'ManufacturingA2License';
    const categoryObj = categories.find((c) => c.name === categoryName);
    const subs = categoryObj?.subcategories || [];
    const mappedSelections: FertilizersSubcategory[] = subs
      .filter((s) => selectedNames.includes(s.name))
      .map((s) => ({ id: s.id, categoryId: s.categoryId, name: s.name }));
    if (appType === 'manufacturing' && mappedSelections.length > 0) {
      handleSubmit(appType, catOpt, mappedSelections);
    } else if (appType === 'wholesale marketing' || appType === 'retail marketing') {
      handleSubmit(appType, catOpt);
    } else {
      Alert.alert('Invalid application type');
      return;
    }
  };

  const buildSearchParams = (): ApplicationFormSearchParams | undefined => {
    const appType = getValues('fertilizerApplicationType');
    const catOpt = getValues('categoryOptions');
    const fertTypes = getValues('fertilizerTypes');
    if (!appType) return undefined;

    if (appType === 'manufacturing') {
      if (!catOpt) return undefined;
      const isF = catOpt === SubCategory.MANUFACTURING_F_LICENSE;
      return {
        department: Department.FERTILIZERS,
        level: Level.STATE,
        category: Category.MANUFACTURING,
        type: Type.NEW,
        applicantId,
        subCategory: isF ? SubCategory.MANUFACTURING_F_LICENSE : SubCategory.MANUFACTURING_A2_LICENSE,
      } as unknown as ApplicationFormSearchParams;
    }
    if (appType === 'wholesale marketing') {
      return {
        department: Department.FERTILIZERS,
        level: Level.STATE,
        category: Category.WHOLESALE,
        type: Type.NEW,
        applicantId,
      } as ApplicationFormSearchParams;
    }
    if (appType === 'retail marketing') {
      return {
        department: Department.FERTILIZERS,
        level: Level.STATE,
        category: Category.RETAIL,
        type: Type.NEW,
        applicantId,
      } as ApplicationFormSearchParams;
    }
    return undefined;
  };

  const fetchDraftsAndProceed = async (applyAfterSearch: boolean = false) => {
    const params = buildSearchParams();
    if (!params) return;
    try {
      setIsLoadingDrafts(true);
      const res = await getFertilizersDraftLicenses(params);
      console.log("res: ", res);
      if (res && res.length > 0) {
        setDrafts(res);
        setShowDrafts(true);
        return;
      }
      if(applyAfterSearch){
        onApply();
      }
    //  no drafts found close the modal
      setShowDrafts(false);
    } finally {
      setIsLoadingDrafts(false);
    }
  };

  const handleContinueToMyLicense = (item: ApplicationFormSearchParams) => {
    console.log("selected draft: ", item);
    if (!item || !item.id) return;
    console.log("navigating to licenseId: ", item.id);
    let screen = '' as keyof LicenceStackParamList;
    const id = item.id;
    if (item.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
      screen = 'ManufacturingFLicenseForm'
    } else if (item.subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
      screen = 'FertilizersManufacturingA2License'
    } else if (item.category === Category.WHOLESALE ) {
      screen = 'FertilizersWholesaleLicense'
      } else if (item.category === Category.RETAIL) {
        screen = 'FertilizersRetailMarketingForm'
    }
    setShowDrafts(false);
    console.log("navigating to screen: ",screen);
    handleCloseModal();
    navigation.navigate(`Licence`, { screen: screen, params: { id } })
  }

  const handleDeleteDraft = (item: ApplicationFormSearchParams) => {
    if (!item.id) return;
    setShowDeleteModal(true);
  }

  const confirmDelete = async (id: string) => {
    try {
      if (!id) return;
      console.log("deleting draft: ", id);
      await deleteLicense(id);
      console.log('fetching categories ...');
      fetchDraftsAndProceed();
      setShowDeleteModal(false);
    } catch (error) {
      showErrorToast('Failed to delete draft');
    }
  }

  const renderOptions = (options: { label: string, value: string }[]) => {
    return (
      <View style={customstyles.optionsContainer}>
        {options.map((option) => (
          <TouchableOpacity
            key={option.value}
            onPress={() => {
              const currentSelected = [...selectedTypes];
              const isSelected = currentSelected.includes(option.value);
              let updatedSelected: string[] = [];

              if (isSelected) {
                // Remove the selected option
                updatedSelected = currentSelected.filter((v) => v !== option.value);

                // If deselected value is "all" or "A2all", remove everything
                if (option.value === FLicenseEnums.ALL || option.value === ManufacturingA2License.ALL) {
                  updatedSelected = [];
                }
                if (
                  option.value !== FLicenseEnums.ALL &&
                  currentSelected.includes(FLicenseEnums.ALL)
                ) {
                  updatedSelected = updatedSelected.filter((v) => v !== FLicenseEnums.ALL);
                }

                if (
                  option.value !== ManufacturingA2License.ALL &&
                  currentSelected.includes(ManufacturingA2License.ALL)
                ) {
                  updatedSelected = updatedSelected.filter((v) => v !== ManufacturingA2License.ALL);
                }

              } else {
                // Add the selected option
                updatedSelected = [...currentSelected, option.value];
              }

              setValue('fertilizerTypes', updatedSelected);
            }}
            style={customstyles.checkboxContainer}
          >
            <View
              style={[
                customstyles.checkbox,
                selectedTypes.includes(option.value)
                  ? customstyles.checkboxChecked
                  : customstyles.checkboxUnchecked,
              ]}
            >
              {selectedTypes.includes(option.value) && (
                <View style={customstyles.innerCircle} />
              )}
            </View>
            <Text style={[
              customstyles.checkboxLabel,
              selectedTypes.includes(option.value)
                ? styles.selectedRadioText
                : styles.unSelectedRadioText,
            ]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };


  return (
    <View style={[styles.modalContentContainer, { maxHeight }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View>
          {/* Close button */}
          <View style={styles.flexReverse}>
            <Ionicons
              name="close-sharp"
              size={20}
              color="#2F4859"
              onPress={handleCloseModal}
            />
          </View>

          {/* Header */}
          <View style={styles.alignItemsCenter}>
            <Image source={fertilizerBackground} style={styles.seedLogo} />
            <Text style={[styles.textColor, styles.modalHeadingText]}>
              {Messages.fertilizers_modal_title}
            </Text>
            <Text style={[styles.modalSmallTextColor, styles.smallText]}>
              {Messages.Fertilizer_Description}
            </Text>
          </View>

          {/* Form */}
          <View style={{ marginHorizontal: 15 }}>
            {/* Type dropdown */}
            <OLMSSelectField
              label="Type of the Application"
              data={applicationTypeData}
              control={control}
              name="fertilizerApplicationType"
            />

            {/* F/A2 radios when manufacturing */}
            {selectedApplicationType === 'manufacturing' && (
              <View style={[
                customstyles.licenseContainer,
              ]}>
                {manufacturingOptions.map((option) => (
                  <View
                    key={option.value}
                    style={[
                      customstyles.licenseOption,
                      selectedCategoryOption === option.value && customstyles.selectedLicenseContainer,
                    ]}
                  >
                    <TouchableOpacity
                      style={customstyles.licenseButton}
                      onPress={() => setValue('categoryOptions', option.value)}
                    >
                      <View
                        style={[
                          styles.radioCircle,
                          selectedCategoryOption === option.value
                            ? styles.selectedRadioCircle
                            : styles.unSelectedRadioCircle,
                        ]}
                      >
                        {selectedCategoryOption === option.value && (
                          <View style={styles.innerCircle} />
                        )}
                      </View>
                      <Text
                        style={[
                          customstyles.licenseText,
                          selectedCategoryOption === option.value
                            ? styles.selectedRadioText
                            : styles.unSelectedRadioText,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>

                    {/* Show options only for selected category */}
                    {selectedCategoryOption === option.value && (
                      renderOptions(
                        option.value === SubCategory.MANUFACTURING_F_LICENSE
                          ? manufacturingOptionsFlist
                          : manufacturingOptionsA2list
                      )
                    )}
                  </View>
                ))}
              </View>
            )}
          </View>

          <View style={customstyles.applybuttonContainer}>
            <OLMSButton
              title={isLoadingDrafts ? 'Please wait...' : 'Apply'}
              onPress={() =>fetchDraftsAndProceed(true)}
              buttonStyle={styles.buttonText}
              buttonSizeStyle={styles.buttonSize}
            />
          </View>
        </View>
      </ScrollView>
      <ShowModal visible={showDrafts} onClose={() => setShowDrafts(false)} customStle={{ maxHeight: maxHeight }}>
        <View>
          <Text style={{ fontWeight: '600', fontSize: 16, marginBottom: 8, alignSelf: 'center' }}>Existing Draft Applications</Text>
          <Text style={{ fontWeight: '400', fontSize: 14, marginBottom: 8, alignSelf: 'center', textAlign: 'center' }}>You have existing drafts for this license type. Please choose to continue or delete them.</Text>
          <FlatList
            data={drafts}
            keyExtractor={(item) => item.id || Math.random().toString(36).slice(2)}
            contentContainerStyle={{ paddingBottom: 12 }}
            style={{ maxHeight: maxHeight - 120 }}
            renderItem={({ item }) => (
              <View style={{ borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 6, padding: 10, marginBottom: 10 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ color: '#475569' }}>Company:</Text>
                  <Text style={{ fontWeight: '700', fontSize: 14 }}>{item.companyName || 'N/A'}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ color: '#475569' }}>Category:</Text>
                  <Text style={{ color: '#0B5F72', fontWeight: '600' }}>{item.category}</Text>
                </View>
                {!!item.subCategory && (
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ color: '#475569' }}>Sub Category:</Text>
                    <Text style={{ color: '#0B5F72', fontWeight: '600' }}>{item.subCategory}</Text>
                  </View>
                )}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ color: '#475569' }}>Status:</Text>
                  <Text style={{ color: '#0B5F72', fontWeight: '600' }}>{item.status || 'N/A'}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
                  <OLMSButtonField
                    title="Delete & Start New"
                    onPress={() => {
                      setSelectedDraft(item);
                      handleDeleteDraft(item)
                    }
                    }
                    customStyle={customstyles.deleteBtn}
                    customText={customstyles.deleteBtnText}
                  />

                  <OLMSButton
                    title="Okay and Continue"
                    onPress={() => handleContinueToMyLicense(item)}
                    buttonStyle={styles.adjustButton}
                    buttonSizeStyle={{ width: 'auto' }}
                  />
                </View>
              </View>

            )}
            ListFooterComponent={
              <OLMSButton
                title="Close"
                onPress={() => setShowDrafts(false)}
                buttonStyle={styles.buttonText}
                buttonSizeStyle={{ width: 150 }}
              />
            }
          />
        </View>
      </ShowModal>
      <ShowModal visible={showDeletModal} onClose={() => setShowDeleteModal(false)}>
        <DeleteLicenseModal
          license={selectedDraft as ApplicationFormSearchParams}
          handleDelete={() => confirmDelete(selectedDraft?.id || '')}
          handleCloseModal={() => {
            setShowDeleteModal(false);
            setSelectedDraft(null);
          }}
          isDraft={true}
        />
      </ShowModal>
    </View>
  );
}

export const customstyles = StyleSheet.create({
  deleteBtn: { borderColor: theme.colors.olms_error_red, borderWidth: 1.5, width:'auto' },
  deleteBtnText: { color: theme.colors.olms_error_red },
  licenseContainer: {
    borderRadius: 8,
    overflow: 'hidden',
    marginTop: 10,
    backgroundColor: '#fff',

  },
  licenseOption: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#fff',
    marginBottom: 10,
    borderWidth: 1,

  },
  selectedLicense: {
    backgroundColor: '#FFF',
  },
  licenseButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  licenseText: {
    fontSize: 16,
    marginLeft: 10,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
    marginLeft: 10,
  },
  checkbox: {
    width: 15,
    height: 15,
    borderRadius: 1,
    borderWidth: 2,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    borderColor: theme.colors.olms_primary_dark_cyan,
  },
  checkboxUnchecked: {
    borderColor: theme.colors.olms_primary_black,
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#2F4859',
    flex: 1,
  },
  optionsContainer: {
    marginTop: 10,
    paddingLeft: 10,
  },
  applybuttonContainer: {
    marginTop: 20,
  },
  innerCircle: {
    width: 8,
    height: 8,
    backgroundColor: theme.colors.olms_primary_dark_cyan,
  },
  selectedLicenseContainer: {
    borderColor: theme.colors.olms_primary_dark_cyan,
  }
});


