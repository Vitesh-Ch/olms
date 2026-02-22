import { Address } from '../../address/address.interface';
import { Document } from '../../document/document.interface';
import { Person } from '../../person/person.interface';

export interface InsecticideResponsiblePersonDetails {
  responsiblePerson?: Person;
  presentAddress?: Address;
  permanantAddress?: Address;
  applicantPhoto?: Document[];
  qualificationCertificate?: Document[];
  isSameAsPresentAddress?: boolean; //to store whether address is same or not
  isSameAsApplicant?: boolean; //to store the checkbox status to apply the applicant details
  photo?: Document[]; //added as per latest requirement
  personType?: string; // added to identify type of person (like Technical, responsible person, both)
}
