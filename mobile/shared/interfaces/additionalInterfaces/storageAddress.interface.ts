import { Address } from "../address/address.interface"
import { ProcessingTypeDetails } from "./seedsShared.interface"

export interface StorageAddresses{
    storageAddressType: ProcessingTypeDetails
    address: Address;
}