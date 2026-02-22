
import { Document } from '../../../document/document.interface';
import { PesticidesCoMarketingRequiredDocs } from '../../marketing/co-marketing/PesticideCoMarketingRequiredDocs';
import { ManufacturingUnitDetails } from '../../marketing/manufacturingUnitDetails.interface';
import  { Pesticide } from '../../pesticide.interface'
import { Qualification } from '../../qualification.interface';



export interface ProposedProducts {
  manufacturedBy?: string;
  pesticides: Pesticide[];
}

export interface InclusionOfInsecticides {
  proposedProducts: ProposedProducts[];
  requiredDocs: InclusionOfProductsDocs;
}

export interface InclusionOfProductsDocs {
  copyOfManufacturingLicenseFormIII?: Document[];
  copyOfPreviousEndorsement?: Document[];
  affidavitPersonResponsible?: Document[];
  attestedCopyOfCIB?: Document[];
  copiesOfLabels?: Document[];
  monthlySales?: Document[];
  nonOffense?: Document[];
  newSpecimen?: Document[];
  requestLetter?: Document[];
  marketingEndorsement?: Document[];
  copyOfMarketing?: Document[];
  copyOfResolution?: Document[];
  copyOfPreviousPc?: Document[];
  copyOfPcs?: Document[];
  mdUndertakingDocument?: Document[];
  comarketingEndorsement?: Document[];
  marketingAgreement?: Document[];
  pesticideLicence?: Document[];
  labelsOfOtherMarketers?: Document[];
  qualityPerformanceCertificate?: Document[];
  
}

export enum ManufacturedByType {
  SELF_FIRM_WITHIN_AP = 'Self Firm within the AP',
  SELF_FIRM_OTHER_THAN_AP = 'Self Firm other than AP',
  SELF_AND_CO_MARKETING = 'Self & Co-Marketing',
}

export interface ChangeOfFirmName {
  firmNameDetails: FirmNameDetails[]
  requiredDocs?: InclusionOfProductsDocs;
}

export interface FirmNameDetails {
  existingFirmName: string;
  existingAddress?: string;
  proposedFirmName: string;
  proposedFirmAddress: string;
}

export interface InclusionOfNewManufactureUnit {
  manufactureUnitCategory: string;
  proposedManufactureUnit: ManufacturingUnitDetails;
  proposedChemistQualification: Qualification[];
  requiredDocs?: PesticidesCoMarketingRequiredDocs;
}
