import { Document } from '../../document/document.interface';

export interface FertilizersWholesaleRequiredDocs {
  requestLetter?: Document[];
  memorandomOfIntimation?: Document[];
  responsiblePerson?: Document[];
  proofOfLeaseDeed?: Document[];
  // formA2andO?: Document[];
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
