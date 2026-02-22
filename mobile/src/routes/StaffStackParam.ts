export type StaffStackParamList = {
  InspectionDashboard: {
    refreshSeasonalData?: boolean;
    department?: string;
    category?: string;
    level?: string;
  };
  SeedInspection: { id: string };
  FertilizerInspection: { id: string };
  PesticidesInspection: { id: string };
  BioPesticidesInspection: { id: string; isSeasonal?: boolean };
  PcoInspection: { id: string; isSeasonal?: boolean };
  manufacturingInspection: { id: string; isSeasonal?: boolean };
  InsecticideInspection: { id: string; isSeasonal?: boolean };
  HouseholdInspection: { id: string; type?: string; isSeasonal?: boolean };
  RetailInspection: { id: string };
  WholesaleInspection: { id: string };
  FertilizersSeasonal: { id: string; isAddMoreMode?: boolean };
  WholesaleRetailSeasonal: { id: string; isAddMoreMode?: boolean };
  InsecticideDealerInspection: { id: string };
  SeasonalSeedDealerInspection: {
    licenseData?: {
      id?: string;
      licenseNumber?: string;
      firmName?: string;
      address?: {
        mmc?: string;
        vtc?: string;
        state?: string;
        doorNo?: string;
        pinCode?: string;
        district?: string;
        location?: string;
        coordinates?: string;
        isOutsideAp?: boolean;
        subDivision?: string;
        processingType?: string;
      };
      storageAddress?: {
        mmc?: string;
        vtc?: string;
        state?: string;
        doorNo?: string;
        pinCode?: string;
        district?: string;
        location?: string;
        coordinates?: string;
        isOutsideAp?: boolean;
        subDivision?: string;
        processingType?: string;
      };
      validity?: string;
      inspectionId?: string;
      category?: string;
      level?: string;
      department?: string;
      subCategory?: string;
    };
  };
  SeasonalSeedStateInspection: {
    licenseData?: {
      id?: string;
      licenseNumber?: string;
      firmName?: string;
      address?: {
        mmc?: string;
        vtc?: string;
        state?: string;
        doorNo?: string;
        pinCode?: string;
        district?: string;
        location?: string;
        coordinates?: string;
        isOutsideAp?: boolean;
        subDivision?: string;
        processingType?: string;
      };
      storageAddress?: {
        mmc?: string;
        vtc?: string;
        state?: string;
        doorNo?: string;
        pinCode?: string;
        district?: string;
        location?: string;
        coordinates?: string;
        isOutsideAp?: boolean;
        subDivision?: string;
        processingType?: string;
      };
      validity?: string;
      dateOfLicenseIssue?: string;
      inspectionId?: string;
      category?: string;
      level?: string;
      department?: string;
      subCategory?: string;
    };
  };
  ViewInspectionReport: {
    id: string;
    licenseNumber?: string;
    department?: string;
    isAddMoreDisabled?: boolean;
  };
};
