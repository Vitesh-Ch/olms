import { Document } from '../../document/document.interface';
import { Address } from '../../address/address.interface';

export interface SeasonalSeedStateInspectionReport {
  // 1. Date of Inspection
  dateOfInspection: Date;

  // 2. Name of the Seed Processing/Packing Unit
  nameOfProcessingPackingUnit: string;

  // 3. Location of Processing/Packing Unit
  locationOfProcessingPackingUnit: Address;

  // 4. Licence (Issued by Agrl. Dept/Factories Dept/PCB) No. date of issue and validity
  licenseNumber: string;
  licenseDateOfIssue: Date;
  licenseValidity: Date;

  // 5. Registration No. of APSSCA, and its validity
  apscaRegistrationNo: string;
  apscaValidity: Date;

  // 6. No. of Units/Machinery available
  numberOfUnitsMachinery: string;

  // 7. Whether Licenses displayed in a prominent place or not
  licensesDisplayed: boolean | 'NA';

  // 8. Whether the prescribed registers/Records are available/maintained or otherwise
  prescribedRegistersAvailable: boolean | 'NA';
  // Sub-items
  seedProcessingRegister: boolean | 'NA';
  seedStockRegister: boolean | 'NA';
  foundationSeedDistributionRegister: boolean | 'NA';
  processingDetailsFurnished: boolean | 'NA';
  seedProductionPlanFurnished: boolean | 'NA';

  // 9. Whether all registers, Delivery Challan and bill books are certified by concerned Seed Inspector or not
  registersCertifiedByInspector: string;

  // 10. Whether Foundation Seed receipt and transfer certificate is available/maintained with details
  foundationSeedCertificateAvailable: boolean | 'NA';
  foundationSeedDetails?: string;

  // 11. Whether Transfer certificate (for certified seed and way bill meant for seed receipts for processing are maintained properly or not
  transferCertificateMaintained: boolean | 'NA';

  // 12. Whether all registers and records are maintained for each seed company separately or not
  registersMaintainedSeparately: boolean | 'NA';

  // 13. Whether processed/unprocessed stocks maintained variety wise. Lot wise with labels
  stocksMaintainedVarietyLotWise: boolean | 'NA';

  // 14. Whether seed is packed after receipt of germination results or not
  seedPackedAfterGermination: boolean | 'NA';

  // 15. Whether germination register is available/maintained and required equipment/facility for conducting germination tests are available or not
  germinationRegisterAvailable: boolean | 'NA';
  germinationEquipmentAvailable?: string;

  // 16. Whether Form-D is submitted or not
  formDSubmitted: boolean | 'NA';

  // 17. Whether processing of own seed or custom processing, If so, for whom they are processing
  processingType: string; // Own/Custom
  customProcessingFor?: string;

  // 18. Whether sufficient storage space is provided (indicate the storage space available in Sq.ft.)
  sufficientStorageSpace: boolean | 'NA';
  storageSpaceAvailable?: string; // in Sq.ft.

  // 19. Whether sufficient ventilation is provided or not
  sufficientVentilation: boolean | 'NA';

  // 20. Whether exhaust fans are provided or not
  exhaustFansProvided: boolean | 'NA';

  // 21. Whether disposal of treated seed is properly done or not
  disposalOfTreatedSeed: boolean | 'NA';

  // 22. Whether stock register is maintained for seed treatment chemical or not
  stockRegisterForTreatmentChemical: boolean | 'NA';

  // 23. Whether stock register balance is tallying with ground balance or not
  stockRegisterBalanceTallying: boolean | 'NA';
  stockRegisterBalanceTallyingReason?: string;

  // 24. Whether name of processing unit is displayed or not
  processingUnitNameDisplayed: boolean | 'NA';

  // 25. Whether labels on packing material is in prescribed proforma or not
  labelsInPrescribedProforma: boolean | 'NA';
  labelsInPrescribedProformaReason?: string;

  // 26. Specific remarks
  specificRemarks?: string;

  // 27. Camera and Location Upload
  photoAndLocationUpload?: {
    photo?: Document;
    latitude?: number;
    longitude?: number;
  };
  seasonalInpsectionDoc?: Document;
}
