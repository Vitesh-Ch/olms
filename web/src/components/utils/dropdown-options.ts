import { FirmCapacity } from '@/sharedutilities/enum/firmCapacity';
import { FirmType } from '@/sharedutilities/enum/firmType';
import { ResponsiblePersonType } from '@/sharedutilities/enum/responsiblePersonType';
import { Designation, Shifts, Suitability, TypeOfOwnership, YesOrNo } from '@/sharedutilities/enum/nonNotified';
import { Crop as CropData } from '@/shared/utilities/enum/crop';
import {
    BioPesticidesAendments,
    DistrictAmendment,
    FertilizersManufacturingA2Amendments,
    FertilizersManufacturingWholeSaleAmendments,
    InsecticideAmandment,
    PesticidesManufacturingAmendments,
    PesticidesMarketingAmendments,
    StateAmendment,
    NonFumigation,
} from '@/sharedutilities/enum/amendments';
import { IdType } from '@/sharedutilities/enum/idType';
import { IndianStates } from '@/sharedutilities/enum/states';
import { ClassOfSeeds } from '@/sharedutilities/enum/classOfSeeds';
import { RegistrationCategory } from '@/sharedutilities/enum/registrationCategory';
import { DesignationName, Status } from '@/sharedinterfaces/staff/staff.interface';
import { Department } from '@/sharedutilities/enum/department';
import { RetailerType } from '@/sharedinterfaces/pesticides/insecticide/insecticideFirmDetails.interface';
import { Category } from '@/sharedutilities/enum/category';
import { SubCategory } from '@/sharedutilities/enum/type';
import { SalePointType } from '@/sharedutilities/enum/salePoint';
import { ManufacturedByType } from '@/sharedinterfaces/pesticides/amendment/marketing/inclusionOfProducts';
import { FertilizersManufacturingFAmendments } from '@/sharedutilities/enum/amendments';
import { MultiplicationFarmType } from '@/sharedinterfaces/additionalInterfaces/seedsShared.interface';
import { Privilege, Role } from '@/sharedinterfaces/auth/role.interface';
// export interface DropdownItem {
//   value: string;
//   label: string;
// }
export interface DropdownItem {
    value: string;
    label: string;
    address?: string; // optional, depending on how you want to use it
    licenseNo?: string;
}
const commonFirmTypes: DropdownItem[] = [
    { value: FirmType.PROPRIETORSHIP, label: 'Proprietorship' },
    { value: FirmType.PARTNERSHIP, label: 'Partnership' },
];

export const fertilizersCategories: DropdownItem[] = [
    { value: Category.MANUFACTURING, label: 'Manufacturing' },
    { value: Category.WHOLESALE, label: 'Wholesale' },
    { value: Category.RETAIL, label: 'Retail' },
];

export const fertilizersManufacturing: DropdownItem[] = [
    { value: SubCategory.MANUFACTURING_F_LICENSE, label: 'MANUFACTURING_F' },
    { value: SubCategory.MANUFACTURING_A2_LICENSE, label: 'MANUFACTURING_A2' },
];

export const fertilizersWholesale: DropdownItem[] = [
    { value: SubCategory.WHOLESALE_STATE, label: 'STATE (ADDL. DA)' },
    { value: SubCategory.WHOLESALE_DISTRICT, label: 'DISTRICT (DAO)' },
    { value: SubCategory.WHOLESALE_DIVISIONAL, label: 'DIVISIONAL (ADA)' },
];

export const fertilizersRetail: DropdownItem[] = [
    { value: SubCategory.PRIVATE_RETAIL, label: 'Private retail license' },
    { value: SubCategory.CO_OPERATIVE_SOCIETY, label: 'Cooperative & state marketing federation' },
    { value: SubCategory.FPO, label: 'Farmer producer organizations(FPOs)' },
    { value: SubCategory.RSK, label: 'RSKs' },
];

export const FirmTypes: DropdownItem[] = [
    ...commonFirmTypes,
    { value: FirmType.LIMITED_COMPANY, label: 'Limited company' },
    {
        value: FirmType.REGISTERED_SOCIETY_CO_OPERATIVE_FEDERATION,
        label: 'Registered society/Co-operative/Federation',
    },
];

export const PesticidesFirmTypes: DropdownItem[] = [
    ...commonFirmTypes,
    { value: FirmType.PUBLICLTDFIRM, label: 'Public Ltd Firm' },
    { value: FirmType.PRIVATELTDFIRM, label: 'Private Ltd Firm' },
];

export const NonFumigationFirmTypes: DropdownItem[] = [
    ...commonFirmTypes,
    { value: FirmType.PUBLICLTDFIRM, label: 'Public Ltd Firm' },
    { value: FirmType.PRIVATELTDFIRM, label: 'Private Ltd Firm' },
];

export const MarketingFirmTypes: DropdownItem[] = [
    ...commonFirmTypes,
    {
        value: FirmType.REGISTERED_LIMITED_COMPANY,
        label: 'Registered Limited Company',
    },
    { value: FirmType.OTHERS, label: 'Others' },
];

export const Retailertypes: DropdownItem[] = [
    { value: RetailerType.MANAGING_DIRECTOR, label: 'Managing Director' },
    { value: RetailerType.PROPRIETOR, label: 'Proprietor' },
];

export const InsecticidesFirmTypes: DropdownItem[] = [
    {
        value: FirmType.PROPRIETORSHIP,
        label: 'Proprietorship',
    },
    { value: FirmType.MANAGING_DIRECTOR_CEO, label: 'Managing Director/CEO' },
    {
        value: FirmType.MANAGING_PARTNER,
        label: 'Managing Partner',
    },
    { value: FirmType.CONVENOR, label: 'Convenor' },
    { value: FirmType.MANAGER, label: 'Manager' },
    { value: FirmType.ZONAL_MANAGER, label: 'Zonal Manager' },
];

export const Roles: DropdownItem[] = [
    { value: FirmCapacity.PROPRIETOR, label: 'Proprietor' },
    { value: FirmCapacity.PARTNER, label: 'Partner' },
    {
        value: FirmCapacity.MANAGING_DIRECTOR,
        label: 'Managing Director',
    },
    { value: FirmCapacity.MANAGER, label: 'Manager' },
    { value: FirmCapacity.KARTA, label: 'Karta' },
    { value: FirmCapacity.ANY_OTHER, label: 'Any Other' },
];
export const EmployeeRoles: DropdownItem[] = [
    { value: 'ADMIN', label: 'Admin' },
    { value: 'STAFF', label: 'Staff' },
    { value: 'APPLICANT', label: 'Applicant' },
    { value: 'SYSTEM', label: 'System' },
];

export const ClassOfSeed: DropdownItem[] = [
    { value: ClassOfSeeds.BREEDER_SEED, label: 'Breeder seed (B/s)' },
    { value: ClassOfSeeds.FOUNDATION_SEED, label: 'Foundation seed (F/s)' },
    { value: ClassOfSeeds.CERTIFIED_SEED, label: 'Certified seed (C/s)' },
];

export const responsiblePersonsRoles = [
    { value: ResponsiblePersonType.LEGAL_MATTERS, label: 'Legal' },
    {
        value: ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES,
        label: 'Day to Day Activities',
    },
    { value: ResponsiblePersonType.BOTH, label: 'Both' },
];

export const personDesignation = [
    { value: Designation.PROPRIETOR, label: 'Proprietor' },
    { value: Designation.CHAIRMAN, label: 'Chairman' },
    { value: Designation.MANAGING_DIRECTOR, label: 'Managing Director' },
    { value: Designation.OTHERS, label: 'Other' },
];
export const plasmOptions = [
    { value: 'INDIGENOUS', label: 'Indigenous' },
    { value: 'IMPORTED', label: 'Imported' },
];

export const Departments = [
    { value: Department.ALL, label: 'All' },
    { value: Department.SEEDS, label: 'Seeds' },
    { value: Department.PESTICIDES, label: 'Pesticides' },
    { value: Department.FERTILIZERS, label: 'Fertilizers' },
];

export const shifts = [
    { value: Shifts.FULL_TIME, label: 'Full Time' },
    { value: Shifts.PART_TIME, label: 'Part Time' },
];

export const cropData = Object.entries(CropData).map(([key, value]) => ({
    value: key as CropData,
    label: value,
}));

export const States = Object.entries(IndianStates).map(([key, value]) => ({
    value: key as IndianStates,
    label: value,
}));

export const suitabilityOptions = [
    { label: Suitability.KHARIF, value: Suitability.KHARIF },
    { label: Suitability.RABI, value: Suitability.RABI },
    { label: Suitability.BOTH, value: Suitability.BOTH },
];

export const YesOrNoSelect = [
    { label: 'Yes', value: YesOrNo.YES },
    { label: 'No', value: YesOrNo.NO },
];
export const Genders = [
    { label: 'Male', value: 'MALE' },
    { label: 'Female', value: 'FEMALE' },
    { label: 'Other', value: 'OTHER' },
];
export const Designations = [
    { label: 'MAO', value: DesignationName.MAO },
    { label: 'DAO', value: DesignationName.DAO },
    { label: 'SRASST_PP', value: DesignationName.SRASST_PP },
    { label: 'SUPDT_PP', value: DesignationName.SUPDT_PP },
    { label: 'ADA (R)', value: DesignationName.ADA_R },
    { label: 'Junior Office Assistant (O/o DAO)', value: DesignationName.JUNIOR_OFFICE_ASSISTANT_DAO },
    { label: 'Senior Office Assistant (O/o DAO)', value: DesignationName.SENIOR_OFFICE_ASSISTANT_DAO },
    { label: 'Junior Office Assistant (O/o ADA)', value: DesignationName.JUNIOR_OFFICE_ASSISTANT_ADA },
    { label: 'Senior Office Assistant (O/o ADA)', value: DesignationName.SENIOR_OFFICE_ASSISTANT_ADA },
    { label: 'ADA', value: DesignationName.ADA },
    { label: 'AO Technical', value: DesignationName.AO_TECHNICAL },
    { label: 'Addl. Director of Agriculture', value: DesignationName.ADDL_DIRECTOR_OF_AGRICULTURE },
    { label: 'Joint Director of Agriculture (Seeds)', value: DesignationName.JOINT_DIRECTOR_OF_AGRICULTURE_SEEDS },
    { label: 'Deputy Director of Agriculture (Seeds)', value: DesignationName.DEPUTY_DIRECTOR_OF_AGRICULTURE_SEEDS },
    { label: 'Assistant Director of Agriculture (SRC)', value: DesignationName.ASSISTANT_DIRECTOR_OF_AGRICULTURE_SRC },
    { label: 'Agricultural Officer(SRC)-I', value: DesignationName.AGRICULTURAL_OFFICER_SRC_I },
    { label: 'Agricultural Officer(SRC)-II', value: DesignationName.AGRICULTURAL_OFFICER_SRC_II },
    { label: 'Superintendent', value: DesignationName.SUPERINTENDENT },
    { label: 'Senior Office Assistant', value: DesignationName.SENIOR_OFFICE_ASSISTANT },
    { label: 'Superintendent (O/o DAO)', value: DesignationName.SUPERINTENDENT_DAO },
    { label: 'DDA', value: DesignationName.DDA },
    { label: 'C & DA', value: DesignationName.C_AND_DA },
    { label: 'Addl. Director of Agriculture (Pesticides)', value: DesignationName.ADDL_DIRECTOR_OF_AGRICULTURE_PESTICIDES },
    { label: 'Joint Director of Agriculture (Pesticides)', value: DesignationName.JOINT_DIRECTOR_OF_AGRICULTURE_PESTICIDES },
    {
        label: 'Assistant Director of Agriculture (Pesticides)',
        value: DesignationName.ASSISTANT_DIRECTOR_OF_AGRICULTURE_PESTICIDES,
    },
    { label: 'Agricultural Officer (Pesticides)', value: DesignationName.AGRICULTURAL_OFFICER_PESTICIDES },
    { label: 'Senior Office Assistant-I (O/o C & DA)', value: DesignationName.SENIOR_OFFICE_ASSISTANT_I_C_AND_DA },
    { label: 'Senior Office Assistant-II (O/o C & DA)', value: DesignationName.SENIOR_OFFICE_ASSISTANT_II_C_AND_DA },
    { label: 'Joint Director of Agriculture (Fertilizers)', value: DesignationName.JOINT_DIRECTOR_OF_AGRICULTURE_FERTILIZERS },
    { label: 'Assistant Director of Agriculture (Fertilizers)', value: DesignationName.ASSISTANT_DIRECTOR_OF_AGRICULTURE_FERTILIZERS },
    { label: 'Deputy Director of Agriculture (Fertilizers)', value: DesignationName.DEPUTY_DIRECTOR_OF_AGRICULTURE_FERTILIZERS },
    { label: 'Senior Office Assistant (Fertilizers)', value: DesignationName.SENIOR_OFFICE_ASSISTANT_FERTILIZERS },
    { label: 'Superintendent (Fertilizers)', value: DesignationName.SUPERINTENDENT_FERTILIZERS },
    { label: 'Agricultural Officer (Fertilizers)', value: DesignationName.AGRICULTURAL_OFFICER_FERTILIZERS },
];

export const Ownership = [
    { label: 'Own', value: TypeOfOwnership.OWN },
    { label: 'Rented', value: TypeOfOwnership.RENTED },
];

export const FarmMultiplicationTypes = [
    { label: 'R & D Farm', value: MultiplicationFarmType.RD_FARM },
    { label: 'Seed Multiplication farm', value: MultiplicationFarmType.SEED_MULTIPLICATION_FARM },
    { label: 'Grow-out testing farm details', value: MultiplicationFarmType.GROWOUT_TESTING_FARM },
];

export const Statuses = [
    { label: 'Active', value: Status.ACTIVE },
    { label: 'Inactive', value: Status.IN_ACTIVE },
];

export const PrivilegeSelect = [
    { label: 'SUPER', value: Privilege.SUPER },
    { label: 'SEEDS_LEGACY', value: Privilege.SEEDS_LEGACY },
    { label: 'PESTICIDES_LEGACY', value: Privilege.PESTICIDES_LEGACY },
    { label: 'FERTILIZERS_LEGACY', value: Privilege.FERTILIZERS_LEGACY },
    { label: 'LEGACY_WRITE', value: Privilege.LEGACY_WRITE },
    { label: 'LEGACY_READ', value: Privilege.LEGACY_READ },
    { label: 'SEEDS_LEGACY_CREATE', value: Privilege.SEEDS_LEGACY_CREATE },
    { label: 'SEEDS_LEGACY_UPDATE', value: Privilege.SEEDS_LEGACY_UPDATE },
    { label: 'SEEDS_LEGACY_DELETE', value: Privilege.SEEDS_LEGACY_DELETE },
    { label: 'PESTICIDES_LEGACY_DISTRICT_WRITE', value: Privilege.PESTICIDES_LEGACY_DISTRICT_WRITE },
    { label: 'PESTICIDES_LEGACY_STATE_WRITE', value: Privilege.PESTICIDES_LEGACY_STATE_WRITE },
    { label: 'PESTICIDES_LEGACY_READ', value: Privilege.PESTICIDES_LEGACY_READ },
    { label: 'FERTILIZERS_LEGACY_CREATE', value: Privilege.FERTILIZERS_LEGACY_CREATE },
    { label: 'FERTILIZERS_LEGACY_READ', value: Privilege.FERTILIZERS_LEGACY_READ },
];

export const StateAmendmentTypes: DropdownItem[] = [
    { value: StateAmendment.CHANGE_OF_FIRM_NAME, label: 'Change of Firm Name' },
    {
        value: StateAmendment.CHANGE_OF_FIRM_SALE_ADDRESS,
        label: 'Change of Firm Sale Address',
    },
    {
        value: StateAmendment.CHANGE_OF_PERSON_RESPONSIBLE,
        label: 'Change of Person Responsible',
    },
    {
        value: StateAmendment.DELETION_OF_STORAGE_UNIT,
        label: 'Deletion of Storage/Processing units',
    },
    {
        value: StateAmendment.INCLUSION_OF_NEWLY_IMPORTED_VARIETIES_FOR_SALE,
        label: 'Inclusion of Newly Imported Varieties For Sale',
    },
    {
        value: StateAmendment.INCLUSION_OF_NON_NOTIFIED_VARIETIES,
        label: 'Inclusion of Non-notified Varieties For Sale',
    },
    {
        value: StateAmendment.INCLUSION_OF_NOTIFIED_VARIETIES,
        label: 'Inclusion of Notified Varieties for Sale',
    },
    {
        value: StateAmendment.INCLUSION_OF_PROCESSING_UNIT,
        label: 'Inclusion of Processing Unit',
    },
    {
        value: StateAmendment.INCLUSION_OF_STORAGE_UNIT,
        label: 'Inclusion of Storage Unit',
    },
    {
        value: StateAmendment.INCLUSION_OF_BOTH_NOTIFIED_AND_NON_NOTIFIED_VARIETIES,
        label: 'Inclusion of Both Notified and Non-notified varieties',
    },
    { value: StateAmendment.PURCHASE_OF_THE_FIRM, label: 'Purchase or Takeover of the Firm' },
    {
        value: StateAmendment.REQUEST_CANCELLATION_OF_LICENSE,
        label: 'Request Cancellation of License',
    },
];

export const DistrictAmendmentTypes: DropdownItem[] = [
    {
        value: DistrictAmendment.CHANGE_OF_FIRM_NAME,
        label: 'Change of Firm Name',
    },
    {
        value: DistrictAmendment.CHANGE_OF_FIRM_SALE_ADDRESS,
        label: 'Change of Firm Sale Address',
    },
    {
        value: StateAmendment.CHANGE_OF_PERSON_RESPONSIBLE,
        label: 'Change of Person Responsible',
    },
    {
        value: DistrictAmendment.INCLUSION_OF_STORAGE_UNIT,
        label: 'Inclusion of Storage Unit',
    },
    {
        value: DistrictAmendment.DELETION_OF_STORAGE_UNIT,
        label: 'Deletion of Storage units',
    },
    // {
    //     value: DistrictAmendment.PURCHASE_OF_THE_FIRM,
    //     label: 'Purchase or Takeover of the Firm',
    // },
    {
        value: DistrictAmendment.REQUEST_CANCELLATION_OF_LICENSE,
        label: 'Request Cancellation of License',
    },
];
export const DeleteStorage: DropdownItem[] = [
    { value: 'Do-23/34, Gurunank colony', label: 'Do-23/34, Gurunank colony' },
    { value: 'Do-1/34, Benz circle', label: 'Do-1/34, Benz circle' },
];

export const manufacturedByTypes: DropdownItem[] = [
    { value: ManufacturedByType.SELF_FIRM_WITHIN_AP, label: 'Self Firm within the AP' },
    { value: ManufacturedByType.SELF_FIRM_OTHER_THAN_AP, label: 'Self Firm other than AP' },
    { value: ManufacturedByType.SELF_AND_CO_MARKETING, label: 'Self & Co-Marketing' },
];

export const IDtypes: DropdownItem[] = [
    { value: IdType.SSI, label: 'SSI' },
    { value: IdType.MSME, label: 'MSME' },
    {
        value: IdType.CERTIFICATE_OF_INCORPORATION,
        label: 'Certificate of Incorporation (COC)',
    },
    {
        value: IdType.MEMORANDUM_OF_ARTICLES_OF_ASSOCIATION,
        label: 'Memorandum of Articles of Association (MoA)',
    },
    { value: IdType.PARTNERSHIP_DEED, label: 'Partnership Deed' },
    {
        value: IdType.RESOLUTION_OF_BOARD_OF_DIRECTORS_OR_PARTNERS,
        label: 'Resolution of the Board of Directors or Partners',
    },
];

export const RegistrationCategoryTypes: DropdownItem[] = [
    { value: RegistrationCategory.NINE_THREE, label: '9(3)' },
    { value: RegistrationCategory.NINE_FOUR, label: '9(4)' },
    { value: RegistrationCategory.EXPORT, label: 'Export' },
    { value: RegistrationCategory.IMPORT, label: 'Import' },
    { value: RegistrationCategory.F_ONE, label: 'F1' },
    { value: RegistrationCategory.T_ONE, label: 'T1' },
    { value: RegistrationCategory.TIM, label: 'TIM' },
    { value: RegistrationCategory.FIM, label: 'FIM' },
    { value: RegistrationCategory.OTHERS, label: 'Others' },
];

export const PesticidesManufacturingFormulationAmendmentTypes: DropdownItem[] = [
    {
        value: PesticidesManufacturingAmendments.CHANGE_OF_FIRM_NAME_ADDRESS,
        label: 'Change of Company Name / Factory Address - from CIB & RC',
    },
    {
        value: PesticidesManufacturingAmendments.INCLUSION_OF_STORAGE_STOCK_POINT,
        label: 'Inclusion of Storage or Stock Point',
    },
    {
        value: PesticidesManufacturingAmendments.DELETION_OF_STORAGE_STOCK_POINT,
        label: 'Deletion of Storage or Stock Point',
    },
    {
        value: PesticidesManufacturingAmendments.INCLUSION_OF_INSECTICIDE_FORMULATION,
        label: 'Inclusion of Pesticides',
    },
    {
        value: PesticidesManufacturingAmendments.DELETION_OF_INSECTICIDE_FORMULATION,
        label: 'Deletion of Pesticides',
    },
    {
        value: PesticidesManufacturingAmendments.INCLUSION_OF_CHEMIST,
        label: 'Inclusion of Chemist',
    },
    {
        value: PesticidesManufacturingAmendments.DELETION_OF_CHEMIST,
        label: 'Deletion of Chemist',
    },
    {
        value: PesticidesManufacturingAmendments.INCLUSION_OF_RESPONSIBLE_AND_LEGAL_PERSON,
        label: 'Inclusion of Responsible and Legal Person',
    },
    {
        value: PesticidesManufacturingAmendments.DELETION_OF_RESPONSIBLE_AND_LEGAL_PERSON,
        label: 'Deletion of Responsible and Legal Person',
    },
    {
        value: PesticidesManufacturingAmendments.UPDATION_PCB_CONSENT_FORMULATION,
        label: 'Updation of PCB Consent for Formulations',
    },
    {
        value: PesticidesManufacturingAmendments.INCLUSION_OF_MARKETER_LICENSE,
        label: 'Inclusion of Marketer in the License',
    },
    {
        value: PesticidesManufacturingAmendments.DELETION_OF_MARKETER_LICENSE,
        label: 'Deletion of Marketer in the License',
    },
    // {
    //   value: PesticidesManufacturingAmendments.UPDATION_PCB_CONSENT_TECHNICALS,
    //   label: "Updation of PCB Consent for Technicals",
    // },
    //   {
    //     value: PesticidesManufacturingAmendments.LEAVE_LICENSE,
    //     label: "Leave License",
    //   },
    //   {
    //     value: PesticidesManufacturingAmendments.SPARE_CAPACITY_UTILIZATION,
    //     label: "Spare Capacity Utilization",
    //   },
    //   {
    //     value: PesticidesManufacturingAmendments.LOAN_LICENSE,
    //     label: "Loan License",
    //   },
    //   {
    //     value:
    //       PesticidesManufacturingAmendments.INCLUSION_OF_MARKETER_LICENSE_FORMULATION,
    //     label: "Inclusion of Marketer in the License Formulation",
    //   },
];

export const PesticidesManufacturingTechnicalsAmendmentTypes: DropdownItem[] = [
    {
        value: PesticidesManufacturingAmendments.CHANGE_OF_FIRM_NAME_ADDRESS,
        label: 'Change of Company Name / Factory Address - from CIB & RC',
    },
    {
        value: PesticidesManufacturingAmendments.INCLUSION_OF_STORAGE_STOCK_POINT,
        label: 'Inclusion of Storage or Stock Point',
    },
    {
        value: PesticidesManufacturingAmendments.DELETION_OF_STORAGE_STOCK_POINT,
        label: 'Deletion of Storage or Stock Point',
    },
    {
        value: PesticidesManufacturingAmendments.INCLUSION_OF_INSECTICIDE_TECHNICALS,
        label: 'Inclusion of Pesticides',
    },
    {
        value: PesticidesManufacturingAmendments.DELETION_OF_INSECTICIDE_TECHNICALS,
        label: 'Deletion of Pesticides',
    },
    {
        value: PesticidesManufacturingAmendments.INCLUSION_OF_CHEMIST,
        label: 'Inclusion of Chemist',
    },
    {
        value: PesticidesManufacturingAmendments.DELETION_OF_CHEMIST,
        label: 'Deletion of Chemist',
    },
    {
        value: PesticidesManufacturingAmendments.INCLUSION_OF_RESPONSIBLE_AND_LEGAL_PERSON,
        label: 'Inclusion of Responsible and Legal Person',
    },
    {
        value: PesticidesManufacturingAmendments.DELETION_OF_RESPONSIBLE_AND_LEGAL_PERSON,
        label: 'Deletion of Responsible and Legal Person',
    },
    {
        value: PesticidesManufacturingAmendments.UPDATION_PCB_CONSENT_TECHNICALS,
        label: 'Updation of PCB Consent for Technicals',
    },
    {
        value: PesticidesManufacturingAmendments.INCLUSION_OF_MARKETER_LICENSE,
        label: 'Inclusion of Marketer in the License',
    },
    {
        value: PesticidesManufacturingAmendments.DELETION_OF_MARKETER_LICENSE,
        label: 'Deletion of Marketer in the License',
    },
];

export const PesticidesManufacturingBothAmendmentTypes: DropdownItem[] = [
    {
        value: PesticidesManufacturingAmendments.CHANGE_OF_FIRM_NAME_ADDRESS,
        label: 'Change of Company Name / Factory Address - from CIB & RC',
    },
    {
        value: PesticidesManufacturingAmendments.INCLUSION_OF_STORAGE_STOCK_POINT,
        label: 'Inclusion of Storage or Stock Point',
    },
    {
        value: PesticidesManufacturingAmendments.DELETION_OF_STORAGE_STOCK_POINT,
        label: 'Deletion of Storage or Stock Point',
    },
    {
        value: PesticidesManufacturingAmendments.INCLUSION_OF_INSECTICIDE_FORMULATION,
        label: 'Inclusion of Pesticides',
    },
    {
        value: PesticidesManufacturingAmendments.DELETION_OF_INSECTICIDE_FORMULATION,
        label: 'Deletion of Pesticides',
    },
    // {
    //     value: PesticidesManufacturingAmendments.INCLUSION_OF_INSECTICIDE_TECHNICALS,
    //     label: 'Inclusion of Insecticide/Pesticide Technicals',
    // },
    {
        value: PesticidesManufacturingAmendments.DELETION_OF_INSECTICIDE_TECHNICALS,
        label: 'Deletion of Insecticide/Pesticide Technicals',
    },
    {
        value: PesticidesManufacturingAmendments.INCLUSION_OF_CHEMIST,
        label: 'Inclusion of Chemist',
    },
    {
        value: PesticidesManufacturingAmendments.DELETION_OF_CHEMIST,
        label: 'Deletion of Chemist',
    },
    {
        value: PesticidesManufacturingAmendments.INCLUSION_OF_RESPONSIBLE_AND_LEGAL_PERSON,
        label: 'Inclusion of Responsible and Legal Person',
    },
    {
        value: PesticidesManufacturingAmendments.DELETION_OF_RESPONSIBLE_AND_LEGAL_PERSON,
        label: 'Deletion of Responsible and Legal Person',
    },
    {
        value: PesticidesManufacturingAmendments.UPDATION_PCB_CONSENT_FORMULATION,
        label: 'Updation of PCB Consent for Formulations',
    },
    {
        value: PesticidesManufacturingAmendments.UPDATION_PCB_CONSENT_TECHNICALS,
        label: 'Updation of PCB Consent for Technicals',
    },
    {
        value: PesticidesManufacturingAmendments.INCLUSION_OF_MARKETER_LICENSE,
        label: 'Inclusion of Marketer in the License',
    },
    {
        value: PesticidesManufacturingAmendments.DELETION_OF_MARKETER_LICENSE,
        label: 'Deletion of Marketer in the License',
    },
];

export const PesticidesMarketingAmendmentTypes: DropdownItem[] = [
    {
        value: PesticidesMarketingAmendments.INCLUSION_OF_PESTICIDES_PRINCIPAL_CERTIFICATE,
        label: 'Inclusion of pesticides in principle certificate',
    },
    {
        value: PesticidesMarketingAmendments.DELETION_OF_PESTICIDES_PRINCIPAL_CERTIFICATE,
        label: 'Deletion of pesticides in principle certificate',
    },
    {
        value: PesticidesMarketingAmendments.INCLUSION_OF_PERSON_RESPONSIBLE_FOR_DAY_TO_DAY_ADMINISTRATION,
        label: 'Change of person responsible for Day to Day Administration',
    },
    {
        value: PesticidesMarketingAmendments.INCLUSION_OF_PERSON_RESPONSIBLE_QUALITY_CONTROL,
        label: 'Change of Chemist/Quality Control',
    },
    {
        value: PesticidesMarketingAmendments.INCLUSION_OF_AUTHORIZED_PERSONNEL_TO_SIGN_ON_PRINCIPAL_CERTIFICATE,
        label: 'Change of Authorized Personnel to Sign on Principal Certificate',
    },
    // {
    //   value: PesticidesMarketingAmendments.DELETION_OF_PERSON_RESPONSIBLE_FOR_DAY_TO_DAY_ADMINISTRATION,
    //   label: 'Deletion of Person Responsible for Day to Day Administration',
    // },
    // {
    //   value: PesticidesMarketingAmendments.DELETION_OF_PERSON_RESPONSIBLE_QUALITY_CONTROL,
    //   label: 'Deletion of Person Responsible for Quality Control',
    // },
    // {
    //   value: PesticidesMarketingAmendments.DELETION_OF_AUTHORIZED_PERSONNEL_TO_SIGN_ON_PRINCIPAL_CERTIFICATE,
    //   label: 'Deletion of Authorized Personnel to Sign on Principal Certificate',
    // },
    {
        value: PesticidesMarketingAmendments.INCLUSION_OF_SALE_STOCK_POINT,
        label: 'Inclusion of Sale or Stock Point',
    },
    {
        value: PesticidesMarketingAmendments.DELETION_OF_SALE_STOCK_POINT,
        label: 'Deletion of Sale or Stock Point',
    },
    {
        value: PesticidesMarketingAmendments.INCLUSION_OF_MARKETER_PESTICIDES,
        label: 'Inclusion of Pesticides for the Marketers',
    },
    {
        value: PesticidesMarketingAmendments.DELETION_OF_MARKETER_PESTICIDES,
        label: 'Deletion of Pesticides for the Marketers',
    },
    {
        value: PesticidesMarketingAmendments.INCLUSION_OF_MARKETERS,
        label: 'Inclusion of  Marketers',
    },
    {
        value: PesticidesMarketingAmendments.DELETION_OF_MARKETERS,
        label: 'Deletion of Marketers',
    },
    {
        value: PesticidesMarketingAmendments.INCLUSION_OF_DISTRIBUTORS_FOR_PRINCIPAL_CERTIFICATE,
        label: 'Inclusion of Distributors for Principal Certificate',
    },
    {
        value: PesticidesMarketingAmendments.DELETION_OF_DISTRIBUTORS_FOR_PRINCIPAL_CERTIFICATE,
        label: 'Deletion of Distributors for Principal Certificate',
    },
    {
        value: PesticidesMarketingAmendments.CHANGE_OF_FIRM_NAME,
        label: 'Change of Firm Name',
    },
    {
        value: PesticidesMarketingAmendments.INCLUSION_OF_NEW_MANUFACTURING_UNIT,
        label: 'Inclusion of New Manufacture Unit'
    }
];

export const PcoAmendmentTypes: DropdownItem[] = [
    {
        value: 'Change of Firm Name or Premises',
        label: 'Change of Firm Name or Premises',
    },
    {
        value: 'Inclusion of Insecticides',
        label: 'Inclusion of Insecticides',
    },
    {
        value: 'Deletion of Insecticides',
        label: 'Deletion of Insecticides',
    },
    { value: 'Inclusion of Operator', label: 'Inclusion of Operator' },
    { value: 'Deletion of Operator', label: 'Deletion of Operator' },
    {
        value: 'Update of Pesticide Validity',
        label: 'Update of Pesticide Validity',
    },
];

export const SalePointTypes: DropdownItem[] = [
    { value: SalePointType.OWN, label: 'Own' },
    { value: SalePointType.LEASE, label: 'Lease' },
];

export const BioPesticdesAmendmentDropDown: DropdownItem[] = [
    {
        value: BioPesticidesAendments.CHANGE_OF_FIRM_NAME_OR_PREMISES,
        label: 'Change of Company Name / Factory Address - from CIB & RC',
    },
    {
        value: BioPesticidesAendments.INCLUSION_OF_STORAGE_STOCK_POINT,
        label: 'Inclusion of Storage or Stock Point',
    },
    {
        value: BioPesticidesAendments.DELETION_OF_STORAGE_STOCK_POINT,
        label: 'Deletion of Storage or Stock Point',
    },
    {
        value: BioPesticidesAendments.INCLUSION_OF_CHEMIST,
        label: 'Inclusion of Chemist',
    },
    {
        value: BioPesticidesAendments.DELETION_OF_CHEMIST,
        label: 'Deletion of Chemist',
    },
    {
        value: BioPesticidesAendments.INCLUSION_OF_PERSON_RESPONSIBLE,
        label: 'Inclusion of Responsible and Legal Person',
    },
    {
        value: BioPesticidesAendments.DELETION_OF_PERSON_RESPONSIBLE,
        label: 'Deletion of Responsible and Legal Person',
    },
    {
        value: BioPesticidesAendments.INCLUSION_OF_MARKETER_LICENSE,
        label: 'Inclusion of Marketer in the License',
    },
    {
        value: BioPesticidesAendments.DELETION_OF_MARKETER_LICENSE,
        label: 'Deletion of Marketer in the License',
    },
    {
        value: BioPesticidesAendments.INCLUSION_OF_PESTICIDES,
        label: 'Inclusion of Pesticdes',
    },
    {
        value: BioPesticidesAendments.DELETION_OF_PESTICIDES,
        label: 'Deletion of Pesticdes',
    },
];

export const InsecticideDropDown: DropdownItem[] = [
    {
        value: InsecticideAmandment.CHANGE_OF_FIRM_NAME,
        label: 'Change of Firm Name / address',
    },
    {
        value: InsecticideAmandment.CHANGE_OF_OWNERSHIP,
        label: 'Change of Ownership',
    },
    {
        value: InsecticideAmandment.CHANGE_OF_RESPONSIBLE_PERSON,
        label: 'Change of Responsible / Technical person',
    },
    {
        value: InsecticideAmandment.INCLUSION_OF_RESPONSIBLE_PERSON,
        label: 'Inclusion of Responsible / Technical person',
    },
    {
        value: InsecticideAmandment.CHANGE_OF_SALE_POINT,
        label: 'Change of Sale Point',
    },
    {
        value: InsecticideAmandment.CHANGE_OF_GODOWN,
        label: 'Change of Godown Address',
    },
    {
        value: InsecticideAmandment.DELETION_OF_SALE_POINT,
        label: 'Deletion of Sale Point',
    },
    {
        value: InsecticideAmandment.ADDITION_OF_GODOWN_IN_THE_LICENSE,
        label: 'Addition of Godown in the license',
    },
    {
        value: InsecticideAmandment.DELETION_OF_GODOWN,
        label: 'Deletion of Godown',
    },
    {
        value: InsecticideAmandment.CANCELLATION_AND_SURRENDER_OF_LICENSE,
        label: 'Cancellation and Surrender of License',
    },
    {
        value: InsecticideAmandment.EXTENSION_OF_RENTAL_AGREEMENT,
        label: 'Extension of rental agreement',
    },
];

export const FertilizersFAmendments: DropdownItem[] = [
    {
        value: FertilizersManufacturingFAmendments.CHANGE_IN_RESPONSIBLE_PERSON,
        label: 'Change in Person Responsible',
    },
    {
        value: FertilizersManufacturingFAmendments.CHANGE_IN_CHEMIST_DETAILS,
        label: 'Change in Chemist Details',
    },
    {
        value: FertilizersManufacturingFAmendments.CHANGE_IN_NAME_OF_MANUFACTURING_UNIT,
        label: 'Change in Name of Manufacturing Unit',
    },
    {
        value: FertilizersManufacturingFAmendments.ADDITION_OF_STORAGE_UNIT,
        label: 'Addition of Godown',
    },
    {
        value: FertilizersManufacturingFAmendments.DELETION_OF_STORAGE_UNIT,
        label: 'Deletion of Godown',
    },
    {
        value: FertilizersManufacturingFAmendments.ADDITION_OF_FERTILIZERS,
        label: 'Addition of Fertilizers',
    },
    {
        value: FertilizersManufacturingFAmendments.CHANGE_IN_ADDRESS_OF_MANUFACTURING_DETAILS,
        label: 'Change in Address of Manufacturing Unit',
    },
    {
        value: FertilizersManufacturingFAmendments.CANCELLATION_OF_LICENSE,
        label: 'Cancellation of License',
    },
];

export const FertilizersA2Amendments: DropdownItem[] = [
    {
        value: FertilizersManufacturingA2Amendments.CHANGE_IN_RESPONSIBLE_PERSON,
        label: 'Change in Person Responsible',
    },
    {
        value: FertilizersManufacturingA2Amendments.CHANGE_IN_CHEMIST_DETAILS,
        label: 'Change in Chemist Details',
    },
    {
        value: FertilizersManufacturingA2Amendments.CHANGE_IN_NAME_OF_MANUFACTURING_UNIT,
        label: 'Change in Name of Manufacturing Unit',
    },
    {
        value: FertilizersManufacturingA2Amendments.ADDITION_OF_STORAGE_UNIT,
        label: 'Addition of Godown',
    },
    {
        value: FertilizersManufacturingA2Amendments.DELETION_OF_STORAGE_UNIT,
        label: 'Deletion of Godown',
    },
    {
        value: FertilizersManufacturingA2Amendments.ADDITION_OF_FERTILIZERS_BASED_ON_FORMS,
        label: 'Addition of Fertilizers Based on Forms',
    },
    {
        value: FertilizersManufacturingA2Amendments.CHANGE_IN_ADDRESS_OF_MANUFACTURING_DETAILS,
        label: 'Change in Address of Manufacturing Unit',
    },
    {
        value: FertilizersManufacturingA2Amendments.CANCELLATION_OF_LICENSE,
        label: 'Cancellation of License',
    },
    {
        value: FertilizersManufacturingA2Amendments.ADDITION_OF_PRODUCTS,
        label: 'Addition of Fertilizers (Products)',
    },
];

export const FertilizersWholeSaleAmendments: DropdownItem[] = [
    {
        value: FertilizersManufacturingWholeSaleAmendments.CHANGE_IN_RESPONSIBLE_PERSON,
        label: 'Change in Person Responsible',
    },
    {
        value: FertilizersManufacturingWholeSaleAmendments.CHANGE_IN_ADDRESS_OF_SALE_UNIT,
        label: 'Change in Address of Sale Premises',
    },
    {
        value: FertilizersManufacturingWholeSaleAmendments.CHANGE_OF_SALE_UNIT_NAME,
        label: 'Change of Sale Unit Name',
    },
    {
        value: FertilizersManufacturingWholeSaleAmendments.ADDITION_OF_STORAGE_UNIT,
        label: 'Addition of Godown',
    },
    {
        value: FertilizersManufacturingWholeSaleAmendments.DELETION_OF_STORAGE_UNIT,
        label: 'Deletion of Godown',
    },
    {
        value: FertilizersManufacturingWholeSaleAmendments.ADDITION_OF_FERTILIZERS,
        label: `Addition of Form O's`,
    },
    {
        value: FertilizersManufacturingWholeSaleAmendments.CANCELLATION_OF_LICENSE,
        label: 'Cancellation of License',
    },
];

export const HouseHoldDropdown: DropdownItem[] = [
    {
        value: NonFumigation.CHANGE_OF_TECHNICAL_PERSON,
        label: 'Change of Operator/Technical Person',
    },
    {
        value: NonFumigation.INCLUSION_OF_TECHNICAL_PERSON,
        label: 'Inclusion of Operator/Technical Person',
    },
    {
        value: NonFumigation.CHANGE_OF_RESPONSIBLE_PERSON,
        label: 'Change of Responsible Person',
    },
    {
        value: NonFumigation.RENTAL_AGREEMENT,
        label: 'Rental Agreement',
    },
    {
        value: NonFumigation.INCLUSION_OF_GODOWN,
        label: 'Godown Inclusion',
    },
    {
        value: NonFumigation.CANCELLATION_OF_LICENSE,
        label: 'Cancellation / Surrender of License',
    },
];

export const nonFumigationinspectionTypes: DropdownItem[] = [
    { value: 'New', label: 'New' },
    { value: 'Renewal', label: 'Renewal' },
    { value: 'Amendment', label: 'Amendment' },
];

export const insecticidePersonType: DropdownItem[] = [
    { value: "Responsible_Person", label: 'Responsible Person' },
    { value: "Technical_Person", label: 'Technical Person' },
    { value: "Both", label: 'Both' },
];
