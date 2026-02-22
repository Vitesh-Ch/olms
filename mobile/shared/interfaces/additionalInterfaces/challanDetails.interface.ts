import { ChallanType } from "../../utilities/enum/challanType";
import { Document } from "../document/document.interface";
export interface ChallanDetails {
    challanNo?: string;
    challanDate?: Date;
    amount?: number;
    bank?: string;
    challanType?: ChallanType;
    treasuryName?: string;
    location?: string;
    uploadChallanFile?: Document;
    dc?:string;  // CFMS
    dtId?:string; // CFMS  - TransactionId
    rn?:string;  // CFMS    - Name - Payee
    rId?:string;  // CFMS  
    mobile?:string;  // CFMS
    email?:string;  // CFMS
    hoa?:string;    // CFMS
    ddoCode?:string; // CFMS
    serviceCode?:string; // CFMS
    fiscalYear?:string; // CFMS
    paymentStatus?:string; // CFMS
    applicationNumber?:string; // CFMS
    paymentMode?:string; // CFMS
    paymentId?:string; // CFMS
}