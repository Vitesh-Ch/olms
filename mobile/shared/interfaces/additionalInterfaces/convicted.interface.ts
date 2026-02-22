import { Document } from "../document/document.interface";

export interface ConvictedDetails {
    isConvicted: boolean;
    convictedDescription?: string;
    convictedDocs?: Document;
}