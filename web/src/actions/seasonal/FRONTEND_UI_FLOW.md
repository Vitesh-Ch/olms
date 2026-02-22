# Seasonal Inspections Module - Frontend UI Flow Documentation

This document outlines the frontend UI flow and API integration for the Seasonal Inspections Module.

## Overview

The Seasonal Inspections Module allows staff to:
1. View licenses available for seasonal inspection (filtered by criteria)
2. Start a new inspection by randomizing a license
3. Submit completed inspection data
4. View completed inspections grouped by season/year

---

## API Endpoints

### Base URL
All endpoints are prefixed with `/api/seasonal`

### Authentication
All endpoints require Bearer token authentication:
```
Authorization: Bearer <token>
```

---

## UI Flow & API Calls

### Flow 1: View Season/Year Accordions

**Purpose**: Display season/year accordions based on available licenses (not showing individual licenses yet)

#### Step 1: User Selects Filters
User selects:
- **Level**: `DISTRICT` or `STATE`
- **Type**: `SEEDS`, `FERTILIZERS`, or `PESTICIDES` (department)
- **Mandal**: MAO address (mandal code/name)

**Optional**: User may also provide a sale address string for additional filtering

#### Step 2: Call API - Fetch Licenses (for Accordion Headers)

**Endpoint**: `POST /api/seasonal/licenses`

**Request Body**:
```typescript
{
  department: "SEEDS" | "FERTILIZERS" | "PESTICIDES",
  level: "DISTRICT" | "STATE",
  saleAddress?: string,  // Optional: string match in sale address
  maoAddress: string     // Required: Mandal code/name to match with MMC
}
```

**Example Request**:
```json
{
  "department": "SEEDS",
  "level": "DISTRICT",
  "maoAddress": "GUNTUR"
}
```

**Response**:
```typescript
{
  licenses: {
    "kharif_2024": [
      {
        id: "uuid",
        licenseNumber: "LIC-12345",
        licenseData: { ... },
        createdAt: "2024-07-15T10:00:00Z",
        updatedAt: "2024-07-20T12:00:00Z",
        season: "Kharif",
        year: 2024,
        seasonKey: "kharif_2024"
      },
      // ... more licenses
    ],
    "rabi_2024": [ ... ],
    "kharif_2025": [ ... ]
  },
  totalCount: 45
}
```

**UI Display - Accordion Headers Only**:
- Display accordions for each season/year found in response
- Example accordions:
  - "Kharif 2024" (with count badge: 15)
  - "Rabi 2024" (with count badge: 8)
  - "Kharif 2025" (with count badge: 22)
- Show total count of available licenses
- **Do NOT display individual licenses at this stage**
- Accordions are collapsed by default

**Error Handling**:
- `401`: Unauthorized - Redirect to login
- `400`: Bad Request - Show validation error message
- `500`: Server Error - Show generic error message

---

### Flow 2: View Completed Licenses in Accordion

**Purpose**: When user expands an accordion, show only completed inspections for that season/year

#### Step 1: User Clicks Accordion (e.g., "Kharif 2024")

#### Step 2: Call API - Fetch Completed Inspections

**Endpoint**: `GET /api/seasonal/completed`

**Optional Query Parameters**:
- `seasonKey` (string): Filter by season key (e.g., "kharif_2024") - **Recommended for accordion filtering**
- `season` (string): Filter by season (e.g., "Kharif", "Rabi")
- `year` (number): Filter by year (e.g., 2024)

**Note**: If `seasonKey` is provided, it takes precedence over individual `season` and `year` parameters.

**Example Requests**:
```
GET /api/seasonal/completed?seasonKey=kharif_2024
GET /api/seasonal/completed?season=Kharif&year=2024
GET /api/seasonal/completed  (returns all completed inspections)
```

**Response**:
```typescript
{
  inspections: {
    "kharif_2024": [
      {
        id: "uuid",
        licenseId: "uuid",
        licenseNumber: "LIC-12345",
        inspectionData: { ... },
        season: "Kharif",
        year: 2024,
        createdAt: "2024-08-15T14:30:00Z",
        updatedAt: "2024-08-15T14:30:00Z"
      },
      // ... more completed inspections
    ],
    "rabi_2024": [ ... ],
    "kharif_2025": [ ... ]
  },
  totalCount: 120,
  countsBySeason: {
    "kharif_2024": 45,
    "rabi_2024": 38,
    "kharif_2025": 37
  }
}
```

**UI Display - Inside Accordion**:
- **Option 1 (Recommended)**: Call API with `seasonKey` query parameter to fetch only that season/year's inspections
  - Example: `GET /api/seasonal/completed?seasonKey=kharif_2024`
  - More efficient - only fetches needed data
- **Option 2**: Call API without filters and filter on frontend
  - Example: `GET /api/seasonal/completed`
  - Frontend filters by the selected season/year accordion
- Display only completed inspections for that specific season/year
- Show each completed inspection with:
  - License number
  - Inspection date (from inspectionData)
  - Inspector name (from inspectionData)
  - Status/compliance
  - View details button
- If no completed inspections for that season/year, show: "No completed inspections for Kharif 2024"

**Performance Recommendation**: 
- Use `seasonKey` query parameter when expanding accordion for better performance
- This reduces data transfer and improves response time

**Error Handling**:
- `401`: Unauthorized - Redirect to login
- `500`: Server Error - Show error message

---

### Flow 3: Start New Inspection (Randomization + Submission Combined)

**Purpose**: Randomly select one uncompleted license and immediately open inspection form for submission

#### Step 1: User Clicks "Start New" Button

User has already selected:
- Level (district/state)
- Type (department)
- Mandal (MAO address)

**Note**: "Start New" button can be:
- At the top level (for any season/year)
- Inside a specific accordion (for that season/year)

#### Step 2: Call API - Randomize License

**Endpoint**: `POST /api/seasonal/random`

**Request Body**:
```typescript
{
  department: "SEEDS" | "FERTILIZERS" | "PESTICIDES",
  level: "DISTRICT" | "STATE",
  saleAddress?: string,  // Optional
  maoAddress: string     // Required
}
```

**Example Request**:
```json
{
  "department": "SEEDS",
  "level": "DISTRICT",
  "maoAddress": "GUNTUR"
}
```

**Response (Success)**:
```typescript
{
  license: {
    id: "uuid",
    licenseNumber: "LIC-12345",
    licenseData: { ... },
    createdAt: "2024-07-15T10:00:00Z",
    updatedAt: "2024-07-20T12:00:00Z",
    season: "Kharif",
    year: 2024,
    seasonKey: "kharif_2024"
  }
}
```

**Response (No License Available)**:
```typescript
{
  license: null,
  message: "No eligible licenses found for randomization"
}
```

**UI Flow - After Randomization**:
1. Show loading state while API call is in progress
2. If license returned:
   - **Immediately navigate to inspection form**
   - Pre-populate form with license data
   - Display license number, firm details, address
   - Show season/year context (e.g., "Kharif 2024 Inspection")
   - Form is ready for user to fill and submit
3. If no license available:
   - Show message: "No eligible licenses found. All licenses in this mandal have been inspected for the current season."
   - Stay on current page

**Error Handling**:
- `401`: Unauthorized - Redirect to login
- `400`: Bad Request - Show validation error
- `500`: Server Error - Show error message

---

### Flow 4: Submit Inspection Form

**Purpose**: Save completed inspection data (continuation of Flow 3)

#### Step 1: User Fills Inspection Form

Form fields may include:
- Inspection date
- Inspector name
- Findings/observations
- Photos/documents
- Compliance status
- Any other inspection-specific data

**Note**: Form structure depends on department/type requirements.

#### Step 2: User Clicks "Submit" Button

#### Step 3: Call API - Submit Inspection

**Endpoint**: `POST /api/seasonal/submit`

**Request Body**:
```typescript
{
  licenseId: string,        // UUID of the license being inspected
  inspectionData: {         // JSON object with all form fields
    inspectionDate: "2024-08-15",
    inspectorName: "John Doe",
    findings: "...",
    photos: [...],
    complianceStatus: "COMPLIANT",
    // ... other fields
  }
}
```

**Example Request**:
```json
{
  "licenseId": "550e8400-e29b-41d4-a716-446655440000",
  "inspectionData": {
    "inspectionDate": "2024-08-15",
    "inspectorName": "John Doe",
    "headQuarters": "Guntur",
    "firmName": "ABC Seeds",
    "findings": "All requirements met",
    "complianceStatus": "COMPLIANT",
    "documents": []
  }
}
```

**Response**:
```typescript
{
  id: "uuid",                    // Inspection record ID
  licenseId: "uuid",             // License ID
  season: "Kharif",              // Season
  year: 2024,                    // Year
  createdAt: "2024-08-15T14:30:00Z"
}
```

**UI Flow**:
1. Show loading state during submission
2. Validate form data before submission
3. On success:
   - Show success message: "Inspection submitted successfully"
   - Navigate back to accordion view
   - Refresh completed inspections for the relevant season/year
   - The newly submitted inspection will now appear in the accordion's completed list
   - Clear form state
4. On error:
   - Show error message
   - Keep form data for user to retry

**Error Handling**:
- `401`: Unauthorized - Redirect to login
- `400`: Bad Request - Show validation errors
- `409`: Conflict - "Seasonal inspection already exists for this license, season, and year"
- `404`: Not Found - "License not found"
- `500`: Server Error - Show error message

**Important Notes**:
- The system automatically determines season/year from the license's `createdAt` or `updatedAt` date
- Duplicate submissions for the same license/season/year are prevented
- Once submitted, the license will no longer appear in available licenses list
- After submission, refresh the completed inspections to show the new entry

---

## Complete User Journey Example

### Scenario: Staff inspects a Seeds license in Guntur district

1. **Landing Page / Dashboard**
   - User navigates to "Seasonal Inspections" section

2. **Select Filters**
   - User selects:
     - Level: `DISTRICT`
     - Type: `SEEDS`
     - Mandal: `GUNTUR`
   - User clicks "Search" or "View Licenses"
   - **API Call**: `POST /api/seasonal/licenses`
   - **Result**: See accordion headers for each season/year

3. **View Season/Year Accordions**
   - UI shows collapsed accordions:
     - "Kharif 2024" (15 available)
     - "Rabi 2024" (8 available)
     - "Kharif 2025" (22 available)
   - **No individual licenses are displayed at this stage**

4. **Expand Accordion to View Completed Inspections**
   - User clicks "Kharif 2024" accordion
   - **API Call**: `GET /api/seasonal/completed` (if not already loaded)
   - **Result**: Accordion expands showing only completed inspections for Kharif 2024
   - UI displays:
     - License numbers
     - Inspection dates
     - Inspector names
     - View details buttons
   - If no completed inspections: "No completed inspections for Kharif 2024"

5. **Start New Inspection**
   - User clicks "Start New" button (can be at top level or inside accordion)
   - **API Call**: `POST /api/seasonal/random`
   - **Result**: One random license is selected
   - UI immediately navigates to inspection form with pre-filled license data

6. **Fill Inspection Form**
   - User fills in:
     - Inspection date
     - Inspector details
     - Findings
     - Photos/documents
     - Compliance status
   - User clicks "Submit"

7. **Submit Inspection**
   - **API Call**: `POST /api/seasonal/submit`
   - **Result**: Inspection saved successfully
   - UI shows success message
   - Navigate back to accordion view
   - Refresh completed inspections for the relevant season/year
   - The newly submitted inspection now appears in the accordion's completed list

8. **Continue Workflow**
   - User can:
     - Click another accordion to view its completed inspections
     - Click "Start New" again to inspect another license
     - View details of any completed inspection

---

## State Management Recommendations

### Frontend State Structure

```typescript
interface SeasonalInspectionState {
  // Filters
  filters: {
    department: Department | null;
    level: Level | null;
    maoAddress: string | null;
    saleAddress?: string;
  };
  
  // Season/Year Accordions (from /api/seasonal/licenses)
  seasonAccordions: {
    accordions: {
      [seasonKey: string]: {
        season: string;
        year: number;
        count: number; // Count of available licenses
      };
    };
    totalCount: number;
    loading: boolean;
    error: string | null;
  };
  
  // Expanded accordion state
  expandedAccordions: {
    [seasonKey: string]: boolean; // Track which accordions are open
  };
  
  // Completed inspections (from /api/seasonal/completed)
  completedInspections: {
    inspections: GroupedCompletedInspections;
    totalCount: number;
    countsBySeason: Record<string, number>;
    loading: boolean;
    error: string | null;
    loaded: boolean; // Track if completed inspections have been fetched
  };
  
  // Current inspection (for form)
  currentInspection: {
    license: SeasonalLicense | null;
    formData: unknown;
    loading: boolean;
    error: string | null;
  };
}
```

### Recommended Actions/Events

1. **SET_FILTERS** - Update filter selections
2. **FETCH_LICENSES_START** - Begin fetching licenses (for accordion headers)
3. **FETCH_LICENSES_SUCCESS** - Licenses loaded, create accordion headers
4. **FETCH_LICENSES_ERROR** - Error fetching licenses
5. **TOGGLE_ACCORDION** - Expand/collapse accordion
6. **FETCH_COMPLETED_START** - Begin fetching completed inspections
7. **FETCH_COMPLETED_SUCCESS** - Completed inspections loaded
8. **FETCH_COMPLETED_ERROR** - Error fetching completed
9. **RANDOMIZE_LICENSE_START** - Begin randomization (Start New clicked)
10. **RANDOMIZE_LICENSE_SUCCESS** - License selected, navigate to form
11. **RANDOMIZE_LICENSE_ERROR** - Error randomizing
12. **SUBMIT_INSPECTION_START** - Begin submission
13. **SUBMIT_INSPECTION_SUCCESS** - Inspection submitted, refresh completed list
14. **SUBMIT_INSPECTION_ERROR** - Error submitting

---

## Error Scenarios & User Feedback

### No Licenses Available
**Scenario**: User searches but no licenses match criteria
**API Response**: Empty `licenses` object, `totalCount: 0`
**UI Feedback**: "No licenses found matching your criteria. Please adjust filters."

### All Licenses Completed
**Scenario**: All licenses in mandal have been inspected
**API Response**: Empty `licenses` object, `totalCount: 0`
**UI Feedback**: "All licenses in this mandal have been inspected for the current season."

### Randomization Returns Null
**Scenario**: No eligible licenses for randomization
**API Response**: `{ license: null, message: "..." }`
**UI Feedback**: Show message from API, suggest viewing completed inspections or adjusting filters

### Duplicate Submission
**Scenario**: User tries to submit inspection for already-inspected license
**API Response**: `409 Conflict` with error message
**UI Feedback**: "This license has already been inspected for the current season. Please select another license."

### Network Errors
**Scenario**: API call fails due to network issues
**UI Feedback**: "Network error. Please check your connection and try again." with retry button

---

## Season Calculation Logic

The system automatically calculates season from license dates:

- **Kharif**: June (6) → September (9)
- **Rabi**: October (10) → February (2)
- **Year Handling**: 
  - Jan/Feb belong to previous year's Rabi season
  - Example: Jan 2025 = Rabi 2024

**Important**: Season is calculated from license's `createdAt` or `updatedAt` date, not from inspection date.

---

## API Response Times & Performance

### Expected Response Times
- `POST /api/seasonal/licenses`: 500ms - 2s (depends on license count)
- `POST /api/seasonal/random`: 500ms - 2s
- `POST /api/seasonal/submit`: 200ms - 500ms
- `GET /api/seasonal/completed`: 300ms - 1s

### Optimization Recommendations
1. Implement pagination for large license lists
2. Cache completed inspections list
3. Debounce filter changes before API calls
4. Show loading skeletons during API calls
5. Implement optimistic UI updates where appropriate

---

## Testing Checklist

### Frontend Testing Scenarios

1. ✅ Filter selection updates correctly
2. ✅ License list displays grouped by season/year
3. ✅ Randomization selects a license
4. ✅ Form validation works
5. ✅ Submission saves successfully
6. ✅ Completed inspections display correctly
7. ✅ Error messages display appropriately
8. ✅ Loading states show during API calls
9. ✅ Empty states display when no data
10. ✅ Authentication errors redirect to login

---

## Additional Notes

1. **License Filtering**: The system filters licenses based on:
   - Department (SEEDS/FERTILIZERS/PESTICIDES)
   - Level (DISTRICT/STATE)
   - MMC address matching MAO address (mandal)
   - Optional sale address string match

2. **Exclusion Logic**: Licenses are excluded if:
   - They already exist in `seasonal_inspections` table
   - They don't match filter criteria
   - They are deleted (`isDeleted: true`)
   - They are not approved (`status !== APPROVED`)

3. **Season Grouping**: Licenses are automatically grouped by:
   - Season (Kharif/Rabi)
   - Year
   - Format: `{season}_{year}` (e.g., "kharif_2024")

4. **Data Persistence**: Inspection data is stored as JSON in `inspectionData` field, allowing flexible form structures per department/type.

5. **UI Display Logic**:
   - `/api/seasonal/licenses` response is used ONLY to create accordion headers with counts
   - Individual licenses from this API are NOT displayed to the user
   - When accordion is expanded, show only completed inspections from `/api/seasonal/completed` filtered by that season/year
   - "Start New" button triggers randomization, then immediately opens form for submission

6. **Accordion Behavior**:
   - Accordions are collapsed by default
   - Clicking accordion toggles expansion
   - On first expansion, fetch completed inspections if not already loaded
   - Filter completed inspections by the accordion's seasonKey
   - Show count of completed inspections in accordion header (from `countsBySeason`)

7. **Start New Button**:
   - Can be placed at top level (for any season/year) or inside specific accordion
   - Clicking triggers randomization API
   - On success, immediately navigate to inspection form
   - Form is pre-populated with license data
   - User fills form and submits in same flow

---

## Support & Questions

For questions or issues with the Seasonal Inspections Module:
- Check API response error messages
- Verify authentication token is valid
- Ensure filter parameters match expected enum values
- Review server logs for detailed error information

