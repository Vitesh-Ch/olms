import { Category, Department, Level } from '@prisma/client';
import { Season } from './seasonUtils';
import { SubCategory } from '@/sharedutilities/enum/type';

/**
 * Request DTO for fetching licenses
 */
export interface FetchSeasonalLicensesRequest {
    staffId: string; // Required: Staff ID to derive jurisdiction
    department: Department;
    category?: Category; // Optional: Filter by category
    level: Level;
    saleAddress?: string;
    maoAddress?: string; // Optional: MAO address (mandal) to match with MMC
}

/**
 * License data with season information
 */
export interface SeasonalLicense {
    id: string;
    licenseNumber: string;
    licenseData: unknown;
    createdAt: Date;
    updatedAt: Date | null;
    season: Season;
    year: number;
    seasonKey: string;
}

/**
 * Grouped licenses by season and year
 */
export interface GroupedSeasonalLicenses {
    [seasonKey: string]: SeasonalLicense[];
}

/**
 * Response DTO for fetching licenses
 */
export interface FetchSeasonalLicensesResponse {
    licenses: GroupedSeasonalLicenses;
    totalCount: number;
}

/**
 * Request DTO for randomization
 */
export interface RandomizeLicenseRequest {
    staffId: string; // Required: Staff ID to derive jurisdiction
    department: Department;
    category?: Category; // Optional: Filter by category
    level: Level;
    saleAddress?: string;
    maoAddress?: string; // Optional: MAO address (mandal) to match with MMC
    subCategory?: SubCategory;
}

/**
 * Response DTO for randomization
 */
export interface RandomizeLicenseResponse {
    license: SeasonalLicense | null;
    inspectionId?: string; // ID of created/retrieved IN_PROGRESS inspection record
    isDraft?: boolean; // True if returning existing draft
    message?: string;
}

/**
 * Request DTO for submitting seasonal inspection
 */
export interface SubmitSeasonalInspectionRequest {
    licenseId: string;
    inspectionData: unknown; // JSON data from form submission
}

/**
 * Response DTO for submitting seasonal inspection
 */
export interface SubmitSeasonalInspectionResponse {
    id: string;
    licenseId: string;
    season: string;
    year: number;
    createdAt: Date;
}

/**
 * Completed inspection data
 */
export interface CompletedInspection {
    id: string;
    licenseId: string;
    licenseNumber: string;
    inspectionData: unknown;
    season: string;
    year: number;
    createdAt: Date;
    updatedAt: Date | null;
}

/**
 * Grouped completed inspections
 */
export interface GroupedCompletedInspections {
    [seasonKey: string]: CompletedInspection[];
}

/**
 * Request DTO for fetching completed inspections (optional filters)
 */
export interface FetchCompletedInspectionsRequest {
    season?: string; // Optional: Filter by season (e.g., "Kharif", "Rabi")
    year?: number;  // Optional: Filter by year (e.g., 2024)
    seasonKey?: string; // Optional: Filter by seasonKey (e.g., "kharif_2024")
}

/**
 * Response DTO for completed inspections
 */
export interface CompletedInspectionsResponse {
    completedCount: number; // Count of completed inspections
    totalCount: number; // Total licenses matching criteria
    // completed: CompletedInspection[]; // All completed inspection records
    bySeason: GroupedCompletedInspections; // Grouped by season/year
}

/**
 * Seasonal Inspection record (full)
 */
export interface SeasonalInspectionRecord {
    id: string;
    licenseId: string;
    licenseNumber: string;
    inspectionData: unknown;
    season: { season: string; year: number };
    year: number;
    department: Department;
    category: Category;
    level: Level | null;
    status: string;
    subCategory: string | null;
    dateOfLicenseIssue: Date | null;
    dateOfValidity: Date | null;
    processedById: string | null;
    createdAt: Date;
    updatedAt: Date | null;
}

/**
 * Request DTO for creating/updating inspection
 */
export interface CreateSeasonalInspectionRequest {
    licenseId: string;
    inspectionData?: unknown;
}

export interface UpdateSeasonalInspectionRequest {
    inspectionData?: unknown;
    status?: string;
}

/**
 * Request DTO for listing inspections
 */
export interface ListSeasonalInspectionsRequest {
    staffId?: string;
    status?: string;
    department?: Department;
    category?: Category;
    level?: Level;
    seasonKey?: string;
    limit?: number;
    offset?: number;
}

/**
 * Response DTO for randomization (includes inspection record)
 */
export interface RandomizeLicenseResponseWithInspection extends RandomizeLicenseResponse {
    inspectionId?: string; // ID of created/retrieved IN_PROGRESS inspection record
    isDraft?: boolean; // True if returning existing draft
}

/**
 * Seasonal Inspection record (full)
 */
export interface SeasonalInspectionRecord {
    id: string;
    licenseId: string;
    licenseNumber: string;
    inspectionData: unknown;
    season: { season: string; year: number };
    year: number;
    department: Department;
    category: Category;
    level: Level | null;
    status: string;
    subCategory: string | null;
    dateOfLicenseIssue: Date | null;
    dateOfValidity: Date | null;
    processedById: string | null;
    createdAt: Date;
    updatedAt: Date | null;
}

/**
 * Request DTO for creating/updating inspection
 */
export interface CreateSeasonalInspectionRequest {
    licenseId: string;
    inspectionData?: unknown;
}

export interface UpdateSeasonalInspectionRequest {
    inspectionData?: unknown;
    status?: string;
}

/**
 * Request DTO for listing inspections
 */
export interface ListSeasonalInspectionsRequest {
    staffId?: string;
    status?: string;
    department?: Department;
    category?: Category;
    level?: Level;
    seasonKey?: string;
    limit?: number;
    offset?: number;
}

