export interface TotalApplications {
    category: string;
    applied: number;
    sanctioned: number;
    returned: number;
    rejected: number;
    inProcess: number;
}

export interface TotalApplicationsDetails {
    applicationId: string;
    referenceNumber: string;
    firmName: string;
    licenseNumber: string;
    officer: string;
    district: string;
    subdivision: string;
    mmc: string;
    submittedDate: Date;
    lastUpdatedDate: Date;
    mobileNumber: string;
}