import { License } from '../../shared/interfaces/checkList/checkListType';
import { Document } from '../../shared/interfaces/document/document.interface';
import { Form } from '../../shared/interfaces/license/myLicense.interface';
import { StaffStackParamList } from './StaffStackParam';

export type RootStackParamList = {
  // Initial: undefined;
  // Auth: undefined;
  AuthStack: AuthStackParamList; //For authenticating both applicant and  staff 
  UserTabs: { screen?: keyof UserTabsParamList; params?: unknown } | undefined;
  StaffStack: StaffStackParamList;
  // UserTabs: { screen?: keyof UserTabsParamList; params?: unknown } | undefined;
};

export type AuthStackParamList = {
  Initial: undefined;
  Auth: undefined;
}

export type UserTabsParamList = {
  Home: undefined;
  Alerts: undefined;
  Licence: { screen?: keyof LicenceStackParamList; params?: unknown } | undefined;
  Profile: undefined;
};

export type LicenceStackParamList = {
  MyLicense: undefined;
  DistrictLicenseForm: { screen?: undefined; id?: string; referenceID?: string } | undefined;
  NotifiedLicenseForm: { screen?: undefined; id?: string } | undefined;
  RenewalPreviewScreen: {
    screen?: undefined;
    id?: string;
    docs?: Record<string, Document | Document[]>;
    mobile: string;
    referenceNo: string;
  };
  DistrictPreviewScreen: { screen?: undefined; id?: string };
  DistrictPreviewScreenL: { screen?: undefined; id?: string };
  DistrictPreviewScreenLC: { screen?: undefined; id?: string };
  StateNotifiedPreviewScreen: { screen?: undefined; id?: string };
  StateNotifiedPreviewScreenL: { screen?: undefined; id?: string };
  StateNotifiedPreviewScreenLC: { screen?: undefined; id?: string };
  StateNonNotifiedPreviewScreen: { screen?: undefined; id?: string };
  StateNonNotifiedPreviewScreenL: { screen?: undefined; id?: string };
  StateNonNotifiedPreviewScreenLC: { screen?: undefined; id?: string };
  StateBothPreviewScreen: { screen?: undefined; id?: string };
  StateBothPreviewScreenL: { screen?: undefined; id?: string };
  StateBothPreviewScreenLC: { screen?: undefined; id?: string };
  NonNotifiedLicenseForm: { screen?: undefined; id?: string } | undefined;
  BothLicenceForm: { screen?: undefined; id?: string } | undefined;
  PesticidesMarketingOwnWithinAPForm:
  | { screen?: undefined; id?: string; referenceID?: string }
  | undefined;
  PesticidesMarketingOwnOtherThanAPForm:
  | { screen?: undefined; id?: string; referenceID?: string }
  | undefined;
  PesticidesOwnAndCoMarketingForm: { screen?: undefined; id?: string } | undefined;
  StateAmendmentLicenseForm: { screen?: undefined; id?: string; license?: unknown } | undefined;
  DistrictAmendmentLicenseForm: { screen?: undefined; id?: string; license?: unknown } | undefined;

  // Pesticides amendments start
  PesticidesManufacturingAmendmentLicenseForm:
  | { screen?: undefined; id?: string; license?: unknown }
  | undefined;

  PesticidesMarketingingAmendmentLicenseForm:
  | { screen?: undefined; license?: unknown; id: string }
  | undefined;

  PesticidesRetailAmendmentLicenseForm:
  | { screen?: undefined; license?: unknown; id: string }
  | undefined;
  PesticidesPestControlAmendmentLicenseForm: { screen?: undefined; license?: unknown; id: string } | undefined;
  PesticidesBioPesticidesAmendmentLicenseForm:
  | { screen?: undefined; license?: unknown; id: string }
  | undefined;
  // Pesticides amendments end

  FormAScreen: { base64: string; fileName: string } | undefined;

  // Pesticides ----> Manufacturing
  ManufacturingFormualtionsLicenseForm: { screen?: undefined; id?: string } | undefined;
  ManufacturingPreviewScreen: { screen?: undefined; id?: string } | undefined;
  ManufacturingPreviewScreenL: { screen?: undefined; id?: string } | undefined;
  ManufacturingPreviewScreenLC: { screen?: undefined; id?: string } | undefined;

  ManufacturingTechnicalLicenseForm: { screen?: undefined; id?: string } | undefined;

  ManufacturingTechnicalPreviewScreen: { screen?: undefined; id?: string } | undefined;
  ManufacturingTechnicalPreviewScreenL: { screen?: undefined; id?: string } | undefined;
  ManufacturingTechnicalPreviewScreenLC: { screen?: undefined; id?: string } | undefined;

  ManufacturingBothLicenseForm: { screen?: undefined; id?: string } | undefined;

  ManufacturingBothTechnicalAndFormulationPreviewScreen:
  | { screen?: undefined; id?: string }
  | undefined;
  ManufacturingBothTechnicalAndFormulationPreviewScreenL:
  | { screen?: undefined; id?: string }
  | undefined;
  ManufacturingBothTechnicalAndFormulationPreviewScreenLC:
  | { screen?: undefined; id?: string }
  | undefined;

  ManufacturingNocLicenseofrm: { screen?: undefined; id?: string } | undefined;
  ManufacturingNOCPreviewScreen: { screen?: undefined; id?: string } | undefined;
  ManufacturingNOCPreviewScreenL: { screen?: undefined; id?: string } | undefined;
  ManufacturingNOCPreviewScreenLC: { screen?: undefined; id?: string } | undefined;

  ManufacturingLeaveLicenseofrm: { screen?: undefined; id?: string } | undefined;
  ManufacturingLeaveLicensePreviewScreen: { screen?: undefined; id?: string } | undefined;
  ManufacturingLeaveLicensePreviewScreenL: { screen?: undefined; id?: string } | undefined;
  ManufacturingLeaveLicensePreviewScreenLC: { screen?: undefined; id?: string } | undefined;

  // Pesticides ----> Marketing
  OwnWithInApPreviewScreen: { screen?: undefined; id?: string } | undefined;
  OwnWithInApPreviewScreenL: { screen?: undefined; id?: string } | undefined;
  OwnWithInApPreviewScreenLC: { screen?: undefined; id?: string } | undefined;

  OwnOtherWithInApPreviewScreen: { screen?: undefined; id?: string } | undefined;
  OwnOtherWithInApPreviewScreenL: { screen?: undefined; id?: string } | undefined;
  OwnOtherWithInApPreviewScreenLC: { screen?: undefined; id?: string } | undefined;

  CoMarketingPreviewScreen: { screen?: undefined; id?: string } | undefined;
  CoMarketingPreviewScreenL: { screen?: undefined; id?: string } | undefined;
  CoMarketingPreviewScreenLC: { screen?: undefined; id?: string } | undefined;

  PesticidesMarketingByOthersForm: { screen?: undefined; id?: string } | undefined;
  PesticidePreviewScreen: { screen?: undefined; id?: string } | undefined;
  PesticidesMarketingByOthersPreviewScreen: { screen?: undefined; id?: string } | undefined;
  MarketedbyothersPreviewScreen: { screen?: undefined; id?: string } | undefined;
  MarketedbyothersPreviewScreenL: { screen?: undefined; id?: string } | undefined;
  MarketedbyothersPreviewScreenLC: { screen?: undefined; id?: string } | undefined;

  // Pesticides ----> PCO
  PesticidesPCOLicenseForm: { screen?: undefined; id?: string } | undefined;
  PCOPesticidesPreviewScreen: { screen?: undefined; id?: string } | undefined;
  PCOPesticidesPreviewScreenL: { screen?: undefined; id?: string } | undefined;
  PCOPesticidesPreviewScreenLC: { screen?: undefined; id?: string } | undefined;

  // Pesticides ----> BioPesticides
  PesticidesBioPesticidesForm: { screen?: undefined; id?: string } | undefined;
  BioPesticidesPreviewScreen: { screen?: undefined; id?: string } | undefined;
  BioPesticidesPreviewScreenL: { screen?: undefined; id?: string } | undefined;
  BioPesticidesPreviewScreenLC: { screen?: undefined; id?: string } | undefined;

  // Pesticides ----> District
  // PesticidesHouseholdForm: { screen?: undefined; id?: string } | undefined;
  // PesticidesRetailForm: { screen?: undefined; id?: string } | undefined;
  RetailPreviewScreen: { screen?: undefined; id?: string } | undefined;
  RetailPreviewScreenL: { screen?: undefined; id?: string } | undefined;
  RetailPreviewScreenLC: { screen?: undefined; id?: string } | undefined;

  // license history
  LicenseHistory: { screen?: undefined; id?: string; licenseNo?: string } | undefined;

  //Marketing ----> Preview
  OwnMarketingPreviewScreen: { screen?: undefined; id?: string } | undefined;
  HouseholdPreviewScreen: { screen?: undefined; id?: string } | undefined;
  HouseholdPreviewScreenL: { screen?: undefined; id?: string } | undefined;
  HouseholdPreviewScreenLC: { screen?: undefined; id?: string } | undefined;
  // Renewal start
  SeedsDistrictRenewalForm: { screen?: undefined; id?: string; license?: License } | undefined;
  SeedsStateRenewalForm: { screen?: undefined; id?: string; license?: License; level?: string } | undefined;
  PesticidesRenewalForm: { screen?: undefined; id?: string; license?: License } | undefined;
  PesticidesHouseholdForm: { screen?: undefined; id?: string } | undefined;
  PesticidesRetailForm: { screen?: undefined; id?: string } | undefined;
  FertilizersWholesaleRenewalForm: { screen?: undefined; id?: string } | undefined;

  PesticideNonFumigationAmendmentForm: { screen?: undefined; id?: string; license?: unknown } | undefined;

  // Renewal start
  // SeedsDistrictRenewalForm: { screen?: undefined; id?: string } | undefined;
  // SeedsStateRenewalForm: { screen?: undefined; id?: string } | undefined;

  ManufacturingFLicenseForm: { id: string; screen?: undefined };

  // ManufacturingFLicenseForm: { id: string; screen?: undefined }
  FertilizersManufacturingA2Form: { id: string };
  FertilizersWholesaleMarketingForm: { id: string };
  FertilizersRetailMarketingForm: { id?: string; screen?: undefined } | undefined;
  FertilizersManufacturingA2License: { screen?: undefined; id?: string } | undefined;
  FertilizersWholesaleLicense: { screen?: undefined; id?: string } | undefined;
  FertilizerA2RenewalForm: { screen?: undefined; id?: string } | undefined;
  // Reports
  Reports: { screen?: undefined; license?: unknown } | undefined;
  PesticideReports: { screen?: undefined; license?: unknown } | undefined;
  AddPesticideBReport: { screen?: undefined; id?: string; license?: unknown } | undefined;
  AddSeedFormDReport: { screen?: undefined; id?: string; license?: unknown } | undefined;
  marketPlan: { screen?: undefined; id?: string; license?: unknown } | undefined;
  AddSeedProductionReport: { screen?: undefined; id?: string; license?: unknown } | undefined;
  FormAScreenPreview:
  | {
    screen?: undefined;
    base64?: string;
    base64Second?: string;
    fileName?: string;
    subcategory?: string;
  }
  | undefined;
  AddSeedMarketPlanReport: { screen?: undefined; id?: string; license?: unknown } | undefined;
  //Fertilizers Renewal
  ManufacturingFLicenseRenewalForm: { id: string; screen?: undefined; license?: Form };
  FertilizersRetailRenewalForm: { id: string; screen?: undefined };

  //Fertilizers Preview
  FertilizerFLicensePreviewScreen:
  | {
    screen?: undefined;
    id?: string;
    docs?: Record<string, Document | Document[]>;
    mobile: string;
    referenceNo: string;
  }
  | undefined;
  FertilizerFLicensePreviewScreenL: { screen?: undefined; id?: string } | undefined;
  FertilizerFLicensePreviewScreenLC: { screen?: undefined; id?: string } | undefined;

  FertilizersWholesaleLicensePreview: { screen?: undefined; id?: string } | undefined;
  FertilizersWholesaleLicensePreviewL: { screen?: undefined; id?: string } | undefined;
  FertilizersWholesaleLicensePreviewLC: { screen?: undefined; id?: string } | undefined;

  FertilizerRetailMarketingPreviewScreen: { screen?: undefined; id?: string } | undefined;
  FertilizerRetailMarketingPreviewScreenL: { screen?: undefined; id?: string } | undefined;
  FertilizerRetailMarketingPreviewScreenLC: { screen?: undefined; id?: string } | undefined;

  FertilizersManufacturingA2LicensePreview: { screen?: undefined; id?: string } | undefined;
  FertilizersManufacturingA2LicensePreviewL: { screen?: undefined; id?: string } | undefined;
  FertilizersManufacturingA2LicensePreviewLC: { screen?: undefined; id?: string } | undefined;

  FertilizersManufacturingA2RenewalPreview: { screen?: undefined; id?: string } | undefined;
  FertilizersManufacturingA2AmendmentLicenseForm:
  | { screen?: undefined; id?: string; license?: unknown }
  | undefined;

  //Fertilizer Amandments
  FertilizersWholesaleAmandmentForm: { id: string; screen?: undefined; license?: unknown } | undefined;
  FertilizersRetailAmandmentForm: { id: string; screen?: undefined; license?: unknown } | undefined;
  FertilizersRetailRenewalPreview: { screen?: undefined; id?: string } | undefined;
  //Fertlizer Amendments 
  FertilizerFLicenseAmendmentLicenseForm: { screen?: undefined; license?: unknown; id: string }
  | undefined;
  FertilizerA2LicenseAmendmentLicenseForm: { screen?: undefined; license?: unknown; id: string }
  | undefined;
  FertilizerFLicenseLegacyForm :{ screen?: undefined; license?: unknown; id: string } | undefined;
  FertilizerRetailLegacyForm :{ screen?: undefined; license?: unknown; id: string } | undefined;
  FertilizerWholesaleLegacyForm :{ screen?: undefined; license?: unknown; id: string } | undefined;
  FertilizerA2LicenseLegacyForm :{ screen?: undefined; license?: unknown; id: string } | undefined;


};
