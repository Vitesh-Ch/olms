export interface InsecticideLicenseNonFumigation {
    nameOfInsecticide: string;
    nameOfManufacturer: string;
    EndorsementCertificate:string;
    dateOfIssue?: Date;
    dateOfValidity?: Date;
    validityType?: string;
    cibrcNumber?: string;
    uploadDoc?: Document;
    pesticidesOption?: string;
    pesticidesCategory?: string;
    licenseNumber?: string;
}