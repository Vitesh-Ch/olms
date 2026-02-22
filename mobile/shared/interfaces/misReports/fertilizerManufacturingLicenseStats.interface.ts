import { Document } from "../document/document.interface";

export interface FertilizerManufacturingFLicenseStatResponse {
    district_code: string;
    district_name: string;
    total_manufacturing_licenses: number;
    npk_granulated_mixture_count: number;
    ap_micronutrients_count: number;
    other_states_micronutrients_count: number;
}

export interface FertilizerManufacturingLicenseDetails {
    applicationId: string;
    licenseNumber: string;
    firmName: string;
    district: string;
    category?: string; // Optional for A2
    subCategory?: string; // Optional for A2
    validity?: Date | null; // Optional for A2 (uses validityDate string)
    subdivision?: string;
    mandal?: string;
    dateOfIssue?: string;
    validityDate?: string;
    approvedBy?: string;
    status: string;
    department?: string; // Optional for A2
    level?: string;
    type?: string;
    licenseDocument?: Document;
    // A2 Specific Fields
    products?: string; 

}

export interface PaginatedFertilizerManufacturingLicenseDetails {
    data: FertilizerManufacturingLicenseDetails[];
    totalCount: number;
    page: number;
    limit: number;
}
