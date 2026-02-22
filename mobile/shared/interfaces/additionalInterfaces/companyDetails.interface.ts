import { RegistrationCategory } from "../../utilities/enum/registrationCategory";

export interface CompanyDetails {
    productName: string;
    categoryofRegistration: RegistrationCategory;
    registrationNo: string;
}