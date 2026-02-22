import { 
  ApplicationOverview, 
  DelayAnalysis, 
  DailyDelayData,
  TopCompany, 
  ApprovalData, 
  InspectionData, 
  InventoryItem, 
  RejectionData,
  ApplicationDetail,
  Department,
  DashboardStats 
} from './types';

// Mock Applications Overview Data
export const mockApplicationsOverview: ApplicationOverview[] = [
  {
    department: Department.SEEDS,
    totalApplications: 1250,
    inProgress: 180,
    approved: 890,
    onHold: 45,
    returned: 135,
    avgIssuanceTime: 12,
    longestPendingTime: 45
  },
  {
    department: Department.FERTILIZERS,
    totalApplications: 980,
    inProgress: 145,
    approved: 720,
    onHold: 35,
    returned: 80,
    avgIssuanceTime: 15,
    longestPendingTime: 38
  },
  {
    department: Department.PESTICIDES,
    totalApplications: 1450,
    inProgress: 220,
    approved: 1050,
    onHold: 60,
    returned: 120,
    avgIssuanceTime: 18,
    longestPendingTime: 52
  }
];

// Mock Delay Analysis Data
export const mockDelayAnalysis: DelayAnalysis[] = [
  { month: 'Jan 2024', applicationStageDelays: 25, officerBottlenecks: 8, rejectionsByStage: 12, longestPendingCase: 45 },
  { month: 'Feb 2024', applicationStageDelays: 30, officerBottlenecks: 12, rejectionsByStage: 15, longestPendingCase: 38 },
  { month: 'Mar 2024', applicationStageDelays: 22, officerBottlenecks: 6, rejectionsByStage: 10, longestPendingCase: 42 },
  { month: 'Apr 2024', applicationStageDelays: 28, officerBottlenecks: 10, rejectionsByStage: 18, longestPendingCase: 50 },
  { month: 'May 2024', applicationStageDelays: 35, officerBottlenecks: 15, rejectionsByStage: 20, longestPendingCase: 55 },
  { month: 'Jun 2024', applicationStageDelays: 20, officerBottlenecks: 5, rejectionsByStage: 8, longestPendingCase: 35 }
];

// Generate consistent daily delay data for different months
const generateConsistentDailyData = (month: number, year: number): DailyDelayData[] => {
  const daysInMonth = new Date(year, month, 0).getDate();
  const dailyData: DailyDelayData[] = [];
  
  // Use month and year as seed for consistent patterns
  const seed = month * 100 + year;
  
  for (let day = 1; day <= daysInMonth; day++) {
    // Create consistent patterns using the seed
    const dayFactor = (day + seed) * 0.1;
    
    // Base values with consistent mathematical patterns
    const baseStageDelays = 20 + Math.sin(dayFactor * 0.2) * 8 + Math.cos(dayFactor * 0.15) * 4;
    const baseOfficerBottlenecks = 8 + Math.cos(dayFactor * 0.15) * 4 + Math.sin(dayFactor * 0.3) * 2;
    const baseRejections = 12 + Math.sin(dayFactor * 0.25) * 5 + Math.cos(dayFactor * 0.2) * 3;
    const baseLongestPending = 35 + Math.cos(dayFactor * 0.1) * 10 + Math.sin(dayFactor * 0.18) * 6;
    
    dailyData.push({
      day: day.toString(),
      date: `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`,
      applicationStageDelays: Math.round(Math.max(5, baseStageDelays)),
      officerBottlenecks: Math.round(Math.max(2, baseOfficerBottlenecks)),
      rejectionsByStage: Math.round(Math.max(3, baseRejections)),
      longestPendingCase: Math.round(Math.max(20, baseLongestPending))
    });
  }
  
  return dailyData;
};

// Pre-generate daily data for common months
export const mockDailyDelayData: { [key: string]: DailyDelayData[] } = {
  '1-2024': generateConsistentDailyData(1, 2024),   // January 2024
  '2-2024': generateConsistentDailyData(2, 2024),   // February 2024
  '3-2024': generateConsistentDailyData(3, 2024),   // March 2024
  '4-2024': generateConsistentDailyData(4, 2024),   // April 2024
  '5-2024': generateConsistentDailyData(5, 2024),   // May 2024
  '6-2024': generateConsistentDailyData(6, 2024),   // June 2024
  '7-2024': generateConsistentDailyData(7, 2024),   // July 2024
  '8-2024': generateConsistentDailyData(8, 2024),   // August 2024
  '9-2024': generateConsistentDailyData(9, 2024),   // September 2024
  '10-2024': generateConsistentDailyData(10, 2024), // October 2024
  '11-2024': generateConsistentDailyData(11, 2024), // November 2024
  '12-2024': generateConsistentDailyData(12, 2024), // December 2024
  '1-2023': generateConsistentDailyData(1, 2023),   // January 2023
  '2-2023': generateConsistentDailyData(2, 2023),   // February 2023
  '3-2023': generateConsistentDailyData(3, 2023),   // March 2023
  '4-2023': generateConsistentDailyData(4, 2023),   // April 2023
  '5-2023': generateConsistentDailyData(5, 2023),   // May 2023
  '6-2023': generateConsistentDailyData(6, 2023),   // June 2023
  '7-2023': generateConsistentDailyData(7, 2023),   // July 2023
  '8-2023': generateConsistentDailyData(8, 2023),   // August 2023
  '9-2023': generateConsistentDailyData(9, 2023),   // September 2023
  '10-2023': generateConsistentDailyData(10, 2023), // October 2023
  '11-2023': generateConsistentDailyData(11, 2023), // November 2023
  '12-2023': generateConsistentDailyData(12, 2023), // December 2023
  '1-2022': generateConsistentDailyData(1, 2022),   // January 2022
  '2-2022': generateConsistentDailyData(2, 2022),   // February 2022
  '3-2022': generateConsistentDailyData(3, 2022),   // March 2022
  '4-2022': generateConsistentDailyData(4, 2022),   // April 2022
  '5-2022': generateConsistentDailyData(5, 2022),   // May 2022
  '6-2022': generateConsistentDailyData(6, 2022),   // June 2022
  '7-2022': generateConsistentDailyData(7, 2022),   // July 2022
  '8-2022': generateConsistentDailyData(8, 2022),   // August 2022
  '9-2022': generateConsistentDailyData(9, 2022),   // September 2022
  '10-2022': generateConsistentDailyData(10, 2022), // October 2022
  '11-2022': generateConsistentDailyData(11, 2022), // November 2022
  '12-2022': generateConsistentDailyData(12, 2022)  // December 2022
};

// Mock Top Companies Data
export const mockTopCompanies: TopCompany[] = [
  { id: '1', name: 'Mahyco Seeds Ltd', count: 145, department: Department.SEEDS },
  { id: '2', name: 'Bayer CropScience', count: 132, department: Department.SEEDS },
  { id: '3', name: 'Syngenta India', count: 128, department: Department.SEEDS },
  { id: '4', name: 'Pioneer Hi-Bred', count: 115, department: Department.SEEDS },
  { id: '5', name: 'Kaveri Seeds', count: 98, department: Department.SEEDS },
  { id: '6', name: 'Coromandel International', count: 185, department: Department.FERTILIZERS },
  { id: '7', name: 'Indian Farmers Fertiliser', count: 165, department: Department.FERTILIZERS },
  { id: '8', name: 'Rashtriya Chemicals', count: 142, department: Department.FERTILIZERS },
  { id: '9', name: 'National Fertilizers', count: 138, department: Department.FERTILIZERS },
  { id: '10', name: 'Chambal Fertilizers', count: 125, department: Department.FERTILIZERS },
  { id: '11', name: 'UPL Limited', count: 195, department: Department.PESTICIDES },
  { id: '12', name: 'Rallis India', count: 175, department: Department.PESTICIDES },
  { id: '13', name: 'Bayer CropScience', count: 158, department: Department.PESTICIDES },
  { id: '14', name: 'Syngenta India', count: 145, department: Department.PESTICIDES },
  { id: '15', name: 'BASF India', count: 132, department: Department.PESTICIDES }
];

// Mock Approvals Data
export const mockApprovals: ApprovalData[] = [
  { department: Department.SEEDS, category: 'Hybrid Crops', count: 450, percentage: 65 },
  { department: Department.SEEDS, category: 'Variety Crops', count: 240, percentage: 35 },
  { department: Department.FERTILIZERS, category: 'NBS Fertilizers', count: 320, percentage: 55 },
  { department: Department.FERTILIZERS, category: 'Non-NBS Fertilizers', count: 260, percentage: 45 },
  { department: Department.PESTICIDES, category: 'Insecticides', count: 380, percentage: 45 },
  { department: Department.PESTICIDES, category: 'Fungicides', count: 290, percentage: 35 },
  { department: Department.PESTICIDES, category: 'Herbicides', count: 165, percentage: 20 }
];

// Update Mock Inspection Data to include company and dealer analysis
export const mockInspections: InspectionData[] = [
  { 
    district: 'Prakasham', 
    companyAnalysis: {
      regularInspections: { complete: 1485, pending: 371, total: 1856 },
      seasonalInspections: { complete: 1192, pending: 371, total: 1563 },
      overallCovered: 132,
      overallMissed: 466
    },
    dealerAnalysis: {
      regularInspections: { complete: 331, pending: 331, total: 662 },
      seasonalInspections: { complete: 497, pending: 331, total: 828 },
      overallCovered: 92,
      overallMissed: 729
    }
  },
  { 
    district: 'Visakhapatnam', 
    companyAnalysis: {
      regularInspections: { complete: 1320, pending: 280, total: 1600 },
      seasonalInspections: { complete: 1050, pending: 350, total: 1400 },
      overallCovered: 145,
      overallMissed: 420
    },
    dealerAnalysis: {
      regularInspections: { complete: 380, pending: 220, total: 600 },
      seasonalInspections: { complete: 450, pending: 250, total: 700 },
      overallCovered: 85,
      overallMissed: 650
    }
  },
  { 
    district: 'East Godavari', 
    companyAnalysis: {
      regularInspections: { complete: 1580, pending: 320, total: 1900 },
      seasonalInspections: { complete: 1280, pending: 320, total: 1600 },
      overallCovered: 158,
      overallMissed: 380
    },
    dealerAnalysis: {
      regularInspections: { complete: 420, pending: 280, total: 700 },
      seasonalInspections: { complete: 520, pending: 280, total: 800 },
      overallCovered: 105,
      overallMissed: 580
    }
  },
  { 
    district: 'West Godavari', 
    companyAnalysis: {
      regularInspections: { complete: 1200, pending: 300, total: 1500 },
      seasonalInspections: { complete: 980, pending: 320, total: 1300 },
      overallCovered: 125,
      overallMissed: 450
    },
    dealerAnalysis: {
      regularInspections: { complete: 350, pending: 250, total: 600 },
      seasonalInspections: { complete: 400, pending: 300, total: 700 },
      overallCovered: 78,
      overallMissed: 680
    }
  },
  { 
    district: 'Guntur', 
    companyAnalysis: {
      regularInspections: { complete: 1650, pending: 350, total: 2000 },
      seasonalInspections: { complete: 1400, pending: 350, total: 1750 },
      overallCovered: 168,
      overallMissed: 350
    },
    dealerAnalysis: {
      regularInspections: { complete: 480, pending: 320, total: 800 },
      seasonalInspections: { complete: 580, pending: 320, total: 900 },
      overallCovered: 115,
      overallMissed: 520
    }
  }
];

// Mock Inventory Data - Top 5 least products
export const mockInventory: InventoryItem[] = [
  { 
    id: '1', 
    productName: 'Onion', 
    department: Department.SEEDS, 
    totalStockReceived: 450, 
    lowStock: 380, 
    balanceStock: 70, 
    lastUpdated: '2024-01-15' 
  },
  { 
    id: '2', 
    productName: 'Paddy', 
    department: Department.SEEDS, 
    totalStockReceived: 520, 
    lowStock: 180, 
    balanceStock: 340, 
    lastUpdated: '2024-01-14' 
  },
  { 
    id: '3', 
    productName: 'Cotton', 
    department: Department.SEEDS, 
    totalStockReceived: 329, 
    lowStock: 272, 
    balanceStock: 48, 
    lastUpdated: '2024-01-13' 
  },
  { 
    id: '4', 
    productName: 'Mirchi', 
    department: Department.SEEDS, 
    totalStockReceived: 680, 
    lowStock: 220, 
    balanceStock: 460, 
    lastUpdated: '2024-01-12' 
  },
  { 
    id: '5', 
    productName: 'Tomato', 
    department: Department.SEEDS, 
    totalStockReceived: 390, 
    lowStock: 180, 
    balanceStock: 210, 
    lastUpdated: '2024-01-11' 
  }
];

// Mock Rejection Data
export const mockRejections: RejectionData[] = [
  { district: 'Visakhapatnam', rejectedCount: 12, month: 'January', year: 2024 },
  { district: 'East Godavari', rejectedCount: 8, month: 'January', year: 2024 },
  { district: 'West Godavari', rejectedCount: 15, month: 'January', year: 2024 },
  { district: 'Krishna', rejectedCount: 10, month: 'January', year: 2024 },
  { district: 'Guntur', rejectedCount: 6, month: 'January', year: 2024 },
  { district: 'Prakasam', rejectedCount: 18, month: 'January', year: 2024 },
  { district: 'Nellore', rejectedCount: 14, month: 'January', year: 2024 },
  { district: 'Chittoor', rejectedCount: 9, month: 'January', year: 2024 },
  { district: 'Anantapur', rejectedCount: 11, month: 'January', year: 2024 },
  { district: 'Kurnool', rejectedCount: 13, month: 'January', year: 2024 },
  { district: 'YSR Kadapa', rejectedCount: 7, month: 'January', year: 2024 },
  { district: 'Srikakulam', rejectedCount: 16, month: 'January', year: 2024 },
  { district: 'Vizianagaram', rejectedCount: 5, month: 'January', year: 2024 }
];

// Mock Application Details Data
export const mockApplicationDetails: ApplicationDetail[] = [
  {
    id: 'APP001',
    companyName: 'Mahyco Seeds Ltd',
    applicationDate: '2024-01-15',
    category: 'Hybrid Crops',
    productName: 'Maize Hybrid MH-101',
    status: 'APPROVED',
    officer: 'Dr. Rajesh Kumar',
    district: 'Guntur',
    daysInProcess: 12,
    lastUpdated: '2024-01-27'
  },
  {
    id: 'APP002',
    companyName: 'Bayer CropScience',
    applicationDate: '2024-01-18',
    category: 'Variety Crops',
    productName: 'Cotton Variety BG-II',
    status: 'IN_PROGRESS',
    officer: 'Mrs. Priya Sharma',
    district: 'Krishna',
    daysInProcess: 25,
    lastUpdated: '2024-02-12'
  },
  {
    id: 'APP003',
    companyName: 'Syngenta India',
    applicationDate: '2024-01-20',
    category: 'Hybrid Crops',
    productName: 'Tomato Hybrid SYN-205',
    status: 'ON_HOLD',
    officer: 'Mr. Suresh Reddy',
    district: 'Visakhapatnam',
    daysInProcess: 45,
    lastUpdated: '2024-03-05'
  },
  {
    id: 'APP004',
    companyName: 'Pioneer Hi-Bred',
    applicationDate: '2024-01-22',
    category: 'Hybrid Crops',
    productName: 'Sunflower Hybrid PHB-3086',
    status: 'RETURNED',
    officer: 'Dr. Lakshmi Devi',
    district: 'East Godavari',
    daysInProcess: 18,
    lastUpdated: '2024-02-09'
  },
  {
    id: 'APP005',
    companyName: 'Kaveri Seeds',
    applicationDate: '2024-01-25',
    category: 'Variety Crops',
    productName: 'Rice Variety KV-447',
    status: 'APPROVED',
    officer: 'Mr. Venkat Rao',
    district: 'West Godavari',
    daysInProcess: 15,
    lastUpdated: '2024-02-09'
  },
  {
    id: 'APP006',
    companyName: 'Coromandel International',
    applicationDate: '2024-01-28',
    category: 'NBS Fertilizers',
    productName: 'Urea 46% N',
    status: 'IN_PROGRESS',
    officer: 'Dr. Ramesh Babu',
    district: 'Guntur',
    daysInProcess: 32,
    lastUpdated: '2024-03-01'
  },
  {
    id: 'APP007',
    companyName: 'UPL Limited',
    applicationDate: '2024-01-30',
    category: 'Insecticides',
    productName: 'Chlorpyrifos 20% EC',
    status: 'APPROVED',
    officer: 'Mrs. Sailaja Kumari',
    district: 'Prakasam',
    daysInProcess: 22,
    lastUpdated: '2024-02-21'
  },
  {
    id: 'APP008',
    companyName: 'Rallis India',
    applicationDate: '2024-02-02',
    category: 'Fungicides',
    productName: 'Mancozeb 75% WP',
    status: 'ON_HOLD',
    officer: 'Mr. Krishna Murthy',
    district: 'Nellore',
    daysInProcess: 38,
    lastUpdated: '2024-03-12'
  },
  {
    id: 'APP009',
    companyName: 'BASF India',
    applicationDate: '2024-02-05',
    category: 'Herbicides',
    productName: 'Glyphosate 41% SL',
    status: 'APPROVED',
    officer: 'Dr. Madhavi Latha',
    district: 'Chittoor',
    daysInProcess: 19,
    lastUpdated: '2024-02-24'
  },
  {
    id: 'APP010',
    companyName: 'Chambal Fertilizers',
    applicationDate: '2024-02-08',
    category: 'Non-NBS Fertilizers',
    productName: 'DAP 18-46-0',
    status: 'IN_PROGRESS',
    officer: 'Mr. Ravi Kumar',
    district: 'Anantapur',
    daysInProcess: 28,
    lastUpdated: '2024-03-08'
  }
];
