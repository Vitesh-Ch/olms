import { Address } from "../address/address.interface";

export interface SeedProcessingRegistration {
    address: Address;
    listOfMachines: string;
    capacity: string;
    remarks: string;
    appsscaNumber: string;
}