import { Department } from "../../../utilities/enum/department";
import { FormStatus } from "../../../utilities/enum/formStatus";
import { Jurisdiction } from "../../address/jurisdiction.interface";
import { Applicant } from "../../applicant/Applicant.interface";
import { ApplicationForm } from "../../applicationForm/applicationForm.interface";
import { Document } from "../../document/document.interface";
import { PesticidesFormDataType } from "../../seeds/seedsTypes";

export interface PesticidesReportApplication {
    id?: string;
    applicantId: string;
    jurisdictionId?: string;
    applicationFormId?: string;
    formData: PesticidesFormDataType;
    applicationForm?: ApplicationForm;
    applicant?: Applicant;
    jurisdiction?: Jurisdiction;
    department: Department;
    status: FormStatus;
    reportsData: PesticidesReportsData;
    referenceNo?: string;
    createdTimeStamp: Date;
    updatedTimeStamp?: Date;
    isDeleted?: boolean;
}

export interface PesticidesReportsData {
    month: string;
    year: string;
    insecticideDetails: InsecticideDetails[];
    uploadSignedDoc: Document[];
}

export interface InsecticideDetails {
    nameOfInsecticide: string;
    dateOfReceipt?: Date;
    nameOfManufacturer: string;
    nameOfSupplier: string;
    batchNumber: string;
    dateOfManufacture?: Date;
    dateOfExpiry?: Date;
    invoiceNumber: string;
    quantity: Quantity;
    billNumber: string;
    billDate?: Date;
    quantitySold: string;
    purchaseName: string;
    purchaseAddress: string;
    remarks: string;
}

export interface Quantity {
    previousBalance: string;
    received: string;
    sold: string;
    balance: string;
}