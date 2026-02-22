import { PesticidesApplicationFormDataBase } from '../../../application/application.types.ts';
import { InsecticideFirmDetails } from '../../insecticide/insecticideFirmDetails.interface.ts';
import { InsecticideAddress } from '../../insecticide/insecticideAddress.interface.ts';
import { InsecticideApplicantQualification } from '../../insecticide/insecticideApplicantQualification.interface.ts';
import { InsecticidePartnerDetails } from '../../insecticide/insecticidePartnerDetails.interface.ts';
import { InsecticideResponsiblePersonDetails } from '../../insecticide/insecticideResponciblePersonDetails.interface.ts';
import { SalePointAddress } from '../../commericalNonFumigation/nonFumigationFormData.interface.ts';
import { InsecticideRequiredDocs } from '../../insecticide/insecticideRequiredDocs.interface.ts';

export interface InsecticideFormData extends PesticidesApplicationFormDataBase {
  insecticideFirmDetails: InsecticideFirmDetails;
  stockedAddress: InsecticideAddress;
  insecticideApplicantQualification: InsecticideApplicantQualification;
  partnerDetails: InsecticidePartnerDetails[];
  insecticideResponsiblePerson: InsecticideResponsiblePersonDetails[];
  salePointAddress?: SalePointAddress;
  godownAddress: InsecticideAddress[];
  insecticideRequiredDocs: InsecticideRequiredDocs;
}
