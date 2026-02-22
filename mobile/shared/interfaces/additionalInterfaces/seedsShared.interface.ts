import { Address } from "../address/address.interface";
import { Document } from "../document/document.interface";
import { SeedMulitplicationFarm } from "./seedMultiplicationFarm.interface";

export enum ProcessingType {
    OWN = 'Own',
    CUSTOM = 'Custom',
    RENTED = 'Rented'
}

export interface ProcessingTypeDetails {
    type?: ProcessingType;
    apsscaNumber: string;
    validityDate?: Date
}

export interface ProcessingAddressDetails {
    address: Address;
    processingTypeDetails: ProcessingTypeDetails;
}

export enum MultiplicationFarmType {
    RD_FARM = 'R & D Farm',
    SEED_MULTIPLICATION_FARM = 'Seed Multiplication farm',
    GROWOUT_TESTING_FARM = 'Grow-out testing farm details'
}

export interface RandDFarmDetails {
    type?: MultiplicationFarmType;
    farmDetails: SeedMulitplicationFarm;
}

export interface SeedsBreederDetails {
    name: string;
    educationalQualification: string;
    educationalQualificationCertificate: Document;
    breederCertificate: Document;
}