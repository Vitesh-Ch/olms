import {
    FLicenseEnums,
    ManufacturingA2License,
    ImportProductsCategory,
    StepFiveFLicenseEnums,
} from '@/sharedutilities/enum/fertilizers';

import {
    BeneficialElementFertilizersType,
    BioFertilizersType,
    BioStimulantsType,
    CustomizedFertilizersType,
    FortifiedFertilizersType,
    LiquidFertilizersType,
    ManufacturingA2LicenseLabel,
    NanoFertilizersType,
    NonEdibleDeOiledCakesType,
    OrganicFertilizersType,
    ProvisionalFertilizersType,
    StraightMicroNutrientsType,
    StraightNitrogenousFertilizersType,
    StraightPhosphorousFertilizersType,
    StraightPotassiumFertilizersType,
    StraightSulphurFertilizersType,
    WaterSolubleComplexFertilizersType,
    WaterSolubleMixtureFertilizersType,
} from '@/sharedutilities/enum/a2LicenseEnums';

import {
    NPGradeType,
    NPKComplexType,
    NPKGranulatedMixtureFertilizerType,
    APMicroNutrients,
    AssamStateGrades,
    BiharMicronutrientGrades,
    ChhattisgarhMicronutrientGrades,
    DelhiStateGrades,
    GujaratStateGrades,
    HaryanaStateGrades,
    HimachalPradeshStateGrades,
    JharkhandStateGrades,
    KarnatakaStateGrades,
    MadhyaPradeshStateGrades,
    MaharashtraStateGrades,
    OrissaStateGrades,
    PunjabStateGrades,
    RajasthanStateGrades,
    TamilNaduStateGrades,
    TelanganaStateGrades,
    UttarPradeshStateGrades,
    WestBengalStateGrades,
    APMixtureMicroNutrientsType,
} from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';

type DropdownOption = { label: string; value: string };

export function buildGradeOptionsMap(selectedCategory: ImportProductsCategory): Record<string, DropdownOption[]> {
    console.log('selectedCategory', selectedCategory);
    const gradeOptionsMap: Record<string, DropdownOption[]> = {};

    const mapEnumTooptions = (enumObj: Record<string, string>) => {
        return Object.entries(enumObj).map(([key, value]) => ({
            label: value,
            value: value,
        }));
    };

    switch (selectedCategory) {
        case FLicenseEnums.NPK_GRANULATED_MIXTURE:
            gradeOptionsMap['NPK Granulated Mixture Fertilizers'] = mapEnumTooptions(NPKGranulatedMixtureFertilizerType);
            break;

        case FLicenseEnums.AP_MICRO_NUTRIENTS:
            gradeOptionsMap['AP Mixture of Micro Nutrients'] = mapEnumTooptions(APMixtureMicroNutrientsType);
            break;

        case StepFiveFLicenseEnums.ASSAM_STATE_GRADES:
            console.log('this is printing');
            gradeOptionsMap['Assam State Grades'] = mapEnumTooptions(AssamStateGrades);
            break;

        case StepFiveFLicenseEnums.BIHAR_STATE_GRADES:
            gradeOptionsMap['Bihar State Grades'] = mapEnumTooptions(BiharMicronutrientGrades);
            break;

        case StepFiveFLicenseEnums.CHHATTISGARH_STATE_GRADES:
            gradeOptionsMap['Chhattisgarh State Grades'] = mapEnumTooptions(ChhattisgarhMicronutrientGrades);
            break;

        case StepFiveFLicenseEnums.DELHI_SATE_GRADES:
            gradeOptionsMap['Delhi State Grades'] = mapEnumTooptions(DelhiStateGrades);
            break;

        case StepFiveFLicenseEnums.GUJARAT_STATE_GRADES:
            gradeOptionsMap['Gujarat State Grades'] = mapEnumTooptions(GujaratStateGrades);
            break;

        case StepFiveFLicenseEnums.HARYANA_STATE_GRADES:
            gradeOptionsMap['Haryana State Grades'] = mapEnumTooptions(HaryanaStateGrades);
            break;

        case StepFiveFLicenseEnums.HIMACHAL_PRADESH_STATE_GRADES:
            gradeOptionsMap['Himachal Pradesh State Grades'] = mapEnumTooptions(HimachalPradeshStateGrades);
            break;

        case StepFiveFLicenseEnums.JHARKHAND_STATE_GRADES:
            gradeOptionsMap['Jharkhand State Grades'] = mapEnumTooptions(JharkhandStateGrades);
            break;

        case StepFiveFLicenseEnums.KARNATAKA_STATE_GRADES:
            gradeOptionsMap['Karnataka State Grades'] = mapEnumTooptions(KarnatakaStateGrades);
            break;

        case StepFiveFLicenseEnums.MADHTA_PRADESH_STATE_GRADES:
            gradeOptionsMap['Madhya Pradesh State Grades'] = mapEnumTooptions(MadhyaPradeshStateGrades);
            break;

        case StepFiveFLicenseEnums.MAHARASHTRA_STATE_GRADES:
            gradeOptionsMap['Maharashtra State Grades'] = mapEnumTooptions(MaharashtraStateGrades);
            break;

        case StepFiveFLicenseEnums.ORRISHA_STATE_GRADES:
            gradeOptionsMap['Orissa State Grades'] = mapEnumTooptions(OrissaStateGrades);
            break;

        case StepFiveFLicenseEnums.PUNJAB_STATE_GRADES:
            gradeOptionsMap['Punjab State Grades'] = mapEnumTooptions(PunjabStateGrades);
            break;

        case StepFiveFLicenseEnums.RAJASTHAN_STATE_GRADES:
            gradeOptionsMap['Rajasthan State Grades'] = mapEnumTooptions(RajasthanStateGrades);
            break;

        case StepFiveFLicenseEnums.TAMIL_NADU_STATE_GRADES:
            gradeOptionsMap['Tamil Nadu State Grades'] = mapEnumTooptions(TamilNaduStateGrades);
            break;

        case StepFiveFLicenseEnums.UTTAR_PRADESH_STATE_GRADES:
            gradeOptionsMap['Uttar Pradesh State Grades'] = mapEnumTooptions(UttarPradeshStateGrades);
            break;

        case StepFiveFLicenseEnums.WEST_BENGAL_STATE_GRADES:
            gradeOptionsMap['West Bengal State Grades'] = mapEnumTooptions(WestBengalStateGrades);
            break;

        case StepFiveFLicenseEnums.TELANGANA_STATE_GRADES:
            gradeOptionsMap['Telangana State Grades'] = mapEnumTooptions(TelanganaStateGrades);
            break;

        case FLicenseEnums.OTHER_STATE_FORMULATIONS:
            (
                [
                    ['Telangana State Grades', TelanganaStateGrades],
                    ['Uttar Pradesh State Grades', UttarPradeshStateGrades],
                    ['West Bengal State Grades', WestBengalStateGrades],
                ] as const
            ).forEach(([label, enumObj]) => {
                gradeOptionsMap[label] = mapEnumTooptions(enumObj);
            });
            break;

        case ManufacturingA2License.STRAIGHT_MICRO_NUTRIENTS:
            gradeOptionsMap[ManufacturingA2LicenseLabel.STRAIGHT_MICRO_NUTRIENTS] = mapEnumTooptions(StraightMicroNutrientsType);
            break;

        case ManufacturingA2License.BIO_FERTILIZERS:
            gradeOptionsMap[ManufacturingA2LicenseLabel.BIO_FERTILIZERS] = mapEnumTooptions(BioFertilizersType);
            break;

        case ManufacturingA2License.NON_EDIBLE_DE_OILED_CAKES:
            gradeOptionsMap[ManufacturingA2LicenseLabel.NON_EDIBLE_DE_OILED_CAKES] = mapEnumTooptions(NonEdibleDeOiledCakesType);
            break;

        case ManufacturingA2License.ORGANIC_FERTILIZERS:
            gradeOptionsMap[ManufacturingA2LicenseLabel.ORGANIC_FERTILIZERS] = mapEnumTooptions(OrganicFertilizersType);
            break;

        case ManufacturingA2License['100%_WATER_SOLUBLE_COMPLEX_FERTILIZERS']:
            gradeOptionsMap[ManufacturingA2LicenseLabel['100%_WATER_SOLUBLE_COMPLEX_FERTILIZERS']] = mapEnumTooptions(
                WaterSolubleComplexFertilizersType
            );
            break;

        case ManufacturingA2License['100%_WATER_SOLUBLE_MIXTURE_FERTILIZERS']:
            gradeOptionsMap[ManufacturingA2LicenseLabel['100%_WATER_SOLUBLE_MIXTURE_FERTILIZERS']] = mapEnumTooptions(
                WaterSolubleMixtureFertilizersType
            );
            break;

        case ManufacturingA2License.STRAIGHT_NITROGENOUS_FERTILIZERS:
            gradeOptionsMap[ManufacturingA2LicenseLabel.STRAIGHT_NITROGENOUS_FERTILIZERS] = mapEnumTooptions(
                StraightNitrogenousFertilizersType
            );
            break;

        case ManufacturingA2License.STRAIGHT_PHOSPHOROUS_FERTILIZERS:
            gradeOptionsMap[ManufacturingA2LicenseLabel.STRAIGHT_PHOSPHOROUS_FERTILIZERS] = mapEnumTooptions(
                StraightPhosphorousFertilizersType
            );
            break;

        case ManufacturingA2License.STRAIGHT_POTASSIUM_FERTILIZERS:
            gradeOptionsMap[ManufacturingA2LicenseLabel.STRAIGHT_POTASSIUM_FERTILIZERS] =
                mapEnumTooptions(StraightPotassiumFertilizersType);
            break;

        case ManufacturingA2License.STRAIGHT_SULPHUR_FERTILIZERS:
            gradeOptionsMap[ManufacturingA2LicenseLabel.STRAIGHT_SULPHUR_FERTILIZERS] =
                mapEnumTooptions(StraightSulphurFertilizersType);
            break;

        case ManufacturingA2License.FORTIFIED_FERTILIZERS:
            gradeOptionsMap[ManufacturingA2LicenseLabel.FORTIFIED_FERTILIZERS] = mapEnumTooptions(FortifiedFertilizersType);
            break;

        case ManufacturingA2License.BENEFICIAL_ELEMENT_FERTILIZERS:
            gradeOptionsMap[ManufacturingA2LicenseLabel.BENEFICIAL_ELEMENT_FERTILIZERS] =
                mapEnumTooptions(BeneficialElementFertilizersType);
            break;

        case ManufacturingA2License.CUSTOMIZED_FERTILIZERS:
            gradeOptionsMap[ManufacturingA2LicenseLabel.CUSTOMIZED_FERTILIZERS] = mapEnumTooptions(CustomizedFertilizersType);
            break;

        case ManufacturingA2License.PROVISIONAL_FERTILIZERS:
            gradeOptionsMap[ManufacturingA2LicenseLabel.PROVISIONAL_FERTILIZERS] = mapEnumTooptions(ProvisionalFertilizersType);
            break;

        case ManufacturingA2License.LIQUID_FERTILIZERS:
            gradeOptionsMap[ManufacturingA2LicenseLabel.LIQUID_FERTILIZERS] = mapEnumTooptions(LiquidFertilizersType);
            break;

        case ManufacturingA2License.NANO_FERTILIZERS:
            gradeOptionsMap[ManufacturingA2LicenseLabel.NANO_FERTILIZERS] = mapEnumTooptions(NanoFertilizersType);
            break;

        case ManufacturingA2License.BIO_STIMULANTS:
            gradeOptionsMap[ManufacturingA2LicenseLabel.BIO_STIMULANTS] = mapEnumTooptions(BioStimulantsType);
            break;

        default:
            break;
    }

    console.log('gradeOptionsMap', gradeOptionsMap);
    return gradeOptionsMap;
}
