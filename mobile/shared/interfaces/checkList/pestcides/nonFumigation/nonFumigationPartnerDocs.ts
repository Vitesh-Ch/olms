import { OperatorNonFumigationDocs } from "../../../pesticides/commericalNonFumigation/operatorDetailsNonFumigation.interface";

export interface NonFumigationChecklistItem {
    id: number;
    key: keyof OperatorNonFumigationDocs;
    text: string;
  }
  
 export  const nonFumigationPartnersDocsList: NonFumigationChecklistItem[] = [
    {
      id: 1,
      key: "trainingCertificate",
      text: "Training Certificate for a minimum 15 days from Central Food Technological Research Institute (CFTRI, Mysore) / Indian Grain Storage Management & Research Institute (IGMRI, Hapur) / National Plant Protection Training Institute (NIPHM, Hyderabad)",
    },
    {
      id: 2,
      key: "appointmentLetter",
      text: " Authorization / Appointment Letter of the Pest Control Operator if engaged for the purpose",
    },
    {
      id: 3,
      key: "bioDataCertificate",
      text: "Biodata and Qualification Certificate of the Pest Control Operator",
    },
    {
      id: 4,
      key: "affidavitOperatorDoc",
      text: "Copy of Affidavit of the Pest Control Operator on NJS on worth of Rs.20/-",
    },
  ];