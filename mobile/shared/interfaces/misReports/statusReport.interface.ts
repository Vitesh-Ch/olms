import { FormStatus } from "../../utilities/enum/formStatus";

export interface StatusReport {
    data: reportData[];
    totalCount: number;
}

export interface reportData {
    applicationId: string;//application.id(UUID)
    category: string;
    firmName: string;
    referenceNumber: string;
    noOfDays: number;
    status: FormStatus;
}