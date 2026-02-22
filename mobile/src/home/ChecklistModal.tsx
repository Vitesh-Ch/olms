import React from 'react';
import { View, Text, ScrollView, Image, StyleSheet, Dimensions } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DistrictNewLicense from '../../shared/interfaces/checkList/seeds/district/districtNewLicense';
import { DistrictRenewalLicense } from '../../shared/interfaces/checkList/seeds/district/districtRenewalLicense';
import { styles } from '../theme/stylesheet';
import { Messages } from '../../shared/utilities/messages';
import ShowModal from '../shared/components/ShowModal';
import { theme } from '../theme/core';
import document from '../shared/assets/document.png';
import {
  StateNewLicenseBoth,
  StateNewLicenseNonNotified,
  StateNewLicenseNotified,
} from '../../shared/interfaces/checkList/seeds/state/stateNewLicense';
import { newManufactureCheckList } from '../../shared/interfaces/checkList/pestcides/manufacture/newManufactureCheckList';
import { NewMarketingOwnAPDocList } from '../../shared/interfaces/checkList/pestcides/marketing/newMarketingOwnAPList';
import { NewMarketingOtherThanAPDocList } from '../../shared/interfaces/checkList/pestcides/marketing/newMarketingOtherThanAPList';
import { CoMarketingDocList } from '../../shared/interfaces/checkList/pestcides/marketing/coMarketingList';
import { PesticidesMarketingByOthersList } from '../../shared/interfaces/checkList/pestcides/marketing/pesticidesMarketingByOthersList';
import { StateRenewalLicense } from '../../shared/interfaces/checkList/seeds/state/stateRenewalLicense';
import { BioPesticidesCheckList } from '../../shared/interfaces/checkList/pestcides/bioPesticides/BioPesticidesCheckList';
import { PesticidesCommercialPCOFumigationList } from '../../shared/interfaces/checkList/pestcides/commercialPCOFumigation/pcoList';
import pesticideDistrictHouseholdChecklist from '../../shared/interfaces/checkList/pesticideDistrictHouseholdChecklist';
import districtRetailList from '../../shared/interfaces/checkList/pestcides/insecticide/districtRetailList';
import { ManufacturingFLicence, ManufacturingA2Licence, ManufacturingFLicenceRenewal } from '../../shared/interfaces/checkList/fertilizers/manufacturingFLicence';
import leaveLicenseCheckList from '../../shared/interfaces/checkList/pestcides/manufacture/leaveLicenseCheckList';
import { WholesaleLicence } from '../../shared/interfaces/checkList/fertilizers/fertilizerswholesaleLicense';
import { RetailMarketingLicense } from '../../shared/interfaces/checkList/fertilizers/reatilMarketingLicense';
import nocCheckList from '../../shared/interfaces/checkList/pestcides/manufacture/nocCheckList';
import {RetailMarketingRenewal} from '../../shared/interfaces/checkList/fertilizers/fertilizersretailrenewal';

export enum LicenseType {
  SEED_DISTRICT_NEW = 'SEED_DISTRICT_NEW',
  SEED_DISTRICT_RENEWAL = 'SEED_DISTRICT_RENEWAL',
  SEED_STATE_NEW = 'SEED_STATE_NEW',
  SEED_STATE_RENEWAL = 'SEED_STATE_RENEWAL',
  PESTICIDES_MANUFACTURING = 'PESTICIDES_MANUFACTURING',
  PESTICIDES_MARKETING_OWNAP = 'PESTICIDES_MARKETING_OWNAP',
  PESTICIDES_MARKETING_OTHERTHANAP = 'PESTICIDES_MARKETING_OTHERTHANAP',
  PESTICIDES_COMARKETING = 'PESTICIDES_COMARKETING',
  PESTICIDE_MARKETING_OWNANDOTHERAP = 'PESTICIDE_MARKETING_OWNANDOTHERAP',
  pesticide_household = 'pesticide_household',
  PESTICIDES_BIO_PESTICIDES = 'PESTICIDES_BIO_PESTICIDES',
  PESTICIDE_COMMERCIAL_PCO_FUMIGATION = 'PESTICIDE_COMMERCIAL_PCO_FUMIGATION',
  PESTICIDE_RETAIL = 'PESTICIDE_RETAIL',
  PESTICIDE_NOC= 'PESTICIDE_NOC',
  FERTILIZER_MANUFACTURING = 'FERTILIZER_MANUFACTURING',
  FERTILIZER_MANUFACTURING_RENEWAL = 'FERTILIZER_MANUFACTURING_RENEWAL',
  PESTICIDE_MANUFACTURING_LEAVELICENSE = 'PESTICIDE_MANUFACTURING_LEAVELICENSE',
  FERTILIZER_MANUFACTURING_A2 = 'FERTILIZER_MANUFACTURING_A2',
  FERTILIZER_WHOLESALE = 'FERTILIZER_WHOLESALE',
  FERTILIZER_RETAIL_RENEWAL = 'FERTILIZER_RETAIL_RENEWAL',
  FERTILIZER_RETAIL_MARKETING = 'FERTILIZER_RETAIL_MARKETING'
}

export const getLicenseInfo = (type: LicenseType, isNotified: string) => {
  switch (type) {
    case LicenseType.SEED_DISTRICT_NEW:
      return DistrictNewLicense[0].newDistrictLicense;
    case LicenseType.SEED_DISTRICT_RENEWAL:
      return DistrictRenewalLicense[0].districtRenewalItems;
    case LicenseType.SEED_STATE_NEW:
      if (isNotified === 'both') {
        return StateNewLicenseBoth[0].bothItems;
      } else if (isNotified === 'notified') {
        return StateNewLicenseNotified[0].notifiedItems;
      } else {
        return StateNewLicenseNonNotified[0].nonNotifiedItems;
      }
    case LicenseType.SEED_STATE_RENEWAL:
      return StateRenewalLicense[0].renewalItems;
    case LicenseType.PESTICIDES_MANUFACTURING:
      return newManufactureCheckList[0].newManufactureLicense;
    case LicenseType.PESTICIDES_MARKETING_OWNAP:
      return NewMarketingOwnAPDocList[0].newMarketingOwnAPLicense;
    case LicenseType.PESTICIDES_MARKETING_OTHERTHANAP:
      return NewMarketingOtherThanAPDocList[0].otherthanAPItems;
    case LicenseType.PESTICIDES_COMARKETING:
      return CoMarketingDocList[0].items;
    case LicenseType.PESTICIDE_MARKETING_OWNANDOTHERAP:
      return PesticidesMarketingByOthersList[0].items;
    case LicenseType.PESTICIDES_BIO_PESTICIDES:
      return BioPesticidesCheckList[0].bioPesticidesList;
    case LicenseType.PESTICIDE_COMMERCIAL_PCO_FUMIGATION:
      return PesticidesCommercialPCOFumigationList[0].items;
    case LicenseType.pesticide_household:
      return pesticideDistrictHouseholdChecklist[0].HouseholdLicenseCheckList;
    case LicenseType.PESTICIDE_RETAIL:
      return districtRetailList[0].InsecticideLicenseCheckList;
    case LicenseType.FERTILIZER_MANUFACTURING:
      return ManufacturingFLicence[0].newManufacturingFLicence;
    case LicenseType.FERTILIZER_MANUFACTURING_RENEWAL:
      return ManufacturingFLicenceRenewal[0].newManufacturingFLicenceRenewal;
    case LicenseType.PESTICIDE_MANUFACTURING_LEAVELICENSE:
      return leaveLicenseCheckList[0].leaveLicenseCheckList;
    case LicenseType.FERTILIZER_MANUFACTURING_A2:
      return ManufacturingA2Licence[0].newManufacturingA2Licence;
    case LicenseType.FERTILIZER_WHOLESALE:
      return WholesaleLicence[0].newWholesaleLicence;
      case LicenseType.FERTILIZER_RETAIL_MARKETING:
        return RetailMarketingLicense[0].newRetailMarketingLicense
      case LicenseType.PESTICIDE_NOC :
        return nocCheckList[0].nocCheckList
      case LicenseType.FERTILIZER_RETAIL_RENEWAL:
        return RetailMarketingRenewal[0].newRetailRenewalLicense
    default:
      return [];
  }
};

interface LicenseComponentProps {
  visible: boolean;
  licenseType: LicenseType;
  onClose?: () => void;
  isNotified?: string;
}

const ChecklistModal: React.FC<LicenseComponentProps> = ({
  onClose,
  visible,
  licenseType,
  isNotified,
}) => {
  const windowHeight = Dimensions.get('window').height;
  const maxHeight = windowHeight * 0.6;

  const licenseData = getLicenseInfo(licenseType, isNotified ?? '');
  console.log('licenseType in checklist : ', licenseType)
  const handleClose = () => {
    if (onClose) {
      onClose();
    }
  };

  return (
    <ShowModal visible={visible} onClose={handleClose}>
      <View style={styles.flexReverse}>
        <Ionicons
          name="close-sharp"
          size={20}
          color={theme.colors.olms_primary}
          onPress={handleClose}
        />
      </View>
      <View style={styles.alignItemsCenter}>
        <Text style={[styles.textColor, styles.modalHeadingText]}>
          {Messages.DisplayMessages.checklist_title}
        </Text>
        <Text style={[styles.modalSmallTextColor, styles.smallText]}>
          {Messages.DisplayMessages.checklist_subtitle}
        </Text>
        <View style={modelStyles.divider} />
      </View>
      <View style={modelStyles.modalContent}>
        <ScrollView
          style={[modelStyles.scrollView, { maxHeight }]}
          showsVerticalScrollIndicator={true}
          contentContainerStyle={modelStyles.scrollContent}>
          {licenseData.map((license, index) => (
            <React.Fragment key={license.id}>
              <View style={modelStyles.itemContainer}>
                <View style={modelStyles.documentBox}>
                  <Image source={document} style={modelStyles.documentIcon} />
                  <Text style={modelStyles.textView}>{license.text}</Text>
                </View>
              </View>
              {index < licenseData.length - 1 && <View style={modelStyles.divider} />}
            </React.Fragment>
          ))}
        </ScrollView>
      </View>
    </ShowModal>
  );
};

const modelStyles = StyleSheet.create({
  modalContent: {
    backgroundColor: 'transparent',
    width: '100%',
    minHeight: 100,
    maxHeight: '90%',
    alignItems: 'center',
    marginTop: 15,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    width: '100%',
  },
  closeIcon: {
    padding: 8,
  },
  scrollView: {
    width: '100%',
  },
  scrollContent: {
    flexGrow: 1,
  },
  itemContainer: {
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  documentBox: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: 'gray',
    width: '100%',
  },
  documentIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  textView: {
    flex: 1,
    marginLeft: 12,
    fontWeight: '600',
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary,
  },
});

export default ChecklistModal;
