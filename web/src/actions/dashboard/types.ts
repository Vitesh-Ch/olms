import {ChallanDetails} from '@/sharedinterfaces/additionalInterfaces/challanDetails.interface';
import {ApplicationStatus} from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';

export enum Department {
  ALL = 'ALL',
  SEEDS = 'SEEDS',
  PESTICIDES = 'PESTICIDES',
  FERTILIZERS = 'FERTILIZERS'
}

export enum FormStatus {
  ACCEPTED = 'ACCEPTED',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  IN_PROGRESS = 'IN_PROGRESS',
  SUBMITTED = 'SUBMITTED',
  COMPLETED = 'COMPLETED',
  RETURNED = 'RETURNED'
}

export enum Category {
  MANUFACTURING = 'MANUFACTURING',
  MARKETING = 'MARKETING',
  PCO = 'PCO',
  BIO_PESTICIDES = 'BIO_PESTICIDES',
  WHOLESALE = 'WHOLESALE',
  RETAIL = 'RETAIL',
  INSECTICIDE_LICENSE = 'INSECTICIDE_LICENSE',
  COMMERCIAL_PCO_NON_FUMIGATION = 'COMMERCIAL_PCO_NON_FUMIGATION'
}

export enum DelayType {
  PENDING = 'PENDING',
  REJECTED = 'REJECTED',
  STAGE_DELAY = 'STAGE_DELAY',
  BOTTLENECK = 'BOTTLENECK'
}

export interface ApplicationFullDetail {
  id: string;
  companyName: string;
  referenceNo: string;
  applicationDate: string;
  category: string;
  productName: string;
  status: FormStatus;
  officer: string;
  district: string;
  daysInProcess: number;
  lastUpdated: string;
  insight: {
    applicationNumber: string;
    submissionDate: string;
    applicantType: string;
    licenseType: string;
    validityPeriod: string;
    fees: ChallanDetails;
    contact: {
      primaryContact: string;
      phone: string;
      email: string;
      address: string;
    };
    businessDetails: {
      firmName: string;
      firmType: string;
      firmCapacity: string;
      gstNumber: string;
      panNumber: string;
    };
  };
  flow: ApplicationStatus[];
  products: {
    id: string;
    name: string;
    category: string;
    variety: string;
    geneticPurity: string;
    germination: string;
    moisture: string;
    packagingOptions: string[];
    shelfLife: string;
    storageConditions: string;
    certifications: string[];
    technicalSpecs: {
      maturityDays: string;
      plantHeight: string;
      fruitWeight: string;
      yield: string;
      resistance: string;
    };
  }[];
  documents: {
    id: string;
    name: string;
    type: string;
    uploadDate: string;
    status: string;
    size: string;
    format: string;
    url: string;
  }[];
  reports: {
    id: string;
    name: string;
    type: string;
    generatedBy: string;
    generatedDate: string;
    status: string;
    summary: string;
    findings: string[];
  }[];
}

export interface ApprovalDetail {
  id: string
  companyName: string
  productName: string
  category: string
  approvalDate: string
  approvalNumber: string
  validityPeriod: string
  approvedBy: string
  district: string
  licenseType: string
  conditions: string
  status: 'Active' | 'Expired' | 'Suspended'
}

export interface ApplicationOverview {
  department: Department;
  totalApplications: number;
  inProgress: number;
  approved: number;
  onHold: number;
  rejected: number;
  returned: number;
  avgIssuanceTime: number; // in days
  longestPendingTime: number; // in days
}

export interface DelayAnalysis {
  month: string;
  applicationStageDelays: number;
  officerBottlenecks: number;
  rejectionsByStage: number;
  longestPendingCase: number;
}

export interface DailyDelayData {
  date: number;
  applicationStageDelays: number;
  officerBottlenecks: number;
  rejectionsByStage: number;
  longestPendingCase: number;
}

export interface TopCompany {
  id: string;
  name: string;
  count: number;
  department: Department;
}

export interface ApprovalData {
  department: Department;
  category: string;
  count: number;
  percentage: number;
}

export interface InspectionData {
  district: string;
  companyAnalysis: {
    regularInspections: {
      complete: number;
      pending: number;
      total: number;
    };
    seasonalInspections: {
      complete: number;
      pending: number;
      total: number;
    };
    overallCovered: number;
    overallMissed: number;
  };
  dealerAnalysis: {
    regularInspections: {
      complete: number;
      pending: number;
      total: number;
    };
    seasonalInspections: {
      complete: number;
      pending: number;
      total: number;
    };
    overallCovered: number;
    overallMissed: number;
  };
}

export interface InventoryItem {
  id: string;
  productName: string;
  department: Department;
  totalStockReceived: number;
  lowStock: number;
  balanceStock: number;
  lastUpdated: string;
}

export interface RejectionData {
  district: string;
  rejectedCount: number;
  month: string;
  year: number;
}

export interface ApplicationDetail {
  id: string;
  referenceNo: string;
  companyName: string;
  applicationDate: string;
  category: string;
  productName: string;
  status: string;
  officer: string;
  district: string;
  daysInProcess: number;
  lastUpdated: string;
}

export interface DashboardStats {
  applicationsOverview: ApplicationOverview[];
  delayAnalysis: DelayAnalysis[];
  topCompanies: TopCompany[];
  approvals: ApprovalData[];
  inspections: InspectionData[];
  inventory: InventoryItem[];
  rejections: RejectionData[];
}


export interface DelayApplicationCount {
  date: number;
  count: number;
}

export interface DelayMonitoringData {
  date: number;
  applicationStageDelays: number;
  longestPendingCase: number;
  officerBottlenecks: number;
  rejectionsByStage: number;
}

export interface DelayMonitoringSummary {
  avgStageDelays: number;
  avgBottlenecks: number;
  avgRejections: number;
  avgPending: number;
}

export interface TopSeedsCompany {
  rank: number;
  firmName: string;
  cropCount: number;
  district: string;
  mandal: string;
  village: string;
  licenseNumber: string;
  validity: string;

}

export interface ApplicationDetail {
  id: string;
  referenceNo: string;
  companyName: string;
  applicationDate: string;
  category: string;
  productName: string;
  status: string;
  officer: string;
  district: string;
  daysInProcess: number;
  lastUpdated: string;
}

export interface DashboardStats {
  applicationsOverview: ApplicationOverview[];
  delayAnalysis: DelayAnalysis[];
  topCompanies: TopCompany[];
  approvals: ApprovalData[];
  inspections: InspectionData[];
  inventory: InventoryItem[];
  rejections: RejectionData[];
}
export interface DelayApplication {
  referenceNumber: string;
  companyName: string;
  district: string;
  delayDays: number;
  delayType: string;
  officerName: string;
  currentStage: string;
}
