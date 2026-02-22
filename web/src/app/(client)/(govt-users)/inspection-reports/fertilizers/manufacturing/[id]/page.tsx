'use client';

import { JSX, useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { Text } from '@/components/ui/typography';
import { findApplicationStatusById, updateApplicationStatusById } from '@/actions/applicationStatus/applicationStatus';
import { ApplicationStatus, StepStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { setCurrentStep, setSubStep } from '@/redux/slices/stepSlice';
import { FertilizerFandA2InspectionReport } from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { GodownInspection } from '../../wholesale/godownInspection';
import ManufacturingInspcectionStepOne from '../step-forms/ManufacturingInspectionStepOne';
import ManufacturingInspectionStepTwo from '../step-forms/ManufacturigInspectionStepTwo';
import { FertilizersInspectionReport } from '@/sharedinterfaces/seeds/seedsTypes';
import { FertilizersManufacturingFLicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import {
    A2ProductDetails,
    FertilizersManufacturingA2LicenseFormData,
} from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import A2BioFertilizers from '../equipment-forms/a2-inspection/A2BioFertilizers';
import A2OrganicFertilizers from '../equipment-forms/a2-inspection/A2OrganicFertilizers';
import A2MicroNutrients from '../equipment-forms/a2-inspection/A2MicroNutrients';
import A2LiquidFertilizers from '../equipment-forms/a2-inspection/A2LiquidFertilizers';
import A2FortifiedFertilizers from '../equipment-forms/a2-inspection/A2FortifiedFertilizers';
import A2PotassiumFertilizers from '../equipment-forms/a2-inspection/A2PotassiumFertilizers';
import A2SulphurFertilizers from '../equipment-forms/a2-inspection/A2SulphurFertilizers';
import A2NonEdibleFertilizers from '../equipment-forms/a2-inspection/A2NonEdibleFertilizers';
import A2NitrogenousFertilizers from '../equipment-forms/a2-inspection/A2NitrogenousFertilizers';
import A2BenficialFertilizers from '../equipment-forms/a2-inspection/A2BenficialFertilizers';
import A2WaterSolubleComplex from '../equipment-forms/a2-inspection/A2WaterSolubleComplex';
import A2WaterSolubleMixture from '../equipment-forms/a2-inspection/A2WaterSolubleMixture';
import FNpkGranulatedMixture from '../equipment-forms/f-inspection/FNpkGranulatedMixture';
import FMicroNutrients from '../equipment-forms/f-inspection/FMicroNutrients';
import A2SSRReport from '../equipment-forms/a2-inspection/A2SSRReport';
import { FertilizersFandA2InspectionReport } from '@/actions/pdf-forms/fertilisers/reports/fertilizersFandA2InspectionReport';
import { FandA2EquipmentInspectionReport } from '@/sharedinterfaces/fertilizers/reports/fAndA2EquipmentInspectionReport';
import { equipmentReports } from '@/actions/pdf-forms/fertilisers/reports/equipmentsReports/equipmentReport';
import { godownReports } from '@/actions/pdf-forms/fertilisers/reports/equipmentsReports/godownReorts';
import { Type } from '@/sharedutilities/enum/type';
import { FertilizersManufacturingLicenseAmendments } from '@/sharedinterfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { FertilizerManufacturingFLicenseRenewalApplication } from '@/sharedinterfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';
import A2HumicAcidFertilizers from '../equipment-forms/a2-inspection/A2HumicAcidFertilizers';
import A2PotassiumHumateFertilizers from '../equipment-forms/a2-inspection/A2PotassiumHumateFertilizers';
import A2HumatesAndFulvatesFertilizers from '../equipment-forms/a2-inspection/A2HumatesAndFulvatesFertilizers';
import A2Humates12Point5PercentFertilizers from '../equipment-forms/a2-inspection/A2Humates12Point5PercentFertilizers';
import A2HumicAcid51PercentFertilizers from '../equipment-forms/a2-inspection/A2HumicAcid51PercentFertilizers';
import A2HumicAcid6PercentLiquidFertilizers from '../equipment-forms/a2-inspection/A2HumicAcid6PercentLiquidFertilizers';
import A2HumicAcid15PercentGranularFertilizers from '../equipment-forms/a2-inspection/A2HumicAcid15PercentGranularFertilizers';
import A2HumicAcidAndFulvicAcidFertilizers from '../equipment-forms/a2-inspection/A2HumicAcidAndFulvicAcidFertilizers';
import A2HumicAcidAndFulvicAcid76Fertilizers from '../equipment-forms/a2-inspection/A2HumicAcidAndFulvicAcid76Fertilizers';
import A2AscophyllumNodosumFertilizers from '../equipment-forms/a2-inspection/A2AscophyllumNodosumFertilizers';
import A2SargassumTenerrimumFertilizers from '../equipment-forms/a2-inspection/A2SargassumTenerrimumFertilizers';
import A2KappaphycusAlvareziFertilizers from '../equipment-forms/a2-inspection/A2KappaphycusAlvareziFertilizers';
import A2SargassumTenerrimumTenFertilizers from '../equipment-forms/a2-inspection/A2SargassumTenerrimum10PercentFertilizers';
import A2AscophyllumNodosum7PercentFertilizers from '../equipment-forms/a2-inspection/A2AscophyllumNodosum7PercentFertilizers';
import A2KappaphycusAlvarezii7Point2Fertilizers from '../equipment-forms/a2-inspection/A2KappaphycusAlvarezii7Point2Fertilizers';
import A2KappaphycusAlvarezii9Point5Fertilizers from '../equipment-forms/a2-inspection/A2KappaphycusAlvarezii9Point5Fertilizers';
import A2KappaphycusAlvareziiAndSargassumSwartziiFertilizers from '../equipment-forms/a2-inspection/A2KappaphycusAlvareziiAndSargassumSwartziFertilizers';
import A2AdhatodaVassicaFertilizers from '../equipment-forms/a2-inspection/A2AdhatodaVassicaFertilizers';
import A2SpirulinaFertilizers from '../equipment-forms/a2-inspection/A2SpirulinaFertilizers';
import A2AdhatodaVasicaExtractFertilizers from '../equipment-forms/a2-inspection/A2AdhatodaVasicaExtractFertilizers';
import A2MixtureHumicAminoVitaminsBioChemicalsFertilizers from '../equipment-forms/a2-inspection/A2MixtureHumicAminoVitaminsBioChemicalsFertilizers';
import A2MixtureSeaweedAndAlgalExtractFertilizers from '../equipment-forms/a2-inspection/A2MixtureSeaweedAndAlgalExtractFertilizers';
import A2MixtureSeaweedHumicFulvicAminoVitaminsFertilizers from '../equipment-forms/a2-inspection/A2MixtureSeaweedHumicFulvicAminoVitaminsFertilizers';
import A2MixtureAntioxidantAndVitaminsFertilizers from '../equipment-forms/a2-inspection/A2MixtureAntioxidantAndVitaminsFertilizers';
import A2MixtureHumicAcidSeaweedExtractFertilizers from '../equipment-forms/a2-inspection/A2MixtureHumicAcidSeaweedExtractFertilizers';
import A2MixtureHumicAcidSeaweedExtractPowderFertilizers from '../equipment-forms/a2-inspection/A2MixtureHumicAcidSeaweedExtractPowderFertilizers';
import A2MixtureHumicAcidSeaweedExtractGranulesFertilizers from '../equipment-forms/a2-inspection/A2MixtureHumicAcidSeaweedExtractGranulesFertilizers';
import A2MixtureBotanicalSeaweedExtractLiquidFertilizers from '../equipment-forms/a2-inspection/A2MixtureBotanicalSeaweedExtractLiquidFertilizers';
import A2ProteinHydrolysate62AnimalLiquidFertilizers from '../equipment-forms/a2-inspection/A2ProteinHydrolysate62AnimalLiquidFertilizers';
import A2ProteinHydrolysate36AnimalLiquidFertilizers from '../equipment-forms/a2-inspection/A2ProteinHydrolysate36AnimalLiquidFertilizers';
import A2ProteinHydrolysates25PlantLiquidFertilizers from '../equipment-forms/a2-inspection/A2ProteinHydrolysates25PlantLiquidFertilizers';
import A2VinasseResidueGlutamicAcid18LiquidFertilizers from '../equipment-forms/a2-inspection/A2VinasseResidueGlutamicAcid18LiquidFertilizers';
import A2ProteinHydrolysate169PlantLiquidFertilizers from '../equipment-forms/a2-inspection/A2ProteinHydrolysate169PlantLiquidFertilizers';
import A2BacterialBiomassHydrolysateAminoAcids2LiquidFertilizers from '../equipment-forms/a2-inspection/A2BacterialBiomassHydrolysateAminoAcidsFertilizers';
import A2ProteinHydrolysate15PlantGranulesFertilizers from '../equipment-forms/a2-inspection/A2ProteinHydrolysate15PlantGranulesFertilizers';
import A2ProteinHydrolysate10PlantLiquidFertilizers from '../equipment-forms/a2-inspection/A2ProteinHydrolysate10PlantLiquidFertilizers';
import A2ProteinHydrolysate5PlantPowderFertilizers from '../equipment-forms/a2-inspection/A2ProteinHydrolysate5PlantPowderFertilizers';
import A2ProteinHydrolysate20PlantLiquidFertilizers from '../equipment-forms/a2-inspection/A2ProteinHydrolysate20PlantLiquidFertilizers';
import A2ProteinHydrolysate27PlantPowderFertilizers from '../equipment-forms/a2-inspection/A2ProteinHydrolysate27PlantPowderFertilizers';
import A2LipoChitooligosaccharidesEColiLiquidFertilizers from '../equipment-forms/a2-inspection/A2LipoChitooligosaccharidesEColiLiquidFertilizers';
import A2LipaseSaccharomycesCerevisiaeFertilizers from '../equipment-forms/a2-inspection/A2LipaseSaccharomycesCerevisiaeFertilizers';
import A2MicrobialCellMethylococcusCapsulatusFertilizers from '../equipment-forms/a2-inspection/A2A2MicrobialCellMethylococcusCapsulatusFertilizers';
import A2MicrobialConsortium107PowderFertilizers from '../equipment-forms/a2-inspection/A2MicrobialConsortium107PowderFertilizers';
import A2BromoIndole3Carboxaldehyde1ppmLiquidFertilizers from '../equipment-forms/a2-inspection/A2BromoIndole3Carboxaldehyde1ppmLiquidFertilizers';
import A2ProteinHydrolysate625AnimalLiquidFertilizers from '../equipment-forms/a2-inspection/A2ProteinHydrolysate625AnimalLiquidFertilizers';
import { ManufacturingA2LicenseRenewalApplication } from '@/sharedinterfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import { findFertilizersGradeById } from '@/actions/fertilizers/products/fertilizersProducts';
import StaffSubmissionModal from '@/components/shared/models/StaffSubmissionModal';

interface SubCategoryScreenProps {
    applicationData: any; // Replace 'any' with a proper type if available
    onNext: (data: Partial<FertilizerFandA2InspectionReport>) => void;
    onPrevious: () => void;
}

export const subCategoryComponentMap: Record<string, React.FC<SubCategoryScreenProps>> = {
    'NPK granulated mixture fertiliser': FNpkGranulatedMixture,
    'AP mixtures of micronutrients': FMicroNutrients,
    '100% Water-soluble Complex Fertilizers': A2WaterSolubleComplex,
    '100% Water Soluble Mixture Fertilizers': A2WaterSolubleMixture,
    'Beneficial Element Fertilizer': A2BenficialFertilizers,
    'Bio Fertilizers': A2BioFertilizers,
    'Straight Phosphorus Fertilizers': A2SSRReport,
    'Fortified Fertilizers': A2FortifiedFertilizers,
    'Liquid Fertilizers': A2LiquidFertilizers,
    'Non Edible De-oiled Cake Fertilizer': A2NonEdibleFertilizers,
    'Organic Fertilizers': A2OrganicFertilizers,
    'Straight Micro-Nutrients': A2MicroNutrients,
    'Straight Nitrogenous Fertilizers': A2NitrogenousFertilizers,
    'Straight Potassium Fertilizers': A2PotassiumFertilizers,
    'Straight Sulphur Fertilizers': A2SulphurFertilizers,
    'Humic Acid 5% (Powder)': A2HumicAcidFertilizers, // starting the 45 reports
    'Potassium Humate 49% (Powder)': A2PotassiumHumateFertilizers,
    'Humates and Fulvates-22% (Liquid)': A2HumatesAndFulvatesFertilizers,
    'Humates (12.5%) Liquid': A2Humates12Point5PercentFertilizers,
    'Humic Acid 51% (Granular)': A2HumicAcid51PercentFertilizers,
    'Humic Acid 6% (Liquid)': A2HumicAcid6PercentLiquidFertilizers,
    'Humic Acid 1.5% (Granules)': A2HumicAcid15PercentGranularFertilizers,
    'Humic acid and Fulvic acid 25.05% (Liquid)': A2HumicAcidAndFulvicAcidFertilizers,
    'Humic acid and Fulvic acid 76% (Powder)': A2HumicAcidAndFulvicAcid76Fertilizers,
    'Ascophyllum nodosum 15% (Liquid)': A2AscophyllumNodosumFertilizers,
    'Sargassum tenerrimum 2% (Granular)': A2SargassumTenerrimumFertilizers,
    'Kappaphycus alvarezii 24% (Liquid)': A2KappaphycusAlvareziFertilizers,
    'Sargassum tenerrimum 10% (Liquid)': A2SargassumTenerrimumTenFertilizers,
    'Ascophyllum nodosum 7% (Liquid)': A2AscophyllumNodosum7PercentFertilizers,
    'Kappaphycus alvarezii 7.2% (Liquid)': A2KappaphycusAlvarezii7Point2Fertilizers,
    'Kappaphycus alvarezii 9.5% (Liquid)': A2KappaphycusAlvarezii9Point5Fertilizers,
    'Kappaphycus alvarezii and Sargassum swartzii in ratio of 1:1 (Liquid)':
        A2KappaphycusAlvareziiAndSargassumSwartziiFertilizers,
    'Adhatoda vassica (Powder)': A2AdhatodaVassicaFertilizers,
    'Spirulina 10% (Liquid)': A2SpirulinaFertilizers,
    'Adhatoda vasica extract 2% (Liquid)': A2AdhatodaVasicaExtractFertilizers,
    'Mixture of Humic Acid, Amino Acid, Vitamins and Bio-Chemicals (Powder)': A2MixtureHumicAminoVitaminsBioChemicalsFertilizers,
    'Mixture of seaweed extract and algal extract (Liquid)': A2MixtureSeaweedAndAlgalExtractFertilizers,
    'Mixture of Seaweed extract; Humic and Fulvic acid, Amino acids and Vitamins (Liquid)':
        A2MixtureSeaweedHumicFulvicAminoVitaminsFertilizers,
    'Mixture of Antioxidant and Vitamins (Powder)': A2MixtureAntioxidantAndVitaminsFertilizers,
    'Mixture of Humic acid and Seaweed extract (Liquid)': A2MixtureHumicAcidSeaweedExtractFertilizers,
    'Mixture of Humic acid and Seaweed extract (Powder)': A2MixtureHumicAcidSeaweedExtractPowderFertilizers,
    'Mixture of Humic acid and Seaweed extract (Granules)': A2MixtureHumicAcidSeaweedExtractGranulesFertilizers,
    'Mixture of Botanical extract and Seaweed extract (Liquid)': A2MixtureBotanicalSeaweedExtractLiquidFertilizers,
    'Protein hydrolysate 62.1% (Animal Source) (Liquid)': A2ProteinHydrolysate62AnimalLiquidFertilizers,
    'Protein Hydrolysates 36.04% (Animal Source) (Liquid)': A2ProteinHydrolysate36AnimalLiquidFertilizers,
    'Protein Hydrolysates 25% (Plant Source) (Liquid)': A2ProteinHydrolysates25PlantLiquidFertilizers,
    'Vinasse residue (Glutamic acid 18%) (Liquid)': A2VinasseResidueGlutamicAcid18LiquidFertilizers,
    'Protein hydrolysate 16.9% (Plant Source) (Liquid)': A2ProteinHydrolysate169PlantLiquidFertilizers,
    'Bacterial biomass hydrolysate (Amino acids 2%) (Liquid)': A2BacterialBiomassHydrolysateAminoAcids2LiquidFertilizers,
    'Protein hydrolysate 1.5 % (Plant Source) (Granules)': A2ProteinHydrolysate15PlantGranulesFertilizers,
    'Protein hydrolysate 62.5 % (Animal Source) (Liquid)': A2ProteinHydrolysate625AnimalLiquidFertilizers,
    'Protein hydrolysate (Amino acids 10 %) (Plant Source) (Liquid)': A2ProteinHydrolysate10PlantLiquidFertilizers,
    'Protein hydrolysate (Amino acids 5 %) (Plant Source) (Powder)': A2ProteinHydrolysate5PlantPowderFertilizers,
    'Protein hydrolysate (Amino acids 20 %) (Plant Source) (Liquid)': A2ProteinHydrolysate20PlantLiquidFertilizers,
    'Protein hydrolysate 27% (Plant Source) (Powder)': A2ProteinHydrolysate27PlantPowderFertilizers,
    'Lipo-chitooligosaccharides from Escherichia coli (Liquid)': A2LipoChitooligosaccharidesEColiLiquidFertilizers,
    'Lipase from Saccharomyces cerevisiae (Powder)': A2LipaseSaccharomycesCerevisiaeFertilizers,
    'Microbial cell (Methylococcus capsulatus): 1 x 109 cfu/g (Powder)': A2MicrobialCellMethylococcusCapsulatusFertilizers,
    'Microbial Consortium 1 x 107 cfu/g': A2MicrobialConsortium107PowderFertilizers,
    '2- Bromo- (l H)- Indole- 3 Carboxaldehyde 1ppm (Liquid)': A2BromoIndole3Carboxaldehyde1ppmLiquidFertilizers,
};

const equipmentReportMap: Record<string, keyof FandA2EquipmentInspectionReport> = {
    'NPK granulated mixture fertiliser': 'equipNPKGranulatedReport',
    'AP mixtures of micronutrients': 'equipMicroNutrientReport',
    '100% Water-soluble Complex Fertilizers': 'equipWaterSoubleRerport',
    '100% Water Soluble Mixture Fertilizers': 'equipWaterMixtureRerport',
    'Beneficial Element Fertilizer': 'equipBeneficialReport',
    'Bio Fertilizers': 'equipBioFertlizersReport',
    'Straight Phosphorus Fertilizers': 'equipSSPReport',
    'Fortified Fertilizers': 'equipFortifiedReport',
    'Liquid Fertilizers': 'equipLiquidReport',
    'Non Edible De-oiled Cake Fertilizer': 'equipNonEdibleReport',
    'Organic Fertilizers': 'equipOrganicFertlizersReport',
    'Straight Micro-Nutrients': 'equipMicroNutrientsStraightReport',
    'Straight Nitrogenous Fertilizers': 'equipNitrogenousReport',
    'Straight Potassium Fertilizers': 'equipPotassiuReport',
    'Straight Sulphur Fertilizers': 'equipSulphurReport',
    'Humic Acid 5% (Powder)': 'equipHumicAcid5PercentPowderReport', // starting 45 reports
    'Potassium Humate 49% (Powder)': 'equipPotassiumHumate49PercentPowderReport',
    'Humates and Fulvates-22% (Liquid)': 'equipHumatesAndFulvates22PercentLiquidReport',
    'Humates (12.5%) Liquid': 'equipHumates12Point5PercentLiquidReport',
    'Humic Acid 51% (Granular)': 'equipHumicAcid51PercentGranularReport',
    'Humic Acid 6% (Liquid)': 'equipHumicAcid6PercentLiquidReport',
    'Humic Acid 1.5% (Granules)': 'equipHumicAcid15PercentGranularReport',
    'Humic acid and Fulvic acid 25.05% (Liquid)': 'equipHumicAcidAndFulvicAcid2505PercentLiquidReport',
    'Humic acid and Fulvic acid 76% (Powder)': 'equipHumicAcidAndFulvicAcid76PercentPowderReport',
    'Ascophyllum nodosum 15% (Liquid)': 'equipAscophyllumNodosum15PercentLiquidReport',
    'Sargassum tenerrimum 2% (Granular)': 'equipSargassumTenerrimum2PercentGranularReport',
    'Kappaphycus alvarezii 24% (Liquid)': 'equipKappaphycusAlvarezii24PercentLiquidReport',
    'Sargassum tenerrimum 10% (Liquid)': 'equipSargassumTenerrimum10PercentLiquidReport',
    'Ascophyllum nodosum 7% (Liquid)': 'equipAscophyllumNodosum7PercentLiquidReport',
    'Kappaphycus alvarezii 7.2% (Liquid)': 'equipKappaphycusAlvarezii7Point2PercentLiquidReport',
    'Kappaphycus alvarezii 9.5% (Liquid)': 'equipKappaphycusAlvarezii9Point5PercentLiquidReport',
    'Kappaphycus alvarezii and Sargassum swartzii in ratio of 1:1 (Liquid)':
        'equipKappaphycusAlvareziiAndSargassumSwartziiLiquidReport',
    'Adhatoda vassica (Powder)': 'equipAdhatodaVassicaPowderReport',
    'Spirulina 10% (Liquid)': 'equipSpirulina10PercentLiquidReport',
    'Adhatoda vasica extract 2% (Liquid)': 'equipAdhatodaVasicaExtract2PercentLiquidReport',
    'Mixture of Humic Acid, Amino Acid, Vitamins and Bio-Chemicals (Powder)':
        'equipMixtureHumicAminoVitaminsBioChemicalsPowderReport',
    'Mixture of seaweed extract and algal extract (Liquid)': 'equipMixtureSeaweedAndAlgalExtractLiquidReport',
    'Mixture of Seaweed extract; Humic and Fulvic acid, Amino acids and Vitamins (Liquid)':
        'equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport',
    'Mixture of Antioxidant and Vitamins (Powder)': 'equipMixtureAntioxidantAndVitaminsPowderReport',
    'Mixture of Humic acid and Seaweed extract (Liquid)': 'equipMixtureHumicAcidSeaweedExtractLiquidReport',
    'Mixture of Humic acid and Seaweed extract (Powder)': 'equipMixtureHumicAcidSeaweedExtractPowderReport',
    'Mixture of Humic acid and Seaweed extract (Granules)': 'equipMixtureHumicAcidSeaweedExtractGranulesReport',
    'Mixture of Botanical extract and Seaweed extract (Liquid)': 'equipMixtureBotanicalSeaweedExtractLiquidReport',
    'Protein hydrolysate 62.1% (Animal Source) (Liquid)': 'equipProteinHydrolysate62AnimalLiquidReport',
    'Protein Hydrolysates 36.04% (Animal Source) (Liquid)': 'equipProteinHydrolysate36AnimalLiquidReport',
    'Protein Hydrolysates 25% (Plant Source) (Liquid)': 'equipProteinHydrolysates25PlantLiquidReport',
    'Vinasse residue (Glutamic acid 18%) (Liquid)': 'equipVinasseResidueGlutamicAcid18LiquidReport',
    'Protein hydrolysate 16.9% (Plant Source) (Liquid)': 'equipProteinHydrolysate169PlantLiquidReport',
    'Bacterial biomass hydrolysate (Amino acids 2%) (Liquid)': 'equipBacterialBiomassHydrolysateAminoAcids2LiquidReport',
    'Protein hydrolysate 1.5 % (Plant Source) (Granules)': 'equipProteinHydrolysate15PlantGranulesReport',
    'Protein hydrolysate 62.5 % (Animal Source) (Liquid)': 'equipProteinHydrolysate625AnimalLiquidReport',
    'Protein hydrolysate (Amino acids 10 %) (Plant Source) (Liquid)': 'equipProteinHydrolysate10PlantLiquidReport',
    'Protein hydrolysate (Amino acids 5 %) (Plant Source) (Powder)': 'equipProteinHydrolysate5PlantPowderReport',
    'Protein hydrolysate (Amino acids 20 %) (Plant Source) (Liquid)': 'equipProteinHydrolysate20PlantLiquidReport',
    'Protein hydrolysate 27% (Plant Source) (Powder)': 'equipProteinHydrolysate27PlantPowderReport',
    'Lipo-chitooligosaccharides from Escherichia coli (Liquid)': 'equipLipoChitooligosaccharidesEColiLiquidReport',
    'Lipase from Saccharomyces cerevisiae (Powder)': 'equipLipaseSaccharomycesCerevisiaePowderReport',
    'Microbial cell (Methylococcus capsulatus): 1 x 109 cfu/g (Powder)': 'equipMicrobialCellMethylococcusCapsulatusPowderReport',
    'Microbial Consortium 1 x 107 cfu/g': 'equipMicrobialConsortium107PowderReport',
    '2- Bromo- (l H)- Indole- 3 Carboxaldehyde 1ppm (Liquid)': 'equip2BromoIndole3Carboxaldehyde1ppmLiquidReport',
};

export default function InspectionForm() {
    const { data: session } = useSession();
    const router = useRouter();
    const { id } = useParams();
    const ID = id as string;
    const [applicationData, setApplicationData] = useState<ApplicationStatus>();
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const accessToken = session?.accessToken ?? '';
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const dispatch = useDispatch();

    const currentStep = useSelector((state: RootState) => state.step.steps[ID] || 1);
    let subStepLength = 0;
    const subStep = useSelector((state: RootState) => state.step.subSteps[ID] || 1);

    useEffect(() => {
        if (id) {
            fetchApplicationData(ID, accessToken);
        }
    }, [id]);

    async function fetchApplicationData(id: string, accessToken: string) {
        try {
            showLoading();
            const response = await findApplicationStatusById(id, accessToken);

            setApplicationData((prevData) => {
                const verificationData = response.verificationData as FertilizerFandA2InspectionReport | undefined;
                if (
                    verificationData &&
                    response.application?.amendmentData &&
                    ((response.application?.amendmentData as FertilizersManufacturingLicenseAmendments)?.firmType?.includes(
                        'Addition of Fertilizers'
                    ) || (response.application?.amendmentData as FertilizersManufacturingLicenseAmendments)?.firmType?.includes(
                        'Addition of Fertilizers (Products)'
                    )) &&
                    !(response.application?.amendmentData as FertilizersManufacturingLicenseAmendments)?.firmType?.includes(
                        'Change in Address of Manufacturing Details'
                    )
                ) {
                    if (
                        verificationData?.godownInspectionDetails &&
                        verificationData?.godownInspectionDetails.length > 0 &&
                        !verificationData?.address
                    ) {
                        dispatch(setCurrentStep({ ID, step: 4 }));
                    } else {
                        dispatch(setCurrentStep({ ID, step: 3 }));
                    }
                } else if (
                    verificationData?.godownInspectionDetails &&
                    verificationData?.godownInspectionDetails.length > 0 &&
                    !verificationData?.address
                ) {
                    dispatch(setCurrentStep({ ID, step: 4 }));
                } else if (
                    prevData &&
                    prevData.verificationData &&
                    !(prevData.verificationData as FertilizerFandA2InspectionReport).godownInspectionDetails &&
                    currentStep === 4
                ) {
                    // Reset step if condition no longer holds
                    dispatch(setCurrentStep({ ID, step: 1 }));
                }
                return response;
            });
            let fLicense: string[];

            if (
                response.verificationData &&
                response.application?.amendmentData &&
                (response.application?.amendmentData as FertilizersManufacturingLicenseAmendments)?.firmType?.includes(
                    'Addition of Fertilizers'
                )
            ) {
                const result = (response.application?.amendmentData as FertilizersManufacturingLicenseAmendments)
                    ?.additionOfFertilizers?.fertilizersType;
                fLicense = result.map((item) => item.name);
            } else {
                const result = (response.application?.formData as FertilizersManufacturingFLicenseFormData)
                    ?.fLicenseSubCategories;
                fLicense = result.map((item) => item.name);
            }

            const a2License = (response.application?.formData as FertilizersManufacturingA2LicenseFormData)
                ?.a2LicenseSubCategories;

            if (fLicense && fLicense.length > 0) {
                subStepLength = fLicense.length;
            } else if (a2License && a2License.length > 0) {
                subStepLength = a2License.length;
            } else {
                subStepLength = 0;
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    const getNextValidStep = (currentStep: number): number => {
        const reportData = applicationData?.verificationData as Partial<FertilizersInspectionReport>;

        if (currentStep === 3 && reportData?.address && !reportData?.godownInspectionDetails) {
            return 5;
        }

        return Math.min(currentStep + 1, 5);
    };

    const handleBack = () => {
        if (currentStep === 1) {
            router.push('/inspection-reports');
            return;
        }

        handlePreviousStep();
    };

    const handlePreviousStep = async () => {
        await fetchApplicationData(ID, accessToken);
        if (currentStep > 1) {
            if (currentStep === 3 && subStep === 1) {
                dispatch(setCurrentStep({ ID, step: currentStep - 1 }));
            } else if (currentStep === 3 && subStep > 1) {
                dispatch(setSubStep({ ID, step: subStep - 1 }));
            } else {
                dispatch(setCurrentStep({ ID, step: currentStep - 1 }));
            }
        }
        let prevStep = currentStep - 1;

        if (currentStep === 5) {
            const reportData = applicationData?.verificationData as Partial<FertilizersInspectionReport>;

            if (!reportData?.godownInspectionDetails) {
                prevStep = 3;
            }
        }

        if (prevStep >= 1) {
            dispatch(setCurrentStep({ ID, step: prevStep }));
        }
    };

    function areAddressesEqual(addr1: Address | undefined, addr2: Address | undefined): boolean {
        if (!addr1 && !addr2) return true;
        if (!addr1 || !addr2) return false;

        const addressKeys: (keyof Address)[] = [
            'doorNo',
            'location',
            'vtc',
            'mmc',
            'subDivision',
            'district',
            'pinCode',
            'coordinates',
        ];

        return addressKeys.every((key) => addr1[key] === addr2[key]);
    }

    const handleNextStep = async (
        data: Partial<FertilizerFandA2InspectionReport>,
        isEsign?: { type: string; sub?: string },
        options?: { isSubStep?: boolean; subStepLength?: number }
    ) => {
        if (!applicationData || !ID) return;
        try {
            showLoading();
            const updatedData: ApplicationStatus = {
                ...applicationData,
                verificationData: {
                    ...applicationData?.verificationData,
                    ...data,

                    saleInspectionDetails: {
                        ...applicationData?.verificationData?.saleInspectionDetails,
                        ...data.saleInspectionDetails,
                    },
                    marketingLicenseNumber: data.marketingLicenseNumber ?? (applicationData?.verificationData as FertilizerFandA2InspectionReport).marketingLicenseNumber,
                    marketingValidity: data.marketingValidity ?? (applicationData?.verificationData as FertilizerFandA2InspectionReport).marketingValidity,
                    manufacturingFirmName: data.manufacturingFirmName ?? (applicationData?.verificationData as FertilizerFandA2InspectionReport).manufacturingFirmName,
                    manufacturingLicenseNumber: data.manufacturingLicenseNumber ?? (applicationData?.verificationData as FertilizerFandA2InspectionReport).manufacturingLicenseNumber,
                    address: {
                        ...(applicationData?.verificationData as FertilizerFandA2InspectionReport)?.address,
                        ...data.address,
                    },
                    equipmentInspectionReport: {
                        ...(applicationData?.verificationData as FertilizerFandA2InspectionReport)?.equipmentInspectionReport,
                        ...data.equipmentInspectionReport,
                    },

                    fertilizerInspectionDocs:
                        data.fertilizerInspectionDocs ??
                        (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.fertilizerInspectionDocs ??
                        [],
                    storageAddress:
                        data.storageAddress ??
                        (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.storageAddress ??
                        [],

                    godownInspectionDetails:
                        data.godownInspectionDetails ??
                        (applicationData?.verificationData as FertilizerFandA2InspectionReport)?.godownInspectionDetails ??
                        undefined,
                } as FertilizerFandA2InspectionReport,
            };
            if (isEsign && isEsign.type === 'manufacturing') {
                const result = await FertilizersFandA2InspectionReport(updatedData, accessToken);
                if (result.response) {
                    setApplicationData(result.response as ApplicationStatus);
                }
                if (result.isSigned === true) {
                    const nextStep = getNextValidStep(currentStep);
                    if (applicationData.application?.applicationForm?.type === Type.NEW) {
                        dispatch(setCurrentStep({ ID, step: nextStep + 1 }));
                    } else {
                        dispatch(setCurrentStep({ ID, step: nextStep }));
                    }
                }
                return;
            } 
            else if (isEsign && isEsign.type === 'equipment' && isEsign.sub) {
                setApplicationData(updatedData);
                const subLen = options?.subStepLength || 0;
                if (options?.isSubStep && subLen > 0) {
                    if (subStepIndex === subLen - 1) {
                        if (
                            applicationData.verificationData &&
                            applicationData.application?.amendmentData &&
                            (
                                applicationData.application?.amendmentData as FertilizersManufacturingLicenseAmendments
                            )?.firmType?.includes('Addition of Fertilizers')
                        ) {
                            await equipmentReports(updatedData, accessToken, equipmentReportMap[isEsign.sub], StepStatus.INSPECTION_COMPLETED);
                            handleOnSign();
                        } else if (
                            (applicationData.verificationData &&
                                (!('godownInspectionDetails' in applicationData.verificationData) ||
                                    !applicationData.verificationData.godownInspectionDetails ||
                                    (applicationData.verificationData as FertilizerFandA2InspectionReport)?.godownInspectionDetails?.length === 0)) ||
                            ((applicationData.verificationData as FertilizerFandA2InspectionReport)?.godownInspectionDetails?.length === 1 &&
                                areAddressesEqual(
                                    (applicationData.verificationData as FertilizerFandA2InspectionReport)?.address,
                                    (applicationData.verificationData as FertilizerFandA2InspectionReport)
                                        ?.godownInspectionDetails?.[0]?.address
                                ))
                        ) {
                            await equipmentReports(updatedData, accessToken, equipmentReportMap[isEsign.sub], StepStatus.INSPECTION_COMPLETED);
                            handleOnSign();
                        } else {
                            await equipmentReports(updatedData, accessToken, equipmentReportMap[isEsign.sub]);
                            const nextStep = getNextValidStep(currentStep);
                            dispatch(setCurrentStep({ ID, step: nextStep }));
                        }
                        setSubStepIndex(prevIndex => prevIndex); // No change needed if last sub-step
                    } else {
                        setSubStepIndex(subStepIndex + 1); // Move to next sub-step
                        await equipmentReports(updatedData, accessToken, equipmentReportMap[isEsign.sub]);
                    }
                } else {
                    const nextStep = getNextValidStep(currentStep);
                    dispatch(setCurrentStep({ ID, step: nextStep }));
                }
                return;
            } 
            else if (isEsign && isEsign.type === 'godown') {
                const godownDetails = (updatedData.verificationData as FertilizerFandA2InspectionReport).godownInspectionDetails;
                if (!updatedData.id || !godownDetails) return;
                const result = await godownReports(updatedData.id, accessToken, godownDetails);
                if (result && result.isSigned === true) {
                    setApplicationData(updatedData);
                    handleOnSign();
                }
                return;
            } else {
                const response = await updateApplicationStatusById(updatedData.id ?? '', updatedData, accessToken);
                setApplicationData(response as ApplicationStatus);
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    };

    const handleClose = () => {
        setIsModalOpen(false);
        router.push('/inspection-reports');
    };

    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'auto' });
        }
    }, [currentStep]);

    const handleOnSign = () => {
        setIsModalOpen(true);
    };

    const [subStepIndex, setSubStepIndex] = useState(0);
    const [subScreens, setSubScreens] = useState<JSX.Element[]>([]);
    const selectedSubcategoriesRef = useRef<string[]>([]);

    useEffect(() => {
        // dispatch(setCurrentStep({ ID, step: 1 }));
        const someAsyncFunction = async () => {
            if (currentStep === 3 && applicationData) {
                let rawSubcategories: string[] = [];

                const fLicense =
                    (applicationData?.application?.formData as FertilizersManufacturingFLicenseFormData)
                        ?.fLicenseSubCategories?.map(s => s.name) || [];
                const a2License =
                    (applicationData?.application?.formData as FertilizersManufacturingA2LicenseFormData)
                        ?.a2LicenseSubCategories?.map(s => s.name) || [];

                const renewalFSubCategories = (
                    applicationData?.application?.renewalData as FertilizerManufacturingFLicenseRenewalApplication
                )?.renewalFormData?.fLicenseSubCategories;

                const renewalA2SubCategories = (applicationData?.application?.renewalData as ManufacturingA2LicenseRenewalApplication)?.renewalFormData?.praposedData?.productDetails

                if (applicationData.application?.applicationForm?.type === Type.RENEWAL && (renewalFSubCategories || renewalA2SubCategories)) {
                    rawSubcategories = renewalFSubCategories ? renewalFSubCategories.map(s => s.name) : renewalA2SubCategories ? renewalA2SubCategories.map(s => s.category) : [];
                } else if (
                    applicationData.verificationData &&
                    applicationData.application?.amendmentData &&
                    (applicationData.application?.amendmentData as FertilizersManufacturingLicenseAmendments)?.firmType?.includes(
                        'Addition of Fertilizers'
                    )
                ) {
                    rawSubcategories = (applicationData.application?.amendmentData as FertilizersManufacturingLicenseAmendments)
                        ?.additionOfFertilizers?.fertilizersType?.map(s => s.name);
                } else if (
                    applicationData.verificationData &&
                    applicationData.application?.amendmentData &&
                    (applicationData.application?.amendmentData as FertilizersManufacturingLicenseAmendments)?.firmType?.includes(
                        'Addition of Fertilizers (Products)'
                    )
                ) {
                    const productDetails = (applicationData.application?.amendmentData as FertilizersManufacturingLicenseAmendments)?.additionOfA2Products?.productDetails;
                    rawSubcategories = productDetails ? productDetails.map(s => s.nameOfProduct) : [];
                } else {
                    rawSubcategories = fLicense.length ? fLicense : a2License;
                }

                const productDetails: A2ProductDetails[] =
                    (applicationData?.application?.formData as FertilizersManufacturingA2LicenseFormData)?.productDetails || [];

                const allChosenGrades: string[] = productDetails.flatMap((item) => item.chooseGrades || []);
                const hasSpecialPhosphate =
                    allChosenGrades.includes('Single Super Phosphate (16% P2O5 Granulated) | AP::16%') ||
                    allChosenGrades.includes('Single Super Phosphate (16% P2O5 Powdered) | AP::16%');

                const biostimulantCategories = [
                    'Humic Acid & Fulvic Acid & their derivatives - Bio Stimulants',
                    'Sea weed extract - Bio Stimulants',
                    'Botanical Extract - Bio Stimulants',
                    'Mixed Formulations of Bio Stimulants',
                    'Protein Hydrolysates & Amino Acids - Bio Stimulants',
                    'Cell free Microbial Products- Bio Stimulants',
                    'Live Microorganisms - Bio Stimulants',
                    'Bio chemicals- Bio Stimulants',
                ];

                console.log('rawSubcategories', rawSubcategories)

                const hasAPMicronutrients = rawSubcategories.some(sub => sub === 'AP mixtures of micronutrients');
                const hasOtherStateMicronutrients = rawSubcategories.some(sub => sub === 'Other State mixtures of micronutrients');
                let validSubcategories: string[] = [];

                // Process all subs in parallel
                await Promise.all(
                    rawSubcategories.map(async (sub) => {
                        if (sub === 'Straight Phosphorous Fertilizers') {
                            if (subCategoryComponentMap[sub] && hasSpecialPhosphate) {
                                validSubcategories.push(sub);
                            }
                        }

                        if (biostimulantCategories.includes(sub)) {
                            let grades: string[] = [];
                            const type = applicationData.application?.applicationForm?.type;

                            if (type === Type.NEW) {
                                grades =
                                    productDetails.find((item) => item.nameOfProduct === sub)?.chooseGrades || [];
                            } else if (type === Type.AMMENDMENT) {
                                const data = (applicationData.application?.amendmentData as FertilizersManufacturingLicenseAmendments)
                                    .additionOfA2Products?.productDetails;
                                grades = data?.find((item) => item.nameOfProduct === sub)?.chooseGrades || [];
                            } else if (type === Type.RENEWAL) {
                                const data = (applicationData.application?.renewalData as ManufacturingA2LicenseRenewalApplication)
                                    .renewalFormData.praposedData?.productDetails;
                                grades = data?.find((item) => item.category === sub)?.gradeAndComposition || [];
                            }

                            const gradeNames: string[] = await Promise.all(
                                grades.map(async (grade) => {
                                    const result = await findFertilizersGradeById(grade);
                                    return result?.name;
                                })
                            ).then((names) => names.filter(Boolean) as string[]);

                            validSubcategories.push(...gradeNames.filter((grade) => subCategoryComponentMap[grade]));
                        } else if (sub !== 'Other State mixtures of micronutrients') {
                            // Exclude 'Other State mixtures of micronutrients' from direct inclusion
                            if (subCategoryComponentMap[sub]) {
                                validSubcategories.push(sub);
                            }
                        }
                    })
                );

                // Add 'AP mixtures of micronutrients' if either or both micronutrient categories are present
                if (hasAPMicronutrients || hasOtherStateMicronutrients) {
                    validSubcategories.push('AP mixtures of micronutrients');
                }

                validSubcategories = Array.from(new Set(validSubcategories));

                console.log(validSubcategories, 'validSubcategories');
                if (validSubcategories.length === 0) {
                    if (
                        areAddressesEqual(
                            (applicationData.verificationData as FertilizerFandA2InspectionReport)?.address,
                            (applicationData.verificationData as FertilizerFandA2InspectionReport)
                                ?.godownInspectionDetails?.[0]?.address
                        ) ||
                        (applicationData.verificationData &&
                            (!('godownInspectionDetails' in applicationData.verificationData) ||
                                (applicationData.verificationData as FertilizerFandA2InspectionReport)
                                    ?.godownInspectionDetails?.length === 0))
                    ) {
                        await FertilizersFandA2InspectionReport(applicationData, accessToken, StepStatus.INSPECTION_COMPLETED);
                        dispatch(setCurrentStep({ ID, step: 1 }));
                        handleOnSign();
                        return;
                    }
                    dispatch(setCurrentStep({ ID, step: 4 }));
                    return;
                }

                selectedSubcategoriesRef.current = validSubcategories;

                const screens = validSubcategories
                    .map((sub) => {
                        const Component = subCategoryComponentMap[sub];
                        if (!Component) return null;
                        return (
                            <Component
                                key={sub}
                                applicationData={applicationData}
                                onNext={(data) =>
                                    handleNextStep(
                                        data,
                                        { type: 'equipment', sub: sub },
                                        {
                                            isSubStep: true,
                                            subStepLength: selectedSubcategoriesRef.current.length,
                                        }
                                    )
                                }
                                onPrevious={() => {
                                    setSubStepIndex((prevIndex) => {
                                        if (prevIndex === 0) {
                                            dispatch(setCurrentStep({ ID, step: currentStep - 1 }));
                                            return prevIndex;
                                        }
                                        return prevIndex - 1;
                                    });
                                }}
                            />
                        );
                    })
                    .filter(Boolean) as JSX.Element[];

                setSubScreens(screens);
            }

            // reset subStepIndex if needed
            // if (
            //     (subStepIndex !== 0 && currentStep === 2) ||
            //     (currentStep === 3 && subStepIndex > selectedSubcategoriesRef.current.length - 1)
            // ) {
            //     setSubStepIndex(0);
            // }
        };

        someAsyncFunction();
    }, [currentStep, applicationData]);

    return (
        <div className="max-w-full">
            <div className="min-h-screen py-24 sm:py-24 px-4 sm:px-6 lg:px-8">
                {currentStep === 1 && (
                    <div className="flex items-center space-x-2 mb-4">
                        <ArrowLeft
                            className="w-5 h-5 sm:w-6 sm:h-6 cursor-pointer text-[#0B5F72] hover:text-[#008F83]"
                            onClick={handleBack}
                        />
                        <Text className="text-sm sm:text-base font-semibold text-[#0B5F72]">Back</Text>
                    </div>
                )}

                <div>
                    {currentStep === 1 && (
                        <ManufacturingInspcectionStepOne
                            onNext={(data) => handleNextStep(data, { type: 'manufacturing' })}
                            applicationData={applicationData || ({} as ApplicationStatus)}
                        />
                    )}

                    {currentStep === 2 && (
                        <ManufacturingInspectionStepTwo
                            onNext={(data) => handleNextStep(data, { type: 'manufacturing' })}
                            applicationData={applicationData || ({} as ApplicationStatus)}
                            onPrevious={handlePreviousStep}
                        />
                    )}

                    {currentStep === 3 && subScreens[subStepIndex]}

                    {currentStep === 4 &&
                        applicationData?.verificationData &&
                        (applicationData.verificationData as FertilizerFandA2InspectionReport).godownInspectionDetails &&
                        Array.isArray(
                            (applicationData.verificationData as FertilizerFandA2InspectionReport).godownInspectionDetails
                        ) && (
                            <GodownInspection
                                onNext={(data) =>
                                    handleNextStep(data as Partial<FertilizerFandA2InspectionReport>, { type: 'godown' })
                                }
                                onPrevious={handleBack}
                                inspectionData={applicationData.verificationData as FertilizerFandA2InspectionReport}
                                applicationData={applicationData || ({} as ApplicationStatus)}
                            />
                        )}

                    {/* <StaffConfirmOptModal
                        isOpen={isModalOpen}
                        onClose={handleClose}
                        mobileNumber={session?.user.phoneNumber}
                        applicationId={ID}
                        accessToken={accessToken}
                        stopRoute={true}
                        onSafeClose={() => setIsModalOpen(false)}
                    /> */}
                    <StaffSubmissionModal
                        isOpen={isModalOpen}
                        onClose={handleClose}
                        applicationId={ID}
                        stopRoute={true}
                    />
                </div>
            </div>
        </div>
    );
}
