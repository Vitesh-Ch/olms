import { Pesticide } from "../pesticides/pesticide.interface";

export interface DistributorDetails {
    firmName?: string;
    distributorName?: string;
    sourceAddress?: string;
    stockAddress?: string;
    addressPremises?: string; //Added for legacy
    licenseNo?: string;
    dateOfIssue?: Date;
    validity?: string;
    validUpto?: Date;
    licensingAuthorityName?: string;
    licensingAuthorityAddress?: string;
    districtsForSupply?: string[];
    pesticides?: Pesticide[]
}