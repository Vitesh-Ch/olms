

export interface PesticidesMarketerDetails {
    marketerName: string;
    marketerFirmAddress: string;
    marketerValidity?: string;
    marketerValidUpto?: Date;
    tradeName?: string;
    marketerPesticides?: string[];
    selectedMarketerPesticides?: selectedmarketerPesticides[];
    tradeNameofIndex?:{index:string,tradeName:string}[]
}

export interface selectedmarketerPesticides {
    marketerPesticides?: string;
    tradeName?: string;
}