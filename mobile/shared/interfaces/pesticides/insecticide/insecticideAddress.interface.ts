import { SalePointType } from "../../../utilities/enum/salePoint";
import { Address } from "../../address/address.interface";

export interface InsecticideAddress {
    address: Address
    isAddressInResidentialArea?: boolean;
    goDownType?: SalePointType;
    isFoodArticalsStored?: boolean
    salePointPhoto?: Document;
    goDownleaseDate?: Date
}