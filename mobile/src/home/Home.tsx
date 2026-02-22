import React, { useState } from 'react';
import { Image, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import OLMSLogoHeader from '../shared/components/OLMSLogoHeader';
import OLMSImageSlider from '../shared/components/OLMSImageSlider';
import { styles } from '../theme/stylesheet';
import ShowModal from '../shared/components/ShowModal';
import slider1 from '../shared/assets/slider-image1.png';
import slider2 from '../shared/assets/slider2.png';
import slider3 from '../shared/assets/slider3.png';
import seeds from '../shared/assets/seeds.png';
import fertilizer from '../shared/assets/fertilizer.png';
import pesticides from '../shared/assets/pesticide.png';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { RootStackParamList, UserTabsParamList } from '../routes/RootStackParam';
import { StackNavigationProp } from '@react-navigation/stack';
import SeedLicenseModal from './SeedLicenseModal';
import { useLoadingSpinner } from '../shared/components/OLMSLoading';
import { useSeeds } from '../composable/seeds';
import { Department } from '../../shared/utilities/enum/department';
import { Level } from '../../shared/utilities/enum/level';
import { Category } from '../../shared/utilities/enum/category';
import { Type, SubCategory } from '../../shared/utilities/enum/type';
import { useKeychain } from '../shared/utilities/async-storage';
import { UserResponse } from '../shared/interfaces/user-response.interface';
import { ApplicationFormSearchParams } from '../../shared/interfaces/additionalInterfaces/ApplicationFormSearchParams.interface';
import PesticidesModal from './PesticidesLicenseModal';
import FertilizersModal from './FertilizersLicenseModal';
import { FertilizersSubcategory } from '../../shared/interfaces/fertilizers/products/fertilizersProducts.interface';

type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<UserTabsParamList, 'Home'>,
  StackNavigationProp<RootStackParamList>
>;

const CarouselData = [
  { id: '1', image: slider1 },
  { id: '2', image: slider2 },
  { id: '3', image: slider3 },
];

function Home(): React.JSX.Element {
  const [seedModalVisible, setSeedModalVisible] = useState(false);
  const [pesticidesModal, setPesticidesModal] = useState(false);
  const [fertilizerModalVisible, setFertilizerModalVisible] = useState(false);
  const [fertSelections, setFertSelections] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<'District' | 'State'>('District');
  const [fertilizerOption, setFertilizerOption] = useState<
    'Manufacturing' | 'Wholesale Marketing' | 'Retail Marketing'
  >('Manufacturing');
  const [selectedPesticideOption, setSelectedPesticideOption] = useState<'District' | 'State'>(
    'District',
  );
  const [pesticideOption, setPesticideOption] = useState<
    'Manufacturing' | 'Marketing' | 'CommercialPCOFumigation' | 'BioPesticides'
  >('Manufacturing');

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { createLicense } = useSeeds();
  const { getItem } = useKeychain();

  const navigation = useNavigation<HomeScreenNavigationProp>();

  const handleSelectOption = (option: 'District' | 'State') => {
    setSelectedOption(option);
  };

  const handleSelectPesticideOption = (option: 'District' | 'State') => {
    setSelectedPesticideOption(option);
  };

  const openSeedsModal = () => setSeedModalVisible(true);
  const openPesticidesModal = () => setPesticidesModal(true);
  const openFertilizersModal = () => setFertilizerModalVisible(true);

  const handleAccCloseModal = () => {
    setSeedModalVisible(false);
    setSelectedOption('District');
  };

  const handleClosePesticides = () => {
    setPesticidesModal(false);
    setSelectedPesticideOption('District');
    setPesticideOption('Manufacturing');
  };
  const handleCloseFertilizers = () => {
    setFertilizerModalVisible(false);
  };

  const handleSubmit = async (option: 'District' | 'State', appType?: SubCategory) => {
    showLoading();
    try {
      const rawUserId = (await getItem('responseData')) as UserResponse;
      const level = option === 'District' ? Level.DISTRICT : Level.STATE;
      const subCategory: SubCategory | undefined = option === 'State' ? appType : undefined;

      const data: ApplicationFormSearchParams = {
        department: Department.SEEDS,
        level,
        category: Category.MARKETING,
        subCategory,
        type: Type.NEW,
        applicantId: rawUserId.userId,
      };

      const result = await createLicense(data);
      if (!result?.id) return;

      setSeedModalVisible(false);
      setSelectedOption('District');

      const screenMapping: Record<string, string> = {
        NOTIFIED: 'NotifiedLicenseForm',
        NON_NOTIFIED: 'NonNotifiedLicenseForm',
        BOTH: 'BothLicenceForm',
      };

      const screen = option === 'District' ? 'DistrictLicenseForm' : screenMapping[appType || ''];

      if (screen) {
        navigation.navigate('UserTabs', {
          screen: 'Licence',
          params: { screen, params: { id: result.id } },
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  const handlePesticides = async (
    option: 'District' | 'State',
    selectedType: string,
    marketingOption?: string,
  ) => {
    showLoading();
    try {
      const rawUserId = (await getItem('responseData')) as UserResponse;
      const level = option === 'District' ? Level.DISTRICT : Level.STATE;
      const subCategory: SubCategory | undefined =
        selectedType === 'marketing' || selectedType === 'manufacturing'
          ? (marketingOption as SubCategory)
          : undefined;
      let category: Category;
      if (option === 'State') {
        category =
          selectedType === 'manufacturing'
            ? Category.MANUFACTURING
            : (category =
              selectedType === 'marketing'
                ? Category.MARKETING
                : (category =
                  selectedType === 'commercial_pco_fumigation'
                    ? Category.PCO
                    : Category.BIO_PESTICIDES));
      } else {
        category =
          selectedType === 'commercial_pco_non_fumigation_license'
            ? Category.COMMERCIAL_PCO_NON_FUMIGATION
            : Category.INSECTICIDE_LICENSE;
      }

      const data: ApplicationFormSearchParams = {
        department: Department.PESTICIDES,
        level,
        category,
        subCategory,
        type: Type.NEW,
        applicantId: rawUserId.userId,
      };
      let result;
      result = await createLicense(data);
      if (!result?.id) return;

      setPesticidesModal(false);

      const screenMapping: Record<string, string> = {
        manufacturingpesticideformulations: 'ManufacturingFormualtionsLicenseForm',
        manufacturingpesticidetechnicals: 'ManufacturingTechnicalLicenseForm',
        bothformulationsandtechnicals: 'ManufacturingBothLicenseForm',
        nocformb: 'ManufacturingNocLicenseofrm',
        leavelicense: 'ManufacturingLeaveLicenseofrm',
        marketing: 'PesticidesMarketingLicenseForm',
        bio_pesticides: 'PesticidesBioPesticidesForm',
        commercial_pco_fumigation: 'PesticidesPCOLicenseForm',
        ownproductswithinap: 'PesticidesMarketingOwnWithinAPForm',
        ownproductsotherthanap: 'PesticidesMarketingOwnOtherThanAPForm',
        ownproductsandcomarketing: 'PesticidesOwnAndCoMarketingForm',
        ownproductsmarketingbyothers: 'PesticidesMarketingByOthersForm',
        commercial_pco_non_fumigation_license: 'PesticidesHouseholdForm',
        insecticide_license: 'PesticidesRetailForm',
      };

      const normalizedSelectedType = selectedType?.toLowerCase();
      const normalizedMarketingOption = marketingOption?.toLowerCase().replace(/_/g, '');
      const screen =
        normalizedSelectedType === 'manufacturing'
          ? screenMapping[normalizedMarketingOption || '']
          : normalizedSelectedType === 'marketing'
            ? screenMapping[normalizedMarketingOption || '']
            : normalizedSelectedType === 'commercial_pco_non_fumigation_license'
              ? screenMapping['commercial_pco_non_fumigation_license']
              : normalizedSelectedType === 'commercial_pco_fumigation'
                ? screenMapping['commercial_pco_fumigation']
                : normalizedSelectedType === 'bio_pesticides'
                  ? screenMapping['bio_pesticides']
                  : normalizedSelectedType === 'insecticide_license'
                    ? screenMapping['insecticide_license'] : screenMapping['insecticide_license'];

      if (screen) {
        navigation.navigate('UserTabs', {
          screen: 'Licence',
          params: { screen, params: { id: result.id } },

        }
        );
      }
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };
  const handleFertilizers = async (
    applicationType: string,
    categoryOption: string,
    fertilizerTypes?: FertilizersSubcategory[],
  ) => {
    showLoading();
    console.log('categoryOption', categoryOption);
    try {
      const rawUserId = (await getItem('responseData')) as UserResponse;

      let data: ApplicationFormSearchParams;

      if (applicationType === 'manufacturing') {
        const isF = categoryOption === SubCategory.MANUFACTURING_F_LICENSE;
        data = {
          department: Department.FERTILIZERS,
          category: Category.MANUFACTURING,
          level: Level.STATE,
          type: Type.NEW,
          applicantId: rawUserId.userId,
          subCategory: isF ? SubCategory.MANUFACTURING_F_LICENSE : SubCategory.MANUFACTURING_A2_LICENSE,
          ...(isF
            ? { fLicenseSubCategories: fertilizerTypes ?? [] }
            : { a2LicenseSubCategories: fertilizerTypes ?? [] }),
        };
      } else if (applicationType === 'wholesale marketing') {
        data = {
          department: Department.FERTILIZERS,
          category: Category.WHOLESALE,
          level: Level.STATE,
          type: Type.NEW,
          applicantId: rawUserId.userId,
        };
      } else if (applicationType === 'retail marketing') {
        data = {
          department: Department.FERTILIZERS,
          category: Category.RETAIL,
          level: Level.STATE,
          type: Type.NEW,
          applicantId: rawUserId.userId,
        };
      } else {
        throw new Error('Invalid application type');
      }

      console.log("data for license: " , data)
      const result = await createLicense(data);
      if (!result?.id) return;
      let screen = '';
      if (applicationType === 'manufacturing') {
        if (categoryOption === SubCategory.MANUFACTURING_F_LICENSE) {
          screen = 'ManufacturingFLicenseForm';
        } else if (categoryOption === SubCategory.MANUFACTURING_A2_LICENSE) {
          screen = 'FertilizersManufacturingA2License';
        }
      } else if (applicationType === 'wholesale marketing') {
        screen = 'FertilizersWholesaleMarketingForm';
      } else if (applicationType === 'retail marketing') {
        screen = 'FertilizersRetailMarketingForm';
      }
      setFertilizerModalVisible(false);
      if (screen) {
        navigation.navigate('UserTabs', {
          screen: 'Licence',
          params: { screen, params: { id: result.id } },
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };
  return (
    <SafeAreaView style={styles.homeContainer}>
      <OLMSLogoHeader>
        <OLMSImageSlider images={CarouselData} />
        <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
          <TouchableOpacity onPress={openSeedsModal}>
            <Image source={seeds} style={styles.item} />
          </TouchableOpacity>
          <TouchableOpacity onPress={openFertilizersModal}>
            <Image source={fertilizer} style={styles.item} />
          </TouchableOpacity>
          <TouchableOpacity onPress={openPesticidesModal}>
            <Image source={pesticides} style={styles.item} />
          </TouchableOpacity>

          <ShowModal visible={seedModalVisible} onClose={handleAccCloseModal}>
            <SeedLicenseModal
              selectedOption={selectedOption}
              handleSelectOption={handleSelectOption}
              handleSubmit={handleSubmit}
              handleCloseModal={handleAccCloseModal}
            />
          </ShowModal>
          <ShowModal visible={pesticidesModal} onClose={handleClosePesticides}>
            <PesticidesModal
              selectedOption={selectedPesticideOption}
              handleSelectOption={handleSelectPesticideOption}
              pesticideOption={pesticideOption}
              handleSubmit={(selectedOption, selectedType, marketingOption) =>
                handlePesticides(
                  selectedOption as 'District' | 'State',
                  selectedType || '',
                  marketingOption,
                )
              }
              handleCloseModal={handleClosePesticides}
            />
          </ShowModal>
          <ShowModal visible={fertilizerModalVisible} onClose={handleCloseFertilizers}>
            <FertilizersModal
              handleSubmit={(applicationType, categoryOption, fertilizerTypes) =>
                handleFertilizers(applicationType || '', categoryOption, fertilizerTypes )
              }
              handleCloseModal={handleCloseFertilizers}
            />
          </ShowModal>
        </ScrollView>
      </OLMSLogoHeader>
    </SafeAreaView>
  );
}

export default Home;
