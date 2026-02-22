import { NonFumigationChecklistItem } from '../../interfaces/checkList/pestcides/nonFumigation/nonFumigationPartnerDocs';

export enum StateAmendment {
  CHANGE_OF_FIRM_NAME = 'Change of Firm Name',
  CHANGE_OF_FIRM_SALE_ADDRESS = 'Change of Firm Sale Address',
  CHANGE_OF_PERSON_RESPONSIBLE = 'Change of Person Responsible',
  DELETION_OF_STORAGE_UNIT = 'Deletion of Storage/Processing units',
  INCLUSION_OF_NEWLY_IMPORTED_VARIETIES_FOR_SALE = 'Inclusion of Newly Imported Varieties for Sale',
  INCLUSION_OF_NON_NOTIFIED_VARIETIES = 'Inclusion of Non-Notified Varieties for Sale',
  INCLUSION_OF_NOTIFIED_VARIETIES = 'Inclusion of Notified Varieties for Sale',
  INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES = 'Inclusion of Both Notified and Non-Notified Varities',
  INCLUSION_OF_PROCESSING_UNIT = 'Inclusion of Processing Unit',
  INCLUSION_OF_STORAGE_UNIT = 'Inclusion of Storage Unit',
  REQUEST_CANCELLATION_OF_LICENSE = 'Request Cancellation of the License',
  PURCHASE_OF_THE_FIRM = 'Purchase or Takeover of the Firm',
}

export enum DistrictAmendment {
  CHANGE_OF_FIRM_NAME = 'Change of Firm Name',
  CHANGE_OF_FIRM_SALE_ADDRESS = 'Change of Firm Sale Address',
  INCLUSION_OF_STORAGE_UNIT = 'Inclusion of Storage Unit',
  DELETION_OF_STORAGE_UNIT = 'Deletion of Storage/Processing units',
  CHANGE_OF_PERSON_RESPONSIBLE = 'Change of Person Responsible',
  PURCHASE_OF_THE_FIRM = 'Purchase or Takeover of the Firm',
  REQUEST_CANCELLATION_OF_LICENSE = 'Request Cancellation of the License',
}

export enum InclusionOfStorageUnit {
  REQUEST_LETTER = 'Request letter of the Firm.',
  CHALLAN = 'Challan for Rs.50/- towards fee',
  ORIGINAL_SEED_LICENSE = 'Original Seed License',
  LEASE_AGREEMENT = 'Lease agreement on a non-judicial stamp paper of not less than Rs.100/- duly furnishing (i) Purpose and period of lease, (ii) Schedule of property (iii) Lessee and Lessor signatures. (iv) Proof of property of Lessor to be enclosed. In case of own premises Sale deed or supporting tax receipts on the Door No. is to be furnished.',
  INSPECTION_REPORT = 'Inspection report of concerned Seed Inspector in prescribed proforma',
  SELF_CERTIFIED = 'Self certified latest Non Conviction Certificate (Not convicted under Seed Laws, or EC Act, 1955 or EP Act, 1986 for preceding 3 years)',
  LATEST_FORM_D = 'Latest Form-D',
  DETAILS_OF_PROCESSING = 'Details of processing facility (i) Details of machinery available, (ii) Crops that can be processed, (iii) Capacity of unit along with (iv) Certificate of APSSCA/concerned SSCA (v) CSL copy, Lease agreement and the list of firms to whom the custom processing extended by the Lessor (in case of custom processing)',
  OTHER_DOCUMENTS = 'Other documents if any relevant to Clause 5 of SCO,1983 (Optional)',
}

export enum FirmNameChangeDoc {
  REQUEST_LETTER = 'Request letter of the Firm.',
  // CHALLAN = 'Challan for Rs.50/- towards fee',
  ORIGINAL_SEED_LICENSE = 'Original Seed License (Do not upload Photostat copy)',
  AFFIDAVIT = 'Affidavit, stating (i) reasons for change of name of the firm (ii) transfer of legal liabilities (iii) details of persons responsible for legal tangles if any (iv) authorized signatory for day to day administration/correspondence.',
  DECLARATION_CHANGE = 'Declaration about change/no change of management.',
  CERTFIFCATE_OF_INCORPORATE = 'Certificate of incorporation upon conversion to Private limited company / Limited company.',
  PROPRIETORSHIP = 'In case of (i) Proprietorship firm - Self declaration Partnership deed (iii) Private/Private Ltd.(ii) Partnership firm - companies registered under Companies Act - Memorandum of articles of association (iv) registered societies/Cooperatives/Federations - Bye laws is to be furnished.',
  SELF_CERTIFIED = 'Self certified latest Non Conviction Certificate (Not convicted under Seed Laws, or EC Act, 1955 or EP Act, 1986 for preceding 3 years)',
  LATEST_FORM_D = 'Latest Form-D',
  OTHER_DOCUMENTS = 'Other documents if any relevant to Clause 5 of SCO,1983(optional)',
}

export enum InclusionOfNonNotifiedVarietiesDoc {
  REQUEST_LETTER = 'Request letter of the Firm.',
  // CHALLAN = 'Challan for Rs.50/- towards fee',
  ORIGINAL_SEED_LICENSE = 'Original Seed License(Do not upload Photostat copy)',
  SELF_CERTIFIED = ' Self certified latest Non Conviction Certificate (Not convicted under Seed Laws, or EC Act, 1955 or EP Act, 1986 for preceding 3 years)',
  LATEST_FORM_D = 'Latest Form-D for the last one year.',
  DISTRICT_WISE_MARKET_PLAN = 'District wise Market plan.',
  SEED_PRODUCTION_PLAN = 'Details of Farmer wise and variety wise seed production plan ',
  OTHER_DOCUMENTS = 'Other documents if any relevant to Clause 5 of SCO, 1983(optional)',
}

export enum CancelLicense {
  REQUEST_LETTER = 'Request letter of the Firm.',
  ORIGINAL_SEED_LICENSE = 'Original Seed License',
}

export enum DistPurchaseOrTakeOverFirm {
  REQUEST_LETTER = 'Request Letter of the firm.',
  // CHALLAN = 'Challan for Rs.50/- towards fee',
  ORIGINAL_SELLER = `Copy Original CSL's of Purchaser and Seller`,
  TRANSFER_AGREEMENT = `Transfer agreement between purchaser and seller consisting transfer of R&D, Products along with purchaser Brand name & Seller's Brand name, legal tangles etc`,
  LETTER_BINDING = 'Letter of Binding over to the legal tangles if any from both purchaser and Seller',
  REGISTERED_DOCUMENT = 'Registered document of Merger, Court Copy and resolution copy of General Body Meeting',
  CERTIFIED_ISSUED = 'Certificate issued by the Registrar of companies/Societies/corporations',
  SELF_CERTIFIED = 'Self certified latest Non Conviction Certificate (Not convicted under Seed Laws, or EC Act, 1955 or EP Act, 1986 for preceding 3 years)',
  LATEST_FORM_D = 'Latest Form-D',
  OTHER_DOCUMENTS = 'Other documents if any relevant to Clause 5 of SCO,1983(optional)',
}

export enum StorageDeletionAddress {
  REQUEST_LETTER = 'Request Letter of the firm.',
  ORIGINAL_SEED_LICENSE = 'Original Seed License',
  LEASE_AGREEMENT = 'In case of Leased unit, valid Lease agreement of the unit that is proposed to be deleted. In case of own premises, a self-declaration with sale deed/ supporting bills of house/ godown tax receipt.',
  SELF_DECLARATION = 'Self-declaration by the Proprietor/Authorized signatory stating the reasons for deletion and legal issues pending on this Door No. /Address if any. ',
  SELF_CERTIFIED = 'Self certified latest Non Conviction Certificate (Not convicted under Seed Laws, or EC Act, 1955 or EP Act, 1986 for preceding 3 years)',
  LATEST_FORM_D = 'Latest Form-D',
  OTHER_DOCUMENTS = 'Other documents if any relevant to Clause 5 of SCO,1983(optional)',
}

export enum FirmSaleAddressChange {
  REQUEST_LETTER = 'Request letter of the Firm.',
  CHALLAN = 'Challan for Rs.50/- towards fee',
  ORIGINAL_SEED_LICENSE = 'Original Seed License(Do not upload Photostat copy)',
  AFFIDAVIT = 'Affidavit, stating (i) reasons for change of name of the firm (ii) transfer of legal liabilities (iii) details of persons responsible for legal tangles if any (iv) authorized signatory for day to day administration / correspondence',
  SELF_CERTIFIED = ' Self certified latest Non Conviction Certificate (Not convicted under Seed Laws, or EC Act, 1955 or EP Act, 1986 for preceding 3 years)',
  LEASE_AGREEMENT = 'Valid Lease agreement of firm/office/sale on a non judicial stamp paper of not less than Rs100/- duly furnishing (i) Purpose and period of lease, (ii) Schedule of property (iii) Lessee and Lessor signatures. (iv) Proof of property of Lessor to be enclosed. In case of own premises Sale deed or supporting tax receipts on the Door No. is to be furnished. ',
  LATEST_FORM_D = 'Latest Form-D',
  OTHER_DOCUMENTS = 'Other documents if any relevant to Clause 5 of SCO,1983(optional)',
}

export enum ResponsiblePersonChange {
  REQUEST_LETTER = 'Request letter of the Firm',
  ORIGINAL_SEED_LICENSE = 'Original Seed License (Do not upload Photostat copy)',
  BIO_DATA_RESPONSIBLE_PERSON = 'Bio-data of person responsible for legal correspondence (i) on a non-judicial stamp paper of not less than Rs 100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (b) With age, residential address, phone no etc. ',
  NOMINATION_AUTHORIZED_SIGNATORY = 'Nomination of authorized signatory of person responsible for day-to-day administration (i) on a non-judicial stamp paper of not less than Rs 100/- with notary bearing the responsibility of the compliance to terms& conditions of the license, (ii) with age, residential address, phone no etc.',
  NON_CONVICTION_CERTIFICATE = 'Self-certified latest Non-Conviction Certificate (Not convicted under Seed Laws, or EC Act, 1955 or EP Act, 1986 for the preceding 3 years)',
  LATEST_FORM_D = 'Latest Form-D',
  OTHER_DOCUMENTS = 'Other documents if any relevant to Clause 5 of SCO, 1983(optional)',
}

export enum InclusionOfNewlyImported {
  REQUEST_LETTER = 'Request Letter of the Firm',
  // CHALLAN_FEE = 'Challan for Rs.50/- towards fees',
  ORIGINAL_SEED_LICENSE = 'Original Seed License(Do not upload Photostat copy)',
  NON_CONVICTION_CERTIFICATE = 'Self-certified latest Non-Conviction Certificate (Not convicted under Seed Laws, or EC Act, 1955 or EP Act, 1986 for the preceding 3 years)',
  LATEST_FORM_D = 'Latest Form-D for the last one year.',
  SEED_PRODUCTION_PLAN = 'Details of Farmer wise and variety wise seed production plan',
  DISTRICT_MARKET_PLAN = 'District-wise Market Plan',
  AGREEMENT_QUALITY_CERTIFICATE = 'Agreement and Quality Certificate from the concerned foreign company',
  QUARANTINE_CERTIFICATE = 'Quarantine (Airports) / Phytosanitary Certificate or both (Seaports) from the originating and importing country',
  IMPORT_PERMIT = 'Import Permit issued by GOI',
  OTHER_DOCUMENTS = 'Other documents if any relevant to Clause 5 of SCO, 1983(optional)',
}

export enum InclusionOfNotifiedVarietiesDoc {
  REQUEST_LETTER = 'Request Letter of the Firm',
  CHALLAN_FEE = 'Challan for Rs.50/- towards fees',
  ORIGINAL_SEED_LICENSE = 'Original Seed License (Do not upload Photostat copy). ',
  NON_CONVICTION_CERTIFICATE = 'Self certified latest Non-Conviction Certificate (Not convicted under Seed Laws, or EC Act, 1955 or EP Act, 1986 for preceding 3 years) ',
  LATEST_FORM_D = 'Latest Form-D for the last one year.',
  SEED_PRODUCTION_PLAN = 'Details of Farmer wise and variety wise seed production plan ',
  DISTRICT_MARKET_PLAN = 'District-wise Market Plan',
  PURCHASE_BILLS = 'Latest Authentic original scanned copies of Purchase bills for Notified Breeder seed/Foundation seed/Parental lines duly mentioning the (i) Class of seed (ii) Label No.s/Tag No.s/Lot No.s (iii) date, Signature & stamp of SAU/ARS/ICAR/Govt Seed Supplying agencies like AP Seeds, APOILFED, NSC etc. ',
  OTHER_DOCUMENTS = 'Other documents if any relevant to Clause 5 of SCO, 1983(optional)',
}

export enum InclusionOfProcessingUnitDoc {
  REQUEST_LETTER = 'Request Letter of the Firm',
  // CHALLAN_FEE = 'Challan for Rs.50/- towards fees',
  ORIGINAL_SEED_LICENSE = 'Original Seed License(Do not upload Photostat copy)',
  NON_CONVICTION_CERTIFICATE = 'Self-certified latest Non-Conviction Certificate (Not convicted under Seed Laws, or EC Act, 1955 or EP Act, 1986 for the preceding 3 years)',
  LATEST_FORM_D = 'Latest Form-D',
  LEASE_AGREEMENT = 'Lease agreement on a non-judicial stamp paper of not less than Rs.100/- duly furnishing (i) Purpose and period of lease, (ii) Schedule of property (iii) Lessee and Lessor signatures. (iv) Proof of property of Lessor to be enclosed. In case of own premises Sale deed or supporting tax receipts on the Door No. is to be furnished. ',
  DTAILS_OF_PROCESSING_FACILITY = 'Details of processing facility (i) Details of machinery available, (ii) Crops that can be processed, (iii) Capacity of unit along with (iv) Certificate of APSSCA/concerned SSCA (v) CSL copy, Lease agreement and the list of firms to whom the custom processing extended by the Lessor (in case of custom processing) ',
  OTHER_DOCUMENTS = 'Other documents if any relevant to Clause 5 of SCO, 1983(optional)',
}

export enum InclusionOfBothVarietiesDoc {
  REQUEST_LETTER = 'Request letter of the Firm.',
  CHALLAN = 'Challan for Rs.50/- towards fee',
  ORIGINAL_SEED_LICENSE = 'Original Seed License(Do not Upload Photostat copy)',
  SELF_CERTIFIED = ' Self certified latest Non Conviction Certificate (Not convicted under Seed Laws, or EC Act, 1955 or EP Act, 1986 for preceding 3 years)',
  LATEST_FORM_D = 'Latest Form-D for the last one year',
  PURCHASE_BILLS = 'Latest Authentic original scanned copies of Purchase bills for Notified Breeder seed/Foundation seed/Parental lines duly mentioning the (i) Class of seed (ii) Label No.s/Tag No.s/Lot No.s (iii) date, Signature & stamp of SAU/ARS/ICAR/Govt Seed Supplying Agencies like AP Seeds, APOILFED, NSC etc. ',
  DETAILS_OF_FARMER = 'Details of Farmer wise, variety wise seed production plan',
  DISTRICT_WISE_MARKET_PLAN = 'District wise Market plan.',
  OTHER_DOCUMENTS = 'Other documents if any relevant to Clause 5 of SCO,1983(optional)',
}

export enum PesticidesManufacturingAmendments {
  CHANGE_OF_FIRM_NAME_ADDRESS = 'Change of Firm Name or Address premises',
  INCLUSION_OF_STORAGE_STOCK_POINT = 'Inclusion of Storage Stock Point',
  DELETION_OF_STORAGE_STOCK_POINT = 'Deletion of Storage Stock Point',
  INCLUSION_OF_INSECTICIDE_FORMULATION = 'Inclusion of Insecticide/Pesticide Formulation',
  INCLUSION_OF_INSECTICIDE_TECHNICALS = 'Inclusion of Insecticide/Pesticide Technicals',
  DELETION_OF_INSECTICIDE_FORMULATION = 'Deletion of Insecticide/Pesticide Formulation',
  DELETION_OF_INSECTICIDE_TECHNICALS = 'Deletion of Insecticide/Pesticide Technicals',
  INCLUSION_OF_CHEMIST = 'Inclusion of Chemist',
  DELETION_OF_CHEMIST = 'Deletion of Chemist',
  INCLUSION_OF_RESPONSIBLE_AND_LEGAL_PERSON = 'Inclusion of Responsible and Legal Person',
  DELETION_OF_RESPONSIBLE_AND_LEGAL_PERSON = 'Deletion of Responsible and Legal Person',
  UPDATION_PCB_CONSENT_FORMULATION = 'Updation of PCB Consent for Formulations',
  UPDATION_PCB_CONSENT_TECHNICALS = 'Updation of PCB Consent for Technicals',
  INCLUSION_OF_MARKETER_LICENSE = 'Inclusion of Marketer in the License',
  DELETION_OF_MARKETER_LICENSE = 'Deletion of Marketer in the License',
  LEAVE_LICENSE = 'Leave License',
  SPARE_CAPACITY_UTILIZATION = 'Spare Capacity Utilization',
  LOAN_LICENSE = 'Loan License',
  //  INCLUSION_OF_MARKETER_LICENSE_FORMULATION = 'Inclusion of Marketer in the License Formulation' ,
  INCLUSION_OF_MARKETER_LICENSE_TECHNICALS = 'Inclusion of Marketer in the License Technicals',
}

// export enum PesticidesMarketingAmendments {
//   INCLUSION_OF_PERSON_RESPONSIBLE_QUALITY_CONTROL = 'Inclusion of Person Responsible for Quality Control',
//   INCLUSION_OF_PERSON_RESPONSIBLE_FOR_DAY_TO_DAY_ADMINISTRATION = 'Inclusion of Person Responsible for Day to Day Administration',
//   INCLUSION_OF_AUTHORIZED_PERSONNEL_TO_SIGN_ON_PRINCIPAL_CERTIFICATE = 'Inclusion of Authorized Personnel to Sign on Principal Certificate',
//   DELETION_OF_PERSON_RESPONSIBLE_QUALITY_CONTROL = 'Deletion of Person Responsible for Quality Control',
//   DELETION_OF_PERSON_RESPONSIBLE_FOR_DAY_TO_DAY_ADMINISTRATION = 'Deletion of Person Responsible for Day to Day Administration',
//   DELETION_OF_AUTHORIZED_PERSONNEL_TO_SIGN_ON_PRINCIPAL_CERTIFICATE = 'Deletion of Authorized Personnel to Sign on Principal Certificate',
//   INCLUSION_OF_PRODUCTS = 'Inclusion of Products',
//   DELETION_OF_PRODUCTS = 'Deletion of Products'
// }

export enum FertilizersFLicenseAmendments {
  CHANGE_IN_RESPONSIBLE_PERSON = 'Change in Person Responsible',
  CHANGE_IN_ADDRESS_OF_MANUFACTURING_UNIT = 'Change in address of Manufacturing Unit',
  CHANGE_IN_NAME_OF_MANUFACTURING_UNIT = 'Change in name of Manufacturing Unit',
  ADDITION_OF_STORAGE_UNIT = 'Addition of storage unit',
  CHANGE_IN_CHEMIST = 'Change in chemist',
  DELETION_OF_STORAGE_UNIT = 'Deletion of storage unit',
  ADDITION_OF_FERTILIZERS = 'Addition of fertilizers',
  CANCELLATION_OF_LICENSE = 'Cancellation of license',
}

export enum InclusionOfStorageStockPointDoc {
  OWNERTSHIP_CERTIFICATE = ' Ownership Certificate/Lease Agreement',
  PROPOSED_STORAGE_STOCK = 'Plan of the proposed Storage/Stock Point',
  COPY_OF_LICENSE = 'Copy of License',
  REQUEST_LETTER = 'Request Letter',
}
export enum InclusionOfPersonResponsibleDayToDay {
  COPY_OF_AUTHORIZATION = 'Copy of Authorization Letter',
  COPY_OF_MANUFACTURING_LICENSE = 'Copy of Manufacturing License',
  REQUEST_LETTER = 'Request Letter',
}

export enum DeletionOfPersonResponsibleDayToDay {
  COPY_OF_MANUFACTURING_LICENSE = 'Copy of Manufacturing License',
  COPY_OF_AUTHORIZATION = 'Copy of Authorization Letter',
  REQUEST_LETTER = 'Request Letter',
}

export enum PesticidesMarketingAmendments {
  INCLUSION_OF_PESTICIDES_PRINCIPAL_CERTIFICATE = 'Inclusion of pesticides in principle certificate',
  DELETION_OF_PESTICIDES_PRINCIPAL_CERTIFICATE = 'Deletion of pesticides in principle certificate',
  INCLUSION_OF_PERSON_RESPONSIBLE_FOR_DAY_TO_DAY_ADMINISTRATION = 'Change of Responsible Person for Day-to-Day Administration',
  INCLUSION_OF_PERSON_RESPONSIBLE_QUALITY_CONTROL = 'Change of Chemist/Quality Control',
  INCLUSION_OF_AUTHORIZED_PERSONNEL_TO_SIGN_ON_PRINCIPAL_CERTIFICATE = 'Change of Authorized Personnel to sign on Principal Certificate',
  DELETION_OF_PERSON_RESPONSIBLE_FOR_DAY_TO_DAY_ADMINISTRATION = 'Deletion of person responsible for Day to Day Administration',
  DELETION_OF_PERSON_RESPONSIBLE_QUALITY_CONTROL = 'Deletion of person responsible for Quality Control',
  DELETION_OF_AUTHORIZED_PERSONNEL_TO_SIGN_ON_PRINCIPAL_CERTIFICATE = 'Deletion of person responsible for Authorized Personnel to sign on Principal Certificate',
  INCLUSION_OF_SALE_STOCK_POINT = 'Inclusion of Stock/Storage Points',
  DELETION_OF_SALE_STOCK_POINT = 'Deletion of Stock/Storage Points',
  INCLUSION_OF_MARKETERS = 'Inclusion of  Marketers',
  DELETION_OF_MARKETERS = 'Deletion of  Marketers',
  INCLUSION_OF_MARKETER_PESTICIDES = 'Inclusion of Pesticides for the Marketers',
  DELETION_OF_MARKETER_PESTICIDES = 'Deletion of Pesticides for the Marketers',
  INCLUSION_OF_DISTRIBUTORS_FOR_PRINCIPAL_CERTIFICATE = 'Inclusion of Distributors in the Principal Certificate',
  DELETION_OF_DISTRIBUTORS_FOR_PRINCIPAL_CERTIFICATE = 'Deletion of Distributors in the Principal Certificate',
  CHANGE_OF_FIRM_NAME =   "Change of Firm name",
  INCLUSION_OF_NEW_MANUFACTURING_UNIT = "Inclusion of New Manufacture Unit"
}

export enum ChangeOfFirmNameOrAddress {
  CHEMIST_AFFIDAVIT = 'Chemist affidavit and undertaking by Managing Director',
  INDUSTIES_CERTIFICATE = 'Certificate from the Industries Department',
  APPCB_ORDER = 'APPCB Consent Order (Operations)',
  DOCTOR_LETTER = 'Acceptance letter from the Medical Office',
  CERTIFICATE_OF_INCORPORATION = 'SSI/MSME/Certificate Of Incorporation (COC) / Memorandum of Articles of Association (MoA)/Partneship Deed / Resolution of the Board of Directors or Partners by authorizing a person to represent on behalf of the firm with complete address',
  OWNERSHIP_CERTIFICATE = 'Ownership Certificate/Lease Agreement',
  COPY_OF_GST = 'Copy of GST',
  COPY_OF_PAN = 'Copy of PAN Card',
  COPY_OF_LICENSE = 'Copy Of Manufacturing License',
  REQUEST_LETTER = 'Request Letter',
}

export enum InclusionOfInsecticidePesticideFormulation {
  CopyOfFormII = 'Application of Form II',
  CopyOfManufacturingLicense = 'Copy of Manufacturing licence',
  // FeeForEachProduct = 'Fee for each product – Rs. 2000/-; Fee for 10 or more products – Rs. 20,000/-',
  Affidavit = 'Affidavit of Expert Staff (Chemist) on NJS on worth of Rs.20/-',
  UndertakingOfMD = 'Undertaking of the M.D on N.J.S worth of Rs.20/- as per the Section 33 of Insecticides Act 1968',
  AuthorizationLetter = "Authorization Letter of the person responsible for day-to-day administration with age, father's name / husband's name, designation, residential and official address with contact number",
  ConsentLetter = 'Consent letter from A.P.P.C.B. i.e., Consent for Operation. (Not applicable for Bio-pesticides)',
  AttestedCopiesOfCIBRC = 'Attested copies of Registration Certificates of the products issued by CIB & RC',
  AdditionalFactory = 'Additional factory address endorsement form',
  ChangeOfCompany = 'Change of company name endorsement form',
  requestLetter= 'Request Letter'
}

export enum RequiredDocsForChemistEnum {
  AUTHORIZATION_LETTER = 'Authorization Letter',
  BIO_DATA_OF_CHEMIST = 'Bio Data of Chemist',
  QUALIFICATION_CERTIFICATE = 'Qualification Certificate',
  AFFIDAVIT_CHEMIST = 'Affidavit of Chemist',
  COPY_OF_AADHAR_CARD = 'Copy of Aadhar Card',
  REQUEST_LETTER = 'Request Letter',
}

export enum updationOfPCBConsentFormulation {
  MANUFATURING_LICENSE = 'Manufacturing License',
  REQUEST_LETTER = 'Request Letter',
  COPY_OF_NEW_PCB = ' Copy of New PCB Consent Order',
  COPY_OF_PREVIOUS = 'Copy of Previous PCB Consent Order',
}

export enum Pesticides_BIO_PESTICIDESAmendments {
  CHANGE_OF_FIRM_NAME_ADDRESS = 'Change of Firm Name/Address',
  INCLUSION_OF_STORAGE_STOCK_POINT = 'Inclusion of Storage/Stock Point',
  DELETION_OF_STORAGE_STOCK_POINT = 'Deletion of Storage/Stock Point',
  INCLUSION_OF_INSECTICIDE = 'Inclusion of Pesticide',
  DELETION_OF_INSECTICIDE = 'Deletion of Pesticide',
  INCLUSION_OF_CHEMIST = 'Inclusion of Chemist',
  DELETION_OF_CHEMIST = 'Deletion of Chemist',
  INCLUSION_OF_PERSON_RESPONSIBLE_DAY_TO_DAY = 'Inclusion of Responsible & legal person',
  DELETION_OF_PERSON_RESPONSIBLE_DAY_TO_DAY = 'Deletion of Responsible & legal person',
  INCLUSION_OF_MARKETER_LICENSE = 'Inclusion of Marketer in the License ',
}

export enum PcoAmendment {
  CHANGE_OF_FIRM_NAME_OR_PREMISES = 'Change of Firm Name or Premises',
  INCLUSION_OF_INSECTICIDES = 'Inclusion of Insecticides',
  DELETION_OF_INSECTICIDES = 'Deletion of Insecticides',
  INCLUSION_OF_OPERATOR = 'Inclusion of Operator',
  DELETION_OF_OPERATOR = 'Deletion of Operator',
  UPDATE_OF_PESTICIDE_VALIDITY = 'Update of Pesticide Validity',
  CHALLAN_DETAILS = 'Challan Details',
}

export enum BioPesticidesAendments {
  CHANGE_OF_FIRM_NAME_OR_PREMISES = 'Change of Company Name / Factory Address - from CIB & RC',
  INCLUSION_OF_STORAGE_STOCK_POINT = 'Inclusion of Storage/Stock Point',
  DELETION_OF_STORAGE_STOCK_POINT = 'Deletion of Storage/Stock Point',
  INCLUSION_OF_PESTICIDES = 'Inclusion of Pesticde (Technicals/Formulations/Bio-Pesticides)',
  DELETION_OF_PESTICIDES = 'Deletion of Pesticde (Technicals/Formulations/Bio-Pesticides)',
  INCLUSION_OF_CHEMIST = 'Inclusion of Chemist',
  DELETION_OF_CHEMIST = 'Deletion of Chemist',
  INCLUSION_OF_PERSON_RESPONSIBLE = 'Inclusion of Responsible & legal person',
  DELETION_OF_PERSON_RESPONSIBLE = 'Deletion of Responsible & legal person',
  INCLUSION_OF_MARKETER_LICENSE = 'Inclusion of Marketer in the License',
  DELETION_OF_MARKETER_LICENSE = 'Deletion of Marketer in the License',
}

export enum InsecticideAmandment {
  CHANGE_OF_FIRM_NAME = 'Change of Firm Name',
  CHANGE_OF_OWNERSHIP = 'Change of Ownership',
  CHANGE_OF_RESPONSIBLE_PERSON = 'Change of Responsible / Technical Person',
  INCLUSION_OF_RESPONSIBLE_PERSON = 'Inclusion of Responsible / Technical  Person',
  CHANGE_OF_SALE_POINT = 'Change of Sale Point',
  CHANGE_OF_GODOWN = 'Change of Godown Address',
  DELETION_OF_SALE_POINT = 'Deletion of Sale Point',
  ADDITION_OF_GODOWN_IN_THE_LICENSE = 'Addition of Godown in the License',
  DELETION_OF_GODOWN = 'Deletion of Godown',
  CANCELLATION_AND_SURRENDER_OF_LICENSE = 'Cancellation and Surrender of License',
  EXTENSION_OF_RENTAL_AGREEMENT = 'Extension of Rental Agreement',
}

export enum ChangeOfInsecticideFirmName {
  FORM_II = 'Request Letter by the applicant in Form – II',
  AFFIDAVIT_FIRM = 'Affidavit by the Firm on 100 Rs. Non Judicial Stamp Paper',
  OWNERSHIP_DOC = 'Ownership Document / Rental Agreement for Sale / Sale Deed for the proposed premises',
}

export enum ChangeOfInsecticideOwnerShip {
  FORM_II = 'Request Letter by the applicant in Form – II-II',
  AFFIDAVIT_FIRM = 'Affidavit by the Proprietor/Partner/Managing Director/Managing Partner on 100 Rs. Non Judicial Stamp Paper',
  autherizationDocument = 'Latest SSI/MSME/Partnership Deed/Certificate of Incorporation/Memorandum of Articles of Association/Certificate from the Registrar/Proceedings of the Authorities in case of Govt Institutions',
}

export enum RentalAgreement {
  COPY_OF_RENTAL_AGREEMENT = 'Copy of new rental agreement',
  ORIGINAL_LICENSE = 'Original License',
}

export enum CancellationAndSurrender {
  FORM_II = 'Request Letter by the applicant in Form – II-II',
  AFFIDAVIT_FIRM = 'Affidavit by the Proprietor/Partner/Managing Director/Managing Partner on 100 Rs. Non Judicial Stamp Paper',
  ORIGINAL_LICENSE = 'Original License',
}

export enum InsecticideResponsiblePerson {
  FORM_II = 'Request Letter by the applicant in Form – II-II',
  AFFIDAVIT_FIRM = 'Affidavit by the Proprietor/Partner/Managing Director/Managing Partner on 100 Rs. Non Judicial Stamp Paper',
  BIO_DATA_OF_PERSON = 'Bio-data of person responsible for legal correspondence on a non-judicial stamp paper of not less than Rs 100/- with notary, bearing the responsibility of compliance to terms & conditions of the license, including age, residential address, phone number, etc',
}

export enum PcoChangeOfPesticides {
  COPY_OF_PRINCIPAL = 'Copy of license to stock  and use of insecticides for Commerical pest control operations.',
  Registration_Certificate = 'Certificate of Registration of Fumigation agency for Alp / Mbr',
  Accreditation_Certificate = 'Certificate of Accreditation of Fumigation Operator for Alp / Mbr',
  FUMIGATION_EQUIP = 'Upload the Copy of Statement on essential fumigation/safety equipments, inspection and sampling kits for restricted insecticides',
}
export enum PcoInclusionOfInseciticde {
  REQUEST_LETTER = 'Request Letter.',
  COPY_OF_MANUFACTURING_LICENSE = 'Copy of Manufacturing License.',
  COPY_OF_FOMII = 'Copy of Form II',
  FUMIGATION_ALP = 'Certificate of Registration of Fumigation agency for (Alp).',
  FUMIGATION_MBR = 'Certificate of Registration of Fumigation agency for (Mbr).',
  ACCREDIATION_ALP = 'Certificate of Accreditation of Fumigation operator for (Alp).',
  ACCREDIATION_MBR = 'Certificate of Accreditation of Fumigation operator for (Mbr).',
  INVOICE = 'Source of supply details, (principal certificate /Invoice).',
  EDUCATIONAL = 'Educational Qualification.',
  ACCESSORIES = 'List of essential fumigation / safety equipment accessories.',
  MANUFACTURING_LICENSE = "MANUFACTURING_LICENSE",
}

export enum OperatorDocsEnum {
  COPY_OF_ACADEMIC_CERTIFICATE = 'Upload the Copy of Academic / Qualification Certificates of Fumigation Operator(s) - B.Sc., (Ag.) or B.Sc. Degree with Chemistry as a subject',
  FUMIGATION_REGISTRATION_CERTIFICATE = 'Upload the copy of certificate of approval & registration of fumigation agency by PPA to GOI',
  COPY_OF_RECOGNITION_CERTIFICATE = 'Upload the copy of certificate of recognition & Accreditation of Fumigation Operator(s) along with verification & accreditation card by PPA to GOI',
}

export enum FertilizersManufacturingFAmendments {
  CHANGE_IN_RESPONSIBLE_PERSON = 'Change in Responsible Person',
  CHANGE_IN_CHEMIST_DETAILS = 'Change in Chemist Details',
  CHANGE_IN_ADDRESS_OF_MANUFACTURING_DETAILS = 'Change in Address of Manufacturing Details',
  CHANGE_IN_NAME_OF_MANUFACTURING_UNIT = 'Change in Name of Manufacturing Unit',
  ADDITION_OF_STORAGE_UNIT = 'Addition of Storage Unit',
  DELETION_OF_STORAGE_UNIT = 'Deletion of Storage Unit',
  ADDITION_OF_FERTILIZERS = 'Addition of Fertilizers',
  CANCELLATION_OF_LICENSE = 'Cancellation of License',
  // ADDITION_OF_FERTILIZERS_BASED_ON_FORMS = 'Addition of Fertilizers Based on Forms',
}

export enum RequiredDocsForFertilizersManufacturingUnit {
  REQUEST_LETTER = 'Request Letter of the Applicant',
  EXISTING_FORM_F = 'Existing Form F',
  EXISTING_FORM_A2 = 'Existing Form A2',
  PROOF_OF_LEASE_DEED = 'Proof of Lease deed/sale deed/rental agreement of the Manufacturing unit',
  PROOF_OF_LEASE_DEED_SALE = 'Proof of Lease deed/ sale deed/ rental agreement of the New Sale Point',
  TAX_RECEIPT = 'Tax Receipt',
  GST_PROOF_OF_ADDRESS = 'GST as Proof of Address',
  ADDITIONAL_DOCS = 'Additional documents like Aadhar of the applicant (optional)',
  CHALLAN = 'Challan',
}

export enum RequiredDocsForChangeInNameOfManufacturing {
  REQUEST_LETTER = 'Request Letter of the Applicant',
  EXISTING_FORM_F = 'Existing Form F',
  EXISTING_FORM_A2 = 'Existing Form A2',
  RESGISTER_OF_COMPANIES = 'Certificate from the Registror of Companies',
  SELF_AFFIDIAVIT = 'Self Affidavit declaring change in name of the firm',
  COPY_OF_SSI = 'Copy of SSI Certificate',
  OLD_GST = 'Old GST and Amendment GST',
  COPY_OF_MSME = 'Copy of MSME Certificate',
  GST_OF_FIRM = 'GST of the Firm with the New firm Name and Old GST of the Firm with the Old Firm Name',
}

export enum RequiredDocsForFertilizersAddStorageUnit {
  REQUEST_LETTER = 'Request Letter of the Applicant',
  CHALLAN = 'Challan',
  EXISTING_FORM_F = 'Existing Form F',
  EXISTING_FORM_A2 = 'Existing Form A2',
  PROOF_OF_LEASE_DEED = 'Proof of Lease deed/sale deed/rental agreement of the Godown',
  GST_COPY = 'GST Copy',
  TAX_RECEIPT = 'Tax Receipt',
}

export enum RequiredDocsForAdditionOfFertilizers {
  REQUEST_LETTER = 'Request Letter of the Applicant',
  EXISTING_FORM_F = 'Existing Form F',
  EXISTING_FORM_A2 = 'Existing Form A2',
  LIST_OF_PRODUCTS = 'List of Products to be manufactured',
  SOURCE_OF_RAW_MATERIAL = 'Source of Raw Material',
  LIST_OF_LAB_EQUIPMENT = 'List of Lab Equipment',
}

export enum RequiredDocsForFertilizersCancellationOfLicense {
  REQUEST_LETTER = 'Request Letter of the Applicant',
  EXISTING_FORM_F = 'Existing Form F',
  EXISTING_FORM_A2 = 'Existing Form A2',
  CHEMIST_DETAILS = 'Chemist details as per FCO, 1985.',
  CHEMISTS_APPOINTMENT = 'Chemist Appointment, Willingness, Biodata and Qualification certificate',
}

export enum RequiredDocsForFertilizersChangeInChemist {
  REQUEST_LETTER = 'Request Letter',
  EXISTING_FORM_F = 'Existing Form F',
  EXISTING_FORM_A2 = 'Existing Form A2',
}

export enum FertilizersManufacturingA2Amendments {
  CHANGE_IN_RESPONSIBLE_PERSON = 'Change in Responsible Person',
  CHANGE_IN_CHEMIST_DETAILS = 'Change in Chemist Details',
  CHANGE_IN_ADDRESS_OF_MANUFACTURING_DETAILS = 'Change in Address of Manufacturing Details',
  CHANGE_IN_NAME_OF_MANUFACTURING_UNIT = 'Change in Name of Manufacturing Unit',
  ADDITION_OF_STORAGE_UNIT = 'Addition of Storage Unit',
  DELETION_OF_STORAGE_UNIT = 'Deletion of Storage Unit',
  CANCELLATION_OF_LICENSE = 'Cancellation of License',
  ADDITION_OF_PRODUCTS = 'Addition of Fertilizers (Products)',
  ADDITION_OF_FERTILIZERS_BASED_ON_FORMS = 'Addition of Fertilizers Based on Forms',
}

export enum FertilizersManufacturingWholeSaleAmendments {
  CHANGE_IN_RESPONSIBLE_PERSON = 'Change in Responsible Person',
  CHANGE_IN_ADDRESS_OF_SALE_UNIT = 'Change in Address of Sale Unit Details',
  CHANGE_OF_SALE_UNIT_NAME = 'Change of Sale Unit Name',
  ADDITION_OF_STORAGE_UNIT = 'Addition of Storage Unit',
  DELETION_OF_STORAGE_UNIT = 'Deletion of Storage Unit',
  ADDITION_OF_FERTILIZERS = 'Addition of Fertilizers',
  CANCELLATION_OF_LICENSE = 'Cancellation of License',
}

export enum FertilizersBasedOnForms {
  REQUEST_LETTER = 'Request Letter',
  EXISTING_FORM_A2 = 'Existing Form A2',
  LIST_OF_PRODUCTS = 'List of products to be manufactured',
  SOURCE_OF_RAW_MATERIAL = 'Source of Raw Material',
  LIST_OF_LAB_EQUIPMENT = 'List of Lab Equipment',
  COPY_OF_SSI = 'Copy of SSI/MSME Certificate',
  CHEMIST_DETAILS = 'Chemist details as per FCO, 1985.',
  CHEMIST_APPOINTMENT = 'Chemist Appointment, Willingness, Bio Data and Degree certificate',
  Form_F = 'Manufacturing License Form "F" of the Firm',
  COPY_OF_CERTIFICATE = 'Copy Of Certificate',
  COPY_OF_BILL = 'Copy Of Bill',
  COPY_OF_CERTIFICATE_OF_ORIGIN = 'Copy Of Certificate Of Origin',
  COPY_OF_COMMERCIAL_INVOICE = 'Copy Of Commercial Invoice',
  COPY_OF_ANALYTICAL_REPORTS = 'Copy Of Analytical Reports',
  FORM_O_LICENSE_COPY = 'License copy of the firm',
  FORM_O_FIRM_AP = 'Form O of the firm',
  COPY_OF_FIRM_FORM_A2 = 'Notorized Authorization Letter copy of the Firm',
  FORM_O_FIRM_OTHER_AP = 'Form O of the Firm',

  INTIMATION_LETTER_TO_ALL_DAO = 'Intimation letters to All DAOs, District collectors',
  INTIMATION_LETTER_TO_SECRETARY = 'Intimation letter to Secretary Agriculture or Horticulture of the concerned State',
  INTIMATION_LETTER_TO_DIRECTOR = 'Intimation letter to Director of Agriculture or Horticulture of the Concerned State',
  INTIMATION_LETTER_TO_SECRETARY_INTEGRATED_NUTRIENT = 'Intimation letter to Joint Secretary Integrated Nutrient Management, Department of Agriculture, Cooperation and Farmers Welfare, Ministry of Agriculture and Farmers welfare, Krishi Bhavan, New Delhi',
  INTIMATION_LETTER_TO_DEPARTMENT_OF_FERTILIZERS = 'Intimation letter to Joint Secretary, Department of Fertilizers, Ministry of Chemicals and Fertilizers, Krishi Bhavan, New Delhi',
  INTIMATION_LETTER_TO_CENTRAL_FERTILIZER_QUALITY_CONTROL = 'Intimation letter to Director, Central fertilizer Quality Control and Training Institute, Faridabad',
  ADVERTISEMENT_IN_TWO_LOCAL = 'Advertisement in Two local widely circulated news papers',
}

export enum RequiredDocsForA2FertilizerProduct {
  REQUEST_LETTER = 'Request Letter of the Applicant',
  Form_A1 = 'Form A1 Signed by the Applicant',
  EXISTING_FORM_A2 = 'Existing Form A2',
  LIST_OF_PRODUCTS = 'List of Products to be manufactured',
  SOURCE_OF_RAW_MATERIAL = 'Source of Raw Material',
  LIST_OF_LAB_EQUIPMENT = 'List of Lab Equipment',
  CHEMIST_APPOINTMENT = 'Chemist Appointment, Willingness, Biodata and Qualification certificate',
  COPY_OF_SSI = 'Copy of SSI Certificate',
  INTIMATION_LETTER_TO_ALL_DAO = 'Intimation letters to All DAOs, District collectors',
  INTIMATION_LETTER_TO_SECRETARY = 'Intimation letter to Secretary Agriculture or Horticulture of the concerned State',
  INTIMATION_LETTER_TO_DIRECTOR = 'Intimation letter to Director of Agriculture or Horticulture of the Concerned State',
  INTIMATION_LETTER_TO_SECRETARY_INTEGRATED_NUTRIENT = 'Intimation letter to Joint Secretary Integrated Nutrient Management, Department of Agriculture, Cooperation and Farmers Welfare, Ministry of Agriculture and Farmers welfare, Krishi Bhavan, New Delhi',
  INTIMATION_LETTER_TO_DEPARTMENT_OF_FERTILIZERS = 'Intimation letter to Joint Secretary, Department of Fertilizers, Ministry of Chemicals and Fertilizers, Krishi Bhavan, New Delhi',
  INTIMATION_LETTER_TO_CENTRAL_FERTILIZER_QUALITY_CONTROL = 'Intimation letter to Director, Central fertilizer Quality Control and Training Institute, Faridabad',
  ADVERTISEMENT_IN_TWO_LOCAL = 'Advertisement in Two local widely circulated news papers',
}

export enum NonFumigation {
  CHANGE_OF_TECHNICAL_PERSON = 'Change of Operator / Technical Person',
  INCLUSION_OF_TECHNICAL_PERSON = 'Inclusion of Operator / Technical Person',
  CHANGE_OF_RESPONSIBLE_PERSON = 'Change of Responsible Person',
  RENTAL_AGREEMENT = 'Rental Agreement',
  INCLUSION_OF_GODOWN = 'Godown Inclusion',
  CANCELLATION_OF_LICENSE = 'Cancellation / Surrender of License',
}

export enum PestControlLables {
  LICENSE_COPY = 'License copy',
  GST = 'GST Copy',
  PHOTOS = 'Photos',
  AADHAR_CARD = 'Aadhar & PAN of Individual',
  RESPONSIBLE_PERSON = 'Responsible person details',
  RENTAL_AGREEMENT = 'Rent agreement copy when property is rented',
  BACHELOR_OF_SEIENCE = 'Bachelor of science in Agriculture/ Bachelor of science in Chemistry Or 15 days Training NIPHM/ Central Food & Technology Research Institute Mysore, Indian Grain Storage Institute, Hapur as per Sub Rule III of Rule No. 10 (3A)',
}

export enum SurrenderLabels {
  LICENSE_COPY = 'License copy',
  INSPECTION_REPORT = 'Inspection Report of Insecticide Inspector',
}

export enum DuplicateLabels {
  REPRESENTAION_OF_DEALER = 'Representation of the dealer',
  INSPECTION_REPORT = 'Inspection report of inspecticide Inspector',
  GST = 'GST',
  PHOTOS = 'PHOTOS',
}
export enum HouseHoldGodown {
  RENTAL_AGREEMENT = 'Rental agreement',
  GST = 'GST',
  LICENSE_COPY = 'License copy',
}
export enum TechnicalHouseHold {
  TECHNICAL_PERSON = 'Undertaking of Technical person',
  RESPONSIBLE_PERSON = 'Responsible person willing letter',
  INSPECTION_REPORT = 'Inspection report',
  COPY_OF_LICENSE = 'Copy of License',
}
export enum OperationNonFumigationDocs {
  TRAINING_CERTIFICATE = 'Upload Training Certificate for a minimum 15 days from Central Food Technological Research Institute (CFTRI, Mysore) / Indian Grain Storage Management & Research Institute (IGMRI, Hapur) / National Plant Protection Training Institute (NIPHM, Hyderabad)',
  BIODATA_CERTIFICATE = 'Upload the Biodata and Qualification Certificate of the Pest Control Operator',
  APPOINTMENT_LETTER = 'Upload Authorization / Appointment Letter of the Pest Control Operator if engaged for the purpose',
  AFFIDAVIT_OPERATOR = 'Upload the Copy of Affidavit of the Pest Control Operator on NJS on worth of Rs.20/-',
  AADHAR = 'Aadhar card',
}

export const houseHoldOperatorDocs: NonFumigationChecklistItem[] = [
  {
    id: 1,
    key: 'trainingCertificate',
    text: 'Upload Training Certificate for a minimum 15 days from Central Food Technological Research Institute (CFTRI, Mysore) / Indian Grain Storage Management & Research Institute (IGMRI, Hapur) / National Plant Protection Training Institute (NIPHM, Hyderabad)',
  },
  {
    id: 2,
    key: 'appointmentLetter',
    text: 'Upload Authorization / Appointment Letter of the Pest Control Operator if engaged for the purpose',
  },
  {
    id: 3,
    key: 'bioDataCertificate',
    text: 'Upload the Biodata and Qualification Certificate of the Pest Control Operator',
  },
  {
    id: 4,
    key: 'affidavitOperatorDoc',
    text: 'Upload the Copy of Affidavit of the Pest Control Operator on NJS on worth of Rs.20/-',
  },
  {
    id: 5,
    key: 'adhaar',
    text: 'Upload the Aadhar',
  },
];

export enum ResponsiblePersonDocs {
  RESPONSIBLE_PERSON = 'Responsible person willing letter',
  DECLARATION = 'Declaration/Resignation/Termination of Old Responsible person',
  COPY_OF_LICENSE = 'Copy of License',
  GST = 'GST',
}
