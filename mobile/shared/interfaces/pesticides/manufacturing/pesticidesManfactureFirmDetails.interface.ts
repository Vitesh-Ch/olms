import { FirmType } from "../../../utilities/enum/firmType";
import { IdType } from "../../../utilities/enum/idType";
import { Document } from "../../document/document.interface";

export interface PesticidesManufactureFirmDetails {
    idNumber: string;
    firmName: string;
    firmType: FirmType;
    idType: IdType;
    uploadDocs?: Document;
}