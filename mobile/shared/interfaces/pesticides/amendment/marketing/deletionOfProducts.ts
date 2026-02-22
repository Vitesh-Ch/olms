import { Pesticide } from "../../pesticide.interface";
import { InclusionOfProductsDocs } from "./inclusionOfProducts";

export interface DeletedInsecticides {
    indexesToDelete?: number[];
    nameOfInsecticides: string[];
    existingInsecticides: Pesticide[];
    manufactureUnit?: string;
}

export interface  DeletionOfInsecticide {
    deletedInsecticides: DeletedInsecticides[]
    requiredDocs: InclusionOfProductsDocs;
}

