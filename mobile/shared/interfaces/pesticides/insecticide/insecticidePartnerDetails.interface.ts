import { Address } from "../../address/address.interface"
import { InsecticideApplicantRequiredDocs } from "./insecticideApplicantRequiredDocs.interface"

export interface InsecticidePartnerDetails {
    name: string
    // fatherName: string
    mobileNumber?: string
    fatherName?: string
    email: string
    aadharNumber: string
    address: Address
    photo?: Document, //added as per latest requirement
    isSalesTurnOver?: boolean // adde for OLMS-1421 Ticket
    requiredDocs: InsecticideApplicantRequiredDocs
}