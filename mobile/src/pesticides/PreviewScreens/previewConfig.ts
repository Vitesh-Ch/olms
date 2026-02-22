import { BioPesticidesApplication } from "../../../shared/interfaces/pesticides/bioPesticides/bioPesticidesApplication.interface";
import { PesticidesFumigationApplication } from "../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationApplication";
import { PesticidesBothApplication } from "../../../shared/interfaces/pesticides/manufacturing/pesticdesBothApplication.interface";
import { PesticidesFormulationsApplication } from "../../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface";
import { PesticidesLeaveLicenseApplcation } from "../../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface";
import { PesticideCoMarketingApplication } from "../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface";
import { ApPesticideMarketingOwnProductsApplication } from "../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface";
import { NonApPesticidesMarketingOwnProductsApplication } from "../../../shared/interfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsApplication.interface";
import { ENDPOINTS } from "./api";
import { extractDocumentsFromFormulations } from "./documentExtractors";
import { LicenceStackParamList, UserTabsParamList } from "../../routes/RootStackParam";
import { fetchDataById } from "./api";
import { PesticidesNocFormBApplication } from "../../../shared/interfaces/pesticides/manufacturing/pesticidesNocFormBApplication.interface";
import { PesticidesTechnicalApplication } from "../../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface";
import { InsecticideApplication } from "../../../shared/interfaces/pesticides/insecticide/insecticideApplication.interface";
import { NonFumigationApplication } from "../../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface";
import { SeedsStateNonNotifiedApplication } from "../../../shared/interfaces/seeds/state/seedsStateNonNotifiedApplication";
import { SeedsStateNotifiedApplication } from "../../../shared/interfaces/seeds/state/seedsStateNotifiedApplication.interface";
import { SeedsStateBothApplication } from "../../../shared/interfaces/seeds/state/both/seedsStateBothApplication.interface";
import { SeedsDistrictApplication } from "../../../shared/interfaces/seeds/district/seedsDistrictApplication.interface";
import { PesticideMarketingByOthersApplication } from "../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface"
import { FertilizersManufacturingFLicenseApplication } from "../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface"
import { FertilizersWholesaleApplication } from "../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface";
import { FertilizerManufacturingA2LicenseApplication } from "../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface";
import { FertilizerRetailApplication } from "../../../shared/interfaces/fertilizers/retail/fertilizersRetailApplication.interface";
import { FertilizerLicenseType } from "../../../shared/utilities/enum/fertilizerLicense";
import { Type } from "../../../shared/utilities/enum/type";

type PreviewConfigParams<T> = {
  fetchFormEndpoint: string;
  fetchSnapshotEndpoint?: string;
  extractDocuments: (data: any) => any;
  getDefaultApplication: (data: { formData: T }) => T;
  navigateToScreen: keyof LicenceStackParamList;
};

export const createPreviewConfig = <T>(
  {
    fetchFormEndpoint,
    fetchSnapshotEndpoint,
    extractDocuments,
    getDefaultApplication,
    navigateToScreen,
  }: PreviewConfigParams<T>
) => ({
  fetchForm: (id: string, type?: Type, licenseType?: FertilizerLicenseType) => {
    return fetchDataById<{ formData: T }>(fetchFormEndpoint, id, type ,licenseType);
  },
  fetchSnapshot: fetchSnapshotEndpoint
    ? (id: string) => fetchDataById<string>(fetchSnapshotEndpoint, id)
    : undefined,
  extractDocuments,
  defaultApplication: getDefaultApplication,
  onEdit: (
    navigation: {
      navigate: (
        screen: keyof UserTabsParamList,
        params: { screen: keyof LicenceStackParamList; params: { id: string } },
      ) => void;
    },
    id: string
  ) => {
    navigation.navigate('Licence', {
      screen: navigateToScreen,
      params: { id },
    });
  },
});


export const previewConfig = {

  DistrictPreviewScreen: createPreviewConfig<SeedsDistrictApplication>({
    fetchFormEndpoint: ENDPOINTS.SEEDS_DISTRICT_FORM,
    fetchSnapshotEndpoint: ENDPOINTS.SEEDS_DISTRICT_SNAPSHOT,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'DistrictLicenseForm',
  }),

  StateNotifiedPreviewScreen: createPreviewConfig<SeedsStateNotifiedApplication>({
    fetchFormEndpoint: ENDPOINTS.SEEDS_STATE_NOTIFIED_FORM,
    fetchSnapshotEndpoint: ENDPOINTS.SEEDS_STATE_NOTIFIED_SNAPSHOT,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'NotifiedLicenseForm',
  }),

  StateNonNotifiedPreviewScreen: createPreviewConfig<SeedsStateNonNotifiedApplication>({
    fetchFormEndpoint: ENDPOINTS.SEEDS_STATE_NON_NOTIFIED_FORM,
    fetchSnapshotEndpoint: ENDPOINTS.SEEDS_STATE_NON_NOTIFIED_SNAPSHOT,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'NonNotifiedLicenseForm',
  }),

  StateBothPreviewScreen: createPreviewConfig<SeedsStateBothApplication>({
    fetchFormEndpoint: ENDPOINTS.SEEDS_STATE_BOTH_FORM,
    fetchSnapshotEndpoint: ENDPOINTS.SEEDS_STATE_BOTH_SNAPSHOT,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'BothLicenceForm',
  }),

  ManufacturingPreviewScreen: createPreviewConfig<PesticidesFormulationsApplication>({
    fetchFormEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_FORMULATIONS_FORM,
    fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_FORMULATIONS_SNAPSHOT,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'ManufacturingFormualtionsLicenseForm',
  }),

  ManufacturingTechnicalPreviewScreen: createPreviewConfig<PesticidesTechnicalApplication>({
    fetchFormEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_TECHNICAL_FORM,
    fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_TECHNICAL_SNAPSHOT,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'ManufacturingTechnicalLicenseForm',
  }),

  ManufacturingBothTechnicalAndFormulationPreviewScreen: createPreviewConfig<PesticidesBothApplication>({
    fetchFormEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_BOTH_FORM,
    fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_BOTH_SNAPSHOT,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'ManufacturingBothLicenseForm',
  }),

  ManufacturingLeaveLicensePreviewScreen: createPreviewConfig<PesticidesLeaveLicenseApplcation>({
    fetchFormEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_LEAVE_LICENCE_FORM,
    fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_LEAVE_LICENCE_SNAPSHOT,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'ManufacturingLeaveLicenseofrm',
  }),

  ManufacturingNOCPreviewScreen: createPreviewConfig<PesticidesNocFormBApplication>({
    fetchFormEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_NOC_FORM,
    fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_NOC_SNAPSHOT,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'ManufacturingNocLicenseofrm',
  }),

  PCOPesticidesPreviewScreen: createPreviewConfig<PesticidesFumigationApplication>({
    fetchFormEndpoint: ENDPOINTS.PESTICIDES_PCO_FORM,
    fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_PCO_SNAPSHOT,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'PesticidesPCOLicenseForm',
  }),

  BioPesticidesPreviewScreen: createPreviewConfig<BioPesticidesApplication>({
    fetchFormEndpoint: ENDPOINTS.PESTICIDES_BIO_PESTICIDES_FORM,
    fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_BIO_PESTICIDES_SNAPSHOT,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'PesticidesBioPesticidesForm',
  }),

  // PCOPreviewScreen: createPreviewConfig<PesticidesFumigationApplication>({
  //   fetchFormEndpoint: ENDPOINTS.PESTICIDES_PCO_FORM,
  //   fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_PCO_SNAPSHOT,
  //   extractDocuments: extractDocumentsFromFormulations,
  //   getDefaultApplication: ({ formData }) => formData,
  //   navigateToScreen: 'PesticidesPCOLicenseForm',
  // }),

  //Marketing
  CoMarketingPreviewScreen: createPreviewConfig<PesticideCoMarketingApplication>({
    fetchFormEndpoint: ENDPOINTS.PESTICIDES_MARKETING_CO_MARKETING_FORM,
    fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MARKETING_CO_MARKETING_SNAPSHOT,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'PesticidesOwnAndCoMarketingForm',
  }),

  OwnWithInApPreviewScreen: createPreviewConfig<ApPesticideMarketingOwnProductsApplication>({
    fetchFormEndpoint: ENDPOINTS.PESTICIDES_MARKETING_OWN_PRODUCT_WITH_IN_AP_FORM,
    fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MARKETING_OWN_PRODUCT_WITH_IN_AP_SNAPSHOT,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'PesticidesMarketingOwnOtherThanAPForm',
  }),

  OwnOtherWithInApPreviewScreen: createPreviewConfig<NonApPesticidesMarketingOwnProductsApplication>({
    fetchFormEndpoint: ENDPOINTS.PESTICIDES_MARKETING_OWN_PRODUCT_OTHER_AP_FORM,
    fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MARKETING_OWN_PRODUCT_OTHER_AP_SNAPSHOT,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'PesticidesMarketingOwnOtherThanAPForm',
  }),

  MarketedbyothersPreviewScreen: createPreviewConfig<PesticideMarketingByOthersApplication>({
    fetchFormEndpoint: ENDPOINTS.PESTICIDES_MARKETING_MARKETED_BY_OTHERS_FORM,
    fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MARKETING_MARKETED_BY_OTHERS_SNAPSHOT,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'PesticidesMarketingByOthersForm',
  }),


  HouseholdPreviewScreen: createPreviewConfig<NonFumigationApplication>({
    fetchFormEndpoint: ENDPOINTS.PESTICIDES_HOUSEHOLD_FORM,
    fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_HOUSEHOLD_SNAPSHOT,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'PesticidesHouseholdForm',
  }),

  RetailPreviewScreen: createPreviewConfig<InsecticideApplication>({
    fetchFormEndpoint: ENDPOINTS.PESTICIDES_DISTRICT_INSECTICIDE_FORM,
    fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_DISTRICT_INSECTICIDE_SNAPSHOT,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'PesticidesRetailForm',
  }),
  FertilizerFLicensePreviewScreen: createPreviewConfig<FertilizersManufacturingFLicenseApplication>({
    fetchFormEndpoint: ENDPOINTS.FERTILIZERS_F_LICENSE_FORM,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'ManufacturingFLicenseForm',
  }),
  FertilizersManufacturingA2LicensePreview: createPreviewConfig<FertilizerManufacturingA2LicenseApplication>({
    fetchFormEndpoint: ENDPOINTS.FERTILIZERS_A2_RETAIL_WHOLESALE_LICENSE_FORM,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'FertilizersManufacturingA2License',
  }),
  FertilizersManufacturingA2RenewalPreview: createPreviewConfig<FertilizerManufacturingA2LicenseApplication>({
    fetchFormEndpoint: ENDPOINTS.FERTILIZERS_A2_RETAIL_WHOLESALE_LICENSE_FORM,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'FertilizerA2RenewalForm',
  }),
  FertilizersWholesaleLicensePreview: createPreviewConfig<FertilizersWholesaleApplication>({
    fetchFormEndpoint: ENDPOINTS.FERTILIZERS_A2_RETAIL_WHOLESALE_LICENSE_FORM,
    extractDocuments:extractDocumentsFromFormulations,
    getDefaultApplication:({formData})=>formData,
    navigateToScreen:'FertilizersWholesaleLicense',
  }),
  FertilizerRetailMarketingPreviewScreen:createPreviewConfig<FertilizerRetailApplication>({
    fetchFormEndpoint:ENDPOINTS.FERTILIZERS_A2_RETAIL_WHOLESALE_LICENSE_FORM,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'FertilizersRetailMarketingForm',
  }),
  FertilizersRetailRenewalPreview:createPreviewConfig<FertilizerRetailApplication>({
    fetchFormEndpoint:ENDPOINTS.FERTILIZERS_A2_RETAIL_WHOLESALE_LICENSE_FORM,
    extractDocuments: extractDocumentsFromFormulations,
    getDefaultApplication: ({ formData }) => formData,
    navigateToScreen: 'FertilizersRetailRenewalForm',
  })
};
