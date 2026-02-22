export interface FumigationFirmDetails {
    firmName: string;
    firmStatus: FirmStatus;
}

export enum FirmStatus {
    PROPRIETORSHIP = "PROPRIETORSHIP",
    PARTNERSHIP = "PARTNERSHIP",
    PUBLLIC_LTD_FIRM = "PUBLLIC_LTD_FIRM",
    PRIVATE_LIMITED_FIRM = "PRIVATE_LIMITED_FIRM"
}