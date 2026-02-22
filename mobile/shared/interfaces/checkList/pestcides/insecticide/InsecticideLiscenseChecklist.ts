import { InsecticideApplicantRequiredDocs } from "../../../pesticides/insecticide/insecticideApplicantRequiredDocs.interface";

export interface InsecticideChecklistItem {
  id: number;
  key: keyof InsecticideApplicantRequiredDocs;
  text: string;
}

export const insecticideRequiredDocsList: InsecticideChecklistItem[] = [
  {
    id: '1',
    key: 'requestLetter',
    text: 'Request Letter'
  },
  {
    id: '2',
    key: 'rentalAgreementOfSalePoint',
    text: 'Ownership Document / Rental Agreement for Sale / Sale Deed of Sale Point '
  },
  {
    id: '3',
    key: 'rentalAgreementOfGodown',
    text: 'Ownership Document / Rental Agreement for Sale / Sale Deed of Godown'
  },
  {
    id: '4',
    key: 'gst',
    text: 'Copy of GST '
  },
  {
    id: '5',
    key: 'aadharAndPan',
    text: 'Applicant of Aadhar and PAN card pdfs'
  },
  {
    id: '6',
    key: 'photo',
    text: 'Photo of the Applicant'
  },
  {
    id: '7',
    key: 'signature',
    text: 'Signature of the Applicant'
  },
  {
    id: '8',
    key: 'applicantPhoto',
    text: 'Photo of the Responsible Person'
  },
  {
    id: '9',
    key: 'responsibleQualification',
    text: 'Qualification Certificate of the Responsible Person'
  },
  {
    id: '10',
    key: 'responsiblePersonLegalAction',
    text: 'Responsible Person letter for Legal actions'
  },
  {
    id: '11',
    key: 'technicalPersonAadhar',
    text: 'Aadhar card of the technical person (Optional)'
  },
  {
    id: '12',
    key: 'appointmentLetter',
    text: 'Declaration for appointment of Technical person by Dealer Rs.100/- bond with notary. (Optional)'
  },
  {
    id: '13',
    key: 'technicalPersonWillingLetter',
    text: 'Willing letter of the technical person (Optional)'
  },
  {
    id: '14',
    key: 'photos',
    text: 'Photo of the Sale Point'
  },
  {
    id: '15',
    key: 'salePointPhoto',
    text: 'Photo of the Godown photo'
  },
];
export const insecticidePartnerRequiredDocsList: InsecticideChecklistItem[] = [
  {
    id: 1,
    key: "proofOfAge",
    text: "Proof of Age (SSC Memorandum / Birth Certificate / Aadhar Card / Any other relevant document)",
  },
  {
    id: 2,
    key: "proofOfExperience",
    text: "Proof of Experience in Selling Insecticides (Declaration from the Applicant along with valid proof)",
  },
  {
    id: 3,
    key: "aadharCard",
    text: "Aadhar Card of the Applicant",
  },
  {
    id:4 ,
    key: "qualificationCertificate",
    text: "Qualification certificate of the Applicant",
  },
];
