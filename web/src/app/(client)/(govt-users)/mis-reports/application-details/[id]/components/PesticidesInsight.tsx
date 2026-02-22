import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    User,
    MapPin,
    GraduationCap,
    Beaker,
    FileText,
    FlaskConical,
    FileCheck,
    Warehouse,
    Factory,
    Building,
    ShieldCheck,
    Info,
} from 'lucide-react';
import { decryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { PesticidesFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { getDistrictName, getMandalName, getVillageName } from '@/components/utils/helpers';

// Extended Address interface for View layer to handle hydrated fields and nesting
interface DisplayAddress extends Address {
    [key: string]: any; // Allow flexible property access for varied backend responses
    districtName?: string;
    mandalName?: string;
    villageName?: string;
    streetName?: string;
    pincode?: string;
    address?: DisplayAddress; // Handle nested address: { address: { ... } }
}

const InfoRow = ({ label, value }: { label: string; value: string | number | undefined | null | boolean }) => (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-3 border-b last:border-0 hover:bg-gray-50/50 transition-colors">
        <div className="text-sm font-medium text-gray-500">{label}</div>
        <div className="text-sm text-gray-900 font-semibold sm:col-span-2 break-words">
            {value !== null && value !== undefined && value !== '' ? String(value) : '-'}
        </div>
    </div>
);

const AddressRow = ({ label, address }: { label: string; address: DisplayAddress | undefined }) => {
    if (!address) return null;

    // Normalize nested address
    const addr = address.address || address;

    // Helper to get value checking multiple possible keys
    const getValue = (...keys: string[]) => {
        for (const key of keys) {
            if (addr[key] && addr[key] !== '') return addr[key];
        }
        return null;
    };

    const doorNo = getValue('doorNo', 'doorNumber');
    const street = getValue('streetName', 'location', 'street', 'locality');
    let village = getValue('villageName', 'village', 'vtc', 'town', 'city');
    let mandal = getValue('mandalName', 'mandal', 'mmc', 'subDivision', 'municipality');
    let district = getValue('districtName', 'district');
    const state = getValue('state', 'stateName');
    const pincode = getValue('pincode', 'pinCode', 'zipCode');

    // Attempt to convert codes to names if not already names
    const districtCode = addr.district || district;

    if (district && !isNaN(Number(district))) {
        const dName = getDistrictName(district);
        if (dName) district = dName;
    }

    if (mandal && !isNaN(Number(mandal)) && districtCode) {
        const mName = getMandalName(districtCode, mandal);
        if (mName) mandal = mName;
    }

    if (village && !isNaN(Number(village)) && districtCode) {
        const mandalCode = addr.mandal || addr.mmc;
        if (mandalCode) {
            const vName = getVillageName(districtCode, mandalCode, village);
            if (vName) village = vName;
        }
    }

    // Check if we have any distinct address parts to show, otherwise show nothing or fallback
    const hasAddressParts = doorNo || street || village || mandal || district || state || pincode;

    return (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 py-4 border-b last:border-0 hover:bg-gray-50/50 transition-colors p-3 rounded-md">
            <div className="sm:col-span-3 text-sm font-medium text-gray-500 self-center">{label}</div>

            {hasAddressParts ? (
                <div className="sm:col-span-9 grid grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-6">
                    {doorNo && (
                        <div className="flex flex-col">
                            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Door No</span>
                            <span className="text-sm font-semibold text-gray-800">{doorNo}</span>
                        </div>
                    )}
                    {street && (
                        <div className="flex flex-col">
                            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Location/Street</span>
                            <span className="text-sm font-semibold text-gray-800">{street}</span>
                        </div>
                    )}
                    {village && (
                        <div className="flex flex-col">
                            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Village/Town</span>
                            <span className="text-sm font-semibold text-gray-800">{village}</span>
                        </div>
                    )}
                    {mandal && (
                        <div className="flex flex-col">
                            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
                                Mandal/Municipality
                            </span>
                            <span className="text-sm font-semibold text-gray-800">{mandal}</span>
                        </div>
                    )}
                    {district && (
                        <div className="flex flex-col">
                            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">District</span>
                            <span className="text-sm font-semibold text-gray-800">{district}</span>
                        </div>
                    )}
                    {state && (
                        <div className="flex flex-col">
                            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">State</span>
                            <span className="text-sm font-semibold text-gray-800">{state}</span>
                        </div>
                    )}
                    {pincode && (
                        <div className="flex flex-col">
                            <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Pincode</span>
                            <span className="text-sm font-semibold text-gray-800">{pincode}</span>
                        </div>
                    )}
                </div>
            ) : (
                <div className="sm:col-span-9 text-sm text-gray-400 italic">Address details not available</div>
            )}
        </div>
    );
};

const Section = ({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) => (
    <Card className="mb-6 shadow-sm hover:shadow-md transition-shadow duration-200">
        <CardHeader className="bg-gray-50/50 border-b pb-4">
            <CardTitle className="flex items-center space-x-2 text-base text-gray-800">
                <Icon className="w-5 h-5 text-green-600" />
                <span>{title}</span>
            </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">{children}</CardContent>
    </Card>
);

const LicenseRow = ({ unit, title }: { unit: any; title: string }) => (
    <div className="mb-4 p-4 bg-gray-50 rounded-lg last:mb-0 border border-gray-100">
        <h4 className="font-semibold text-sm mb-2 text-blue-700">{title}</h4>
        <InfoRow label="Firm Name" value={unit.firmName} />
        <InfoRow label="License No" value={unit.licenseNo} />
        <InfoRow
            label="Validity"
            value={
                unit.validity ||
                (unit.validUpto ? new Date(unit.validUpto).toLocaleDateString() : '-') ||
                (unit.dateOfValidity ? new Date(unit.dateOfValidity).toLocaleDateString() : '-')
            }
        />

        {/* Unit Address - Use AddressRow if possible, but unit usually has flat structure in this display context */}
        {unit.address && typeof unit.address === 'object' ? (
            <AddressRow label="Address" address={unit.address} />
        ) : (
            <InfoRow label="Address" value={unit.address || unit.manufactureAddress?.villageName} />
        )}

        {/* Pesticides List */}
        {unit.pesticides && unit.pesticides.length > 0 && (
            <div className="mt-3">
                <h5 className="text-xs font-semibold text-gray-500 uppercase mb-2">Approved Products</h5>
                <div className="pl-4 border-l-2 border-primary/20">
                    {unit.pesticides.map((p: any, i: number) => (
                        <div key={i} className="text-sm py-1">
                            <span className="font-medium">{p.name || p.pesticidesName}</span>
                            {p.tradeName && <span className="text-gray-500"> ({p.tradeName})</span>}
                            {p.cibrcRegistrationNo && (
                                <span className="text-xs text-gray-400 block">CIBRC: {p.cibrcRegistrationNo}</span>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        )}
    </div>
);

export const PesticidesInsight = ({ formData }: { formData: PesticidesFormDataType }) => {
    if (!formData) return <div>No data available</div>;

    // Render Helpers (using 'in' operator for type narrowing)

    const renderFirmDetails = () => {
        if ('firmDetails' in formData) {
            return (
                <Section title="Firm Details" icon={Building}>
                    <InfoRow label="Firm Name" value={formData.firmDetails.firmName} />
                    <InfoRow label="Firm Type" value={formData.firmDetails.firmType} />
                </Section>
            );
        }
        if ('insecticideFirmDetails' in formData) {
            return (
                <Section title="Firm Details" icon={Building}>
                    <InfoRow label="Firm Name" value={formData.insecticideFirmDetails.firmName} />
                    <InfoRow label="Concern Name" value={formData.insecticideFirmDetails.concernName} />
                    <InfoRow label="Dealer Type" value={formData.insecticideFirmDetails.dealerType} />
                </Section>
            );
        }
        if ('fumigationFirmDetails' in formData) {
            return (
                <Section title="Fumigation Firm Details" icon={Building}>
                    <InfoRow label="Firm Name" value={formData.fumigationFirmDetails.firmName} />
                    <InfoRow label="Firm Status" value={formData.fumigationFirmDetails.firmStatus} />
                </Section>
            );
        }
        if ('nonFumigationFirmDetails' in formData) {
            return (
                <Section title="Firm Details" icon={Building}>
                    <InfoRow label="Firm Name" value={formData.nonFumigationFirmDetails.firmName} />
                    <InfoRow label="Firm Type" value={formData.nonFumigationFirmDetails.firmType} />
                    <InfoRow label="ID Number" value={formData.nonFumigationFirmDetails.idNumber} />
                </Section>
            );
        }
        return null;
    };

    const renderAddresses = () => {
        return (
            <>
                {/* Manufacturing Address */}
                {'manufacturingAddress' in formData && (
                    <Section title="Manufacturing Address" icon={Factory}>
                        <AddressRow label="Address" address={formData.manufacturingAddress as DisplayAddress} />
                    </Section>
                )}
                {'premisesAddress' in formData && (
                    <Section title="Premises Address" icon={Factory}>
                        <AddressRow label="Address" address={formData.premisesAddress as DisplayAddress} />
                    </Section>
                )}
                {/* Storage / Godown */}
                {'storageAddress' in formData && (
                    <Section title="Storage Address" icon={Warehouse}>
                        {Array.isArray(formData.storageAddress) ? (
                            formData.storageAddress.map((addr: any, idx: number) => (
                                <AddressRow key={idx} label={`Storage #${idx + 1}`} address={addr} />
                            ))
                        ) : (
                            <AddressRow label="Storage Address" address={formData.storageAddress as DisplayAddress} />
                        )}
                    </Section>
                )}
                {'godownAddress' in formData && (
                    <Section title="Godown Address" icon={Warehouse}>
                        {Array.isArray(formData.godownAddress) ? (
                            formData.godownAddress.map((addr: any, idx: number) => (
                                <AddressRow key={idx} label={`Godown #${idx + 1}`} address={addr} />
                            ))
                        ) : (
                            // @ts-ignore - Sometimes single object
                            <AddressRow label="Godown Address" address={formData.godownAddress} />
                        )}
                    </Section>
                )}
                {'stockedAddress' in formData && (
                    <Section title="Stocked Address" icon={Warehouse}>
                        <AddressRow label="Stocked Address" address={formData.stockedAddress as DisplayAddress} />
                    </Section>
                )}
                {/* Sale Point */}
                {'saleAddress' in formData && (
                    <Section title="Sale Address" icon={MapPin}>
                        {Array.isArray(formData.saleAddress)
                            ? formData.saleAddress.map((addr: any, idx: number) => (
                                  <AddressRow key={idx} label={`Sale Point #${idx + 1}`} address={addr} />
                              ))
                            : null}
                    </Section>
                )}
                {'salePointAddress' in formData && formData.salePointAddress && (
                    <Section title="Sale Point Address" icon={MapPin}>
                        {Array.isArray(formData.salePointAddress) ? (
                            (formData.salePointAddress as any[]).map((addr: any, idx: number) => (
                                <AddressRow key={idx} label={`Sale Point #${idx + 1}`} address={addr} />
                            ))
                        ) : (
                            <AddressRow label="Sale Point" address={formData.salePointAddress as any} />
                        )}
                    </Section>
                )}
            </>
        );
    };

    const renderQualifications = () => {
        return (
            <>
                {'applicantQualification' in formData && (
                    <Section title="Applicant Qualification" icon={GraduationCap}>
                        <InfoRow label="Qualification" value={formData.applicantQualification.qualification} />
                        <InfoRow label="Experience" value={formData.applicantQualification.experience} />
                        <InfoRow label="Designation" value={formData.applicantQualification.designation} />
                    </Section>
                )}
                {'insecticideApplicantQualification' in formData && (
                    <Section title="Applicant Qualification" icon={GraduationCap}>
                        <InfoRow label="Qualification" value={formData.insecticideApplicantQualification.qualification} />
                        <InfoRow label="Experience" value={formData.insecticideApplicantQualification.experience} />
                        <InfoRow label="Sales Turn Over" value={formData.insecticideApplicantQualification.salesTurnOver} />
                    </Section>
                )}
                {/* Chemist / Staff */}
                {'chemistQualification' in formData &&
                    Array.isArray(formData.chemistQualification) &&
                    formData.chemistQualification.length > 0 && (
                        <Section title="Technical Staff / Chemist Details" icon={FlaskConical}>
                            {formData.chemistQualification.map((chemist: any, idx: number) => (
                                <div key={idx} className="mb-4 p-4 bg-gray-50 rounded-lg last:mb-0 border border-gray-100">
                                    <h4 className="font-semibold text-sm mb-2 text-green-700">Staff #{idx + 1}</h4>
                                    <InfoRow label="Name" value={chemist.name} />
                                    <InfoRow label="Qualification" value={chemist.qualification} />
                                    <InfoRow label="Experience" value={chemist.experience} />
                                    <InfoRow label="Designation" value={chemist.designation} />
                                </div>
                            ))}
                        </Section>
                    )}
            </>
        );
    };

    const renderResponsiblePersons = () => {
        if ('responsiblePersonQualification' in formData) {
            return (
                <Section title="Responsible Persons (Manufacturing)" icon={User}>
                    {formData.responsiblePersonQualification.map((rp: any, idx: number) => (
                        <div key={idx} className="mb-4 p-4 bg-gray-50 rounded-lg last:mb-0 border border-gray-100">
                            <h4 className="font-semibold text-sm mb-2 text-blue-700">Person #{idx + 1}</h4>
                            <InfoRow label="Name" value={rp.name} />
                            <InfoRow label="Qualification" value={rp.qualification} />
                            <InfoRow label="Mobile" value={rp.mobileNumber} />
                            {/* Qualification interface doesn't strictly have email but some extensions might. Handling safely */}
                            <InfoRow label="Email" value={rp.email} />
                        </div>
                    ))}
                </Section>
            );
        }

        return (
            <div className="space-y-6">
                {'responsibleQualityPerson' in formData &&
                    formData.responsibleQualityPerson &&
                    formData.responsibleQualityPerson.length > 0 && (
                        <Section title="Quality Control Persons" icon={User}>
                            {formData.responsibleQualityPerson.map((p, i) => (
                                <div key={i} className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-100">
                                    <h4 className="font-semibold text-sm mb-2 text-blue-700">Person #{i + 1}</h4>
                                    <InfoRow label="Name" value={p.name} />
                                    <InfoRow label="Designation" value={p.designation} />
                                    <InfoRow label="Mobile" value={p.mobileNumber} />
                                </div>
                            ))}
                        </Section>
                    )}
                {'responsibleDayToDayPerson' in formData &&
                    formData.responsibleDayToDayPerson &&
                    formData.responsibleDayToDayPerson.length > 0 && (
                        <Section title="Day to Day Operation Persons" icon={User}>
                            {formData.responsibleDayToDayPerson.map((p, i) => (
                                <div key={i} className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-100">
                                    <h4 className="font-semibold text-sm mb-2 text-blue-700">Person #{i + 1}</h4>
                                    <InfoRow label="Name" value={p.name} />
                                    <InfoRow label="Designation" value={p.designation} />
                                    <InfoRow label="Mobile" value={p.mobileNumber} />
                                </div>
                            ))}
                        </Section>
                    )}
                {'responsibleAuthorizedPerson' in formData &&
                    formData.responsibleAuthorizedPerson &&
                    formData.responsibleAuthorizedPerson.length > 0 && (
                        <Section title="Authorized Persons" icon={User}>
                            {formData.responsibleAuthorizedPerson.map((p, i) => (
                                <div key={i} className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-100">
                                    <h4 className="font-semibold text-sm mb-2 text-blue-700">Person #{i + 1}</h4>
                                    <InfoRow label="Name" value={p.name} />
                                    <InfoRow label="Mobile" value={p.mobileNumber} />
                                </div>
                            ))}
                        </Section>
                    )}
                {'insecticideResponsiblePerson' in formData &&
                    formData.insecticideResponsiblePerson &&
                    formData.insecticideResponsiblePerson.length > 0 && (
                        <Section title="Responsible Persons (Insecticide)" icon={User}>
                            {formData.insecticideResponsiblePerson.map((p: any, i: number) => (
                                <div key={i} className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-100">
                                    <h4 className="font-semibold text-sm mb-2 text-blue-700">Person #{i + 1}</h4>
                                    <InfoRow label="Name" value={p.responsiblePerson?.name} />
                                    <InfoRow label="Designation" value={p.responsiblePerson?.designation} />
                                    <InfoRow label="Father Name" value={p.responsiblePerson?.fatherName} />
                                </div>
                            ))}
                        </Section>
                    )}
            </div>
        );
    };

    const renderSourceOfSupply = () => {
        // Aggregate all source units logic
        const sources: { unit: any; title: string }[] = [];

        if ('mainManufacturingUnitWithinAp' in formData)
            sources.push({ unit: formData.mainManufacturingUnitWithinAp, title: 'Main Manufacturing Unit (AP)' });
        if ('manufacturingUnitWithinAp' in formData && Array.isArray(formData.manufacturingUnitWithinAp)) {
            formData.manufacturingUnitWithinAp.forEach((u, i) =>
                sources.push({ unit: u, title: `Manufacturing Unit (AP) #${i + 1}` })
            );
        }
        if ('manufacturingUnitsOtherThanAp' in formData && Array.isArray(formData.manufacturingUnitsOtherThanAp)) {
            formData.manufacturingUnitsOtherThanAp.forEach((u, i) =>
                sources.push({ unit: u, title: `Manufacturing Unit (Other) #${i + 1}` })
            );
        }
        if ('coMarketingbyOthersManufacturingUnit' in formData && Array.isArray(formData.coMarketingbyOthersManufacturingUnit)) {
            formData.coMarketingbyOthersManufacturingUnit.forEach((u, i) =>
                sources.push({ unit: u, title: `Co-Marketing Unit #${i + 1}` })
            );
        }
        if ('mainManufactureUnitDetails' in formData)
            sources.push({ unit: formData.mainManufactureUnitDetails, title: 'Main Manufacturing Unit' });
        if ('ownManufactureUnitDetails' in formData && Array.isArray(formData.ownManufactureUnitDetails)) {
            formData.ownManufactureUnitDetails.forEach((u, i) =>
                sources.push({ unit: u, title: `Own Manufacturing Unit #${i + 1}` })
            );
        }
        if ('otherManufactureUnitDetails' in formData && Array.isArray(formData.otherManufactureUnitDetails)) {
            formData.otherManufactureUnitDetails.forEach((u, i) =>
                sources.push({ unit: u, title: `Other Manufacturing Unit #${i + 1}` })
            );
        }

        if (sources.length === 0) return null;

        return (
            <Section title="Approved Licenses / Source of Supply" icon={FileCheck}>
                {sources.map((s, idx) => (
                    <LicenseRow key={idx} unit={s.unit} title={s.title} />
                ))}
            </Section>
        );
    };

    // Common applicant
    const applicant = formData.applicantDetails;
    const applicantAddr = formData.applicantAddress as DisplayAddress;

    return (
        <div className="space-y-6">
            {/* 1. Applicant Details - Always Present */}
            <Section title="Applicant Details" icon={User}>
                {/* Normalize Applicant properties access */}
                <InfoRow label="Applicant Name" value={applicant?.fullName} />
                <InfoRow label="Father Name" value={applicant?.fatherName} />
                <InfoRow label="Aadhaar Number" value={decryptAadhaar(applicant?.aadharNumber)} />
                <InfoRow label="Mobile Number" value={applicant?.mobileNumber} />
                <InfoRow label="Email" value={applicant?.emailID} />
                <InfoRow label="Age" value={applicant?.age} />

                <div className="mt-4 border-t pt-4">
                    <AddressRow label="Applicant Address" address={applicantAddr} />
                </div>
            </Section>

            {/* 2. Firm Details */}
            {renderFirmDetails()}

            {/* 3. Addresses */}
            {renderAddresses()}

            {/* 4. Additional Stock Points */}
            {'additionalStockPointAddress' in formData &&
                formData.additionalStockPointAddress &&
                Array.isArray(formData.additionalStockPointAddress) &&
                formData.additionalStockPointAddress.length > 0 && (
                    <Section title="Additional Stock Points" icon={Warehouse}>
                        {formData.additionalStockPointAddress.map((addr: any, idx: number) => (
                            <AddressRow key={idx} label={`Stock Point #${idx + 1}`} address={addr} />
                        ))}
                    </Section>
                )}

            {/* 5. CIBRC Details */}
            {'cibrcDetails' in formData && Array.isArray(formData.cibrcDetails) && formData.cibrcDetails.length > 0 && (
                <Section title="CIBRC Details" icon={ShieldCheck}>
                    {formData.cibrcDetails.map((cibrc: any, idx: number) => (
                        <div key={idx} className="mb-4 p-4 bg-gray-50 rounded-lg last:mb-0 border border-gray-100">
                            <h4 className="font-semibold text-sm mb-2 text-blue-700">CIBRC Certificate #{idx + 1}</h4>

                            <InfoRow label="Product Name" value={cibrc.name || cibrc.productName} />
                            <InfoRow label="Category" value={cibrc.pesticidesCategory} />
                            <InfoRow label="Registration No" value={cibrc.registrationNo} />
                            <InfoRow
                                label="Date of Issue"
                                value={
                                    cibrc.dateOfLicenseIssue
                                        ? new Date(cibrc.dateOfLicenseIssue).toLocaleDateString()
                                        : cibrc.dateOfGrant
                                          ? new Date(cibrc.dateOfGrant).toLocaleDateString()
                                          : '-'
                                }
                            />
                            <InfoRow
                                label="Validity"
                                value={
                                    cibrc.validityType === 'permanent'
                                        ? 'Permanent'
                                        : cibrc.validity
                                          ? new Date(cibrc.validity).toLocaleDateString()
                                          : '-'
                                }
                            />

                            {/* APPCB Operations Details */}
                            {cibrc.appcbOperations && (
                                <div className="mt-4">
                                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 border-b pb-1">
                                        APPCB Operations
                                    </div>
                                    <div className="bg-white p-3 rounded-md border border-gray-200">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-3">
                                            {cibrc.appcbOperations.capacity && (
                                                <div className="flex flex-col">
                                                    <span className="text-xs text-gray-500">Capacity</span>
                                                    <span className="text-sm font-semibold">
                                                        {cibrc.appcbOperations.capacity}
                                                    </span>
                                                </div>
                                            )}
                                            {cibrc.appcbOperations.appcbCapacity && (
                                                <div className="flex flex-col">
                                                    <span className="text-xs text-gray-500">APPCB Capacity</span>
                                                    <span className="text-sm font-semibold">
                                                        {cibrc.appcbOperations.appcbCapacity}
                                                    </span>
                                                </div>
                                            )}
                                            {cibrc.appcbOperations.validity && (
                                                <div className="flex flex-col">
                                                    <span className="text-xs text-gray-500">Validity</span>
                                                    <span className="text-sm font-semibold">
                                                        {new Date(cibrc.appcbOperations.validity).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {cibrc.appcbOperations.formulationType &&
                                            Array.isArray(cibrc.appcbOperations.formulationType) && (
                                                <div>
                                                    <span className="text-xs text-gray-500 block mb-1">Formulation Types</span>
                                                    <div className="flex flex-wrap gap-2">
                                                        {cibrc.appcbOperations.formulationType.map(
                                                            (type: string, tIdx: number) => (
                                                                <span
                                                                    key={tIdx}
                                                                    className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded border border-gray-200"
                                                                >
                                                                    {type.replace(/_/g, ' ')}
                                                                </span>
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </Section>
            )}

            {/* 6. Qualifications */}
            {renderQualifications()}

            {/* 7. Responsible Persons */}
            {renderResponsiblePersons()}

            {/* 8. Other State License */}
            {'otherStateLicense' in formData &&
                formData.otherStateLicense &&
                formData.otherStateLicense.licenses &&
                formData.otherStateLicense.licenses.length > 0 && (
                    <Section title="Other State License Details" icon={Info}>
                        {formData.otherStateLicense.licenses.map((lic: any, idx: number) => (
                            <div key={idx} className="mb-4 p-4 bg-gray-50 rounded-lg last:mb-0 border border-gray-100">
                                <h4 className="font-semibold text-sm mb-2 text-blue-700">License #{idx + 1}</h4>
                                <InfoRow label="License Number" value={lic.licenseNo} />
                                <InfoRow label="State" value={lic.state} />
                                <InfoRow label="Address" value={lic.address} />
                            </div>
                        ))}
                    </Section>
                )}

            {/* 9. Source of Supply / Approved Licenses */}
            {renderSourceOfSupply()}

            {/* 10. Formulations / Technicals */}
            {/* 10. Formulations / Technicals - Infrastructure Details omitted */}

            {/* 11. Challan Details - Always Present */}
            {formData.challanDetails && (
                <Section title="Payment Details" icon={FileText}>
                    <InfoRow label="Challan Number" value={formData.challanDetails.challanNo} />
                    <InfoRow
                        label="Challan Date"
                        value={
                            formData.challanDetails.challanDate
                                ? new Date(formData.challanDetails.challanDate).toLocaleDateString()
                                : '-'
                        }
                    />
                    <InfoRow label="Amount" value={`₹${formData.challanDetails.amount}`} />
                    <InfoRow label="Status" value={formData.challanDetails.paymentStatus} />
                    <InfoRow label="Bank" value={formData.challanDetails.bank} />
                </Section>
            )}
        </div>
    );
};
