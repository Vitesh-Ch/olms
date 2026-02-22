export interface NotifiedKind {
    notifiedKinds:{
        cropGroup: string;
        crop: string;
        variety: string;
        classOfSeed: string;
        purchasedQuantity: number;
        billNo: string;
        date: string;
        universityDetails: string;
        permittedForSaleUpTo?: Date | null;
    }[];
}
