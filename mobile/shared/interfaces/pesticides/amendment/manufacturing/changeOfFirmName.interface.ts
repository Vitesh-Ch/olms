import { Address } from "../../../address/address.interface";
import { Document } from "../../../document/document.interface";

export interface ChangeOfFirmNameOrPremises {
    existedFirmName: string;
    existedManufacturingAddress: Address;
    proposedFirmName: string;
    proposedManufacturingAddress: Address;
    requiredDocs: RequiredDocsForFirmNameOrPremises;
  }
export interface ChangeOfPCOFirmNameOrPremises {
    existedFirmName: string;
    existedManufacturingAddress: Address;
    proposedFirmName: string;
    proposedManufacturingAddress: Address;
    requiredDocs: RequiedDocsForPCOFirnmNameOrPremises;
  }
  
 export interface RequiredDocsForFirmNameOrPremises {
   requestLetter: Document[];
   copyOfLicense: Document[];
   chemistAffidavit: Document[];
   certificateOfIndustries: Document[];
   appcbOrder: Document[];
   doctorLetter: Document[];
  }


  export interface RequiedDocsForPCOFirnmNameOrPremises {
    certificateOfIncorporation: Document[];
    ownershipCertificate: Document[];
    copyOfGST: Document[];
    copyOfPAN: Document[];
    copyOfLicense: Document[];
    requestLetter?: Document[];
  }