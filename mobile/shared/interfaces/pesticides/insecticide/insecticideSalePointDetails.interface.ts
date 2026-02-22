import { SalePointType } from "../../../utilities/enum/salePoint";
import { Address } from "../../address/address.interface";


//added as per latest requirement of sale point details
export interface InsecticideSalePointDetails {
    address: Address;
    salePointType?: SalePointType;
    photo?: Document;
}