import { PesticideCoMarketingApplication } from '../pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface';
import { PesticidesBothFormData } from '../pesticides/manufacturing/pesticidesBothFormData.interface';
import { PesticideCoMarketingFormData } from '../pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { ApPesticideMarketingOwnProductsApplication } from '../pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface';
import { ApPesticideMarketingOwnProductsFormData } from '../pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import { NonApPesticidesMarketingOwnProductsApplication } from '../pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsApplication.interface';
import { NonApPesticidesMarketingOwnProductsFormData } from '../pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { DistrictAmendmentType, StateAmendmentType } from './amendment/amendment.interface';
import { SeedsDistrictApplication } from './district/seedsDistrictApplication.interface';
import { SeedsDistrictFormData } from './district/seedsDistrictFormData';
import { SeedsRenewalApplication, SeedsRenewalFormData } from './renewal/renewalAmendment';
import { SeedsStateBothApplication } from './state/both/seedsStateBothApplication.interface';
import { SeedsStateBothFormData } from './state/both/seedsStateBothFormData.interface';
import { SeedsStateNonNotifiedApplication } from './state/seedsStateNonNotifiedApplication';
import { SeedsStateNonNotifiedFormData } from './state/seedsStateNonNotifiedFormData';
import { SeedsStateNotifiedApplication } from './state/seedsStateNotifiedApplication.interface';
import { SeedsStateNotifiedFormData } from './state/seedsStateNotifiedFormData';
import { PesticidesBothApplication } from '../pesticides/manufacturing/pesticdesBothApplication.interface';
import { PesticidesFormulationsApplication } from '../pesticides/manufacturing/pesticidesFormulationsApplication.interface';
import { PesticidesTechnicalApplication } from '../pesticides/manufacturing/pesticidesTechnicalApplication.interface';
import { PesticidesNocFormBApplication } from '../pesticides/manufacturing/pesticidesNocFormBApplication.interface';
import { PesticideMarketingByOthersApplication } from '../pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface';
import { PesticideMarketingByOthersFormData } from '../pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import { SeedsReportsApplication } from './reports/SeedsReportsApplication.interface';
import { PesticidesLeaveLicenseApplcation } from '../pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface';
import { PesticidesFumigationApplication } from '../pesticides/Fumigation/PesticidesFumigationApplication';
import { PesticidesFumigationFormData } from '../pesticides/Fumigation/PesticidesFumigationFormData';
import { BioPesticidesApplication } from '../pesticides/bioPesticides/bioPesticidesApplication.interface';
import { NonFumigationApplication } from '../pesticides/commericalNonFumigation/nonFumigationApplication.interface';
import { PesticidesFormulationsFormData } from '../pesticides/manufacturing/pesticidesFormulationsFormData.interface';
import { PesticidesTechnicalFormData } from '../pesticides/manufacturing/pesticidesTechnicalFormData.interface';
import { PesticidesNocFormBFormData } from '../pesticides/manufacturing/pesticidesNocFormBFormData.interface';
import { PesticidesLeaveLicenseFormData } from '../pesticides/manufacturing/pesticidesLeaveLicenseFormData.interface';
import { BioPesticidesFormData } from '../pesticides/bioPesticides/bioPesticidesFormData.interface';
import { InsecticideFormData } from '../pesticides/insecticide/insecticideFormData.interface';
import { FertilizersManufacturingFLicenseFormData } from '../fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { NonFumigationFormData } from '../pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { FertilizersManufacturingFLicenseApplication } from '../fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { InsecticideApplication } from '../pesticides/insecticide/insecticideApplication.interface';
import { SeedsInspectionReport } from './reports/seedsInspectionReport.interface';
import { FertilizerManufacturingA2LicenseApplication } from '../fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { FertilizerRetailApplication } from '../fertilizers/retail/fertilizersRetailApplication.interface';
import {
  FertilizersRetailRenewalApplication,
  FertilizersRetailRenewalFormData,
} from '../fertilizers/renewal/fertilizersRetailRenewal.interface';
import { FertilizersManufacturingA2LicenseFormData } from '../fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizersWholesaleApplication } from '../fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { FertilizersWholesaleFormData } from '../fertilizers/wholesale/fertilizersWholesaleFormData.interface';
import { FertilizersRetailFormData } from '../fertilizers/retail/fertilizersRetailFormData.interface';
import {
  FertilizerFandA2InspectionReport,
  FertilizerRetailInspectionReport,
  FertilizerWholesaleInspectionReport,
} from '../fertilizers/reports/fertilizerInspectionReport.interface';
import {
  PesticidePcoInspectionReport,
  PesticidesBioPesticidesInspectionReport,
  PesticidesInsecticideInspectionReport,
  PesticidesManufacturingInspectionReport,
  PesticidesNonFumigationInspectionReport,
} from '../pesticides/reports/PesticideInspectionReport.interface';
import { BioPesticideTypes } from '../pesticides/amendment/bio-pesticide/bioPesticide.interface';
import { ManufacturingAmendmentType } from '../pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { LeaveLicenseAmendmentType } from '../pesticides/amendment/leaveLicense/leaveLicense.interface';
import { MarketingAmendmentType } from '../pesticides/amendment/marketing/marketingAmendmentType';
import { PcoAmendmentType } from '../pesticides/amendment/pco/pcoAmendment.interface';
import { RetailAmendmentType } from '../pesticides/amendment/retail/retailAmendmentType';
import { FertilizersManufacturingLicenseAmendments } from '../fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import { NonFumigationAmendmentType } from '../pesticides/amendment/non-fumigation/NonFumigation';
import { PesticidesReportApplication } from '../pesticides/reports/pesticidesReportApplication.interface';
import {
  FertilizersRenewalData,
  FertilizersWholesaleRenewalApplication,
  FertilizersWholesaleRenewalFormData,
} from '../fertilizers/renewal/fertilizersWholesaleRenewal.interface';
import {
  ManufacturingA2LicenseRenewalApplication,
  ManufacturingA2RenewalFormData,
} from '../fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import {
  FertilizerManufacturingFLicenseRenewalApplication,
  FertilizerManufacturingFLicenseRenewalFormData,
  FertilizersFlicenseRenewalData,
} from '../fertilizers/renewal/manufacturingFLicenseRenewal.interface';
import {
  LegacyFertilizerDetails,
  LegacyPesticidesDetails,
  LegacySeedsDetails,
} from '../legacy/legacy.interface';

export type SeedsStateApplicationType =
  | SeedsStateNotifiedApplication
  | SeedsStateNonNotifiedApplication
  | SeedsStateBothApplication;
export type SeedsApplicationType = SeedsDistrictApplication | SeedsStateApplicationType;
export type SeedsStateFormDataType =
  | SeedsStateNonNotifiedFormData
  | SeedsStateNotifiedFormData
  | SeedsStateBothFormData;

export type SeedsFormDataType = SeedsStateFormDataType | SeedsDistrictFormData;

export type FormDataType =
  | RenewalFormDataType
  | SeedsDistrictFormData
  | SeedsStateFormDataType
  | PesticidesBothFormData
  | ApPesticideMarketingOwnProductsFormData
  | NonApPesticidesMarketingOwnProductsFormData
  | PesticideCoMarketingFormData
  | PesticideMarketingByOthersFormData
  | PesticidesFumigationFormData;

export type FormDataTypeForSMS =
  | SeedsFormDataType
  | ApPesticideMarketingOwnProductsFormData
  | NonApPesticidesMarketingOwnProductsFormData
  | PesticideCoMarketingFormData
  | PesticideMarketingByOthersFormData
  | PesticidesFormulationsFormData
  | PesticidesTechnicalFormData
  | PesticidesNocFormBFormData
  | PesticidesLeaveLicenseFormData
  | PesticidesBothFormData
  | FertilizerFormDataType;

export type firmDetails =
  | SeedsFormDataType
  | PesticidesFormulationsFormData
  | PesticidesTechnicalFormData
  | PesticidesLeaveLicenseFormData
  | PesticidesBothFormData;

export type firmDetailsForMarketing =
  | NonApPesticidesMarketingOwnProductsFormData
  | PesticideCoMarketingFormData;

export type AmendmentType = StateAmendmentType | DistrictAmendmentType;

export type AmendmentSnapShot = AmendmentType | AmendmentDataType;

export type PesticidesApplication =
  | PesticidesManufacturingApplication
  | PesticidesMarketingApplication
  | PesticidesFumigationApplication
  | NonFumigationApplication
  | BioPesticidesApplication
  | InsecticideApplication;
export type PesticidesManufacturingApplication =
  | PesticidesBothApplication
  | PesticidesFormulationsApplication
  | PesticidesTechnicalApplication
  | PesticidesNocFormBApplication
  | PesticidesLeaveLicenseApplcation;
// | BioPesticidesApplication;
export type PesticidesMarketingApplication =
  | ApPesticideMarketingOwnProductsApplication
  | NonApPesticidesMarketingOwnProductsApplication
  | PesticideCoMarketingApplication
  | PesticideMarketingByOthersApplication;
export type RenewalFormDataType = SeedsRenewalFormData;
export type FertillizersRenewalApplicationType = FertilizerRenewalType;
export type RenewalApplicationType = SeedsRenewalApplication;
export type ApplicationType =
  | SeedsApplicationType
  | PesticidesApplication
  | SeedsReportsApplication
  | FertilizerManufacturingA2LicenseApplication
  | FertilizerRetailApplication
  | FertilizersRetailRenewalApplication;
export type PesticidesManufacturingAmendmentApplicationtype =
  | PesticidesBothApplication
  | PesticidesFormulationsApplication
  | PesticidesTechnicalApplication
  | PesticidesLeaveLicenseApplcation
  | BioPesticidesApplication
  | PesticidesFumigationApplication
  | InsecticideApplication
  | NonFumigationApplication;

export type PesticidesFormDistrictTypes = InsecticideFormData | NonFumigationFormData;

export type PesticidesManufacturingAmendmentFormDataType =
  | PesticidesFormulationsFormData
  | PesticidesTechnicalFormData
  | PesticidesBothFormData
  | PesticidesLeaveLicenseFormData
  | BioPesticidesFormData;

export type PesticidesFormDataType =
  | PesticidesFormulationsFormData
  | PesticidesTechnicalFormData
  | PesticidesNocFormBFormData
  | PesticidesLeaveLicenseFormData
  | PesticidesBothFormData
  | ApPesticideMarketingOwnProductsFormData
  | NonApPesticidesMarketingOwnProductsFormData
  | PesticideCoMarketingFormData
  | PesticideMarketingByOthersFormData
  | PesticidesFumigationFormData
  | BioPesticidesFormData
  | InsecticideFormData
  | NonFumigationFormData;

export type historyManufacturingPersonType =
  | PesticidesFormulationsFormData
  | PesticidesTechnicalFormData
  | PesticidesBothFormData
  | BioPesticidesFormData
  | PesticidesLeaveLicenseFormData;

export type PesticidesFormIIIDowloadDocs =
  | PesticidesManufacturingAmendmentFormDataType
  | PesticidesFumigationFormData
  | InsecticideFormData
  | NonFumigationFormData
  | BioPesticidesFormData;

export type PesticidesMarketingPDFSDownloadDocs =
  | ApPesticideMarketingOwnProductsFormData
  | NonApPesticidesMarketingOwnProductsFormData
  | PesticideCoMarketingFormData
  | PesticideMarketingByOthersFormData;

export type PesticidesFormDataWithFirmDetails =
  | PesticidesFormulationsFormData
  | PesticidesTechnicalFormData
  | BioPesticidesFormData;

export type PesticidesFormDataTypeWithManufacturingAddress =
  | PesticidesFormulationsFormData
  | PesticidesTechnicalFormData
  | PesticidesNocFormBFormData
  | PesticidesLeaveLicenseFormData
  | PesticidesBothFormData;

export type PesticidesFormDataTypeWithChemistDetails =
  | PesticidesFormulationsFormData
  | PesticidesTechnicalFormData
  | PesticidesLeaveLicenseFormData
  | PesticidesBothFormData
  | ApPesticideMarketingOwnProductsFormData
  | NonApPesticidesMarketingOwnProductsFormData
  | PesticideCoMarketingFormData
  | PesticideMarketingByOthersFormData
  | BioPesticidesFormData;

export type FertilizerApplicationDataType =
  | FertilizersManufacturingFLicenseApplication
  | FertilizerManufacturingA2LicenseApplication
  | FertilizerRetailApplication
  | FertilizersWholesaleApplication;

export type FertilizersFormDataTypeForAmendmentType =
  | FertilizersManufacturingFLicenseFormData
  | FertilizersManufacturingA2LicenseFormData;

export type FertilizersFormDataTypeForManufacturing =
  | FertilizersManufacturingFLicenseFormData
  | FertilizersManufacturingA2LicenseFormData;
  // | ManufacturingA2RenewalFormData;

export type FertilizersFormDataTypeForRetailAndWholesale =
  | FertilizersRetailFormData
  | FertilizersWholesaleFormData;

export type FertilizerFirmName =
  | FertilizersFormDataTypeForRetailAndWholesale
  | FertilizersManufacturingA2LicenseFormData;

export type FertilizerFormDataType =
  | FertilizersFormDataTypeForManufacturing
  | FertilizersFormDataTypeForRetailAndWholesale;

export type ApplicationFormDataType =
  | SeedsFormDataType
  | FertilizerFormDataType
  | PesticidesFormDataType
  | PesticidesFormDataWithFirmDetails;

export type FertilizersInspectionReport =
  | FertilizerFandA2InspectionReport
  | FertilizerRetailInspectionReport
  | FertilizerWholesaleInspectionReport;

export type PesticidesInspectionReports =
  | PesticidesInsecticideInspectionReport
  | PesticidesNonFumigationInspectionReport
  | PesticidePcoInspectionReport
  | PesticidesBioPesticidesInspectionReport
  | PesticidesManufacturingInspectionReport;
//TODO: need to add more types as per the application forms.
export type InspectionReportType =
  | SeedsInspectionReport
  | FertilizersInspectionReport
  | PesticidesInspectionReports;

export type SeedsAndFertilizersFormDataType =
  | SeedsFormDataType
  | FertilizerFormDataType
  | PesticidesPDFFormDataType;

export type PesticidesAmendmentTypes =
  | ManufacturingAmendmentType
  | MarketingAmendmentType
  | NonFumigationAmendmentType
  | RetailAmendmentType;

export type AmendmentApplicationType =
  | PesticidesManufacturingAmendmentFormDataType
  | AmendmentType
  | FertilizersManufacturingLicenseAmendments
  | PesticidesAmendmentTypes;

export type RenewalType = FertillizersRenewalApplicationType | SeedsRenewalApplication;

export type PesticidesWithMarketingFormDataType =
  | ApPesticideMarketingOwnProductsFormData
  | NonApPesticidesMarketingOwnProductsFormData
  | PesticideCoMarketingFormData
  | PesticideMarketingByOthersFormData;

export type FertilizerRenewalType =
  | FertilizerManufacturingFLicenseRenewalApplication
  | ManufacturingA2LicenseRenewalApplication
  | FertilizersRetailRenewalApplication
  | FertilizersWholesaleRenewalApplication;

export type FertilizersRenewalDataType =
  | FertilizerManufacturingFLicenseRenewalFormData
  | ManufacturingA2RenewalFormData
  | FertilizersRetailRenewalFormData
  | FertilizersWholesaleRenewalFormData;

export type FertilizerRenewalFormDataType = FertilizersFlicenseRenewalData | FertilizersRenewalData;

export type AmendmentDataType =
  | StateAmendmentType
  | ManufacturingAmendmentType
  | BioPesticideTypes
  | LeaveLicenseAmendmentType
  | MarketingAmendmentType
  | PcoAmendmentType
  | RetailAmendmentType
  | FertilizersManufacturingLicenseAmendments
  | NonFumigationAmendmentType;

export type PesticidesPDFFormDataType =
  | PesticidesFormulationsFormData
  | PesticidesTechnicalFormData
  | PesticidesNocFormBFormData
  | PesticidesLeaveLicenseFormData
  | PesticidesBothFormData
  | PesticidesFumigationFormData
  | BioPesticidesFormData
  | InsecticideFormData
  | NonFumigationFormData;

export type PesticidePDFSFormDataType =
  | ApPesticideMarketingOwnProductsFormData
  | NonApPesticidesMarketingOwnProductsFormData
  | PesticideCoMarketingFormData
  | PesticideMarketingByOthersFormData;

export type ReportTypes = SeedsReportsApplication | PesticidesReportApplication;

// Update EquipmentReportKey
export type EquipmentReportKey =
  | 'equipMicroNutrientReport'
  | 'equipNPKGranulatedReport'
  | 'equipBioFertlizersReport'
  | 'equipOrganicFertlizersReport'
  | 'equipSSPReport'
  | 'equipMicroNutrientsStraightReport'
  | 'equipPotassiuReport'
  | 'equipNonEdibleReport'
  | 'equipWaterSoubleRerport'
  | 'equipWaterMixtureRerport'
  | 'equipBeneficialReport'
  | 'equipNitrogenousReport'
  | 'equipSulphurReport'
  | 'equipFortifiedReport'
  | 'equipLiquidReport'
  | 'equipHumicAcid5PercentPowderReport'
  | 'equipPotassiumHumate49PercentPowderReport'
  | 'equipHumatesAndFulvates22PercentLiquidReport'
  | 'equipHumates12Point5PercentLiquidReport'
  | 'equipHumicAcid51PercentGranularReport'
  | 'equipHumicAcid6PercentLiquidReport'
  | 'equipHumicAcid15PercentGranularReport'
  | 'equipHumicAcidAndFulvicAcid2505PercentLiquidReport'
  | 'equipHumicAcidAndFulvicAcid76PercentPowderReport'
  | 'equipAscophyllumNodosum15PercentLiquidReport'
  | 'equipSargassumTenerrimum2PercentGranularReport'
  | 'equipKappaphycusAlvarezii24PercentLiquidReport'
  | 'equipSargassumTenerrimum10PercentLiquidReport'
  | 'equipAscophyllumNodosum7PercentLiquidReport'
  | 'equipKappaphycusAlvarezii7Point2PercentLiquidReport'
  | 'equipKappaphycusAlvarezii9Point5PercentLiquidReport'
  | 'equipKappaphycusAlvareziiAndSargassumSwartziiLiquidReport'
  | 'equipAdhatodaVassicaPowderReport'
  | 'equipSpirulina10PercentLiquidReport'
  | 'equipAdhatodaVasicaExtract2PercentLiquidReport'
  | 'equipMixtureHumicAminoVitaminsBioChemicalsPowderReport'
  | 'equipMixtureSeaweedAndAlgalExtractLiquidReport'
  | 'equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport'
  | 'equipMixtureAntioxidantAndVitaminsPowderReport'
  | 'equipMixtureHumicAcidSeaweedExtractLiquidReport'
  | 'equipMixtureHumicAcidSeaweedExtractPowderReport'
  | 'equipMixtureHumicAcidSeaweedExtractGranulesReport'
  | 'equipMixtureBotanicalSeaweedExtractLiquidReport'
  | 'equipProteinHydrolysate62AnimalLiquidReport'
  | 'equipProteinHydrolysate36AnimalLiquidReport'
  | 'equipProteinHydrolysates25PlantLiquidReport'
  | 'equipVinasseResidueGlutamicAcid18LiquidReport'
  | 'equipProteinHydrolysate169PlantLiquidReport'
  | 'equipBacterialBiomassHydrolysateAminoAcids2LiquidReport'
  | 'equipProteinHydrolysate15PlantGranulesReport'
  | 'equipProteinHydrolysate625AnimalLiquidReport'
  | 'equipProteinHydrolysate10PlantLiquidReport'
  | 'equipProteinHydrolysate5PlantPowderReport'
  | 'equipProteinHydrolysate20PlantLiquidReport'
  | 'equipProteinHydrolysate27PlantPowderReport'
  | 'equipLipoChitooligosaccharidesEColiLiquidReport'
  | 'equipLipaseSaccharomycesCerevisiaePowderReport'
  | 'equipMicrobialCellMethylococcusCapsulatusPowderReport'
  | 'equipMicrobialConsortium107PowderReport'
  | 'equip2BromoIndole3Carboxaldehyde1ppmLiquidReport';

export type LegacyDataType = LegacySeedsDetails | LegacyPesticidesDetails | LegacyFertilizerDetails;

export type MarketingForMSI =
  | NonApPesticidesMarketingOwnProductsFormData
  | PesticideCoMarketingFormData;