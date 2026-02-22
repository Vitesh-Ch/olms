import { z } from 'zod';
import {
  cropValidation,
  dateValidation,
  dropDownValidation,
  fileValidation,
  nameValidation,
  numberValidation,
  varietyValidation,
} from './validation-schema';

const cropStockReportSchema = (isState = false) =>
  z.object({
    cropName: isState ? nameValidation('Name of the Crop') : cropValidation('Name of the Crop'),
    variety: nameValidation('Name of the variety'),
    classOfSeed: nameValidation('Class of Seed'),
    openingStock: numberValidation('Opening Stock'),
    quantityPurchased: numberValidation('Quantity purchased'),
    totalQuantityImported: numberValidation('Total quantity imported'),
    // totalCount: z.string()
    totalCount: z.preprocess(
      val => (typeof val === 'number' ? val.toString() : val),
      z.string()
        .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional()
    ),
    totalQuantitySold: numberValidation('Total quantity sold'),
    totalQuantityExported: numberValidation('Total quantity exported'),
    // closingStock: z.string()
    closingStock: z.preprocess(
      val => (typeof val === 'number' ? val.toString() : val),
      z.string()
        .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).optional()
    ),
  });

export const reportsDataSchema = (isState = false) =>
  z.object({
    month: nameValidation('Month'),
    year: nameValidation('Year'),
    licenseName: nameValidation('Name of License'),
    licenseDesignation: nameValidation('Designation of license'),
    cropStockReports: z.array(cropStockReportSchema(isState)),
    uploadSignedFormD: fileValidation(),
  });

export const minimalAddressValidation = z.object({
  vtc: z
    .string({ required_error: 'VTC is required' })
    .trim()
    .min(1, { message: 'VTC is required' }),

  mmc: z
    .string({ required_error: 'MMC is required' })
    .trim()
    .min(1, { message: 'MMC is required' }),

  district: z
    .string({ required_error: 'District is required' })
    .trim()
    .min(1, { message: 'District is required' }),
  subDivision: z
    .string({ required_error: 'Sub-Division is required' })
    .trim()
    .min(1, { message: 'Sub-Division is required' }),
});

const productionReportSchema = () =>
  z.object({
    nameOfCrop: nameValidation('Name of Crop'),
    nameOfVariety: varietyValidation('Name of variety'),
    classOfSeed: nameValidation('Class of Seed'),
    nameOfFarmer: nameValidation('Farmer name'),
    fatherName: nameValidation('Father name'),
    syNumber: numberValidation('Survey Number'),
    areaOfProduction: nameValidation('Area'),
    yeildInQtls: nameValidation('yield'),
    commercialRelease: nameValidation(
      "Commercial release particular's in the case of transgenic crops",
    ),
    whetherFarmerRegistered: nameValidation('Whether the farmer registered in the RBK concern'),
    address: minimalAddressValidation,
  });

export const yearlyReportsDataSchema = () =>
  z.object({
    season: nameValidation('Season'),
    year: nameValidation('Year'),
    nameOfDealer: nameValidation('Dealer name'),
    address: nameValidation('Address'),
    production: z.array(productionReportSchema()),
    uploadSignedFormD: fileValidation(),
  });

export const marketPlanSchema = z.object({
  marketDetails: z.array(
    z.object({
      nameOfDistrict: z.string().min(1, 'District is required'),
      nameOfCrop: z.string()
        .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Crop name is required'),
      nameOfVariety: varietyValidation('Variety'),
      maxSalePrice: z.string()
        .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Max sale price is required'),
      quantityToBeMarketed: z.string()
        .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Quantity is required'),
      commercialRelease: z.string()
        .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` }).min(1, 'Commercial release is required'),
    }),
  ),
  season: nameValidation('Season'),
  year: nameValidation('Year'),
  nameOfDealer: nameValidation('Dealer name'),
  address: nameValidation('Address'),
  uploadSignedFormD: fileValidation(),
});

export const pesticidesReportSchema = z.object({
  month: nameValidation('Month'),
  year: nameValidation('Year'),
  insecticideDetails: z.array(
    z.object({
      nameOfInsecticide: dropDownValidation('Name of Insecticide'),
      dateOfReceipt: dateValidation('Date of Receipt'),
      nameOfManufacturer: nameValidation('Name of Manufacturer'),
      nameOfSupplier: nameValidation('Name of Supplier'),
      batchNumber: nameValidation('Batch Number'),
      dateOfManufacture: dateValidation('Date of Manufacture'),
      dateOfExpiry: dateValidation('Date of Expiry'),
      invoiceNumber: nameValidation('Invoice Number'),
      quantity: z.object({
        previousBalance: nameValidation('Previous Balance'),
        received: nameValidation('Received'),
        sold: nameValidation('Sold'),
        balance: nameValidation('Balance'),
      }),
      billNumber: nameValidation('Bill Number'),
      billDate: dateValidation('Bill Date'),
      quantitySold: nameValidation('Quantity Sold'),
      purchaseName: nameValidation('Purchase Name'),
      purchaseAddress: nameValidation('Purchase Address'),
      remarks: nameValidation('Remarks'),
    }),
  ),
  uploadSignedDoc: fileValidation(),
});