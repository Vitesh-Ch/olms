import { Address } from "../address/address.interface";
import { Document } from "../document/document.interface";

export interface RandDPersonnalDetails {
    unitAddress?: Address;
    dateOfEstablishment?: Date;
    persons?: PersonDetails[];
    isDsirRegister?: boolean;
    dsirRegisterNo?: string;
    dsirRegisterDateOfValidity?: Date;
    dsirCertificateDoc?: Document;
    otherUniversity?: OtherUniversity;
}

export interface OtherUniversity {
    registerOtherUniversity?: boolean;
    dsirRegisterUniversityNo?: string;
    recognizedBy?: string;
    dsirRegisterUniversityDate?: Date;
    registerUniversityDoc?: Document
}

export interface PersonDetails {
    personType?: string;
    personName: string;
    fatherName: string;
    personDesignation?: string;
    personDOJ?: Date;
    personSpecialization?: string;
    otherPersonType?: string;
    personAge? : number
}