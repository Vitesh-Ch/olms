import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    User,
    MapPin,
    Warehouse,
    FileText,
    ShoppingBag,
    Factory,
    Users,
    TestTube,
    FileCheck,
    Truck,
    ClipboardList,
    Briefcase,
    FlaskConical,
} from 'lucide-react';
import { getDistrictName, getMandalName, getVillageName, getSubDivisionName } from '@/components/utils/helpers';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { decryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import {
    FertilizersFormDataTypeForManufacturing,
    FertilizersFormDataTypeForRetailAndWholesale,
    FertilizersRenewalDataType,
} from '@/sharedinterfaces/seeds/seedsTypes';
import { FirmDetails } from '@/sharedinterfaces/additionalInterfaces/firmDetails.interface';
import { BusinessDetails } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { findAllFertilizersGrades } from '@/actions/fertilizers/products/fertilizersProducts';

const InfoRow = ({ label, value }: { label: string; value: any }) => (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-3 border-b last:border-0 hover:bg-gray-50/50 transition-colors">
        <div className="text-sm font-medium text-gray-500">{label}</div>
        <div className="text-sm text-gray-900 font-semibold sm:col-span-2 break-words">
            {value !== null && value !== undefined && value !== '' ? String(value) : '-'}
        </div>
    </div>
);

const AddressRow = ({ label, address }: { label: string; address: any }) => {
    if (!address) return null;

    // Helper to resolve name or fallback to original value
    const districtName = getDistrictName(address.district) || address.districtName || address.district;

    let mandalName = address.mandalName;
    if (!mandalName) {
        if (address.district && address.mmc) {
            mandalName = getMandalName(address.district, address.mmc);
        }
        if (!mandalName && address.district && address.subDivision) {
            mandalName = getSubDivisionName(address.district, address.subDivision);
        }
        // Fallback
        if (!mandalName) {
            mandalName = address.mmc || address.subDivision;
        }
    }

    let villageName = address.villageName;
    if (!villageName) {
        if (address.district && address.mmc && address.vtc) {
            villageName = getVillageName(address.district, address.mmc, address.vtc);
        }
        if (!villageName) {
            villageName = address.vtc;
        }
    }

    const pincode = address.pincode || address.pinCode;

    return (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-3 border-b last:border-0 bg-gray-50/50 p-3 rounded-md mb-2">
            <div className="text-sm font-medium text-gray-500 self-center">{label}</div>
            <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2">
                {address.doorNo && (
                    <div>
                        <span className="text-xs text-gray-500 uppercase block tracking-wider">Door No</span>
                        <span className="text-sm font-semibold">{address.doorNo}</span>
                    </div>
                )}
                {(address.streetName || address.location) && (
                    <div>
                        <span className="text-xs text-gray-500 uppercase block tracking-wider">Street/Location</span>
                        <span className="text-sm font-semibold">{address.streetName || address.location}</span>
                    </div>
                )}
                {villageName && (
                    <div>
                        <span className="text-xs text-gray-500 uppercase block tracking-wider">Village/Ward</span>
                        <span className="text-sm font-semibold">{villageName}</span>
                    </div>
                )}
                {mandalName && (
                    <div>
                        <span className="text-xs text-gray-500 uppercase block tracking-wider">Mandal/SubDivision</span>
                        <span className="text-sm font-semibold">{mandalName}</span>
                    </div>
                )}
                {districtName && (
                    <div>
                        <span className="text-xs text-gray-500 uppercase block tracking-wider">District</span>
                        <span className="text-sm font-semibold">{districtName}</span>
                    </div>
                )}
                {address.state && (
                    <div>
                        <span className="text-xs text-gray-500 uppercase block tracking-wider">State</span>
                        <span className="text-sm font-semibold">{address.state}</span>
                    </div>
                )}
                {pincode && (
                    <div>
                        <span className="text-xs text-gray-500 uppercase block tracking-wider">Pincode</span>
                        <span className="text-sm font-semibold">{pincode}</span>
                    </div>
                )}
            </div>
        </div>
    );
};

const Section = ({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) => (
    <Card className="mb-6 shadow-sm hover:shadow-md transition-shadow duration-200">
        <CardHeader className="bg-gray-50/50 border-b pb-4">
            <CardTitle className="flex items-center space-x-2 text-base text-gray-800">
                <Icon className="w-5 h-5 text-blue-600" />
                <span>{title}</span>
            </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">{children}</CardContent>
    </Card>
);

export const FertilizersInsight = ({ formData }: { formData: FertilizersFormDataTypeForManufacturing | FertilizersFormDataTypeForRetailAndWholesale | FertilizersRenewalDataType }) => {
    const [gradeMap, setGradeMap] = useState<Record<string, string>>({});

    useEffect(() => {
        const fetchGrades = async () => {
            try {
                const grades = await findAllFertilizersGrades(true);
                if (grades) {
                    const mapping: Record<string, string> = {};
                    grades.forEach((g: any) => {
                        mapping[g.id] = g.name;
                    });
                    setGradeMap(mapping);
                }
            } catch (error) {
                console.error('Failed to fetch fertilizer grades', error);
            }
        };
        fetchGrades();
    }, []);

    const data: any = React.useMemo(() => {
        if (!formData) return null;

        // Handle Renewal / Amendment Structure
        // Use 'in' check to verify existence of renewal-specific fields
        if ('praposedData' in formData || 'exsistingData' in formData) {
            const renewalData = formData as any;
            const activeData = renewalData.praposedData || renewalData.exsistingData;
            
            if (activeData) {
                return {
                    ...activeData,
                    // Extract root level fields that might not be in proposed data
                    applicantDetails: renewalData.applicantDetails || activeData.applicantDetails,
                    challanDetails: renewalData.challanDetails || activeData.challanDetails,
                    // Ensure arrays are preserved
                    responsiblePerson: renewalData.responsiblePerson || activeData.responsiblePerson,
                    chemistDetails: renewalData.chemistDetails || activeData.chemistDetails,
                    storageAddress: renewalData.storageAddress || activeData.storageAddress,
                    saleAddress: renewalData.saleAddress || activeData.saleAddress,
                    firmDetails: renewalData.firmDetails || renewalData.businessDetails || activeData.businessDetails || activeData.firmDetails, // Normalize firm details
                };
            }
        }
        return formData;
    }, [formData]);

    if (!data) return <div className="p-4 text-center text-gray-500">No data available</div>;

    // Normalize Firm/Business Details
    const firmInfo = data.firmDetails || data.businessDetails;

    // Normalize Addresses
    const applicantAddr = data.applicantAddress || data.applicantDetails?.postalAddress;
    const saleAddr = data.saleAddress;
    const manufacturingAddr = data.premisesAddress || data.addressOfManufacturingUnit;

    // Helper to resolve grade name
    const getGradeName = (id: string) => gradeMap[id] || id;

    const resolveGrades = (grades: any) => {
        if (Array.isArray(grades)) {
            return grades.map((g) => getGradeName(g)).join(', ');
        }
        return getGradeName(grades);
    };

    return (
        <div className="space-y-6">
            {/* Applicant Details */}
            {data.applicantDetails && (
                <Section title="Applicant Details" icon={User}>
                    <InfoRow label="Applicant Name" value={data.applicantDetails.name || data.applicantDetails.fullName} />
                    <InfoRow
                        label="Father/Husband Name"
                        value={data.applicantDetails.fatherOrHusbandName || data.applicantDetails.fatherName}
                    />
                    <InfoRow
                        label="Aadhaar Number"
                        value={
                            decryptAadhaar(data.applicantDetails.aadhaarNo) || decryptAadhaar(data.applicantDetails.aadharNumber)
                        }
                    />
                    <InfoRow label="Mobile Number" value={data.applicantDetails.mobileNo || data.applicantDetails.mobileNumber} />
                    <InfoRow label="Email" value={data.applicantDetails.email || data.applicantDetails.emailID} />
                    <AddressRow label="Applicant Address" address={applicantAddr} />
                </Section>
            )}

            {/* Firm / Business Details */}
            {firmInfo && (
                <Section title="Firm / Business Details" icon={Briefcase}>
                    <InfoRow label="Firm Name" value={firmInfo.firmName || (firmInfo as BusinessDetails).nameOfConcern} />
                    <InfoRow label="Type" value={(firmInfo as FirmDetails)?.firmType || (firmInfo as BusinessDetails)?.f2ApplicationType} />
                </Section>
            )}

            {/* Sale Point Address */}
            {saleAddr && (
                <Section title="Sale Point Address" icon={ShoppingBag}>
                    <AddressRow label="Sale Address" address={saleAddr} />
                </Section>
            )}

            {/* Manufacturing Unit Address */}
            {manufacturingAddr && (
                <Section title="Manufacturing Unit Address" icon={Factory}>
                    <AddressRow label="Premises/Unit Address" address={manufacturingAddr} />
                </Section>
            )}

            {/* Storage / Godown Details */}
            {data.storageAddress && Array.isArray(data.storageAddress) && data.storageAddress.length > 0 && (
                <Section title="Storage / Godown Details" icon={Warehouse}>
                    {data.storageAddress.map((store: Address, idx: number) => (
                        <div key={idx} className="mb-4 last:mb-0">
                            <AddressRow label={`Storage Unit #${idx + 1}`} address={store} />
                        </div>
                    ))}
                </Section>
            )}

            {/* Responsible Persons */}
            {data.responsiblePerson && Array.isArray(data.responsiblePerson) && data.responsiblePerson.length > 0 && (
                <Section title="Responsible Persons" icon={Users}>
                    {data.responsiblePerson.map((personWrapper: any, idx: number) => {
                        const person = personWrapper.personResponsibleDetails || personWrapper; // Handle nested structure if any
                        const address =
                            personWrapper.permanentAddressOfresponsiblePersons ||
                            personWrapper.postalAddress ||
                            personWrapper.address;
                        return (
                            <div key={idx} className="mb-4 p-4 bg-gray-50 rounded-lg last:mb-0 border border-gray-100">
                                <h4 className="font-semibold text-sm mb-3 text-blue-700">Person #{idx + 1}</h4>
                                <InfoRow label="Name" value={person.name} />
                                <InfoRow label="Father Name" value={person.fatherName} />
                                <InfoRow label="Designation" value={person.designation} />
                                <InfoRow label="Qualification" value={person.qualification} />
                                <AddressRow label="Address" address={address} />
                            </div>
                        );
                    })}
                </Section>
            )}

            {/* Chemist Details (Manufacturing) */}
            {data.chemistDetails && Array.isArray(data.chemistDetails) && data.chemistDetails.length > 0 && (
                <Section title="Chemist Details" icon={TestTube}>
                    {data.chemistDetails.map((chemistWrapper: any, idx: number) => {
                        const chemist = chemistWrapper.detailsOfChemist || chemistWrapper;
                        const address = chemistWrapper.presentChemistAddress || chemistWrapper.permanentChemistAddress;
                        return (
                            <div key={idx} className="mb-4 p-4 bg-gray-50 rounded-lg last:mb-0 border border-gray-100">
                                <h4 className="font-semibold text-sm mb-3 text-green-700">Chemist #{idx + 1}</h4>
                                <InfoRow label="Name" value={chemist.name} />
                                <InfoRow label="Father Name" value={chemist.fatherName} />
                                <InfoRow label="Qualification" value={chemist.qualification} />
                                <InfoRow label="Experience" value={chemist.experience} />
                                <AddressRow label="Address" address={address} />
                            </div>
                        );
                    })}
                </Section>
            )}

            {/* Form O Details (Wholesale/Retail) */}
            {data.formODetails && Array.isArray(data.formODetails) && data.formODetails.length > 0 && (
                <Section title="Approved Licenses / Source of Supply (Form O)" icon={FileCheck}>
                    {data.formODetails.map((formO: any, idx: number) => (
                        <div key={idx} className="mb-4 p-4 bg-gray-50 rounded-lg last:mb-0 border border-gray-100">
                            <h4 className="font-semibold text-sm mb-2 text-blue-700">Source #{idx + 1}</h4>
                            <InfoRow label="Firm Name" value={formO.firmName} />
                            <InfoRow label="License Number" value={formO.formOIssuerLicenseNumber} />
                            <InfoRow
                                label="Date of Issue"
                                value={formO.dateOfIssue ? new Date(formO.dateOfIssue).toLocaleDateString() : '-'}
                            />
                            <InfoRow
                                label="Validity"
                                value={formO.dateOfValidity ? new Date(formO.dateOfValidity).toLocaleDateString() : '-'}
                            />
                            <InfoRow label="Product Type" value={formO.fertilizerA2Type} />
                        </div>
                    ))}
                </Section>
            )}

            {/* Form F / Imported Products */}
            {((data.formFDetails && data.formFDetails.length > 0) ||
                (data.importedProducts && data.importedProducts.length > 0)) && (
                <Section title="Imported Products / Form F (Approved Licenses)" icon={Truck}>
                    {data.formFDetails &&
                        data.formFDetails.map((formF: any, idx: number) => (
                            <div key={`f-${idx}`} className="mb-4 p-4 bg-gray-50 rounded-lg last:mb-0 border border-gray-100">
                                <h4 className="font-semibold text-sm mb-2 text-blue-700">Form F #{idx + 1}</h4>
                                <InfoRow label="Firm Name" value={formF.firmName} />
                                <InfoRow label="License Number" value={formF.licensenumber} />
                                <InfoRow
                                    label="Validity"
                                    value={formF.dateOfValidity ? new Date(formF.dateOfValidity).toLocaleDateString() : '-'}
                                />
                                {/* Nested Products */}
                                {formF.productDetails &&
                                    formF.productDetails.map((prod: any, pIdx: number) => (
                                        <div key={pIdx} className="mt-2 pl-4 border-l-2 border-gray-200">
                                            <InfoRow
                                                label={`Product ${pIdx + 1}`}
                                                value={`${prod.category} - ${resolveGrades(prod.gradeAndComposition)}`}
                                            />
                                        </div>
                                    ))}
                            </div>
                        ))}
                    {data.importedProducts &&
                        data.importedProducts.map((imp: any, idx: number) => (
                            <div key={`imp-${idx}`} className="mb-4 p-4 bg-gray-50 rounded-lg last:mb-0 border border-gray-100">
                                <h4 className="font-semibold text-sm mb-2 text-blue-700">Imported #{idx + 1}</h4>
                                <InfoRow
                                    label="Certificate Date"
                                    value={
                                        imp.certificateIssueDate ? new Date(imp.certificateIssueDate).toLocaleDateString() : '-'
                                    }
                                />
                                <div className="mt-2 pl-4 border-l-2 border-gray-200">
                                    <InfoRow label="Category" value={imp.importCategory?.chooseFertilizerCategory} />
                                    {imp.importCategory?.fertilizerGrade &&
                                        imp.importCategory?.fertilizerGrade.map((g: any, gIdx: number) => (
                                            <InfoRow key={gIdx} label="Grade" value={getGradeName(g.grade)} />
                                        ))}
                                    {/* Handle newer structure where grades might be gradeTypes array of IDs */}
                                    {imp.importCategory?.gradeTypes && Array.isArray(imp.importCategory.gradeTypes) && (
                                        <InfoRow label="Grades" value={resolveGrades(imp.importCategory.gradeTypes)} />
                                    )}
                                </div>
                            </div>
                        ))}
                </Section>
            )}

            {/* OForm / Source (Generic fallback if specific Form O missing but sourceOfSupply exists) */}
            {(!data.formODetails || data.formODetails.length === 0) &&
                data.sourceOfSupply &&
                Array.isArray(data.sourceOfSupply) && (
                    <Section title="Source of Supply" icon={ShoppingBag}>
                        {data.sourceOfSupply.map((src: any, idx: number) => (
                            <div key={idx} className="mb-4 p-4 bg-gray-50 rounded-lg last:mb-0">
                                <h4 className="font-semibold text-sm mb-2">Source #{idx + 1}</h4>
                                <InfoRow label="Source Name" value={src.name} />
                                <InfoRow label="License Number" value={src.licenseNumber} />
                                <InfoRow label="Product" value={src.product} />
                                <InfoRow label="Valid Upto" value={src.validity} />
                            </div>
                        ))}
                    </Section>
                )}

            {/* A2 Product Details (A2 License) */}
            {data.productDetails && Array.isArray(data.productDetails) && data.productDetails.length > 0 && (
                <Section title="Manufactured Products (A2)" icon={ClipboardList}>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead>
                                <tr className="border-b">
                                    <th className="py-2 px-2">Product Name</th>
                                    <th className="py-2 px-2">Grades</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.productDetails.map((prod: any, idx: number) => (
                                    <tr key={idx} className="border-b last:border-0 hover:bg-gray-50">
                                        <td className="py-2 px-2 font-medium">{prod.nameOfProduct}</td>
                                        <td className="py-2 px-2">{resolveGrades(prod.chooseGrades)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Section>
            )}

            {/* Challan Details */}
            {data.challanDetails && (
                <Section title="Payment Details" icon={FileText}>
                    <InfoRow label="Challan Number" value={data.challanDetails.challanNo} />
                    <InfoRow
                        label="Challan Date"
                        value={
                            data.challanDetails.challanDate
                                ? new Date(data.challanDetails.challanDate).toLocaleDateString()
                                : '-'
                        }
                    />
                    <InfoRow label="Amount" value={`₹${data.challanDetails.amount}`} />
                    <InfoRow label="Status" value={data.challanDetails.paymentStatus} />
                    <InfoRow label="Email" value={data.challanDetails.email} />
                    <InfoRow label="Mobile" value={data.challanDetails.mobile} />
                    <InfoRow label="Bank" value={data.challanDetails.bank} />
                </Section>
            )}
        </div>
    );
};
