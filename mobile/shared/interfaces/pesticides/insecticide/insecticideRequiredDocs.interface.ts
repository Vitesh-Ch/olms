import { Document } from "../../document/document.interface";

export interface InsecticideRequiredDocs {
    formII?: Document[]
    declaration: Document[]
    salePointDoc: Document[]
    godownDoc: Document[]
    requestLetter: Document[]
    rentalAgreementOfSalePoint: Document[]
    rentalAgreementOfGodown?: Document[]
    gst: Document[]
    aadharAndPan: Document[]
    responsibleQualification: Document[]
    responsiblePersonLegalAction: Document[]
    technicalPersonAadhar?: Document[]
    appointmentLetter?: Document[]
    technicalPersonWillingLetter?: Document[]
}
