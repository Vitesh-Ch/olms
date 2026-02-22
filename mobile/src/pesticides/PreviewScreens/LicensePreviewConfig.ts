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
import { PesticideMarketingByOthersApplication } from "../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface";
import { FertilizerManufacturingA2LicenseApplication } from "../../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface";
import { FertilizersManufacturingFLicenseApplication } from "../../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface";
import { FertilizerRetailApplication } from "../../../shared/interfaces/fertilizers/retail/fertilizersRetailApplication.interface";
import { FertilizersWholesaleApplication } from "../../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface";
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
    fetchForm: (id: string) => fetchDataById<{ formData: T }>(fetchFormEndpoint, id),
    fetchSnapshot: (id: string) => fetchDataById<Uint8Array>(fetchSnapshotEndpoint, id),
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


export const liencePreviewConfig = {

    DistrictPreviewScreenL: createPreviewConfig<SeedsDistrictApplication>({
        fetchFormEndpoint: ENDPOINTS.SEEDS_DISTRICT_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.SEEDS_DISTRICT_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'DistrictLicenseForm',
    }),
    DistrictPreviewScreenLC: createPreviewConfig<SeedsDistrictApplication>({
        fetchFormEndpoint: ENDPOINTS.SEEDS_DISTRICT_FORM_C,
        fetchSnapshotEndpoint: ENDPOINTS.SEEDS_DISTRICT_SNAPSHOT_C,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'DistrictLicenseForm',
    }),

    StateNotifiedPreviewScreenL: createPreviewConfig<SeedsStateNotifiedApplication>({
        fetchFormEndpoint: ENDPOINTS.SEEDS_STATE_NOTIFIED_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.SEEDS_STATE_NOTIFIED_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'NotifiedLicenseForm',
    }),
    StateNotifiedPreviewScreenLC: createPreviewConfig<SeedsStateNotifiedApplication>({
        fetchFormEndpoint: ENDPOINTS.SEEDS_STATE_NOTIFIED_FORM_C,
        fetchSnapshotEndpoint: ENDPOINTS.SEEDS_STATE_NOTIFIED_SNAPSHOT_C,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'NotifiedLicenseForm',
    }),

    StateNonNotifiedPreviewScreenL: createPreviewConfig<SeedsStateNonNotifiedApplication>({
        fetchFormEndpoint: ENDPOINTS.SEEDS_STATE_NON_NOTIFIED_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.SEEDS_STATE_NON_NOTIFIED_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'NonNotifiedLicenseForm',
    }),
    StateNonNotifiedPreviewScreenLC: createPreviewConfig<SeedsStateNonNotifiedApplication>({
        fetchFormEndpoint: ENDPOINTS.SEEDS_STATE_NON_NOTIFIED_FORM_C,
        fetchSnapshotEndpoint: ENDPOINTS.SEEDS_STATE_NON_NOTIFIED_SNAPSHOT_C,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'NonNotifiedLicenseForm',
    }),

    StateBothPreviewScreenL: createPreviewConfig<SeedsStateBothApplication>({
        fetchFormEndpoint: ENDPOINTS.SEEDS_STATE_BOTH_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.SEEDS_STATE_BOTH_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'BothLicenceForm',
    }),
    StateBothPreviewScreenLC: createPreviewConfig<SeedsStateBothApplication>({
        fetchFormEndpoint: ENDPOINTS.SEEDS_STATE_BOTH_FORM_C,
        fetchSnapshotEndpoint: ENDPOINTS.SEEDS_STATE_BOTH_SNAPSHOT_C,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'BothLicenceForm',
    }),
    // Manufacturing Preview Screens
    ManufacturingPreviewScreenL: createPreviewConfig<PesticidesFormulationsApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_FORMULATIONS_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_FORMULATIONS_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'ManufacturingFormualtionsLicenseForm',
    }),

    ManufacturingTechnicalPreviewScreenL: createPreviewConfig<PesticidesTechnicalApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_TECHNICAL_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_TECHNICAL_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'ManufacturingTechnicalLicenseForm',
    }),

    ManufacturingBothTechnicalAndFormulationPreviewScreenL: createPreviewConfig<PesticidesBothApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_BOTH_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_BOTH_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'ManufacturingBothLicenseForm',
    }),

    ManufacturingLeaveLicensePreviewScreenL: createPreviewConfig<PesticidesLeaveLicenseApplcation>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_LEAVE_LICENCE_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_LEAVE_LICENCE_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'ManufacturingLeaveLicenseofrm',
    }),

    ManufacturingNOCPreviewScreenL: createPreviewConfig<PesticidesNocFormBApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_NOC_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_NOC_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'ManufacturingNocLicenseofrm',
    }),

    PCOPesticidesPreviewScreenL: createPreviewConfig<PesticidesFumigationApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_PCO_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_PCO_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'PesticidesPCOLicenseForm',
    }),

    BioPesticidesPreviewScreenL: createPreviewConfig<BioPesticidesApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_BIO_PESTICIDES_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_BIO_PESTICIDES_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'PesticidesBioPesticidesForm',
    }),

    //Pesticide Manufacturing License
    ManufacturingPreviewScreenLC: createPreviewConfig<PesticidesFormulationsApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_FORMULATIONS_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_FORMULATIONS_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'ManufacturingFormualtionsLicenseForm',
    }),

    ManufacturingTechnicalPreviewScreenLC: createPreviewConfig<PesticidesTechnicalApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_TECHNICAL_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_TECHNICAL_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'ManufacturingTechnicalLicenseForm',
    }),

    ManufacturingBothTechnicalAndFormulationPreviewScreenLC: createPreviewConfig<PesticidesBothApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_BOTH_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_BOTH_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'ManufacturingBothLicenseForm',
    }),

    ManufacturingLeaveLicensePreviewScreenLC: createPreviewConfig<PesticidesLeaveLicenseApplcation>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_LEAVE_LICENCE_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_LEAVE_LICENCE_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'ManufacturingLeaveLicenseofrm',
    }),

    ManufacturingNOCPreviewScreenLC: createPreviewConfig<PesticidesNocFormBApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_NOC_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MANUFACTURING_NOC_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'ManufacturingNocLicenseofrm',
    }),

    PCOPesticidesPreviewScreenLC: createPreviewConfig<PesticidesFumigationApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_PCO_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_PCO_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'PesticidesPCOLicenseForm',
    }),

    BioPesticidesPreviewScreenLC: createPreviewConfig<BioPesticidesApplication>({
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
    CoMarketingPreviewScreenL: createPreviewConfig<PesticideCoMarketingApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_MARKETING_CO_MARKETING_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MARKETING_CO_MARKETING_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'PesticidesOwnAndCoMarketingForm',
    }),

    OwnWithInApPreviewScreenL: createPreviewConfig<ApPesticideMarketingOwnProductsApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_MARKETING_OWN_PRODUCT_WITH_IN_AP_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MARKETING_OWN_PRODUCT_WITH_IN_AP_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'PesticidesMarketingOwnOtherThanAPForm',
    }),

    OwnOtherWithInApPreviewScreenL: createPreviewConfig<NonApPesticidesMarketingOwnProductsApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_MARKETING_OWN_PRODUCT_WITH_IN_AP_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MARKETING_OWN_PRODUCT_WITH_IN_AP_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'PesticidesMarketingOwnOtherThanAPForm',
    }),


    HouseholdPreviewScreenL: createPreviewConfig<NonFumigationApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_HOUSEHOLD_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_HOUSEHOLD_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'PesticidesMarketingOwnOtherThanAPForm',
    }),
    RetailPreviewScreenL: createPreviewConfig<InsecticideApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_DISTRICT_INSECTICIDE_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_DISTRICT_INSECTICIDE_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'PesticidesRetailForm',
    }),
    MarketedbyothersPreviewScreenL: createPreviewConfig<PesticideMarketingByOthersApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_MARKETING_MARKETED_BY_OTHERS_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MARKETING_MARKETED_BY_OTHERS_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'PesticidesMarketingByOthersForm',
    }),
    // Marketing license previews
    CoMarketingPreviewScreenLC: createPreviewConfig<PesticideCoMarketingApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_MARKETING_CO_MARKETING_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MARKETING_CO_MARKETING_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'PesticidesOwnAndCoMarketingForm',
    }),

    OwnWithInApPreviewScreenLC: createPreviewConfig<ApPesticideMarketingOwnProductsApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_MARKETING_OWN_PRODUCT_WITH_IN_AP_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MARKETING_OWN_PRODUCT_WITH_IN_AP_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'PesticidesMarketingOwnOtherThanAPForm',
    }),

    OwnOtherWithInApPreviewScreenLC: createPreviewConfig<NonApPesticidesMarketingOwnProductsApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_MARKETING_OWN_PRODUCT_WITH_IN_AP_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MARKETING_OWN_PRODUCT_WITH_IN_AP_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'PesticidesMarketingOwnOtherThanAPForm',
    }),
    MarketedbyothersPreviewScreenLC: createPreviewConfig<PesticideMarketingByOthersApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_MARKETING_MARKETED_BY_OTHERS_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_MARKETING_MARKETED_BY_OTHERS_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'PesticidesMarketingByOthersForm',
    }),

    HouseholdPreviewScreenLC: createPreviewConfig<NonFumigationApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_HOUSEHOLD_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_HOUSEHOLD_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'PesticidesMarketingOwnOtherThanAPForm',
    }),
    RetailPreviewScreenLC: createPreviewConfig<InsecticideApplication>({
        fetchFormEndpoint: ENDPOINTS.PESTICIDES_DISTRICT_INSECTICIDE_FORM,
        fetchSnapshotEndpoint: ENDPOINTS.PESTICIDES_DISTRICT_INSECTICIDE_SNAPSHOT,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'PesticidesRetailForm',
    }),


    FertilizerFLicensePreviewScreenL: createPreviewConfig<FertilizersManufacturingFLicenseApplication>({
        fetchFormEndpoint: ENDPOINTS.FERTILIZERS_F_LICENSE_FORM,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'ManufacturingFLicenseForm',
      }),
      FertilizersManufacturingA2LicensePreviewL: createPreviewConfig<FertilizerManufacturingA2LicenseApplication>({
        fetchFormEndpoint: ENDPOINTS.FERTILIZERS_A2_RETAIL_WHOLESALE_LICENSE_FORM,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'FertilizersManufacturingA2License',
      }),
      FertilizersManufacturingA2RenewalPreviewL: createPreviewConfig<FertilizerManufacturingA2LicenseApplication>({
        fetchFormEndpoint: ENDPOINTS.FERTILIZERS_A2_RETAIL_WHOLESALE_LICENSE_FORM,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'FertilizerA2RenewalForm',
      }),
      FertilizersWholesaleLicensePreviewL: createPreviewConfig<FertilizersWholesaleApplication>({
        fetchFormEndpoint: ENDPOINTS.FERTILIZERS_A2_RETAIL_WHOLESALE_LICENSE_FORM,
        extractDocuments:extractDocumentsFromFormulations,
        getDefaultApplication:({formData})=>formData,
        navigateToScreen:'FertilizersWholesaleLicense',
      }),
      FertilizerRetailMarketingPreviewScreenL:createPreviewConfig<FertilizerRetailApplication>({
        fetchFormEndpoint:ENDPOINTS.FERTILIZERS_A2_RETAIL_WHOLESALE_LICENSE_FORM,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'FertilizersRetailMarketingForm',
      }),
      FertilizersRetailRenewalPreviewL:createPreviewConfig<FertilizerRetailApplication>({
        fetchFormEndpoint:ENDPOINTS.FERTILIZERS_A2_RETAIL_WHOLESALE_LICENSE_FORM,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'FertilizersRetailRenewalForm',
      }),

      
    FertilizerFLicensePreviewScreenLC: createPreviewConfig<FertilizersManufacturingFLicenseApplication>({
        fetchFormEndpoint: ENDPOINTS.FERTILIZERS_F_LICENSE_FORM,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'ManufacturingFLicenseForm',
      }),
      FertilizersManufacturingA2LicensePreviewLC: createPreviewConfig<FertilizerManufacturingA2LicenseApplication>({
        fetchFormEndpoint: ENDPOINTS.FERTILIZERS_A2_RETAIL_WHOLESALE_LICENSE_FORM,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'FertilizersManufacturingA2License',
      }),
      FertilizersManufacturingA2RenewalPreviewLC: createPreviewConfig<FertilizerManufacturingA2LicenseApplication>({
        fetchFormEndpoint: ENDPOINTS.FERTILIZERS_A2_RETAIL_WHOLESALE_LICENSE_FORM,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'FertilizerA2RenewalForm',
      }),
      FertilizersWholesaleLicensePreviewLC: createPreviewConfig<FertilizersWholesaleApplication>({
        fetchFormEndpoint: ENDPOINTS.FERTILIZERS_A2_RETAIL_WHOLESALE_LICENSE_FORM,
        extractDocuments:extractDocumentsFromFormulations,
        getDefaultApplication:({formData})=>formData,
        navigateToScreen:'FertilizersWholesaleLicense',
      }),
      FertilizerRetailMarketingPreviewScreenLC:createPreviewConfig<FertilizerRetailApplication>({
        fetchFormEndpoint:ENDPOINTS.FERTILIZERS_A2_RETAIL_WHOLESALE_LICENSE_FORM,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'FertilizersRetailMarketingForm',
      }),
      FertilizersRetailRenewalPreviewLC:createPreviewConfig<FertilizerRetailApplication>({
        fetchFormEndpoint:ENDPOINTS.FERTILIZERS_A2_RETAIL_WHOLESALE_LICENSE_FORM,
        extractDocuments: extractDocumentsFromFormulations,
        getDefaultApplication: ({ formData }) => formData,
        navigateToScreen: 'FertilizersRetailRenewalForm',
      })
};
