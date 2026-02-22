import { Document } from '../../document/document.interface';

export interface FertilizersRetailRequiredDocs {
  requestLetter?: Document[];
  memorandomOfIntimation?: Document[];
  challan?: Document[];
  responsiblePerson?: Document[];
  qualificatinDoc?: Document[];
  appointmentLetter?: Document[];
  proofOfLeaseDeed?: Document[];
  // formA2OandO?: Document[];
  additionalDocuments?: Document[];
  intimationLetterToAllDAO?: Document[];
  intimationLetterToSecretary?: Document[];
  intimationLetterToDirector?: Document[];
  intimationLetterToSecretaryIntegratedNutrient?: Document[];
  intimationLetterToDepartmentOfFertilizers?: Document[];
  intimationLetterToCentralfertilizerQualityControl?: Document[];
  AdvertisementInTwoLocal?: Document[];
  existingFormA2?: Document[];
}
