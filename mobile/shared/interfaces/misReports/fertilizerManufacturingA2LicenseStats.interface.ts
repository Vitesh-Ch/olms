import { Document } from "../document/document.interface";

export interface FertilizerManufacturingA2LicenseStatResponse {
    district_code: string;
    district_name: string;
    total_licenses: number;
    // Bio Stimulants (Aggregated)
    bio_stimulants_count: number;
    // Explicit Columns
    water_soluble_complex_fertilizers_count: number;
    water_soluble_mixture_fertilizers_count: number;
    beneficial_element_fertilizer_count: number;
    bio_fertilizers_count: number;
    customized_fertilizer_count: number;
    fortified_fertilizers_count: number;
    liquid_fertilizers_count: number;
    nano_fertilizers_count: number;
    non_edible_de_oiled_cake_fertilizer_count: number;
    organic_fertilizers_count: number;
    provisional_fertilizers_count: number;
    straight_micro_nutrients_count: number;
    straight_nitrogenous_fertilizers_count: number;
    straight_phosphorus_fertilizers_count: number;
    straight_potassium_fertilizers_count: number;
    straight_sulphur_fertilizers_count: number;
}
