import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User, MapPin, Sprout, TestTube, FileText, Factory, Users, Warehouse, Home, Briefcase, FileCheck } from 'lucide-react';
import { SeedsFormDataType, SeedsStateFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { SeedsDistrictFormData } from '@/sharedinterfaces/seeds/district/seedsDistrictFormData';
import { getDistrictName, getMandalName, getVillageName, getSubDivisionName } from '@/components/utils/helpers';
import { Person, SeedsPersonResponsible } from '@/sharedinterfaces/person/person.interface';
import { ProcessingAddressDetails } from '@/sharedinterfaces/additionalInterfaces/seedsShared.interface';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { SourceCertificate } from '@/sharedinterfaces/additionalInterfaces/sourceCertificate.interface';
import { decryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';

const InfoRow = ({ label, value }: { label: string, value: any }) => (
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-3 border-b last:border-0">
    <div className="text-sm font-medium text-gray-500">{label}</div>
    <div className="text-sm text-gray-900 font-semibold sm:col-span-2 break-words">{value !== null && value !== undefined ? String(value) : '-'}</div>
  </div>
);

const AddressRow = ({ label, address }: { label: string, address: any }) => {
    if (!address) return null;

    // Helper to resolve name or fallback to original value
    const districtName = getDistrictName(address.district) || address.districtName || address.district;
    
    let mandalName = address.mandalName;
    if (!mandalName) {
        // Try resolving using codes if available
        if (address.district && address.mmc) {
             mandalName = getMandalName(address.district, address.mmc);
        }
        if (!mandalName && address.district && address.subDivision) {
             mandalName = getSubDivisionName(address.district, address.subDivision);
        }
        // Fallback to raw values if resolution failed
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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-3 border-b last:border-0 bg-gray-50/50 p-2 rounded-md">
            <div className="text-sm font-medium text-gray-500 self-center">{label}</div>
            <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
               {address.doorNo && (
                   <div>
                       <span className="text-xs text-gray-500 uppercase block">Door No</span>
                       <span className="text-sm font-semibold">{address.doorNo}</span>
                   </div>
               )}
               {(address.streetName || address.location) && (
                   <div>
                       <span className="text-xs text-gray-500 uppercase block">Street/Location</span>
                       <span className="text-sm font-semibold">{address.streetName || address.location}</span>
                   </div>
               )}
               {villageName && (
                   <div>
                       <span className="text-xs text-gray-500 uppercase block">Village/Ward</span>
                       <span className="text-sm font-semibold">{villageName}</span>
                   </div>
               )}
                {mandalName && (
                   <div>
                       <span className="text-xs text-gray-500 uppercase block">Mandal/SubDivision</span>
                       <span className="text-sm font-semibold">{mandalName}</span>
                   </div>
               )}
                {districtName && (
                   <div>
                       <span className="text-xs text-gray-500 uppercase block">District</span>
                       <span className="text-sm font-semibold">{districtName}</span>
                   </div>
               )}
               {address.state && (
                   <div>
                       <span className="text-xs text-gray-500 uppercase block">State</span>
                       <span className="text-sm font-semibold">{address.state}</span>
                   </div>
               )}
                {pincode && (
                   <div>
                       <span className="text-xs text-gray-500 uppercase block">Pincode</span>
                       <span className="text-sm font-semibold">{pincode}</span>
                   </div>
               )}
            </div>
        </div>
    );
}

const Section = ({ title, icon: Icon, children }: { title: string, icon: any, children: React.ReactNode }) => (
  <Card className="mb-6">
    <CardHeader className="bg-gray-50/50">
      <CardTitle className="flex items-center space-x-2 text-base">
        <Icon className="w-5 h-5 text-yellow-600" />
        <span>{title}</span>
      </CardTitle>
    </CardHeader>
    <CardContent className="pt-6">
      {children}
    </CardContent>
  </Card>
);

export const SeedsInsight = ({ formData }: { formData: SeedsFormDataType }) => {
  if (!formData) return <div>No data available</div>;
  console.log('Seeds Insight Form Data:', formData);
  return (
    <div className="space-y-6">
       {/* Applicant Details */}
      {formData.applicantDetails && (
          <Section title="Applicant Details" icon={User}>
              <InfoRow label="Full Name" value={formData.applicantDetails.fullName} />
              <InfoRow label="Father Name" value={formData.applicantDetails.fatherName} />
              <InfoRow label="Age" value={formData.applicantDetails.age} />
              <InfoRow label="Designation" value={formData.applicantDetails.designation} />
              <InfoRow label="Mobile Number" value={formData.applicantDetails.mobileNumber} />
              <InfoRow label="Aadhar Number" value={decryptAadhaar(formData.applicantDetails.aadharNumber)} />
               <InfoRow label="PAN Number" value={formData.applicantDetails.panNumber} />
          </Section>
      )}

      {/* Addresses */}
      <Section title="Address Details" icon={MapPin}>
        {formData.postalAddress && <AddressRow label="Postal Address" address={formData.postalAddress} />}
        {formData.permanentAddress && <AddressRow label="Permanent Address" address={formData.permanentAddress} />}
      </Section>

      {/* Firm Details */}
      {formData.firmDetails && (
          <Section title="Firm Details" icon={Factory}>
              <InfoRow label="Firm Name" value={formData.firmDetails.firmName} />
              <InfoRow label="Firm Type" value={formData.firmDetails.firmType} />
              <InfoRow label="Firm Capacity" value={formData.firmDetails.firmCapacity} />
          </Section>
      )}

      {/* Sale Address */}
      {formData.saleAddress && (
          <Section title="Sale Point Address" icon={MapPin}>
               <AddressRow label="Address" address={formData.saleAddress} />
          </Section>
      )}

      {/* Storage Addresses */}
       {formData.storageAddresses && Array.isArray(formData.storageAddresses) && formData.storageAddresses.length > 0 && (
           <Section title="Storage / Godown Details" icon={Warehouse}>
               {formData.storageAddresses.map((addr: Address, idx: number) => (
                   <div key={idx} className="mb-4 last:mb-0">
                       <AddressRow label={`Storage Unit #${idx + 1}`} address={addr} />
                   </div>
               ))}
           </Section>
      )}

      {/* Processing Units (State Only) */}
      {(formData as SeedsStateFormDataType).processingAddresses && Array.isArray((formData as SeedsStateFormDataType).processingAddresses) && (formData as SeedsStateFormDataType).processingAddresses.length > 0 && (
           <Section title="Processing Units" icon={Factory}>
               {(formData as SeedsStateFormDataType).processingAddresses.map((unit: ProcessingAddressDetails, idx: number) => (
                   <div key={idx} className="mb-4 p-4 bg-gray-50 rounded-lg last:mb-0">
                       <h4 className="font-semibold text-sm mb-2">Unit #{idx + 1}</h4>
                       <InfoRow label="Processing Type" value={unit.processingTypeDetails?.type} />
                       <InfoRow label="APSSCA Number" value={unit.processingTypeDetails?.apsscaNumber} />
                        <InfoRow label="Validity Date" value={unit.processingTypeDetails?.validityDate ? new Date(unit.processingTypeDetails.validityDate).toLocaleDateString() : '-'} />
                       <AddressRow label="Address" address={unit.address} />
                   </div>
               ))}
           </Section>
      )}

      {/* Responsible Persons */}
      {formData.responsiblePersons && Array.isArray(formData.responsiblePersons) && (
          <Section title="Responsible Persons" icon={Users}>
              {formData.responsiblePersons.map((person: SeedsPersonResponsible, idx: number) => (
                  <div key={idx} className="mb-4 p-4 bg-gray-50 rounded-lg last:mb-0">
                       <h4 className="font-semibold text-sm mb-2">Person #{idx + 1}</h4>
                       <InfoRow label="Name" value={person.name} />
                       <InfoRow label="Father/Husband Name" value={person.fatherName} />
                       <InfoRow label="Designation" value={person.designation} />
                       <InfoRow label="Mobile" value={person.mobileNumber} />
                       <AddressRow label="Address" address={person.residentialAddress} />
                  </div>
              ))}
          </Section>
      )}
      
       {/* Source Certificate Details (District Only) */}
       {(formData as SeedsDistrictFormData).sourceCertificateDetails && Array.isArray((formData as SeedsDistrictFormData).sourceCertificateDetails) && (formData as SeedsDistrictFormData).sourceCertificateDetails.length > 0 && (
          <Section title="Source of Supply (O-Form)" icon={FileCheck}>
              {(formData as SeedsDistrictFormData).sourceCertificateDetails.map((source: SourceCertificate, idx: number) => (
                  <div key={idx} className="mb-4 p-4 bg-gray-50 rounded-lg last:mb-0">
                       <h4 className="font-semibold text-sm mb-2">Source #{idx + 1}</h4>
                       <InfoRow label="Source Name" value={source.firmName} />
                       <InfoRow label="License Number" value={source.licenseNumber} />
                       <InfoRow label="Validity" value={source.expiryDate ? new Date(source.expiryDate).toLocaleDateString() : '-'} />
                       <InfoRow label="Crop/Varieties" value={source.cropKind} />
                  </div>
              ))}
          </Section>
      )}

      {/* Notified Varieties */}
      {formData.notifiedKinds && Array.isArray(formData.notifiedKinds) && formData.notifiedKinds.length > 0 && (
           <Section title="Notified Varieties" icon={Sprout}>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead>
                            <tr className="border-b">
                                <th className="py-2">Crop</th>
                                <th className="py-2">Variety</th>
                                <th className="py-2">Class</th>
                                <th className="py-2">Quantity</th>
                            </tr>
                        </thead>
                        <tbody>
                            {formData.notifiedKinds.map((k: any, i: number) => (
                                <tr key={i} className="border-b last:border-0">
                                    <td className="py-2">{k.crop}</td>
                                    <td className="py-2">{k.variety}</td>
                                    <td className="py-2">{k.classOfSeed}</td>
                                    <td className="py-2">{k.quantity}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
           </Section>
      )}

      {/* Non-Notified Varieties */}
      {formData.nonNotifiedVarieties && Array.isArray(formData.nonNotifiedVarieties) && formData.nonNotifiedVarieties.length > 0 && (
           <Section title="Non-Notified Varieties" icon={Sprout}>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead>
                            <tr className="border-b">
                                <th className="py-2">Crop</th>
                                <th className="py-2">Variety</th>
                            </tr>
                        </thead>
                        <tbody>
                            {formData.nonNotifiedVarieties.map((k: any, i: number) => (
                                <tr key={i} className="border-b last:border-0">
                                    <td className="py-2">{k.NameOfCrop}</td>
                                    <td className="py-2">{k.nameOfVariety}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
           </Section>
      )}

      {/* Challan Details */}
      {formData.challanDetails && (
        <Section title="Payment Details" icon={FileText}>
          <InfoRow label="Challan Number" value={formData.challanDetails.challanNo} />
          <InfoRow label="Challan Date" value={formData.challanDetails.challanDate ? new Date(formData.challanDetails.challanDate).toLocaleDateString() : '-'} />
          <InfoRow label="Amount" value={`₹${formData.challanDetails.amount}`} />
          <InfoRow label="Status" value={formData.challanDetails.paymentStatus} />
          <InfoRow label="Email" value={formData.challanDetails.email} />
          <InfoRow label="Mobile" value={formData.challanDetails.mobile} />
          <InfoRow label="Bank" value={formData.challanDetails.bank} />
        </Section>
      )}
    </div>
  );
};
