import { Document } from '../../document/document.interface';

export interface OperatorDetailsNonFumigation {
  nameOfOperator: string;
  nameOfTrainig: string;
  durationOfTraining: string;
  certificateAwardedDate: string;
  qualification?: string;
  designation?: string;
  operatorPhoto: Document;
  operatorTrainingDetailsDocs: OperatorNonFumigationDocs;
}

export interface OperatorNonFumigationDocs {
  trainingCertificate: Document[];
  bioDataCertificate: Document[];
  appointmentLetter: Document[];
  affidavitOperatorDoc: Document[];
  adhaar?: Document[];
}

// import { Document } from "../../document/document.interface";

// export interface OperatorDetailsHouseHold {
//     nameOfOperator:string;
//     nameOfTrainig: string;
//     durationOfTraining: string;
//     certificateAwardedDate: string;
//     trainingCertificate: Document;
//     bioDataCertificate: Document;
//     appointmentLetter: Document;
//     affidavitOperatorDoc: Document;
// }
