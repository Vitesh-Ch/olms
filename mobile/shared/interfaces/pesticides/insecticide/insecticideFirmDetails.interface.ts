import { Address } from "../../address/address.interface";

export enum RetailerType {
    PROPRIETOR = "PROPRIETOR",
    MANAGING_DIRECTOR = "MANAGING_DIRECTO/CEO",
    MANAGING_PARTNER = "MANAGING_PARTNER",
    CONVENER = "CONVENER",
}
export interface InsecticideFirmDetails {
    firmName: string;
    concernName: string;
    dealerType: RetailerType;
    concernedPersonName?: string; //added as per latest requirement
    aadharNumber?: string; //added as per latest requirement
    address?: Address; //added as per latest requirement
    concernAdharNumber: string;
}