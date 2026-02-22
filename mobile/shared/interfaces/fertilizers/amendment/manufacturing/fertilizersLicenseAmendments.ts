import { Address } from '../../../address/address.interface';
import { Document } from '../../../document/document.interface';
import {
  DetailsOfChemist,
  PersonResponsibleDetails,
  ProductDetails,
} from '../../manufacturing/fertilizerManufacturingFLicenseFormData';
import { ChallanDetails } from '../../../additionalInterfaces/challanDetails.interface';
import { FertilizerA2Type } from '../../../../utilities/enum/fertilizers';
import { A2ProductDetails, FormA2Details, FormFDetails, FormODetails, ImportedProducts } from '../../manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizersSubcategory } from '../../products/fertilizersProducts.interface';

export interface FertilizersManufacturingLicenseAmendments {
  firmType: string[] | string;
  changeInResponsiblePerson: ChangeInResponsiblePerson;
  changeInChemistDetails?: ChangeInChemistDetails;
  changeInAddressOfManufacturingDetails: ChangeInAddressOfManufacturingDetails;
  changeInNameOfManufacturingUnit: ChangeInNameOfManufacturingUnit;
  additionOfStorageUnit: AdditionOfStorageUnit;
  deletionOfStorageUnit: DeletionOfStorageUnit;
  additionOfFertilizers: AdditionOfFertilizer;
  cancellationOfLicense: CancellationOfLicense;
  additionOfFertilizersBasedOnForms?: AdditionOfFertilizersBasedOnForms;
  additionOfA2Products?: AdditionOfA2Products;
  requiredAmendmentDocs: RequiredAmendmentDocs;
  challanDetails: ChallanDetails;
  snapShot?: Document;
}

export interface AdditionOfA2Products {
   productDetails: A2ProductDetails[];
   requiredDocs: RequiredDocsForA2Products
}

export interface RequiredDocsForA2Products {
  requestLetter: Document[];
  formA1Signed: Document[];
  existingFormA2: Document[];
  listOfProducts: Document[];
  sourceOfRawMaterial: Document[];
  listOfLabEquipment: Document[];
  chemistAppointment: Document[];
  copyOfSSI: Document[];
  intimationLetterToAllDAO?: Document[];
  intimationLetterToSecretary?: Document[];
  intimationLetterToDirector?: Document[];
  intimationLetterToSecretaryIntegratedNutrient?: Document[];
  intimationLetterToDepartmentOfFertilizers?: Document[];
  intimationLetterToCentralfertilizerQualityControl?: Document[];
  advertisementInTwoLocal?: Document[];
}

export interface AdditionOfFertilizersBasedOnForms {
  fertilizerType: FertilizerA2Type[];
  formODetails?: FormODetails[];
  formFDetails?: FormFDetails[];
  importedProducts?: ImportedProducts[];
  formA2Details?: FormA2Details[];
  requiredDocs?: RequiredDocsForFertilizerForms;
}

export interface RequiredDocsForFertilizerForms {
  requestLetter: Document[];
  existingFormA2: Document[];

  //for A2
  listOfProducts: Document[];
  sourceOfRawMaterial: Document[];
  listOfLabEquipment: Document[];
  copyOfSSI: Document[];
  chemistDetails: Document[];
  chemistAppointment: Document[];

  formF: Document[]; // Form F

  // copyOfcertificate?: Document[]; // Imported products
  // copyOfBill?: Document[];
  // copyOfCertificateOfOrigin?: Document[];
  // copyOfCommercialInvoice?: Document[];
  // copyOfAnalyticalReports?: Document[];

  formOLicenseCopy: Document[]; // Form O
  formOFirmOfAp: Document[];

  copyOfFirmOfFormA2: Document[];
  formOFirmOfOtherAp: Document[];

  //water soluble mixture
  intimationLetterToAllDAO: Document[];
  intimationLetterToSecretary: Document[];
  intimationLetterToDirector: Document[];
  intimationLetterToSecretaryIntegratedNutrient: Document[];
  intimationLetterToDepartmentOfFertilizers: Document[];
  intimationLetterToCentralfertilizerQualityControl: Document[];
  advertisementInTwoLocal: Document[];
}
export interface CancellationOfLicense {
  requiredDocs: RequiredDocsForCancellationOfLicense;
}

export interface AdditionOfFertilizer {
  fertilizersType: FertilizersSubcategory[];
  productWithInAPStore?: ProductDetails[];
  productWithOtherThanAP?: ProductDetails[];
  requiredDocs?: RequiredDocsForAdditionOfFertilizer
}

export interface AdditionOfStorageUnit {
  storageAddress: Address[];
  requiredDocs: RequiredDocsForManufacturingAddress;
}
export interface DeletionOfStorageUnit {
  indexesToDelete: number[];
  choosedStorageAddress: Address[];
  requiredDocsForDeletion: RequiredDocsForDeletionStorage;
}

export interface RequiredDocsForAdditionOfFertilizer {
  requestLetter: Document[];
  existingFormF: Document[];
  existingFormA2: Document[];
  listofLabEquipment: Document[];
  listOfProductsToBeManufactured: Document[];
  sourceOfRawMaterial: Document[];
}

export interface RequiredDocsForDeletionStorage {
  requestLetter: Document[];
  challan?: Document[];
  existingFormF: Document[];
  existingFormA2: Document[];
  godownDetails?:Document[];
}
export interface RequiredDocsForCancellationOfLicense {
  requestLetter: Document[];
  existingFormF: Document[];
  existingFormA2: Document[];
}

export interface RequiredDocs {
  requestLetter: Document[];
  signedFormD?: Document[];
  listOfManufacturedProducts?: Document[];
  sourceOfRawMaterial?: Document[];
  listofLabEquipment?: Document[];
  chemistAppointment?: Document[];
  challan?: Document[];
  copyOfSSI?: Document[];
  requestedFormOs?: Document[];
  requestedFormA2sOfFirm?: Document[];
  existingFormFOrA2?: Document[];
  existingForm_F?: Document[];
}

export interface ChangeInResponsiblePerson {
  existingPerson: PersonResponsibleDetails[];
  IsNewPerson?: boolean;
  newPerson: PersonResponsibleDetails[];
  requiredDocs: RequiredDocsForResponsiblePerson;
}

export interface ChangeInChemistDetails {
  existingChemist: DetailsOfChemist[];
  IsNewChemist?: boolean;
  newChemist: DetailsOfChemist[];
  requiredDocs: RequiredDocsForChemist
}

export interface ChangeInAddressOfManufacturingDetails {
  existingManufacturingUnit: string;
  existingManufacturingUnitAddress: Address;
  proposedManufaturingAddress: Address;
  requiredDocs: RequiredDocsForManufacturingAddress;
}

export interface RequiredDocsForManufacturingAddress {
  requestLetter: Document[];
  existingFormF: Document[];
  proofOfLeaseDeed?: Document[];
  existingFormA2?: Document[];
  additionalDocs?: Document[];
}

export interface RequiredDocsForResponsiblePerson {
  requestLetter: Document[];
  existingFormF: Document[];
  person: Document[];
  existingFormA2?: Document[];
}

export interface RequiredDocsForChemist {
  requestLetter: Document[];
  existingFormF: Document[];
  existingFormA2: Document[];
  chemistDetails:Document[];
  chemistsAppointment: Document[];
}

export interface ChangeInNameOfManufacturingUnit {
  existingManufacturingUnit: string;
  existingManufacturingUnitAddress: Address;
  proposedName: string;
  requiredDocsForName: RequiredDocsForNameOfManufacturingUnit;
}

export interface RequiredDocsForNameOfManufacturingUnit {
  requestLetter: Document[];
  existingFormF: Document[];
  existingFormA2: Document[];
  registerOfCompanies?: Document[];
  selfAffidiviat: Document[];
  copyOfMSME?: Document []
}

export interface RequiredAmendmentDocs {
  requestLetter: Document[];
  existingFormF: Document[];
  existingFormA2: Document[];
  person: Document[];
  chemistDetails:Document[];
  chemistsAppointment: Document[];
  proofOfLeaseDeed: Document[];
  proofOfLeaseDeedGodown: Document[];
  deletionOfGodown: Document[];
  registerOfCompanies: Document[];
  selfAffidiviat: Document[];
  copyOfMSME: Document[];
  listofLabEquipment: Document[];
  listOfProductsToBeManufactured: Document[];
  sourceOfRawMaterial: Document[];
  listOfProducts: Document[];
  listOfLabEquipment: Document[];
  copyOfSSI: Document[];
  formF: Document[];
  formOLicenseCopy: Document[];
  formOFirmOfAp: Document[];
  copyOfFirmOfFormA2: Document[];
  formOFirmOfOtherAp: Document[];
  //water soluble mixture
  intimationLetterToAllDAO: Document[];
  intimationLetterToSecretary: Document[];
  intimationLetterToDirector: Document[];
  intimationLetterToSecretaryIntegratedNutrient: Document[];
  intimationLetterToDepartmentOfFertilizers: Document[];
  intimationLetterToCentralfertilizerQualityControl: Document[];
  advertisementInTwoLocal: Document[];
  // formA1Signed: Document[];
  additionalDocs: Document[];
}
