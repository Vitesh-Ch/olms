import { Address } from '../../address/address.interface';

export interface InsecticideDealerInspectionReport {
  // 1. Date of the Inspection
  dateOfInspection: Date;

  // 2. Name of the Dealer
  nameOfDealer: string;

  // 3. Licence Number
  sellingLicenseNo: string;

  // 4. Address
  address: {
    // a) Selling Point
    sellingPoint: Address;
    // b) Storage Point
    storagePoint: Address;
  };

  // 5. Whether sale and stock premises are the same as mentioned in the license
  saleAndStockPremisesSame: boolean | 'NA';

  // 6. Stock position at the time of Inspection
  stockPositionAtInspection: string;

  // 7. Whether ground balance of stocks are tallying with reference to the Stock Register, or discrepancy if any
  groundBalanceTallying: string;

  // 8. Whether Stock Register in Appendix B, Purchase and Sales Invoices are maintained, If not, give details
  stockRegisterMaintained: boolean | 'NA';
  stockRegisterDetails?: string;

  // 9. Whether licence No. (Selling) is mentioned on sales invoices
  licenseNoMentionedOnInvoices: boolean | 'NA';

  // 10. Whether the dealer is purchasing the stocks from approved and authorized sources or not (verify the purchase invoice)
  purchasingFromApprovedSources: boolean | 'NA';

  // 11. Whether the dealer has exhibited price list as per the E.C. Act
  priceListExhibited: boolean | 'NA';

  // 12. Whether the bills are being issued to the consumers duly mentioning the batch No's. and trade name of the insecticide
  billsWithBatchAndTradeName: boolean | 'NA';

  // 13. Whether the stocks are stored according to the provisions of the Act and rules
  stocksStoredAsPerAct: boolean | 'NA';

  // 14. Whether expired Stocks are segregated or not. If so, register of date expired pesticide in Appendix A maintained or not
  expiredStocksSegregated: boolean | 'NA';
  expiredPesticideRegisterMaintained?: boolean | 'NA';

  // 15. Whether sending reports regularly to the Licensing Officer or not
  reportsSentRegularly: boolean | 'NA';

  // 16. Whether Licensee is submitting self certificate in Form.X every year or not
  formXSubmitted: boolean | 'NA';

  // 17. Whether licensee complied the requisite educational qualification (or) not
  educationalQualificationComplied: boolean | 'NA';

  // 18. Details of Samples drawn
  samplesDrawnDetails: string;

  // 19. Remarks
  remarks: string;
}
