import React, { useState, useEffect } from 'react';
import { Platform, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme/core';
import OLMSSearchField from '../shared/components/OLMSSearchField';
import OLMSButton from '../shared/components/OLMSButton';
import { Form } from '../../shared/interfaces/license/myLicense.interface';
import { useLicenses } from '../composable/myLicense';
import { useLoadingSpinner } from '../shared/components/OLMSLoading';
import OLMSButtonField from '../shared/components/OLMSButtonField';
import { LicenceStackParamList, RootStackParamList } from '../routes/RootStackParam';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import { Department } from '../../shared/utilities/enum/department';
import { Level } from '../../shared/utilities/enum/level';
import { FormType, SubCategory, Type } from '../../shared/utilities/enum/type';
import ShowModal from '../shared/components/ShowModal';
import DeleteLicenseModal from './DeleteLicenseModal';
import { Category } from '../../shared/utilities/enum/category';
import { useSeeds } from '../composable/seeds';
import { ApplicationFormSearchParams } from '../../shared/interfaces/additionalInterfaces/ApplicationFormSearchParams.interface';
import { UserResponse } from '../shared/interfaces/user-response.interface';
import { useKeychain } from '../shared/utilities/async-storage';
import { MenuProvider } from 'react-native-popup-menu';
import OLMSMenu from '../shared/components/OLMSMenu';
import { FormStatus } from '../../shared/utilities/enum/formStatus';
import OLMSLogoHeader from '../shared/components/OLMSLogoHeader';
import { usePesticides } from '../composable/pesticides';
import { ApplicationType, RenewalApplicationType } from '../../shared/interfaces/seeds/seedsTypes';
import ExistingFertilizerModal from './fertilizerLicenseModal';
import { set } from 'react-hook-form';
import { LegacyFertilizerDetails } from '../../shared/interfaces/legacy/legacy.interface';
import { LicenseStyles as styles}  from './LicenseStyles';

// Categories that are not allowed for renewal in PESTICIDES department

const disallowedCategories = [
  Category.MANUFACTURING,
  Category.MARKETING,
  Category.WHOLESALE,
  Category.BIO_PESTICIDES,
  Category.INSECTICIDE_LICENSE,
  Category.PESTICIDE_HOUSEHOLD,
  Category.RETAIL,
];

// Status mapping for consistent display


// Status mapping for consistent display
const STATUS_MAPPING: { [key: string]: string } = {
  ACCEPTED: 'ACCEPTED',
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  SUBMITTED: 'SUBMITTED',
  IN_PROGRESS: 'IN PROGRESS',
  RETURNED: 'RETURNED',
  CANCELLED: 'CANCELLED',
};

type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<LicenceStackParamList, 'MyLicense'>,
  StackNavigationProp<RootStackParamList>
>;

function MyLicense(): React.JSX.Element {
  const [search, setSearch] = useState<string>('');
  const [licenses, setLicenses] = useState<Form[]>([]);
  const [allLicenses, setAllLicenses] = useState<Form[]>([]);
  const [selectedDeleteLicense, setSelectedDeletedLicense] = useState<Form>({} as Form);
  const [deleteModalVisible, setDeleteModalVisible] = useState<boolean>(false);
  const [existingFertilizerModal, setExistingFertilizerModal] = useState(false);
  const { getLicenses, deleteLicense } = useLicenses();
  const { showLoading, hideLoading } = useLoadingSpinner();
  // const { createAmendment, createRenewal,createFertilizersRenewal } = useSeeds();
  // const { createPesticideRenewal } = usePesticides();
  const { createAmendment, createRenewal, createAmendmentForLegacy } = useSeeds();
  const { createPesticideRenewal, createFertilizersRenewal } = usePesticides();
  const { getItem } = useKeychain();
  const navigation = useNavigation<HomeScreenNavigationProp>();
  function getPreviewScreen(form: Form) {
    const suffix =
      form.type === FormType.APPLICATION && form.status.toLowerCase() === 'in_progress'
        ? 'L'
        : 'LC';

    if (form.department === Department.SEEDS) {
      if (form.level === Level.STATE) {
        switch (form.subCategory) {
          case SubCategory.NOTIFIED:
            return {
              screen: `StateNotifiedPreviewScreen${suffix}`,
              type: `StateNotifiedPreviewScreen${suffix}`,
            };
          case SubCategory.NON_NOTIFIED:
            return {
              screen: `StateNonNotifiedPreviewScreen${suffix}`,
              type: `StateNonNotifiedPreviewScreen${suffix}`,
            };
          case SubCategory.BOTH:
            return {
              screen: `StateBothPreviewScreen${suffix}`,
              type: `StateBothPreviewScreen${suffix}`,
            };
        }
      } else {
        return { screen: `DistrictPreviewScreen${suffix}`, type: `DistrictPreviewScreen${suffix}` };
      }
    }

    if (form.department === Department.PESTICIDES) {
      if (form.level === Level.STATE) {
        switch (form.subCategory) {
          case SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS:
            return {
              screen: `ManufacturingTechnicalPreviewScreen${suffix}`,
              type: `ManufacturingTechnicalPreviewScreen${suffix}`,
            };
          case SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS:
            return {
              screen: `ManufacturingPreviewScreen${suffix}`,
              type: `ManufacturingPreviewScreen${suffix}`,
            };
          case SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS:
            return {
              screen: `ManufacturingBothTechnicalAndFormulationPreviewScreen${suffix}`,
              type: `ManufacturingBothTechnicalAndFormulationPreviewScreen${suffix}`,
            };
          case SubCategory.NOC_FORM_B:
            return {
              screen: `ManufacturingNOCPreviewScreen${suffix}`,
              type: `ManufacturingNOCPreviewScreen${suffix}`,
            };
          case SubCategory.LEAVE_LICENSE:
            return {
              screen: `ManufacturingLeaveLicensePreviewScreen${suffix}`,
              type: `ManufacturingLeaveLicensePreviewScreen${suffix}`,
            };
          case SubCategory.OWN_PRODUCTS_WITH_IN_AP:
            return {
              screen: `OwnWithInApPreviewScreen${suffix}`,
              type: `OwnWithInApPreviewScreen${suffix}`,
            };
          case SubCategory.OWN_PRODUCTS_OTHER_THAN_AP:
            return {
              screen: `OwnOtherWithInApPreviewScreen${suffix}`,
              type: `OwnOtherWithInApPreviewScreen${suffix}`,
            };
          case SubCategory.OWN_PRODUCTS_AND_CO_MARKETING:
            return {
              screen: `CoMarketingPreviewScreen${suffix}`,
              type: `CoMarketingPreviewScreen${suffix}`,
            };
          case SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS:
            return {
              screen: `MarketedbyothersPreviewScreen${suffix}`,
              type: `MarketedbyothersPreviewScreen${suffix}`,
            };
        }
        switch (form.category) {
          case Category.BIO_PESTICIDES:
            return {
              screen: `BioPesticidesPreviewScreen${suffix}`,
              type: `BioPesticidesPreviewScreen${suffix}`,
            };
          case Category.PCO:
            return {
              screen: `PCOPesticidesPreviewScreen${suffix}`,
              type: `PCOPesticidesPreviewScreen${suffix}`,
            };
        }
      } else {
        if (form.level === Level.DISTRICT) {
          switch (form.category) {
            case Category.COMMERCIAL_PCO_NON_FUMIGATION:
              return {
                screen: `HouseholdPreviewScreen${suffix}`,
                type: `HouseholdPreviewScreen${suffix}`,
              };
            case Category.INSECTICIDE_LICENSE:
              return {
                screen: `RetailPreviewScreen${suffix}`,
                type: `RetailPreviewScreen${suffix}`,
              };
          }
        }
      }
    }

    if (form.department === Department.FERTILIZERS) {
      switch (form.subCategory) {
        case SubCategory.MANUFACTURING_F_LICENSE:
          return {
            screen: `FertilizerFLicensePreviewScreen${suffix}`,
            type: `FertilizerFLicensePreviewScreen${suffix}`,
          };
        case SubCategory.MANUFACTURING_A2_LICENSE:
          return {
            screen: `FertilizersManufacturingA2LicensePreview${suffix}`,
            type: `FertilizersManufacturingA2LicensePreview${suffix}`,

          };

      }
      switch (form.category) {
        case Category.RETAIL:
          return {
            screen: `FertilizerRetailMarketingPreviewScreen${suffix}`,
            type: `FertilizerRetailMarketingPreviewScreen${suffix}`,
          };
        case Category.WHOLESALE:
          return {
            screen: `FertilizersWholesaleLicensePreview${suffix}`,
            type: `FertilizersWholesaleLicensePreview${suffix}`,
          }
      }
    }

    return { screen: 'DistrictPreviewScreen', type: 'DistrictPreviewScreen' };
  }

  const handleMenuOption = async (option: string, form: Form) => {
    switch (option) {
      case 'History':
        navigation.navigate('UserTabs', {
          screen: 'Licence',
          params: {
            screen: 'LicenseHistory',
            params: {
              id: form.id,
              licenseNo: form.number,
            },
          },
        });
        break;
      case 'Reports':
        if (form.department === Department.SEEDS) {
          navigation.navigate('UserTabs', {
            screen: 'Licence',
            params: {
              screen: 'Reports',
              params: {
                license: form,
              },
            },
          });
        } else if (form.department === Department.PESTICIDES) {
          navigation.navigate('UserTabs', {
            screen: 'Licence',
            params: {
              screen: 'PesticideReports',
              params: {
                license: form,
              },
            },
          });
        }
        break;
      case 'License':
        if (form.department === Department.SEEDS || form.department === Department.PESTICIDES || form.department === Department.FERTILIZERS) {
          try {
            showLoading();
            const suffix =
              form.type === FormType.APPLICATION && form.status.toLowerCase() === 'in_progress'
                ? 'L'
                : 'LC';
            const { screen, type } = getPreviewScreen(form);
            navigation.navigate('UserTabs', {
              screen: 'Licence',
              params: {
                screen,
                params: {
                  id: form.id,
                  type,
                  ...(suffix === 'LC' && { title: 'Seed' }), // add title if required
                },
              },
            });
          } catch (error) {
            console.error('Error fetching PDF:', error);
          } finally {
            hideLoading();
          }
        }
        break;
      default:
        break;
    }
  };
  useEffect(() => {
    const fetchData = async () => {
      const rawUserId = (await getItem('responseData')) as UserResponse;
      try {
        showLoading();
        const result = await getLicenses(rawUserId.userId);
        const filteredResult = result.filter((item) => Object.keys(item).length>0);
        setLicenses(filteredResult);
        setAllLicenses(result);
      } catch (error) {
        console.error('Error fetching licenses:', error);
      } finally {
        hideLoading();
      }
    };

    fetchData();
  }, []);

  const handleSearch = (text: string) => {
    setSearch(text);

    if (text.trim().length === 0) {
      setLicenses(allLicenses);
      return;
    }

    const lowerText = text.toLowerCase();

    const filteredLicenses = allLicenses.filter((license) => {
      const number = String(license.number || '').toLowerCase();
      const department = String(license.department || '').toLowerCase();
      const status = String(license.status || '').toLowerCase();

      return (
        number.includes(lowerText) || department.includes(lowerText) || status.includes(lowerText)
      );
    });

    setLicenses(filteredLicenses);
  };

  const handleRenewal = async (license: Form) => {
    try {
      showLoading();
      const rawUserId = (await getItem('responseData')) as UserResponse;
      const renewalForm: ApplicationFormSearchParams = {
        department: license.department,
        level: license.level,
        category: license.category,
        subCategory: license.subCategory,
        type: Type.RENEWAL,
        applicantId: rawUserId.userId,
        licenseId: license.id,
      };
      let result: ApplicationType = {} as ApplicationType; // Initialize with a default value
      if (license.department === 'SEEDS') {
        result = await createRenewal(renewalForm);
      } else if (license.department === 'PESTICIDES') {
        result = await createPesticideRenewal(renewalForm);
      } else if (license.department === 'FERTILIZERS') {
        result = await createFertilizersRenewal(renewalForm);
      }
      if (!result.id) {
        console.log('No id found');
        return;
      }

      const id = result.id;

      let screenName = '';
      switch (license.department) {
        case Department.SEEDS:
          if (license.level) {
            screenName =
              license.level === Level.STATE ? 'SeedsStateRenewalForm' : 'SeedsDistrictRenewalForm';
          
          }
          break;
        case Department.PESTICIDES:
     
          if (license.category) {
            switch (license.category) {
              case Category.COMMERCIAL_PCO_NON_FUMIGATION:
                screenName = 'PesticidesRenewalForm';
                break;
              case Category.PCO:
                screenName = 'PesticidesRenewalForm';
                break;
            }
          }
          break;

        case Department.FERTILIZERS:
          if (license.category) {

            switch (license.category) {
              case Category.WHOLESALE:
                screenName = 'FertilizersWholesaleRenewalForm';
                break;
              case Category.RETAIL:
                screenName = 'FertilizersRetailRenewalForm';
                break;
              case Category.MANUFACTURING:
                if (license.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
                  screenName = 'ManufacturingFLicenseRenewalForm';
                  break;
                } else {
                  screenName = 'FertilizerA2RenewalForm';
                  break;
                }
            }
          }
   
      }

      if (screenName) {
        navigation.navigate('UserTabs', {
          screen: 'Licence',
          params: {
            screen: screenName,
            params: {
              id: id,
              license: license,
            },
          },
        });
      }
    } catch (errors: any) {
      console.log(errors);
    } finally {
      hideLoading();
    }
  };

  const handleAmendmentNavigate = (license: Form, id: string) => {
    let screenName = '';

    switch (license.department) {
      case Department.SEEDS:
        if (license.level) {
          screenName =
            license.level === Level.STATE
              ? 'StateAmendmentLicenseForm'
              : 'DistrictAmendmentLicenseForm';
        }
        break;

      case Department.PESTICIDES:
        if (license.category) {
          switch (license.category) {
            case Category.MANUFACTURING:
              screenName = 'PesticidesManufacturingAmendmentLicenseForm';
              break;
            case Category.MARKETING:
              screenName = 'PesticidesMarketingingAmendmentLicenseForm';
              break;
            case Category.BIO_PESTICIDES:
              screenName = 'PesticidesBioPesticidesAmendmentLicenseForm';
              break;
            case Category.INSECTICIDE_LICENSE:
              screenName = 'PesticidesRetailAmendmentLicenseForm';
              break;
            case Category.PCO:
                screenName = 'PesticidesPestControlAmendmentLicenseForm';
                break;
            case Category.COMMERCIAL_PCO_NON_FUMIGATION:
              screenName = 'PesticideNonFumigationAmendmentForm'
              break;
            default:
              screenName = 'PesticidesRetailAmendmentLicenseForm';
          }
        }
        break;

      case Department.FERTILIZERS:
        if (license.category) {
          switch (license.category) {
            case Category.WHOLESALE:
              screenName = 'FertilizersWholesaleAmandmentForm';
              break;
            case Category.MANUFACTURING:
              // if (license.subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
              //   screenName = 'FertilizersManufacturingA2AmendmentLicenseForm';
              //   break;
              // }
              if (license.subCategory) {
                screenName =
                  license.subCategory === SubCategory.MANUFACTURING_F_LICENSE
                    ? 'FertilizerFLicenseAmendmentLicenseForm'
                    : 'FertilizersManufacturingA2AmendmentLicenseForm';
              }
              break;

            case Category.RETAIL:
              screenName = 'FertilizersRetailAmandmentForm';
              break;
          }
        }
        break;

      default:
        return;
    }

    if (screenName) {
      navigation.navigate('UserTabs', {
        screen: 'Licence',

        params: {
          screen: screenName,
          params: {
            id: id,
            license: license,
          },
        },
      });
    }
  };

  const handleAmendment = async (license: Form) => {
    try {
      showLoading();
      const rawUserId = (await getItem('responseData')) as UserResponse;
      const amendmentForm: ApplicationFormSearchParams = {
        department: license.department,
        level: license.level,
        category: license.category,
        subCategory: license.subCategory,
        type: Type.AMMENDMENT,
        applicantId: rawUserId.userId,
        licenseId: license.id,
      };
      let result: ApplicationType = {} as ApplicationType;
      if (license.isLegacy) {
        result = await createAmendmentForLegacy(amendmentForm);
      } else {
        result = await createAmendment(amendmentForm);
      }
     
      if (result.id) {
        handleAmendmentNavigate(license, result.id);
      }
    } catch (errors: unknown) {
      console.log(errors);
    } finally {
      hideLoading();
    }
  };

  const handleResume = (license: Form) => {
    let screenName = '';
    if (license.department === Department.SEEDS) {
      if (license.level === Level.DISTRICT) {
        screenName = 'DistrictLicenseForm';
      } else {
        if (license.subCategory === SubCategory.NOTIFIED) {
          screenName = 'NotifiedLicenseForm';
        } else if (license.subCategory === SubCategory.NON_NOTIFIED) {
          screenName = 'NonNotifiedLicenseForm';
        } else {
          screenName = 'BothLicenceForm';
        }
      }
    }
    if (license.department === Department.PESTICIDES) {
      if (license.category === Category.MANUFACTURING) {
        if (license.subCategory === SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS) {
          screenName = 'ManufacturingFormualtionsLicenseForm';
        } else if (license.subCategory === SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS) {
          screenName = 'ManufacturingTechnicalLicenseForm';
        } else if (license.subCategory === SubCategory.BOTH_FORMULATIONS_AND_TECHNICALS) {
          screenName = 'ManufacturingBothLicenseForm';
        } else if (license.subCategory === SubCategory.NOC_FORM_B) {
          screenName = 'ManufacturingNocLicenseofrm';
        } else {
          screenName = 'ManufacturingLeaveLicenseofrm';
        }
      } else if (license.category === Category.MARKETING) {
        if (license.subCategory === SubCategory.OWN_PRODUCTS_WITH_IN_AP) {
          screenName = 'PesticidesMarketingOwnWithinAPForm';
        } else if (license.subCategory === SubCategory.OWN_PRODUCTS_OTHER_THAN_AP) {
          screenName = 'PesticidesMarketingOwnOtherThanAPForm';
        } else if (license.subCategory === SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS) {
          screenName = 'PesticidesMarketingByOthersForm';
        } else {
          screenName = 'PesticidesOwnAndCoMarketingForm';
        }
      } else if (license.category === Category.PCO) {
        screenName = 'PesticidesPCOLicenseForm';
      } else if (license.category === Category.COMMERCIAL_PCO_NON_FUMIGATION) {
        screenName = 'PesticidesHouseholdForm';
      } else if (license.category === Category.BIO_PESTICIDES) {
        screenName = 'PesticidesBioPesticidesForm';
      } else if (license.category === Category.INSECTICIDE_LICENSE) {
        screenName = 'PesticidesRetailForm';
      }
    }
    if (license.department === Department.FERTILIZERS) {
      if (license.category === Category.MANUFACTURING) {
        if (license.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
          screenName = 'ManufacturingFLicenseForm';
        } else if (license.subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
          screenName = 'FertilizersManufacturingA2License';
        }
      } else if (license.category === Category.WHOLESALE) {
        screenName = 'FertilizersWholesaleLicense';
      } else if (license.category === Category.RETAIL) {
        screenName = 'FertilizersRetailMarketingForm';
      }
      if (license.type === FormType.LEGACY) {
        if (license.category === Category.MANUFACTURING) {
          if (license.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
            screenName = 'FertilizerFLicenseLegacyForm';
          } else if (license.subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
            screenName = 'FertilizerA2LicenseLegacyForm';
          }
        }
        else if (license.category === Category.WHOLESALE) {
          screenName = 'FertilizerWholesaleLegacyForm';
        } else if (license.category === Category.RETAIL) {
          screenName = 'FertilizerRetailLegacyForm';
        }
      }
    }

    if (screenName) {
   
      navigation.navigate('UserTabs', {
        screen: 'Licence',
        params: { screen: screenName, params: { id: license.id } },
      });
    }
  };

  const handleDeleteLicense = async (license: Form) => {
    const rawUserId = (await getItem('responseData')) as UserResponse;
    try {
      showLoading();
      await deleteLicense(license.id);
      const updatedLicenses = await getLicenses(rawUserId.userId);
      setLicenses(updatedLicenses);
      setAllLicenses(updatedLicenses);
      setDeleteModalVisible(false);
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  const handleLinkConfirm = (data: LegacyFertilizerDetails) => {
    setExistingFertilizerModal(false);
    let screenName = '';
    if (data.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
      screenName = 'FertilizerFLicenseLegacyForm'
    } else if (data.subCategory === SubCategory.PRIVATE_RETAIL || 
               data.subCategory === SubCategory.CO_OPERATIVE_SOCIETY || 
               data.subCategory === SubCategory.FPO || 
               data.subCategory === SubCategory.RSK) {
      screenName = 'FertilizerRetailLegacyForm'
    } else if (data.subCategory === 'WHOLESALE_DISTRICT' || 
               data.subCategory === 'WHOLESALE_DIVISIONAL' || 
               data.subCategory === 'WHOLESALE_STATE') {
      screenName = 'FertilizerWholesaleLegacyForm'
    }else if(data.subCategory === SubCategory.MANUFACTURING_A2_LICENSE){
      screenName = 'FertilizerA2LicenseLegacyForm'
    }
    if (screenName) {
      navigation.navigate('UserTabs', {
        screen: 'Licence',
        params: { screen: screenName, params: { id: data.id } },
      });
    }
  };

  const renderLicenses = () =>
    licenses.map((license) => (
      <View key={license.id} style={ [styles.cardContainer , license.type === FormType.LEGACY && {borderColor:'red'}]}>
        <View style={[styles.row, styles.space]}>
          <View style={{ flex: 1 }}>
            <View style={styles.row}>
              <Text style={styles.refNo}>
                {license.type !== FormType.APPLICATION ? 'Licence no: ' : 'Reference no: '}
              </Text>
              <Text style={styles.refValue}>{license.number}</Text>
            </View>
          </View>
          <OLMSMenu
            options={[
              {
                option: 'License',
                disabled: license?.status?.toLowerCase() === 'in_progress' ? true : false,
              },
              {
                option: 'History',
                disabled: license?.status?.toLowerCase() === 'approved' ? false : true,
              },
              {
                option: 'Reports',
                disabled: license?.status?.toLowerCase() === 'approved' ? false : true,
              },
            ]}
            onPress={(option) => handleMenuOption(option, license)}
          />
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
        <View style={{ margin: 5 }}>


          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={styles.key}>Category:</Text>
            <Text style={styles.value}>
              {license.department} (
              {license.department !== Department.SEEDS ? license.category : license.level})
            </Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={styles.key}>Sub Category:</Text>

            <Text style={styles.value}>
              {license.subCategory ? license.subCategory.replaceAll('_', ' ') : 'N/A'}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={styles.key}>Status:</Text>
            <Text style={styles.value}>
              {license.isLegacyLicense
                ? 'LEGACY APPROVED'
                : license.isCancellationOfLicense
                  ? 'Cancelled'
                  : license.status
                    ? STATUS_MAPPING[license.status] || 'Unknown Category'
                    : 'N/A'}
            </Text>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          {license.type === FormType.APPLICATION &&
            license?.status.toLowerCase() === 'in_progress' ? (
            <>
              <OLMSButtonField
                title="Delete"
                onPress={() => {
                  setSelectedDeletedLicense(license);
                  setDeleteModalVisible(true);
                }}
                customStyle={styles.deleteBtn}
                customText={styles.deleteBtnText}
              />
              <OLMSButton
                title="Continue"
                onPress={() => handleResume(license)}
                buttonSizeStyle={styles.renewalBtn}
                buttonStyle={styles.gradientBtn}
              />
            </>
          ) : license?.type === FormType.LEGACY || license.status.toLowerCase() === 'returned' ? (
    <>
      {/* If completed, show disabled Amendment */}
      {license?.status.toLowerCase() === FormStatus.COMPLETED.toLowerCase() ? (
        <OLMSButtonField
          title="Amendment"
          onPress={() => {}}
          disabled={true}
        />
      ) : (
        <OLMSButton
          title="Edit"
          onPress={() => handleResume(license)}
          buttonSizeStyle={styles.renewalBtn}
          buttonStyle={styles.gradientBtn}
        />
      )}
    </>
  ) :
            (
              <>
                <OLMSButtonField
                  title="Amendment"
                  onPress={() => handleAmendment(license)}
                  disabled={license.status.toLowerCase() !== 'approved'}
                />
                {/* 
                  Renewal button logic matches web implementation:
                  1. Only show for allowed categories (not in disallowedCategories for PESTICIDES)
                  2. Disable if isRenewalAvailable is false (based on validity date window)
                  3. Disable if license is not approved
                */}
                {!(
                  disallowedCategories.includes(license?.category) &&
                  license?.department === Department.PESTICIDES
                ) && (
                  <OLMSButton
                    title="Renewal"
                    onPress={() => handleRenewal(license)}
                    disabled={
                      !license.isRenewalAvailable ||
                      !(
                        (license.type === FormType.APPLICATION &&
                          license.status.toLowerCase() === 'approved') ||
                        (license.type === FormType.LICENSE &&
                          license.status.toLowerCase() === 'approved')
                      )
                    }
                    buttonSizeStyle={styles.renewalBtn}
                    buttonStyle={styles.gradientBtn}
                  />
                )}
              </>
            )}
        </View>
      </View>
    ));

  return (
    <MenuProvider skipInstanceCheck={true}>
      <SafeAreaView style={styles.container}>
        <OLMSLogoHeader isGradient={true}>
          <View style={styles.licenseContainer}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={styles.header}>My License</Text>
              <OLMSButton
                title="Add existing fertilizer license"
                onPress={() => setExistingFertilizerModal(true)}
                buttonSizeStyle={{ width: 'auto' }}
                buttonStyle={styles.fertilizerButton}
              />
            </View>
            <OLMSSearchField value={search} onChangeText={handleSearch} />

            <ScrollView keyboardShouldPersistTaps="handled">
              {licenses?.length > 0 ? (
                renderLicenses()
              ) : (
                <Text>No licenses/Applications found.</Text>
              )}
            </ScrollView>
          </View>
          <ShowModal visible={existingFertilizerModal} onClose={() => setExistingFertilizerModal(false)}>
            <ExistingFertilizerModal
              isOpen={existingFertilizerModal}
              onClose={() => setExistingFertilizerModal(false)}
              onSubmit={handleLinkConfirm}
            />
          </ShowModal>
          <ShowModal visible={deleteModalVisible} onClose={() => setDeleteModalVisible(false)}>
            <DeleteLicenseModal
              license={selectedDeleteLicense}
              handleDelete={() => handleDeleteLicense(selectedDeleteLicense)}
              handleCloseModal={() => setDeleteModalVisible(false)}
            />
          </ShowModal>
        </OLMSLogoHeader>
      </SafeAreaView>
    </MenuProvider>
  );
}

export default MyLicense;


