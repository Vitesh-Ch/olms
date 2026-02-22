'use server';
import { findApplicationStatusById, updateApplicationStatusById } from '@/actions/applicationStatus/applicationStatus';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { FertilizerFandA2InspectionReport } from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { ApplicationStatus, StepStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { FandA2EquipmentInspectionReport } from '@/sharedinterfaces/fertilizers/reports/fAndA2EquipmentInspectionReport';
import { EquipmentReportKey } from '@/sharedinterfaces/seeds/seedsTypes';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { savePdf } from '@/components/utils/getPdf';
import { SubCategory, Type } from '@/sharedutilities/enum/type';
import { FertilizersManufacturingFLicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { FertilizerManufacturingFLicenseRenewalApplication } from '@/sharedinterfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';
import { getDistrictName, getMandalName, getVillageName } from '@/components/utils/helpers';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { ManufacturingA2LicenseRenewalApplication, ManufacturingA2RenewalFormData } from '@/sharedinterfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import { FertilizersManufacturingLicenseAmendments } from '@/sharedinterfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';

export const equipmentReports = async (applicationStatus: ApplicationStatus, token: string, type: EquipmentReportKey, stepStatus?: StepStatus) => {
    await preAuthorizeStaff(token);
    const existingApplicationStatus = await findApplicationStatusById(applicationStatus.id ?? '', token);
    let data = applicationStatus.verificationData as FertilizerFandA2InspectionReport;
    const equipmentReportData = (existingApplicationStatus?.verificationData as FertilizerFandA2InspectionReport)
        ?.equipmentInspectionReport;
    let firmName;

    const application = JSON.parse(JSON.stringify(applicationStatus.application));

    if (!application?.applicationForm) {
        firmName = undefined;
    } else {
        const { subCategory, type } = application.applicationForm;
        const { formData, renewalData } = application;

        if (subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
            if (type !== Type.RENEWAL) {
                firmName = (formData as FertilizersManufacturingFLicenseFormData)?.firmName || (formData as FertilizersManufacturingFLicenseFormData)?.firmDetails?.firmName || 'Not Avialable';
            } else {
                const renewalFormData = (renewalData as unknown as FertilizerManufacturingFLicenseRenewalApplication)?.renewalFormData;
                if (renewalFormData?.isManufacturer && renewalFormData.praposedData?.manufacturingUnitName) {
                    firmName = renewalFormData.praposedData?.manufacturingUnitName;
                } else if (renewalFormData?.firmName) {
                    firmName = renewalFormData.firmName
                } else {
                    firmName = (formData as FertilizersManufacturingFLicenseFormData)?.firmName;
                }
            }
        } else {
            // Assuming MANUFACTURING_A2_LICENSE
            if (type !== Type.RENEWAL) {
                firmName = (formData as FertilizersManufacturingA2LicenseFormData)?.businessDetails?.nameOfConcern;
            } else {
                firmName = (renewalData as ManufacturingA2LicenseRenewalApplication)?.renewalFormData?.praposedData?.businessDetails?.nameOfConcern;
                if (!firmName) {
                    firmName = (formData as FertilizersManufacturingA2LicenseFormData)?.businessDetails?.nameOfConcern;
                }
            }
        }
    }

    let premisesAddress;
    if (application) {
        const { applicationForm, formData, amendmentData, renewalData } = application;
        const { type, subCategory } = applicationForm;

        if (type === Type.NEW) {
            if (subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
                premisesAddress = (formData as FertilizersManufacturingA2LicenseFormData).addressOfManufacturingUnit;
            } else {
                premisesAddress = (formData as FertilizersManufacturingFLicenseFormData).premisesAddress;
            }
        } else if (type === Type.AMMENDMENT) {
            premisesAddress =
                (amendmentData as FertilizersManufacturingLicenseAmendments)?.changeInAddressOfManufacturingDetails.proposedManufaturingAddress ||
                formData?.premisesAddress || formData.addressOfManufacturingUnit;
        } else if (type === Type.RENEWAL) {
            if (subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
                premisesAddress = (renewalData as ManufacturingA2RenewalFormData)?.praposedData?.addressOfManufacturingUnit || formData?.addressOfManufacturingUnit;
            } else {
                premisesAddress =
                    renewalData?.renewalFormData?.isPremisesAddressChange
                        ? renewalData?.renewalFormData?.praposedData?.premisesAddress
                        : formData?.premisesAddress;
            }
        } else {
            premisesAddress = undefined;
        }
    }

    const report: FandA2EquipmentInspectionReport = equipmentReportData
        ? JSON.parse(JSON.stringify(equipmentReportData))
        : ({} as FandA2EquipmentInspectionReport); // or handle it appropriately

    const equip = report[type];
    if (equip && equip.id && equip.isSigned === true) {
        return { response: null, isSigned: true };
    }
    // Step 1: Fetch the equipment report dynamically
    if (!data.equipmentInspectionReport?.[type]) {
        console.error(`Equipment report for ${type} is not available`);
        return null;
    }

    // Custom labels for reports
    const customLabels: Record<string, string> = {
        equipMicroNutrientReport: 'EQUIPMENT INSPECTION REPORT FOR MICRO NUTRIENT MIXTURE FORMULATIONS',
        equipNPKGranulatedReport: 'EQUIPMENT INSPECTION REPORT FOR NPK GRANULATED MIXTURE FERTILIZERS',
        equipBioFertlizersReport: 'EQUIPMENT INSPECTION REPORT FOR BIO FERTILIZERS',
        equipOrganicFertlizersReport: 'EQUIPMENT INSPECTION REPORT FOR ORGANIC FERTILIZERS',
        equipSSPReport: 'EQUIPMENT INSPECTION REPORT FOR SSP',
        equipMicroNutrientsStraightReport: 'EQUIPMENT INSPECTION REPORT FOR MICRO-NUTRIENTS (STRAIGHT)',
        equipPotassiuReport: 'EQUIPMENT INSPECTION REPORT FOR STRAIGHT POTASSIUM FERTILISERS',
        equipNonEdibleReport: 'EQUIPMENT INSPECTION REPORT FOR NON-EDIBLE DE OILED CAKE FERTILIZERS',
        equipWaterSoubleRerport: 'EQUIPMENT INSPECTION REPORT FOR 100% WATER SOLUBLE COMPLEX',
        equipWaterMixtureRerport: 'EQUIPMENT INSPECTION REPORT FOR 100% WATER SOLUBLE MIXURE FERTILIZERS',
        equipBeneficialReport: 'EQUIPMENT INSPECTION REPORT FOR BENEFICIAL ELEMENTS',
        equipNitrogenousReport: 'EQUIPMENT INSPECTION REPORT FOR STRAIGHT NITROGENOUS FERTILIZERS',
        equipSulphurReport: 'EQUIPMENT INSPECTION REPORT FOR STARIGHT SULPHUR FERTILIZERS',
        equipFortifiedReport: 'EQUIPMENT INSPECTION REPORT FOR FORTIFIED FERTILIZERS',
        equipLiquidReport: 'EQUIPMENT INSPECTION REPORT FOR LIQUID FERTILIZERS',
        equipHumicAcid5PercentPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humic Acid - 5% (Powder)',
        equipPotassiumHumate49PercentPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Potassium Humate - 49% (Powder)',
        equipHumatesAndFulvates22PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humates and Fulvates - 22% (Liquid)',
        equipHumates12Point5PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humates - 12.5% (Liquid)',
        equipHumicAcid51PercentGranularReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humic Acid - 51% (Granular)',
        equipHumicAcid6PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humic Acid - 6% (Liquid)',
        equipHumicAcid15PercentGranularReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humic Acid - 1.5% (Granules)',
        equipHumicAcidAndFulvicAcid2505PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humic Acid and Fulvic Acid – 25.05% (Liquid)',
        equipHumicAcidAndFulvicAcid76PercentPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humic Acid and Fulvic Acid – 76% (Powder)',
        equipAscophyllumNodosum15PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Ascophyllum nodosum – 15% (Liquid)',
        equipSargassumTenerrimum2PercentGranularReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Sargassum tenerrimum – 2% (Granular)',
        equipKappaphycusAlvarezii24PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Kappaphycus alvarezii – 24% (liquid)',
        equipSargassumTenerrimum10PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Sargassum tenerrimum – 10% (Liquid)',
        equipAscophyllumNodosum7PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Ascophyllum nodosum – 7% (Liquid)',
        equipKappaphycusAlvarezii7Point2PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Kappaphycus alvarezii – 7.2% (Liquid)',
        equipKappaphycusAlvarezii9Point5PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Kappaphycus alvarezii – 9.5% (Liquid)',
        equipKappaphycusAlvareziiAndSargassumSwartziiLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Kappaphycus alvarezii and Sargassum swartzii in ratio of 1:1 (Liquid)',
        equipAdhatodaVassicaPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Adhatoda vassica (Powder)',
        equipSpirulina10PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Spirulina 10% (Liquid)',
        equipAdhatodaVasicaExtract2PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Adhatoda vasica extract 2% (Liquid)',
        equipMixtureHumicAminoVitaminsBioChemicalsPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Humic Acid, Amino Acid, Vitamins and Bio-Chemicals (Powder)',
        equipMixtureSeaweedAndAlgalExtractLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of seaweed extract and algal extract (Liquid)',
        equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Seaweed extract: Humic and Fulvic acid, Amino acids and Vitamins (Liquid)',
        equipMixtureAntioxidantAndVitaminsPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Antioxidant and Vitamins (Powder)',
        equipMixtureHumicAcidSeaweedExtractLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Humic acid and Seaweed extract (Liquid)',
        equipMixtureHumicAcidSeaweedExtractPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Humic acid and Seaweed extract (Powder)',
        equipMixtureHumicAcidSeaweedExtractGranulesReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Humic acid and Seaweed extract (Granules)',
        equipMixtureBotanicalSeaweedExtractLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Botanical extract and Seaweed extract (Liquid)',
        equipProteinHydrolysate62AnimalLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate 62.1% (Animal Source) (Liquid)',
        equipProteinHydrolysate36AnimalLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein Hydrolysates 36.04% (Animal Source) (Liquid)',
        equipProteinHydrolysates25PlantLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein Hydrolysates 25% (Plant Source) (Liquid)',
        equipVinasseResidueGlutamicAcid18LiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Vinasse residue (Glutamic acid 18%) (Liquid)',
        equipProteinHydrolysate169PlantLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate 16.9% (Plant Source) (Liquid)',
        equipBacterialBiomassHydrolysateAminoAcids2LiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Bacterial biomass hydrolysate (Amino acids 2%) (Liquid)',
        equipProteinHydrolysate15PlantGranulesReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate 1.5% (Plant Source) (Granules)',
        equipProteinHydrolysate625AnimalLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate 62.5% (Animal Source) (Liquid)',
        equipProteinHydrolysate10PlantLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate (Amino acids 10%) (Plant Source) (Liquid)',
        equipProteinHydrolysate5PlantPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate (Amino acids 5%) (Plant Source) (Powder)',
        equipProteinHydrolysate20PlantLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate (Amino acids 20%) (Plant Source) (Liquid)',
        equipProteinHydrolysate27PlantPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate 27% (Plant Source) (Powder)',
        equipLipoChitooligosaccharidesEColiLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Lipo-chitooligosaccharides from Escherichia coli (Liquid)',
        equipLipaseSaccharomycesCerevisiaePowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Lipase from Saccharomyces cerevisiae (Powder)',
        equipMicrobialCellMethylococcusCapsulatusPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Microbial cell (Methylococcus capsulatus): 1 x 10⁹ cfu/g (Powder)',
        equipMicrobialConsortium107PowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Microbial Consortium 1 x 10⁷ cfu/g',
        equip2BromoIndole3Carboxaldehyde1ppmLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: 2-Bromo-(1H)-Indole-3 Carboxaldehyde 1ppm (Liquid)',
    };

    // Equipment labels for each report type
    const equipsLabels: Record<string, Record<string, string>> = {
        equipSulphurReport: {
            analyticalBalance: 'Analytical Balance',
            phMeter: 'PH Meter',
            sieveShaker: 'Sieve shaker',
            oven: 'Oven',
            muffleFurnace: 'Muffle Furnace',
            vacuumPump: 'Vacuum Pump',
            hotPlates: 'Hot Plates',
            deionizer: 'Deionizer',
            sampleGrinder: 'Sample Grinder',
            magneticStirrer: 'Magnetic Stirrer',
        },
        equipWaterMixtureRerport: {
            analyticalBalance: 'Analytical Balance',
            chemicalBalance: 'Chemical Balance',
            oven: 'Oven',
            muffleFurncace: 'Muffle Furnace',
            hotPlates: 'Hot Plates',
            vacuumPump: 'Vacuum Pump',
            heatingMentle: 'Heating Mantle',
            sampleGrinder: 'Sample Grinder',
            distillationUnit: 'Kjeldahl Digestion and Distillation Unit',
            cumDistillation: 'Water Bath-cum-Shaker',
            deionizer: 'Deionizer',
            distillationPlant: 'Water Distillation Plant',
            refrigerator: 'Refrigerator',
            routineEquipments: 'Other Routine Equipments',
        },
        equipWaterSoubleRerport: {
            analyticalBalance: 'Analytical Balance',
            chemicalBalance: 'Chemical Balance',
            oven: 'Oven',
            muffleFurncace: 'Muffle Furnace',
            hotPlates: 'Hot Plates',
            vacuumPump: 'Vacuum Pump',
            heatingMentle: 'Heating Mantle',
            sampleGrinder: 'Sample Grinder',
            distillationUnit: 'Kjeldahl Digestion and Distillation Unit',
            cumDistillation: 'Water Bath-cum-Shaker',
            deionizer: 'Deionizer',
            distillationPlant: 'Water Distillation Plant',
            refrigerator: 'Refrigerator',
            routineEquipments: 'Other Routine Equipments',
        },
        equipPotassiuReport: {
            analyticalBalance: 'Analytical Balance',
            chemicalBalance: 'Chemical Balance',
            oven: 'Oven',
            muffleFurncace: 'Muffle Furnace',
            hotPlates: 'Hot Plates',
            vacuumPump: 'Vacuum Pump',
            heatingMentle: 'Heating Mantle',
            sampleGrinder: 'Sample Grinder',
            distillationUnit: 'Kjeldahl Digestion and Distillation Unit',
            cumDistillation: 'Water Bath-cum-Shaker',
            deionizer: 'Deionizer',
            distillationPlant: 'Water Distillation Plant',
            refrigerator: 'Refrigerator',
            routineEquipments: 'Other Routine Equipments',
        },
        equipOrganicFertlizersReport: {
            hotAirOven: 'Hot air oven',
            rotaryShaker: 'Rotary Shaker',
            vacuumFiltration: 'Vacuum filtration device',
            vacuumPump: 'Vacuum Pump',
            phMeter: 'pH Meter',
            weighingBalance: 'Weighing Balance',
            conductivityMeter: 'Conductivity meter',
            flamePhotometer: 'Flame photometer',
            spectrophotometer: 'Spectrophotometer',
            muffleFurnace: 'Muffle Furnace',
            atomicAbsorption: 'Atomic Absorption Spectrophotometer',
            digestionUnit: 'Kjeldahl Digestion unit',
            distillationAssembly: 'Kjeldahl distillation assembly',
        },
        equipSSPReport: {
            analyticalBalance: 'Analytical Balance',
            phMeter: 'pH Meter',
            sieveShaker: 'Sieve shaker',
            oven: 'Oven',
            muffleFurnace: 'Muffle Furnace',
            vacuumPump: 'Vacuum Pump',
            hotPlates: 'Hot Plates',
            deionizer: 'Deionizer',
            sampleGrinder: 'Sample Grinder',
            magneticStirrer: 'Magnetic Stirrer',
        },
        equipMicroNutrientReport: {
            atomicAbsorption: 'Atomic Absorption Spectrophotometer',
            spectrophotometer: 'Spectrophotometer',
            phMeter: 'pH Meter',
            analyticalBalance: 'Electronic Analytical balance',
            deionizer: 'Deionizer',
            waterPlant: 'Water Distillation Plant',
            routineEquipment: 'Other Routine Equipment',
        },
        equipNPKGranulatedReport: {
            analyticalBalance: 'Analytical Balance',
            chemicalBalance: 'Chemical Balance',
            oven: 'Oven',
            muffleFurnace: 'Muffle Furnace',
            hotPlates: 'Hot Plates',
            vacuumPump: 'Vacuum Pump',
            heatingMantle: 'Heating Mantle',
            sampleGrinder: 'Sample Grinder',
            distillationUnit: 'Kjeldahl Digestion and Distillation Unit',
            cumShaker: 'Water Bath-cum-Shaker',
            deionizer: 'Deionizer',
            distillationPlant: 'Water Distillation Plant',
            refrigerator: 'Refrigerator',
            routineEquipment: 'Other Routine Equipments',
        },
        equipBioFertlizersReport: {
            hotAirOven: 'Hot air oven (up to 250°C)',
            autoClave: 'Vertical autoclave',
            bodIncubator: 'BOD Incubator',
            phMeter: 'pH meter',
            laminarAirflow: 'Laminar airflow',
            incubatorShaker: 'Reciprocal/orbital incubator shaker',
            countingDevice: 'Colony counter or mechanical counting device',
            waterBath: 'Serological water bath',
            electronicBlance: 'Electronic balance',
            distillationUnit: 'Water distillation unit',
            digestionUnit: 'Kjeldahl Digestion unit',
            distillationAssembly: 'Kjeldahl distillation assembly',
            standardIsSieve: 'Standard IS sieve',
            spectrophotometer: 'Spectrophotometer',
            microScope: 'Binocular research micro scope',
            falmePhotometer: 'Flame photometer',
            rotaryShaker: 'Rotary shaker',
            vacuumDevice: 'Vacuum filtration device',
            vacuumPump: 'Vacuum pump',
            earthenPost: 'Earthen pots',
            cabinetForSamples: 'Cooling storage cabinet for samples',
            vacuumDryer: 'Rotary vacuum dryer',
        },
        equipBeneficialReport: {
            spectrophotometer: 'Spectrophotometer',
            phMeter: 'pH Meter',
            analyticalBalance: 'Electronic Analytical balance',
            distillationPlant: 'Water Distillation Plant',
            deionizer: 'Deionizer',
            otherRoutine: 'Other Routine Equipments',
        },
        equipFortifiedReport: {
            atomicAbsorption: 'Atomic Absorption Spectrophotometer',
            spectrophotometer: 'Spectrophotometer',
            phMeter: 'pH Meter',
            analyticalBalance: 'Electronic Analytical balance',
            deionizer: 'Deionizer',
            distillationPlant: 'Water Distillation Plant',
            sieveShaker: 'Sieve shaker',
            routineEquipment: 'Other Routine Equipment',
        },
        equipLiquidReport: {
            atomicAbsorption: 'Atomic Absorption Spectrophotometer',
            spectrophotometer: 'Spectrophotometer',
            phMeter: 'pH Meter',
            analyticalBalance: 'Electronic Analytical balance',
            deionizer: 'Deionizer',
            distillationPlant: 'Water Distillation Plant',
            sieveShaker: 'Sieve shaker',
            routineEquipment: 'Other Routine Equipment',
        },
        equipMicroNutrientsStraightReport: {
            spectrophotometer: 'Spectrophotometer',
            phMeter: 'pH Meter',
            analyticalBalance: 'Electronic Analytical balance',
            deionizer: 'Deionizer',
            distillationPlant: 'Water Distillation Plant',
            routineEquipment: 'Other routine equipments',
        },
        equipNitrogenousReport: {
            analyticalBalance: 'Analytical Balance',
            chemicalBalance: 'Chemical Balance',
            oven: 'Oven',
            muffleFurncace: 'Muffle Furnace',
            hotPlates: 'Hot Plates',
            vacuumPump: 'Vacuum Pump',
            heatingMentle: 'Heating Mantle',
            sampleGrinder: 'Sample Grinder',
            distillationUnit: 'Kjeldahl Digestion and Distillation Unit',
            cumDistillation: 'Water Bath-cum-Shaker',
            deionizer: 'Deionizer',
            distillationPlant: 'Water Distillation Plant',
            refrigerator: 'Refrigerator',
            routineEquipments: 'Other Routine Equipments',
        },
        equipNonEdibleReport: {
            hotAirOven: 'Hot air oven (up to 250°C)',
            rotaryShaker: 'Rotary shaker',
            vacuumFiltration: 'Vacuum filtration device',
            vacuumPump: 'Vacuum Pump',
            phMeter: 'pH Meter',
            weighingBalance: 'Electronic weighing balance',
            conductivityMeter: 'Conductivity meter',
            flamePhotometer: 'Flame photometer',
            spectrophotometer: 'Spectrophotometer',
            muffleFurnace: 'Muffle Furnace',
        },
        equipHumicAcid5PercentPowderReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            dryingOven: 'Drying Oven',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            rotaryEvaporator: 'Rotary Evaporator',
            spectrophotometer: 'Spectrophotometer',
            peristalticPump: 'Peristaltic Pump',
            muffleFurnace: 'Muffle Furnace',
            rotatingShakingMixer: 'Rotating Shaking Mixer',
            dessicator: 'Dessicator',
        },
        equipPotassiumHumate49PercentPowderReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            analyticalBalance: 'Analytical Balance',
            dryingOven: 'Drying Oven',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            rotaryEvaporator: 'Rotary Evaporator',
            spectrophotometer: 'Spectrophotometer',
            peristalticPump: 'Peristaltic Pump',
            muffleFurnace: 'Muffle Furnace',
            rotatingShakingMixer: 'Rotating Shaking Mixer',
            dessicator: 'Dessicator',
        },
        equipHumatesAndFulvates22PercentLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            dryingOven: 'Drying Oven',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            rotaryEvaporator: 'Rotary Evaporator',
            spectrophotometer: 'Spectrophotometer',
            peristalticPump: 'Peristaltic Pump',
            muffleFurnace: 'Muffle Furnace',
            rotatingShakingMixer: 'Rotating Shaking Mixer',
            dessicator: 'Dessicator',
        },
        equipHumates12Point5PercentLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            dryingOven: 'Drying Oven',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            rotaryEvaporator: 'Rotary Evaporator',
            spectrophotometer: 'Spectrophotometer',
            peristalticPump: 'Peristaltic Pump',
            muffleFurnace: 'Muffle Furnace',
            rotatingShakingMixer: 'Rotating Shaking Mixer',
            dessicator: 'Dessicator',
        },
        equipHumicAcid51PercentGranularReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            weighingBalance: 'Weighing Balance',
            hotAirOven: 'Hot air oven',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            rotaryEvaporator: 'Rotary evaporator',
            spectrophotometer: 'Spectrophotometer',
            peristalticPump: 'Peristaltic pump',
            muffleFurnace: 'Muffle Furnace',
            rotatingShakingMixer: 'Rotating Shaking mixer',
            dessicator: 'Dessicator',
        },
        equipHumicAcid6PercentLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporator: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrer: 'Magnetic Stirrer with temperature control',
            waterBath: 'Constant temperature water bath',
            whatmanGrade934AHRTUGlassMicrofiberFilters: 'Whatman grade 934-AH rtu glass microfiber filters',
            dryingOven: 'Drying oven',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            spectrophotometer: 'Spectrophotometer',
            peristalticPump: 'Peristaltic pump',
            muffleFurnace: 'Muffle Furnace',
            rotatingShakingMixer: 'Rotating Shaking mixer',
            dessicator: 'Dessicator',
        },
        equipHumicAcid15PercentGranularReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            weighingBalance: 'Weighing Balance',
            hotAirOven: 'Hot air oven',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            rotaryEvaporator: 'Rotary evaporator',
            spectrophotometer: 'Spectrophotometer',
            peristalticPump: 'Peristaltic pump',
            muffleFurnace: 'Muffle Furnace',
            rotatingShakingMixer: 'Rotating Shaking mixer',
            dessicator: 'Dessicator',
        },
        equipHumicAcidAndFulvicAcid2505PercentLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            hotAirOven: 'Hot air oven',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporator: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrer: 'Magnetic stirrer with temperature control',
            waterBath: 'Constant temperature water bath',
            whatmanGrade934AHRTUGlassMicrofiberFilters: 'Whatman grade 934-AH rtu glass microfiber filters',
            muffleFurnace: 'Muffle Furnace',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            spectrophotometer: 'Spectrophotometer',
            peristalticPump: 'Peristaltic pump',
            rotatingShakingMixer: 'Rotating Shaking mixer',
            dessicator: 'Dessicator',
        },
        equipHumicAcidAndFulvicAcid76PercentPowderReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            hotAirOven: 'Hot air oven',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporator: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrer: 'Magnetic stirrer with temperature control',
            waterBath: 'Constant temperature water bath',
            whatmanGrade934AHRTUGlassMicrofiberFilters: 'Whatman grade 934-AH rtu glass microfiber filters',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            spectrophotometer: 'Spectrophotometer',
            peristalticPump: 'Peristaltic pump',
            muffleFurnace: 'Muffle Furnace',
            dessicator: 'Dessicator',
        },
        equipAscophyllumNodosum15PercentLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            muffleFurnace: 'Muffle Furnace',
            hplcridSystem: 'HPLC-RID System',
            analyticalBalance: 'Analytical Balance',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            syringeFilter045: '0.45 µ syringe filter',
            refractiveIndexMeter: 'Detector: Refractive index detector',
            onlineVaccuumDegasser: 'Online vacuum degasser',
            quarternaryPump: 'Quaternary pump',
            vortexMixer: 'Vortex Mixer',
            sonicator: 'Sonicator',
        },
        equipSargassumTenerrimum2PercentGranularReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            hotAirOven: 'Hot air oven',
            hplcridSystem: 'HPLC-RID System',
            analyticalBalance: 'Analytical Balance',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            syringeFilter045: '0.45 µ syringe  filter',
        },
        equipKappaphycusAlvarezii24PercentLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            analyticalBalance: 'Analytical Balance',
            fumeHood: 'Fume hood',
            spectrophotometer: 'Spectrophotometer',
        },
        equipSargassumTenerrimum10PercentLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            muffleFurnace: 'Muffle Furnace',
            hplcRIDSystem: 'HPLC-RID System',
            analyticalBalance: 'Analytical Balance',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            syringeFilter045: '0.45 µ syringe filter',
        },
        equipAscophyllumNodosum7PercentLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            muffleFurnace: 'Muffle Furnace',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            analyticalBalance: 'Analytical Balance',
            vortexMixer: 'Vortex Mixer',
            hplcRIDSystem: 'HPLC-RID System',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            syringeFilter045: '0.45 µ syringe filter',
        },
        equipKappaphycusAlvarezii7Point2PercentLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTempControl: 'Magnetic stirrer with temperature control',
            constantTempWaterBath: 'Constant temperature water bath',
            whatman934AHFilter: 'Whatman grade 934-AH rtu glass microfiber filters',
            muffleFurnace: 'Muffle Furnace',
            vortexMixer: 'Vortex Mixer',
            spectrophotometer: 'Spectrophotometer',
        },
        equipKappaphycusAlvarezii9Point5PercentLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTempControl: 'Magnetic stirrer with temperature control',
            constantTempWaterBath: 'Constant temperature water bath',
            whatman934AHFilter: 'Whatman grade 934-AH rtu glass microfiber filters',
            muffleFurnace: 'Muffle Furnace',
            vortexMixer: 'Vortex Mixer',
            spectrophotometer: 'Spectrophotometer',
        },
        equipKappaphycusAlvareziiAndSargassumSwartziiLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTempControl: 'Magnetic stirrer with temperature control',
            constantTempWaterBath: 'Constant temperature water bath',
            whatman934AHFilter: 'Whatman grade 934-AH rtu glass microfiber filters',
            muffleFurnace: 'Muffle Furnace',
            vortexMixer: 'Vortex Mixer',
            hplcRIDSystem: 'HPLC-RID System',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            syringeFilter045: '0.45 µ syringe filter',
        },
        equipAdhatodaVassicaPowderReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            hplc: 'HPLC',
            uvDetector: 'UV detector',
            microBalance: 'Micro balance',
            analyticalBalance: 'Analytical Balance',
            sonicator: 'Sonicator',
        },
        equipSpirulina10PercentLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTempControl: 'Magnetic stirrer with temperature control',
            constantTempWaterBath: 'Constant temperature water bath',
            whatman934AHFilter: 'Whatman grade 934-AH rtu glass microfiber filters',
            waterBath: 'Water Bath',
            spectrophotometer: 'Spectrophotometer',
            automaticPipetters: 'Automatic Pipetters',
            timer: 'Timer',
        },
        equipAdhatodaVasicaExtract2PercentLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTempControl: 'Magnetic stirrer with temperature control',
            constantTempWaterBath: 'Constant temperature water bath',
            whatman934AHFilter: 'Whatman grade 934-AH rtu glass microfiber filters',
            hplc: 'HPLC',
            uvDetector: 'UV detector',
            microBalance: 'Micro balance',
            sonicator: 'Sonicator',
        },
        equipMixtureHumicAminoVitaminsBioChemicalsPowderReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            muffleFurnace: 'Muffle Furnace',
            analyticalBalance: 'Analytical Balance',
            dryingOven: 'Drying oven',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            rotaryEvaporator: 'Rotary evaporator',
            spectrophotometer: 'Spectrophotometer',
            peristalticPump: 'Peristaltic pump',
            rotatingShakingMixer: 'Rotating Shaking mixer',
            dessicator: 'Dessicator',
            uhplcSystemWithFLD: 'UHPLC system with FLD',
            adjustableMicropipettes: 'Adjustable micropipettes (10, 20, 200 and 1000 µl) and tips',
            vortexMixer: 'Vortex Mixer',
            heatingBlock: 'Heating Block',
            laboratoryOven: 'Laboratory Oven',
            hplcWithAminoColumn: 'HPLC with column: Amino (250 mm x 4.6 mm); 5µ (particle size)',
            elsdDetector: 'ELSD - Evoporative light scattering detector',
            syringeFilter022: '0.22 µ syringe filter',
            uvDetector: 'UV detector',
        },
        equipMixtureSeaweedAndAlgalExtractLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTempControl: 'Magnetic stirrer with temperature control',
            constantTempWaterBath: 'Constant temperature water bath',
            whatman934AHFilter: 'Whatman grade 934-AH rtu glass microfiber filters',
            muffleFurnace: 'Muffle Furnace',
            vortexMixer: 'Vortex Mixer',
            hplcRIDSystem: 'HPLC-RID System',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            syringeFilter045: '0.45 µ syringe filter',
            waterBathOrDryBlockThermostat: 'Water bath or dry block thermostat',
            spectrophotometer: 'Spectrophotometer',
            centrifuge: 'Centrifuge',
        },
        equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTempControl: 'Magnetic stirrer with temperature control',
            constantTempWaterBath: 'Constant temperature water bath',
            whatman934AHFilter: 'Whatman grade 934-AH rtu glass microfiber filters',
            rotaryEvaporatorOrHotAirOvenOrHotPlate2: 'Rotary evaporator or hot air oven or hot plate',
            vortexMixer: 'Vortex Mixer',
            hplcRIDSystem: 'HPLC-RID System',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            syringeFilter045: '0.45 µ syringe filter',
            dryingOven: 'Drying oven',
            spectrophotometer: 'Spectrophotometer',
            peristalticPump: 'Peristaltic pump',
            muffleFurnace: 'Muffle Furnace',
            rotatingShakingMixer: 'Rotating Shaking mixer',
            dessicator: 'Dessicator',
            uhplcSystemWithFLD: 'UHPLC system with FLD',
            chromatographyColumnC18_3_9x150_4u: 'Chromatography column: C18 (3.9 mm x 150 mm); 4µ (particle size)',
            adjustableMicropipettes: 'Adjustable micropipettes (10, 20, 200 and 1000 µl) and tips',
            heatingBlock: 'Heating Block',
            chromatographyColumnC18_250x4_6mm_5u: 'Chromatography column: C18, (250 mm x 4.6 mm); 5µ (particle size)',
            uvDetector: 'UV detector',
            syringeFilter022: '0.22 µ syringe filter',
        },
        equipMixtureAntioxidantAndVitaminsPowderReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            hotAirOven: 'Hot air oven',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTempControl: 'Magnetic stirrer with temperature control',
            constantTempWaterBath: 'Constant temperature water bath',
            whatman934AHFilter: 'Whatman grade 934-AH rtu glass microfiber filters',
            muffleFurnace: 'Muffle Furnace',
            chromatographyColumnC18_250x4_6mm_5u: 'Chromatography column: C18, (250 mm x 4.6 mm); 5µ (particle size)',
            uvDetector: 'UV detector',
            syringeFilter022: '0.22 µ syringe filter',
            reversePhaseLC18Column: 'Reverse phase LC-18 column (250 mm x 4.6 mm); 5µ (particle size)',
            sonicator: 'Sonicator',
            vacuumFiltrationAssembly: 'Vacuum filtration assembly',
            micropipettes: 'Micropipettes',
        },
        equipMixtureHumicAcidSeaweedExtractLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTempControl: 'Magnetic stirrer with temperature control',
            constantTempWaterBath: 'Constant temperature water bath',
            whatman934AHFilter: 'Whatman grade 934-AH rtu glass microfiber filters',
            muffleFurnace: 'Muffle Furnace',
            vortexMixer: 'Vortex Mixer',
            hplcRIDSystem: 'HPLC-RID System',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            syringeFilter045: '0.45 µ syringe filter',
            dryingOven: 'Drying oven',
            spectrophotometer: 'Spectrophotometer',
            peristalticPump: 'Peristaltic pump',
            rotatingShakingMixer: 'Rotating Shaking mixer',
            dessicator: 'Dessicator',
            spectrophotometer2: 'Spectrophotometer',
        },
        equipMixtureHumicAcidSeaweedExtractPowderReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            hotAirOven: 'Hot air oven',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTempControl: 'Magnetic stirrer with temperature control',
            constantTempWaterBath: 'Constant temperature water bath',
            whatman934AHFilter: 'Whatman grade 934-AH rtu glass microfiber filters',
            muffleFurnace: 'Muffle Furnace',
            hplcRIDSystem: 'HPLC-RID System',
            analyticalBalance2: 'Analytical Balance',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            syringeFilter045: '0.45 µ syringe filter',
            spectrophotometer: 'Spectrophotometer',
            peristalticPump: 'Peristaltic pump',
            rotatingShakingMixer: 'Rotating Shaking mixer',
            dessicator: 'Dessicator',
        },
        equipMixtureHumicAcidSeaweedExtractGranulesReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            analyticalBalance: 'Analytical Balance',
            hotAirOven: 'Hot air oven',
            muffleFurnace: 'Muffle Furnace',
            hplcRIDSystem: 'HPLC-RID System',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            syringeFilter045: '0.45 µ syringe filter',
            highSpeedCentrifuge2: 'High Speed Centrifuge',
            rotaryEvaporator: 'Rotary evaporator',
            spectrophotometer: 'Spectrophotometer',
            peristalticPump: 'Peristaltic pump',
            rotatingShakingMixer: 'Rotating Shaking mixer',
            dessicator: 'Dessicator',
            waterBathOrDryBlockThermostat: 'Water bath or dry block thermostat',
            centrifuge: 'Centrifuge',
        },
        equipMixtureBotanicalSeaweedExtractLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            muffleFurnace: 'Muffle Furnace',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTempControl: 'Magnetic stirrer with temperature control',
            constantTempWaterBath: 'Constant temperature water bath',
            whatman934AHFilter: 'Whatman grade 934-AH rtu glass microfiber filters',
            vortexMixer: 'Vortex Mixer',
            hplcRIDSystem: 'HPLC-RID System',
            highSpeedCentrifuge: 'High Speed Centrifuge',
            syringeFilter045: '0.45 µ syringe filter',
            spectrophotometer: 'Spectrophotometer',
        },
        equipProteinHydrolysate62AnimalLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            muffleFurnace: 'Muffle Furnace',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTempControl: 'Magnetic stirrer with temperature control',
            constantTempWaterBath: 'Constant temperature water bath',
            whatman934AHFilter: 'Whatman grade 934-AH rtu glass microfiber filters',
            vortexMixer: 'Vortex Mixer',
            hplcRIDSystem: 'HPLC-RID System',
        },
        equipProteinHydrolysate36AnimalLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTempControl: 'Magnetic stirrer with temperature control',
            constantTempWaterBath: 'Constant temperature water bath',
            whatman934AHFilter: 'Whatman grade 934-AH rtu glass microfiber filters',
            muffleFurnace: 'Muffle Furnace',
            spectrophotometer: 'Spectrophotometer',
            centrifuge: 'Centrifuge',
        },
        equipProteinHydrolysates25PlantLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTempControl: 'Magnetic stirrer with temperature control',
            whatman934AHFilter: 'Whatman grade 934-AH rtu glass microfiber filters',
            muffleFurnace: 'Muffle Furnace',
            waterBathOrDryBlockThermostat: 'Water bath or dry block thermostat',
            spectrophotometer: 'Spectrophotometer',
            centrifuge: 'Centrifuge',
        },
        equipVinasseResidueGlutamicAcid18LiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTempControl: 'Magnetic stirrer with temperature control',
            constantTempWaterBath: 'Constant temperature water bath',
            whatman934AHFilter: 'Whatman grade 934-AH rtu glass microfiber filters',
            uhplcSystemWithFLD: 'UHPLC system with FLD',
            chromatographyColumnC18_4um: 'Chromatography column: C18 (3.9 mm x 150 mm); 4µ (particle size)',
            adjustableMicropipettes: 'Adjustable micropipettes (10, 20, 200 and 1000 µl) and tips',
            vortexMixer: 'Vortex Mixer',
            heatingBlock: 'Heating Block',
            laboratoryOven: 'Laboratory Oven',
        },
        equipProteinHydrolysate169PlantLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTempControl: 'Magnetic stirrer with temperature control',
            constantTempWaterBath: 'Constant temperature water bath',
            whatman934AHFilter: 'Whatman grade 934-AH rtu glass microfiber filters',
            spectrophotometer: 'Spectrophotometer',
            centrifuge: 'Centrifuge',
        },
        equipBacterialBiomassHydrolysateAminoAcids2LiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTempControl: 'Magnetic stirrer with temperature control',
            constantTempWaterBath: 'Constant temperature water bath',
            whatman934AHFilter: 'Whatman grade 934-AH rtu glass microfiber filters',
            muffleFurnace: 'Muffle Furnace',
            spectrophotometer: 'Spectrophotometer',
            centrifuge: 'Centrifuge',
        },
        equipProteinHydrolysate15PlantGranulesReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            weighingBalance: 'Weighing Balance',
            hotAirOven: 'Hot air oven',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTempControl: 'Magnetic stirrer with temperature control',
            constantTempWaterBath: 'Constant temperature water bath',
            whatman934AHFilter: 'Whatman grade 934-AH rtu glass microfiber filters',
            spectrophotometer: 'Spectrophotometer',
            centrifuge: 'Centrifuge',
            kjeldahlDigestionAndDistillationApparatus: 'Kjeldahl Digestion and Distillation Apparatus',
        },
        equipProteinHydrolysate625AnimalLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            hotAirOven: 'Hot air oven',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTempControl: 'Magnetic stirrer with temperature control',
            constantTempWaterBath: 'Constant temperature water bath',
            whatman934AHFilter: 'Whatman grade 934-AH rtu glass microfiber filters',
            spectrophotometer: 'Spectrophotometer',
            centrifuge: 'Centrifuge',
            kjeldahlDigestionAndDistillationApparatus: 'Kjeldahl Digestion and Distillation Apparatus',
        },
        equipProteinHydrolysate10PlantLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            waterBathOrDryBlockThermostat: 'Water bath or dry block thermostat',
            spectrophotometer: 'Spectrophotometer',
            centrifuge: 'Centrifuge',
            analyticalBalance: 'Analytical Balance',
        },
        equipProteinHydrolysate5PlantPowderReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTemperatureControl: 'Magnetic stirrer with temperature control',
            constantTemperatureWaterBath: 'Constant temperature water bath',
            whatmanGrade934AHGlassMicrofiberFilters: 'Whatman grade 934-AH rtu glass microfiber filters',
            spectrophotometer: 'Spectrophotometer',
            centrifuge: 'Centrifuge',
        },
        equipProteinHydrolysate20PlantLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            weighingBalance: 'Weighing Balance',
            hotAirOven: 'Hot air oven',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTemperatureControl: 'Magnetic stirrer with temperature control',
            constantTemperatureWaterBath: 'Constant temperature water bath',
            whatmanGrade934AHGlassMicrofiberFilters: 'Whatman grade 934-AH rtu glass microfiber filters',
            muffleFurnace: 'Muffle Furnace',
            spectrophotometer: 'Spectrophotometer',
            centrifuge: 'Centrifuge',
            kjeldahlDigestionAndDistillationApparatus: 'Kjeldahl Digestion and Distillation Apparatus',
            calibratedPipettes: 'Calibrated pipettes',
            autoSamplerVialWithScrewCaps: 'Auto sampler vial with screw caps',
            centrifugeTubes: 'Centrifuge tubes',
            vortexMixer: 'Vortex mixer',
            sonicator: 'Sonicator',
        },
        equipProteinHydrolysate27PlantPowderReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            hotAirOven: 'Hot air oven',
            waterBathOrDryBlockThermostat: 'Water bath or dry block thermostat',
            spectrophotometer: 'Spectrophotometer',
            centrifuge: 'Centrifuge',
            analyticalBalance: 'Analytical Balance',
            kjeldahlDigestionAndDistillationApparatus: 'Kjeldahl Digestion and Distillation Apparatus',
        },
        equipLipoChitooligosaccharidesEColiLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTemperatureControl: 'Magnetic stirrer with temperature control',
            constantTemperatureWaterBath: 'Constant temperature water bath',
            whatmanGrade934AHGlassMicrofiberFilters: 'Whatman grade 934-AH rtu glass microfiber filters',
            calibratedPipettes: 'Calibrated pipettes',
            autoSamplerVialWithScrewCaps: 'Auto sampler vial with screw caps',
            centrifugeTubes: 'Centrifuge tubes',
            vortexMixer: 'Vortex mixer',
            sonicator: 'Sonicator',
        },
        equipLipaseSaccharomycesCerevisiaePowderReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            hotAirOven: 'Hot air oven',
            spectrophotometer: 'Spectrophotometer',
            fumeHood: 'Fume hood',
            analyticalBalance: 'Analytical Balance',
            waterBath: 'Water Bath',
            automaticPipettes: 'Automatic Pipettes',
            timer: 'Timer',
            magneticStirrer: 'Magnetic Stirrer',
            pHStatTitrationSystem: 'pH Stat Titration system (para 23.1) (page 87 in Gazette)',
            pHElectrode: 'pH electrode',
        },
        equipMicrobialCellMethylococcusCapsulatusPowderReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            hotAirOven: 'Hot air oven',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTemperatureControl: 'Magnetic stirrer with temperature control',
            constantTemperatureWaterBath: 'Constant temperature water bath',
            whatmanGrade934AHGlassMicrofiberFilters: 'Whatman grade 934-AH rtu glass microfiber filters',
            autoclave: 'Autoclave',
            bioSafetyCabinetOrLaminarAirflowChamber: 'Bio safety cabinet or Laminar airflow chamber',
            incubator: 'Incubator',
            colonyCounters: 'Colony counters',
            refrigeratedMicroCentrifuge: 'Refrigerated Micro centrifuge',
            vortexMixer: 'Vortex mixer',
            uvVisSpectrophotometer: 'UV-Vis Spectrophotometer',
            thermalCycler: 'Thermal Cycler',
            gelDocumentationSystem: 'Gel documentation system',
            dnaSequencer: 'DNA Sequencer',
        },
        equipMicrobialConsortium107PowderReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            weighingBalance: 'Weighing Balance',
            waterBath: 'Water Bath',
            autoclave: 'Autoclave',
            hotAirOven: 'Hot air oven',
            bioSafetyCabinetOrLaminarAirflowChamber: 'Bio safety cabinet or Laminar airflow chamber',
            incubator: 'Incubator',
            colonyCounters: 'Colony counters',
            refrigeratedMicroCentrifuge: 'Refrigerated Micro centrifuge',
            vortexMixer: 'Vortex mixer',
            uvVisSpectrophotometer: 'UV-Vis Spectrophotometer',
            thermalCycler: 'Thermal Cycler',
            gelDocumentationSystem: 'Gel documentation system',
            dnaSequencer: 'DNA Sequencer',
        },
        equip2BromoIndole3Carboxaldehyde1ppmLiquidReport: {
            rotaryShaker: 'Rotary Shaker',
            pHMeter: 'pH Meter',
            pycnometer: 'Pycnometer',
            analyticalBalance: 'Analytical Balance',
            rotaryEvaporatorOrHotAirOvenOrHotPlate: 'Rotary evaporator or hot air oven or hot plate',
            magneticStirrerWithTemperatureControl: 'Magnetic stirrer with temperature control',
            constantTemperatureWaterBath: 'Constant temperature water bath',
            whatmanGrade934AHGlassMicrofiberFilters: 'Whatman grade 934-AH rtu glass microfiber filters',
            muffleFurnace: 'Muffle Furnace',
            hplcUVSystem: 'HPLC-UV System',
            syringeFilter045um: '0.45 µ syringe filter',
        },
        // Add other report types as needed...
    };

    // Helper functions
    const formatLabel = (key: string) =>
        key
            .replace(/([A-Z])/g, ' $1')
            .replace(/[_-]/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase())
            .trim();

    const pdfDoc = await PDFDocument.create();
    let page = pdfDoc.addPage([595, 842]);
    let { width, height } = page.getSize();

    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
    let yPosition = height - 50;
    const lineHeight = 25;
    const marginBottom = 50;
    const startX = 50;

    const addNewPage = () => {
        page = pdfDoc.addPage([595, 842]);
        ({ width, height } = page.getSize());
        yPosition = height - 50;
    };
    const formatAddress = (input: Address): string => {
        if (!input) return '';

        const format = (address: Address): string => {
            // If all fields are missing, return an empty string
            if (
                !address.doorNo &&
                !address.location &&
                !address.vtc &&
                !address.mmc &&
                !address.district &&
                !address.state &&
                !address.pinCode
            ) {
                return '';
            }

            const addressParts = [
                address.doorNo,
                address.location,
                address.vtc && address.district && address.mmc ? getVillageName(address.district, address.mmc, address.vtc) : '',
                address.mmc && address.district ? getMandalName(address.district, address.mmc) : '',
                address.district ? getDistrictName(address.district) : '',
                address.state ? address.state : 'Andhra Pradesh',
                address.pinCode ? `Pin Code: ${address.pinCode}` : '',
            ];

            return addressParts.filter(Boolean).join(', ');
        };

        return format(input);
    };
    const sanitizeText = (text: string) => {
        if (!text) return '';

        // 1. Replace newlines with a single space
        let cleaned = text.replace(/\n/g, ' ');

        // 2. Normalize Unicode text (NFC form helps with combining characters)
        cleaned = cleaned.normalize('NFC');

        // 3. Replace common superscripts/subscripts with normal digits/letters
        const replacements: Record<string, string> = {
            '⁰': '0',
            '¹': '1',
            '²': '2',
            '³': '3',
            '⁴': '4',
            '⁵': '5',
            '⁶': '6',
            '⁷': '7',
            '⁸': '8',
            '⁹': '9',
            '₀': '0',
            '₁': '1',
            '₂': '2',
            '₃': '3',
            '₄': '4',
            '₅': '5',
            '₆': '6',
            '₇': '7',
            '₈': '8',
            '₉': '9',
        };
        cleaned = cleaned.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]/g, (match) => replacements[match] || match);

        // 4. Remove/replace invisible control characters with a space
        cleaned = cleaned.replace(/[-\u001F\u007F]/g, ' ');

        // 5. Trim only leading/trailing spaces, preserve internal multiple spaces
        cleaned = cleaned;

        return cleaned;
    };
    const drawText = (text: string, x: number, size = 14, font = regularFont, maxWidth: number = width - 144) => {
        let cleanedText = sanitizeText(text);
        if (yPosition <= marginBottom) addNewPage();

        if (maxWidth) {
            const words = text.split(' ');
            let line = '';
            for (const word of words) {
                const testLine = line + word + ' ';
                let text = sanitizeText(testLine);
                const testWidth = font.widthOfTextAtSize(text, size);
                if (testWidth > maxWidth) {
                    page.drawText(line, { x, y: yPosition, size, font });
                    yPosition -= lineHeight;
                    line = word + ' ';
                } else {
                    line = text;
                }
            }
            if (line.trim().length > 0) {
                page.drawText(line, { x, y: yPosition, size, font });
                yPosition -= lineHeight;
            }
        } else {
            page.drawText(cleanedText, { x, y: yPosition, size, font });
            yPosition -= lineHeight;
        }
    };
    // Heading
    const heading = customLabels[type] ?? formatLabel(type);
    let headingCleanedText = sanitizeText(heading);
    console.log(heading, 'headinggggg');
    drawText(heading, 40, 12, boldFont, width - 80);
    yPosition += 20;
    page.drawLine({
        start: { x: 40, y: yPosition },
        end: { x: 40 + boldFont.widthOfTextAtSize(headingCleanedText, 12), y: yPosition },
        thickness: 1,
        color: rgb(0, 0, 0),
    });
    yPosition -= 20;
    drawText(`Manufacturing Unit Name: ${firmName}`, 40, 12, regularFont);
    drawText(`Manufacturing Unit Address: ${formatAddress(premisesAddress)}`, 40, 12, regularFont);
    console.log('equipment reports 1234', data.equipmentInspectionReport);
    // Instead of table, render each equipment as a header and its details below
    Object.entries(data.equipmentInspectionReport?.[type]).forEach(([key, value], idx) => {
        if (key === 'image1' || key === 'image2' || key === 'image3' || key === 'isSigned') {
            return; // skip rendering
        }
        const label = equipsLabels[type]?.[key] ?? formatLabel(key);

        if (value && typeof value === 'object') {
            drawText(`${idx + 1}. ${label}`, 60, 12, boldFont);
            if ('numberOfEquip' in value) {
                drawText(`Number of Equipment(s): ${(value as any).numberOfEquip ?? ''}`, 80, 12, regularFont);
            }
            if ('workingCondition' in value) {
                drawText(`Working Condition: ${(value as any).workingCondition ? 'Yes' : 'No'}`, 80, 12, regularFont);
            }
            if ('specification' in value) {
                drawText(`Specification: ${(value as any).specification ?? ''}`, 80, 12, regularFont);
            }
        }
        // yPosition -= 10;
    });

    yPosition -= 25;
    drawText(`Remarks by MAO:-`, 72, 14, boldFont);
    yPosition -= 25;
    drawText(`Remarks by ADA:-`, 72, 14, boldFont);
    yPosition -= 25;
    drawText(`Remarks by DAO:-`, 72, 14, boldFont);
    yPosition -= 30;
    drawText(`Signature of MAO`, 72, 14, boldFont);
    console.log(boldFont.widthOfTextAtSize('Signature of MAO', 14), 'size of the signature');
    yPosition += 25;
    drawText(`Signature of ADA`, 242, 14, boldFont);
    yPosition += 25;
    drawText(`Signature of DAO`, 412, 14, boldFont);
    const pdfBytes = await pdfDoc.save();
    const doc = await savePdf(pdfBytes, type, applicationStatus.applicationId, customLabels[type]);

    // Step 2: Modify the equipment report
    const updatedEquipmentReport = (data.equipmentInspectionReport as FandA2EquipmentInspectionReport)[type];

    // Step 3: Update the equipmentInspectionReport
    (existingApplicationStatus.verificationData as FertilizerFandA2InspectionReport).equipmentInspectionReport = {
        ...(existingApplicationStatus.verificationData as FertilizerFandA2InspectionReport).equipmentInspectionReport,
        [type]: updatedEquipmentReport,
    };

    // Ensure the array exists (using nullish coalescing)
    const inspectionDocs = existingApplicationStatus?.actionTaken?.inspectionDocs ?? [];
    // Find if a document with the same label already exists
    const existingDocIndex = inspectionDocs?.findIndex(
        (existing) => existing.name === doc.name
    );

    if (existingDocIndex !== -1) {
        // Replace the existing document with the new one
        inspectionDocs[existingDocIndex] = doc;
    } else {
        // No duplicate → just push
        inspectionDocs.push(doc);
    }
    if (inspectionDocs) {
        existingApplicationStatus.actionTaken.inspectionDocs = inspectionDocs;
    }
    if (stepStatus) {
        existingApplicationStatus.actionTaken.status = stepStatus
    }

    // Step 4: Update applicationStatus.verificationData
    const updated = await updateApplicationStatusById(existingApplicationStatus.id ?? '', existingApplicationStatus, token);
    console.log(updated, 'updated');
    // const response = await getInspectionHashXML(buffer, '1', newId, type, applicationStatus.applicationId);
    return { response: null, isSigned: true };
};
