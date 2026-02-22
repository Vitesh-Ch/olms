import { NextRequest, NextResponse } from 'next/server';
import { Prisma, Department, Level, Category } from '@prisma/client';
import { setSystemRole } from '../../../../actions/utils/rls/setSessionVariables';
import { Address } from '@/sharedinterfaces/address/address.interface';

// Partial typed interface for the query structure we need
interface LocalLicenseWhereInput {
    status?: 'APPROVED';
    isDeleted?: boolean;
    applications?: {
        some: {
            isDeleted?: boolean;
            applicationForm: {
                department?: Department;
                level?: Level;
                category?: Category;
                subCategory?: string;
            }
        }
    };
    AND?: any[]; // Using any[] for flexibility with Prisma's recursive AND
    OR?: any[];
}

interface DealerRequest {
    department: string;
    level?: string;
    category?: string;
    subCategory?: string;
    districtCode?: string;
    mandalCode?: string;
    villageCode?: string;
}

interface DealerResponse {
      dealerName: string;
    dealerMobile: string;
    dealerAddress?: Address;

    firms: Array<{
        licenseNumber: string;
        licenseType: 'NEW' | 'RENEWAL';
        firmName: string;
        firmAddress: Address;
        department: Department;
        category: Category;
        subCategory?: string;
        retailType?: string;
    }>;
}

const getFirmName = (formData: any, applicant: any): string => {
    if (!formData) return applicant?.companyName || applicant?.fullName || 'Unknown Firm';
    if (formData.firmDetails?.firmName) return formData.firmDetails.firmName;
    if (formData.insecticideFirmDetails?.firmName) return formData.insecticideFirmDetails.firmName;
    if (formData.insecticideFirmDetails?.concernName) return formData.insecticideFirmDetails.concernName;
    if (formData.nonFumigationFirmDetails?.firmName) return formData.nonFumigationFirmDetails.firmName;
    if (formData.fumigationFirmDetails?.firmName) return formData.fumigationFirmDetails.firmName;
    if (formData.pesticidesFumigationFirmDetails?.firmName) return formData.pesticidesFumigationFirmDetails.firmName;
    if (formData.mainManufactureUnitDetails?.firmName) return formData.mainManufactureUnitDetails.firmName;
    if (formData.firmName && typeof formData.firmName === 'string') return formData.firmName;
    if (formData.businessDetails?.nameOfConcern) return formData.businessDetails.nameOfConcern;
    if (formData.manufacturerName) return formData.manufacturerName;
    if (formData.companyName) return formData.companyName;
    if (formData.name) return formData.name;
    try {
        if (formData && typeof formData === 'object') {
            for (const key of Object.keys(formData)) {
                if (typeof formData[key] === 'object' && formData[key]?.firmName) return formData[key].firmName;
            }
        }
    } catch (e) { }
    return applicant?.companyName || applicant?.fullName || 'N/A';
};

const getAddressObject = (data: any, dept: Department): Address | null => {
    if (!data) return null;
    if (data.saleAddress) return data.saleAddress;
    if (data.addressOfManufacturingUnit) return data.addressOfManufacturingUnit;
    if (data.premisesAddress) return data.premisesAddress;
    if (data.salePointAddress) {
        if (data.salePointAddress.address) return data.salePointAddress.address;
        if (data.salePointAddress.district) return data.salePointAddress;
    }
    if (data.mainManufactureUnitDetails) return data.mainManufactureUnitDetails;
    if (data.manufactureUnitDetail) return data.manufactureUnitDetail;
    if (data.manufacturingAddress) return data.manufacturingAddress;
    if (data.godownAddress) return data.godownAddress;
    return null;
}

const getApplicantAddressFromApplication = (application: any): Address | undefined => {
    const formData =
        application?.formData &&
        typeof application.formData === 'object' &&
        !Array.isArray(application.formData)
            ? application.formData
            : undefined;

    const renewalData =
        application?.renewalData &&
        typeof application.renewalData === 'object'
            ? application.renewalData
            : undefined;

    // 1️⃣ NEW application
    if (!renewalData) {
        return (
            formData?.applicantAddress ||
            formData?.permanentAddress ||
            formData?.postalAddress
        );
    }

    // 2️⃣ RENEWAL with applicant address change
    if (renewalData?.renewalFormData?.isApplicantAddressChange) {
        return (
            renewalData?.renewalFormData?.praposedData?.applicantAddress ||
            formData?.permanentAddress ||
            formData?.postalAddress
        );
    }

    // 3️⃣ RENEWAL without change
    return (
        formData?.applicantAddress ||
        formData?.permanentAddress ||
        formData?.postalAddress
    );
};


const mapSubCategory = (input?: string): string | undefined => {
    if (!input) return undefined;
    const s = input.trim().toUpperCase();

    // SEEDS
    if (s === 'NOTIFIED') return 'NOTIFIED';
    if (s === 'NON_NOTIFIED' || s === 'NON NOTIFIED') return 'NON_NOTIFIED';
    if (s === 'BOTH') return 'BOTH';

    // FERTILIZERS
    if (s === 'MANUFACTURING F' || s === 'F') return 'MANUFACTURING_F_LICENSE';
    if (s === 'MANUFACTURING A2' || s === 'A2') return 'MANUFACTURING_A2_LICENSE';

    if (s === 'STATE WHOLESALE' || s === 'WHOLESALE_STATE') return 'WHOLESALE_STATE';
    if (s === 'DISTRICT WHOLESALE' || s === 'WHOLESALE_DISTRICT') return 'WHOLESALE_DISTRICT';
    if (s === 'DIVISIONAL WHOLESALE' || s === 'WHOLESALE_DIVISIONAL') return 'WHOLESALE_DIVISIONAL';

    if (s === 'PRIVATE RETAIL' || s === 'PRIVATE_RETAIL' || s === 'RETAIL_PRIVATE') return 'RETAIL_PRIVATE';
    if (s === 'FPOS' || s === 'FPO' || s === 'RETAIL_FPO' || s === 'FARMER_PRODUCER_ORGANIZATIONS') return 'RETAIL_FPO';
    if (s === 'CO-OPERATIVE SOCIETIES' || s === 'CO_OPERATIVE_SOCIETY' || s === 'RETAIL_COOP') return 'RETAIL_COOP';
    if (s === 'RSKS' || s === 'RSK' || s === 'RETAIL_RSK') return 'RETAIL_RSK';

    // PESTICIDES
    if (s === 'FORMULATIONS') return 'FORMULATIONS';
    if (s === 'TECHNICALS') return 'TECHNICALS';
    if (s === 'BOTH') return 'BOTH';
    if (s === 'NOC_FORM_B') return 'NOC_FORM_B';
    if (s === 'OWN_PRODUCTS_AP') return 'OWN_PRODUCTS_AP';

    return input;
};

// Helper to handle friendly names for Category
const mapCategory = (input?: string): Category | undefined => {
    if (!input) return undefined;
    const s = input.trim().toUpperCase();

    // PESTICIDES Friendly Maps
    if (s === 'MARKETERS') return Category.MARKETING;
    if (s === 'RETAILERS') return Category.INSECTICIDE_LICENSE;

    // FERTILIZERS Maps
    if (s === 'MANUFACTURING') return Category.MANUFACTURING; // Explicitly allowed
    if (s === 'WHOLESALE') return Category.WHOLESALE;
    if (s === 'RETAIL') return Category.RETAIL;

    // Standard Maps
    if (s in Category) return s as Category;

    return undefined;
}

// Helper to build JSON OR filters for locations
const getLocationPathFilters = (fieldToCheck: string, codeToCheck: string) => {
    return [
        { licenseData: { path: ['saleAddress', fieldToCheck], equals: codeToCheck } },
        { licenseData: { path: ['addressOfManufacturingUnit', fieldToCheck], equals: codeToCheck } },
        { licenseData: { path: ['premisesAddress', fieldToCheck], equals: codeToCheck } },
        { licenseData: { path: ['salePointAddress', 'address', fieldToCheck], equals: codeToCheck } },
        { licenseData: { path: ['salePointAddress', fieldToCheck], equals: codeToCheck } },
        { licenseData: { path: ['mainManufactureUnitDetails', fieldToCheck], equals: codeToCheck } },
        { licenseData: { path: ['manufacturingAddress', fieldToCheck], equals: codeToCheck } },
        { licenseData: { path: ['godownAddress', fieldToCheck], equals: codeToCheck } }
    ];
};

// ----------------------------------------------------------------------
// CONSTANTS
// ----------------------------------------------------------------------

const FERTILIZER_RETAIL_MAP: Record<string, string[]> = {
    RETAIL_FPO: ['FPO', 'FPOS', 'FARMER_PRODUCER_ORGANIZATIONS', 'Farmer producer Organizations (FPOs)'],
    RETAIL_COOP: ['CO_OPERATIVE_SOCIETY', 'CO-OPERATIVE SOCIETIES', 'PACS', 'Co-operative Societies'],
    RETAIL_RSK: ['RSK', 'RSKS', 'RYTHU BHAROSA KENDRAS', 'Rythu Bharosa Kendras'],
    RETAIL_PRIVATE: ['PRIVATE', 'PRIVATE DEALER', 'PRIVATE_RETAIL', 'Private', 'Private Dealer']
};

const normalizeAddressCodes = (addr: any) => {
    if (!addr || typeof addr !== 'object') {
        return {};
    }

    return {
        districtCode: addr.districtCode ?? addr.district,
        mandalCode: addr.mandalCode ?? addr.mmc,
        villageCode: addr.villageCode ?? addr.vtc
    };
};

export async function POST(req: NextRequest) {
    const requestId = crypto.randomUUID();
    console.info(`[${requestId}] 🚀 Agricultural Dealers API Request Started`);

    try {
        const body: DealerRequest = await req.json().catch(() => null);

        if (!body || !body.department) {
            console.warn(`[${requestId}] ⚠️ Missing Required Fields:`, body);
            return NextResponse.json({ success: false, message: 'Department is required' }, { status: 400 });
        }

        console.info(`[${requestId}] 📥 Input Payload:`, JSON.stringify(body));

        const deptInput = body.department.toUpperCase();
        const levelInput = body.level?.toUpperCase();

        let dep: Department | undefined;
        if (deptInput === 'SEEDS') dep = Department.SEEDS;
        else if (deptInput === 'FERTILIZERS') dep = Department.FERTILIZERS;
        else if (deptInput === 'PESTICIDES') dep = Department.PESTICIDES;

        let level: Level | undefined;
        if (levelInput === 'STATE') level = Level.STATE;
        else if (levelInput === 'DISTRICT') level = Level.DISTRICT;

        if (!dep) {
            console.error(`[${requestId}] ❌ Invalid Department: ${deptInput}`);
            return NextResponse.json({ success: false, message: 'Invalid department' }, { status: 400 });
        }

        // Validate Level Requirements
        if (dep === Department.FERTILIZERS && body.level) {
            return NextResponse.json({ success: false, message: 'Level should not be provided for FERTILIZERS' }, { status: 400 });
        }
        if (dep !== Department.FERTILIZERS && !level) {
            return NextResponse.json({ success: false, message: 'Level is required for this department' }, { status: 400 });
        }

        // Location Validation
        if (body.villageCode && (!body.districtCode || !body.mandalCode)) {
            return NextResponse.json({ success: false, message: 'Mandal is required when village is provided' }, { status: 400 });
        }
        if (body.mandalCode && !body.districtCode) {
            return NextResponse.json({ success: false, message: 'District is required when mandal is provided' }, { status: 400 });
        }

        // Map Categories
        const cat: Category | undefined = mapCategory(body.category);
        const targetSubCategory = mapSubCategory(body.subCategory);

        console.info(`[${requestId}] 🗺️ Mapped Filters:
      - Department: ${dep}
      - Level: ${level ?? 'N/A'}
      - Category: ${cat ?? 'ANY'} (Input: ${body.category})
      - SubCategory: ${targetSubCategory ?? 'ANY'} (Input: ${body.subCategory})
      - Location: District=${body.districtCode || 'N/A'}, Mandal=${body.mandalCode || 'N/A'}, Village=${body.villageCode || 'N/A'}
    `);

        const result = await setSystemRole(async (tx: Prisma.TransactionClient) => {

            const isFertilizerRetail = dep === Department.FERTILIZERS && cat === Category.RETAIL;

            // 1. Construct Base Where Clause
            const whereClause: LocalLicenseWhereInput = {
                status: 'APPROVED',
                isDeleted: false,
                applications: {
                    some: {
                        isDeleted: false,
                        applicationForm: {
                            department: dep,
                            ...(dep !== Department.FERTILIZERS ? { level } : {}),
                            ...(cat ? { category: cat } : {}),
                            // Skip subCategory filter for Fertilizers Retail (Handled via JSON)
                            ...(targetSubCategory && !isFertilizerRetail ? { subCategory: targetSubCategory } : {})
                        }
                    }
                }
            };

            // 2. Handle Specialized Filtering (JSON)
            const conditions: any[] = [];

            // A. Fertilizers Retail SubCategory JSON Filter
            if (isFertilizerRetail && targetSubCategory) {
                const jsonValues = FERTILIZER_RETAIL_MAP[targetSubCategory];

                if (jsonValues && jsonValues.length > 0) {
                    console.info(`[${requestId}] 🔍 Applied Fertilizer Retail Filter: '${targetSubCategory}' ->`, jsonValues);
                    conditions.push({
                        OR: jsonValues.map(v => ({
                            licenseData: {
                                path: ['retailLicenseType'],
                                string_contains: v

                            }
                        }))
                    });
                } else {
                    console.warn(`[${requestId}] ⚠️ Unknown SubCategory for Fertilizer Retail: ${targetSubCategory}`);
                }
            }

            // B. Location Filtering (JSON Paths)
            if (body.districtCode) {
                const dVal = String(body.districtCode);
                conditions.push({ OR: [...getLocationPathFilters('district', dVal), ...getLocationPathFilters('districtCode', dVal)] });
            }
            if (body.mandalCode) {
                const mVal = String(body.mandalCode);
                conditions.push({ OR: [...getLocationPathFilters('mmc', mVal), ...getLocationPathFilters('mandalCode', mVal)] });
            }
            if (body.villageCode) {
                const vVal = String(body.villageCode);
                conditions.push({ OR: [...getLocationPathFilters('vtc', vVal), ...getLocationPathFilters('villageCode', vVal)] });
            }

            // Apply collected conditions
            if (conditions.length > 0) {
                if (!whereClause.AND) whereClause.AND = [];
                (whereClause.AND as any[]).push(...conditions);
            }

            const licenses = await tx.license.findMany({
                where: whereClause as Prisma.LicenseFindManyArgs['where'],
                include: {
                    applicant: true,
                    applications: {
                        where: { isDeleted: false },
                        include: { applicationForm: true },
                        // take: 1
                    }
                },
                // take: 100, // Safety limit
                orderBy: { createdTimeStamp: 'desc' }
            });

            console.info(`[${requestId}] ✅ DB Matches Found: ${licenses.length}`);

            const dealerMap = new Map<string, DealerResponse>();

            for (const lic of licenses) {
                const applicant = lic.applicant;
                const data = lic.licenseData as any;
                const application = lic.applications?.[0];
                const licenseType: 'NEW' | 'RENEWAL' =
                    application?.existingLicenseId || application?.renewalData
                        ? 'RENEWAL'
                        : 'NEW';
                
                // Get Firm Address for filtering (Required Logic)
                const firmAddress = getAddressObject(data, dep!);
                if (!firmAddress) continue; // Skip if no address to display/filter

                // Location Filtering logic using firmAddress
                const normalized = normalizeAddressCodes(firmAddress);
                const checkMatch = (val: string | undefined, reqVal: string) =>
                    val && String(val) === String(reqVal);

                if (body.districtCode || body.mandalCode || body.villageCode) {
                     if (body.districtCode && !checkMatch(normalized.districtCode, body.districtCode)) {
                        continue;
                    }
                    if (body.mandalCode && !checkMatch(normalized.mandalCode, body.mandalCode)) {
                         continue;
                    }
                    if (body.villageCode && !checkMatch(normalized.villageCode, body.villageCode)) {
                         continue;
                    }
                }

                // Prepare Dealer Entry if not exists
                if (!dealerMap.has(applicant.id)) {
                    const applicantAddress = getApplicantAddressFromApplication(application);
                    dealerMap.set(applicant.id, {
                       
                        dealerName: applicant.companyName || applicant.fullName || 'N/A',
                        dealerMobile: applicant.mobileNumber,
                        dealerAddress: applicantAddress,
                        firms: [],
                        // @ts-ignore - Internal property for deduplication
                        _seenLicenses: new Set<string>()
                    });
                }
               
                const dealerEntry = dealerMap.get(applicant.id)! as any;
                const dedupeKey = `${lic.licenseNumber ?? 'N/A'}::${licenseType}`;

                if (dealerEntry._seenLicenses.has(dedupeKey)) {
                    continue; // 🚫 skip duplicate
                }

                dealerEntry._seenLicenses.add(dedupeKey);

                const appForm = lic.applications?.[0]?.applicationForm;

                dealerMap.get(applicant.id)!.firms.push({
                    licenseNumber: lic.licenseNumber ?? 'N/A',
                    licenseType,
                    firmName: getFirmName(data, applicant),
                    firmAddress,
                    department: dep!,
                    category: appForm?.category!,
                    subCategory: appForm?.subCategory,
                    retailType:
                        dep === Department.FERTILIZERS &&
                            appForm?.category === Category.RETAIL
                            ? data?.retailLicenseType
                            : undefined
                });
            }
            
            // Clean up internal _seenLicenses property before returning
            return Array.from(dealerMap.values()).map((entry: any) => {
                const { _seenLicenses, ...publicData } = entry;
                return publicData as DealerResponse;
            });
        });

        return NextResponse.json({
            success: true,
            data: result
        });

    } catch (error) {
        console.error(`[${requestId}] 🔥 Error Processing Request:`, error);
        return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
    }
}