import { Address } from '../../address/address.interface';
import { Document } from '../../document/document.interface';

export interface OperatorTrainingDetails {
  nameOfInsecticide?: string; //Added for Amendment
  nameOfOperator: string;
  nameOfTrainig: string;
  durationOfTraining: string;
  certificateAwardedDate?: Date | null;
  designation: string;
  qualification: string;
  copyOfAcademicCertificate: Document;
  requiredDocs: OperatorTrainingDetailsDocs;
  // added for insection reports
  operatorAddress?: Address;
  operatorMobileNumber?: string;
  fumigationOperator?: boolean;
  fumigationAgency?: boolean;
}

export interface OperatorTrainingDetailsDocs {
  fumigationRegistrationCertificate: Document[];
  copyOfRecognitionCertificate: Document[];
}
