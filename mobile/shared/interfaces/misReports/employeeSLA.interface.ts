export interface EmployeeSLA {
    data: employeeData[];
}

export interface employeeData {
    category: string;
    withinSLA: number;
    beyondSLA: number;
    performance: number;
}

export interface EmployeeSLAApplicationList {
    slNo: number;
    category: string;
    applicationId: string;
    referenceNo: string;
    firmName: string;
    type: string;
    submittedDate: Date;
    latestDate: Date | null;
    status: string;
}