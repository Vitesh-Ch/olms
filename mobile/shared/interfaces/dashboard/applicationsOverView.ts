import { Department } from "../../utilities/enum/department";

export interface ApplicationOverview {
    department: Department;
    totalApplications: number;
    inProgress: number;
    approved: number;
    onHold: number;
    returned: number;
    avgIssuanceTime: number; // in days
    longestPendingTime: number; // in days
}

export interface DepartmentData {
    total: number;
    inProgress: number;
    approved: number;
    returned: number;
    avgApprovalDays: number;
    longestApprovalDays: number;
  }
  
 export interface BackendResponse {
    SEEDS?: DepartmentData;
    FERTILIZERS?: DepartmentData;
    PESTICIDES?: DepartmentData;
    [key: string]: DepartmentData | undefined;
  }
  