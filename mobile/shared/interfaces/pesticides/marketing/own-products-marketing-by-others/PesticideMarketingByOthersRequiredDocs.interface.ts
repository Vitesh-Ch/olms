import { Document } from "../../../document/document.interface";
import { CoMarketingRequiredDocs, OwnOtherMarketingRequiredDocs } from "../co-marketing/PesticideCoMarketingRequiredDocs";

export interface PesticideMarketingByOthersRequiredDocs {
    ownMarketingByOtherDocs: OwnOtherMarketingRequiredDocs
    coMarketingByOthersDocs: CoMarketingRequiredDocs
    otherMarketersDocs: OtherMarketersRequiredDocs
}

export interface OtherMarketersRequiredDocs {
    marketersOthersformIII?: Document[];
    marketersEndorsement: Document[];
    marketersAgreement: Document[];
    marketersLeaflets: Document[];
    marketersPC: Document[];
   otherMarketersPL: Document[];
}