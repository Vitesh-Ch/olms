import { StorageType } from "../../../utilities/enum/storageType";
import { Address } from "../../address/address.interface";

//added as per latest requirement of go Down details
export interface InsecticideGoDownDetails {
    goDownType?: StorageType;
    photo?: Document;
    address: Address
    isAddressInResidentialArea?: boolean;
    isFoodArticalsStored?: boolean
}

