import { Document } from "../document/document.interface";
export interface TotalLicenses {
    data: licenseData[];
}

export interface licenseData {
    category: string;
    count: number;
}
export interface licenseViewDetails {
    id?: string
    firmName?: string
    licenseNumber?: string
    dateOfIssue?: string
    validityDate?: string
    district?: string
    subdivision?: string
    mandal?: string
    approvedBy?: string
    status?: string
    department?: string
    category?: string
    subCategory?: string
    level?: string
    type?: string
    licenseDocument?: Document;
    mobileNumber?: string;
}