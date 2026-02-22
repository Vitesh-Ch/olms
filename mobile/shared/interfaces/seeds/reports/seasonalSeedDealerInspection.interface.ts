import { Document } from '../../document/document.interface';
import { Address } from '../../address/address.interface';

export interface SeasonalSeedDealerInspectionReport {
  // 1. Date of Inspection
  dateOfInspection: Date;

  // 2. Name of the dealer
  nameOfDealer: string;

  // 3. Location and place of business
  locationAndPlaceOfBusiness: {
    // a) Storage
    storage: Address;
    // b) Sale
    sale: Address;
  };

  // 4. Seed License No. and its validity
  seedLicenseNo: string;
  licenseValidity: Date;

  // 5. Whether license is displayed in conspicuous place
  licenseDisplayed: boolean | 'NA';

  // 6. Whether stock and sale premises are the same as mentioned in the Licence
  stockAndSalePremisesSame: boolean | 'NA';

  // 7. Suitability of premises for stocking and Sale
  suitabilityOfPremises: string;

  // 8. Whether stock and price Board exhibited
  stockAndPriceBoardExhibited: boolean | 'NA';

  // 9. Whether Stock register maintained properly
  stockRegisterMaintained: boolean | 'NA';

  // 10. Whether ground balances are tallying with Stock Register. (give brand/Lot wise details separately)
  groundBalancesTallying: string;

  // 11. Whether all Bills/Invoices verified with received seed stocks
  billsInvoicesVerified: boolean | 'NA';

  // 12. Verify Source of supply certificate for received seed stocks
  sourceOfSupplyVerified: boolean | 'NA';

  // 13. Whether containers are labeled as per the provisions of the Seeds Act,1966 (enclose list if any co-marketing observed in the label)
  containersLabeled: boolean | 'NA';
  coMarketingList?: string;

  // 14. Whether the Dealer is informing arrivals of seed before commencement of Sale
  informingArrivals: boolean | 'NA';

  // 15. Whether the Dealer is submitting Form-D regularly if not since how long he has failed
  formDSubmitted: boolean | 'NA';
  formDFailureDuration?: string;

  // 16. Whether the Dealer issuing proper bills to the farmer containing details of brand, lot No., Price, Validity etc.
  properBillsIssued: boolean | 'NA';

  // 17. Whether the dealer is obtained farmers signatures on sale bills
  farmersSignaturesObtained: boolean | 'NA';

  // 18. Details of stock detained if any
  stockDetainedDetails?: string;

  // 19. Details of stock seized if any
  stockSeizedDetails?: string;

  // 20. Details of Seed Samples drawn Crop/ Variety Lot No
  seedSamplesDrawn?: string;

  // 21. Remarks
  remarks?: string;

  // 22. Photo and Location Upload
  photoAndLocationUpload?: {
    photo?: Document;
    latitude?: number;
    longitude?: number;
  };
  seasonalInpsectionDoc?: Document
}
