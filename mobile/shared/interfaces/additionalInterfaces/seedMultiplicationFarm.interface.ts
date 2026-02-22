import { Address } from "../address/address.interface";
import { Document } from "../document/document.interface";

export interface SeedMulitplicationFarm {
    surveyNumber?: string;
    address: Address;
    areaInAcres: number|undefined;
    irrigationFacility: string;
    crop?: string;
    mechanizationDetails: string;
    typeOfOwnership?: string;
    taxDocument?: Document;
    dateOfValidity?: Date;
    lessorDocument?: Document;
    leaseDocument?: Document;
}
