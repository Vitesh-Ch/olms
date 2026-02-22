import { BreederDetails } from '../../../shared/interfaces/additionalInterfaces/breederDetails.interface';

export const AddressMapping: Record<string, string> = {
  fullName: 'Full name of the applicant',
  fatherName: "Father's aame",
  age: 'Age',
  mobileNumber: 'Mobile number',
  aadharNumber: 'Aadhar number',
  companyName: 'Company name',
  gstNumber: 'GST number',
  landLineNumber: 'Landline number',
  panNumber: 'PAN number',
  emailID: 'Email ID',
  photoUrl: 'Photo URL',
};

export const ResidentialAddressMapping: Record<string, string> = {
  doorNo: 'Door number',
  location: 'Location',
  vtc: 'Village/Town/City',
  mmc: 'Municipality/Mandal.Corporation',
  district: 'District',
  state: 'State',
  pinCode: 'Pin code',
};

export const ChallanDetailsMapping: Record<string, string> = {
  challanNo: 'Challan No',
  challanDate: 'Challan Date',
  amount: 'Amount',
  bank: 'Bank',
  treasuryName: 'Treasury Name',
  location: 'Location',
};

export const sourceCertificate: Record<string, string> = {
  firmName: 'Firm name',
  firmAddress: 'firm address',
  licenseNumber: 'License Number',
  cropKind: 'Crop kind',
};

export const responsiblePersons: Record<string, string> = {
  name: "Person's name",
  age: 'Age',
  fatherName: "Father's Name",
  designation: 'Designation',
  residentialAddress: 'Residential address',
  postalAddress: 'Postal address',
  mobileNumber: 'Mobile Number',
  aadhaar: 'Aadhar number',
  responsibleFor: 'Responsable for',
};

export const RDPersonnalDetailsMapping: Record<string, string> = {
  unitAddress: 'Unit Address',
  dateOfEstablishment: 'Date of Establishment',
  personType: 'Person Type',
  personName: 'Person Name',
  fatherName: 'Father Name',
  personDesignation: 'Person Designation',
  personDOJ: 'Date of Joining',
  personSpecialization: 'Person Specialization',
  isDsirRegister: 'Is DSIR Registered',
  dsirRegisterNo: 'DSIR Registration No',
  dsirRegisterDateOfValidity: 'DSIR Registration Validity Date',
  dsirCertificateDoc: 'DSIR Certificate Document',
  registerOtherUniversity: 'Registered with Other University',
  dsirRegisterUniversityNo: 'University Registration No',
  dsirRegisterUniversityDate: 'University Registration Date',
  registerUniversityDoc: 'University Registration Document',
};

export const SeedMultiplicationFarmMapping: Record<string, string> = {
  location: 'Location',
  areaInAcres: 'Area in Acres',
  irrigationFacility: 'Irrigation Facility',
  crop: 'Crop',
  mechanizationDetails: 'Mechanization Details',
  typeOfOwnership: 'Type of Ownership',
  taxDocument: 'Tax Document',
  dateOfValidity: 'Date of Validity',
};

export const SeedProcessingRegistrationMapping: Record<string, string> = {
  location: 'Location',
  listOfMachines: 'List of Machines',
  capacity: 'Capacity',
  remarks: 'Remarks',
};

export const SeedsTestingLaboratoriesMapping: Record<string, string> = {
  location: 'Location',
  nameOfEpquipment: 'Name of Equipment',
  specializations: 'Specializations',
};

export const NonNotifiedVarietiesMapping: Record<string, string> = {
  NameOfCrop: 'Name of Crop',
  nameOfVariety: 'Name of Variety',
  suitability: 'Suitability',
  adaptability: 'Adaptability',
  responseToPest: 'Response to Pest',
  expectedYeild: 'Expected Yield',
  howManyTrails: 'Number of Trials',
  locationTrails: 'Location of Trials',
  nonNotifiedDoc: 'Non-Notified Document',
  isTrailConducted: 'Is Trial Conducted',
  trailDoc: 'Trial Document',
};
export const FirmDeatils: Record<string, string> = {
  firmName: 'Firm name',
  FirmCapacity: 'Firm capacity',
  FirmType: 'Firm Type',
};
export const ConvictedDetails: Record<string, string> = {
  isConvicted: 'Is convicted',
  isConvictedDescription: 'Conviction description',
  isConvictedDocs: 'Convicted document name',
};
export const RandDPersonnalDetailsMapping: Record<string, string> = {
  unitAddress: 'Unit address',
  dateOfEstablishment: 'Date of establishment',
  personType: 'Person type',
  personName: 'Person name',
  fatherName: "Father's name",
  personDesignation: 'Person designation',
  personDOJ: 'Date of joining',
  personSpecialization: 'Person specialization',
  isDsirRegister: 'Is DSIR registered',
  dsirRegisterNo: 'DSIR registration number',
  dsirRegisterDateOfValidity: 'DSIR registration validity date',
  dsirCertificateDoc: 'DSIR certificate document',
  registerOtherUniversity: 'Registered in other university',
  dsirRegisterUniversityNo: 'University registration number',
  dsirRegisterUniversityDate: 'University registration date',
  registerUniversityDoc: 'University registration document',
};

export const RandDPersonnalFacilitiesMapping: Record<string, string> = {
  breederDetails: 'Breeder details',
  breedingStaff: 'Breeding staff',
  seedProductionStaff: 'Seed production staff',
  seedProcessingStaff: 'Seed processing staff',
  seedAnalystStaff: 'Seed analyst staff',
};

export const GermplasmDetailsMapping: Record<string, string> = {
  crop: 'Crop',
  noOfLines: 'Number of lines',
  country: 'Country',
};

export const KindMapping: Record<string, string> = {
  crop: 'Crop',
  variety: 'Variety',
  classOfSeed: 'Class of seed',
  quantity: 'Quantity',
  billNo: 'Bill number',
  billDate: 'Bill date',
  universityDetails: 'University details',
};

export const BreederDetailsMapping: Record<keyof BreederDetails, string> = {
  name: 'Name',
  qualification: 'Qualification',
  experience: 'Experience',
  dateOfJoining: 'Date of Joining',
  shift: 'Shift',
  responsibility: 'Responsibility',
  postHeld: 'Post Held',
};

export const applicantFieldOrder = [
  'fullName',
  'fatherName',
  'age',
  'mobileNumber',
  'aadharNumber',
  'companyName',
  'gstNumber',
  'landLineNumber',
  'panNumber',
  'emailID',
];

export const addressFieldOrder = [
  'doorNo',
  'location',
  'vtc',
  'mmc',
  'subDivision',
  'district',
  'state',
  'pinCode',
  'jurisdiction',
  'coordinates',
];

export const firmDetailsFieldOrder = ['firmName', 'firmCapacity', 'firmType'];

export const convictedDetailsFieldOrder = ['isConvicted', 'convictedDescription', 'convictedDocs'];

export const personFieldOrder = [
  'name',
  'age',
  'fatherName',
  'designation',
  'residentialAddress',
  'postalAddress',
  'mobileNumber',
  'aadhaarNumber',
  'responsibleFor',
  'createdTimeStamp',
  'updatedTimeStamp',
  'qualification',
];

export const sourceCertificateFieldOrder = [
  'firmName',
  'firmAddress',
  'licenseNumber',
  'url',
  'cropKind',
];

export const challanDetailsFieldOrder = [
  'challanNo',
  'challanDate',
  'amount',
  'bank',
  'treasuryName',
  'location',
];
export const randDPersonnalDetailsFieldOrder = [
  'unitAddress',
  'dateOfEstablishment',
  'personType',
  'personName',
  'fatherName',
  'personDesignation',
  'personDOJ',
  'personSpecialization',
  'isDsirRegister',
  'dsirRegisterNo',
  'dsirRegisterDateOfValidity',
  'dsirCertificateDoc',
  'registerOtherUniversity',
  'dsirRegisterUniversityNo',
  'dsirRegisterUniversityDate',
  'registerUniversityDoc',
];

export const randDPersonnalFacilitiesFieldOrder = [
  'breederDetails',
  'breedingStaff',
  'seedProductionStaff',
  'seedProcessingStaff',
  'seedAnalystStaff',
];

export const germplasmDetailsFieldOrder = ['crop', 'noOfLines', 'country'];

export const seedMultiplicationFarmFieldOrder = [
  'location',
  'areaInAcres',
  'irrigationFacility',
  'crop',
  'mechanizationDetails',
  'typeOfOwnership',
  'taxDocument',
  'dateOfValidity',
];

export const seedProcessingRegistrationFieldOrder = [
  'location',
  'listOfMachines',
  'capacity',
  'remarks',
];

export const seedsTestingLaboratoriesFieldOrder = [
  'location',
  'nameOfEpquipment',
  'specializations',
];

export const nonNotifiedVarietiesFieldOrder = [
  'NameOfCrop',
  'nameOfVariety',
  'suitability',
  'adaptability',
  'responseToPest',
  'expectedYeild',
  'howManyTrails',
  'locationTrails',
  'nonNotifiedDoc',
  'isTrailConducted',
  'trailDoc',
];

export const kindFieldOrder = [
  'crop',
  'variety',
  'classOfSeed',
  'quantity',
  'billNo',
  'billDate',
  'universityDetails',
];
