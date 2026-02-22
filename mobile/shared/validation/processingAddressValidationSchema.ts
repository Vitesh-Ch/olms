import z from 'zod';
import { dateValidation } from './validation-schema';

const addressSchema = z.object({
  doorNo: z.string().optional(),
  location: z.string().optional(),
  vtc: z.string().optional(),
  mmc: z.string().optional(),
  district: z.string().optional(),
  pinCode: z.string().optional(),
  coordinates: z.string().optional(),
  subDivision: z.string().optional(),
  state: z.string().optional(),
  isOutsideAp: z.boolean(),
});

export const processingAddressesSchema = z
  .object({
    address: addressSchema.optional(),
    processingTypeDetails: z.object({
      type: z.string().optional(),
      apsscaNumber: z.string().optional(),
      validityDate: dateValidation('Validity').optional(),
    }),
  })
  .superRefine((data, ctx) => {
    if (data.address?.isOutsideAp === false) {
      if (!data.address.district?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'District is required',
          path: ['address', 'district'],
        });
      }
      if (!data.address.pinCode?.trim() || data.address.pinCode.length !== 6 || !/^\d{6}$/.test(data.address.pinCode)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Pincode must be exactly 6 digits',
          path: ['address', 'pinCode'],
        });
      }
      if (!data.address.vtc?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Village/Town/City is required',
          path: ['address', 'vtc'],
        });
      }
      if (!data.address.state?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'State is required',
          path: ['address', 'state'],
        });
      }
      if (!data.address.subDivision?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Subdivision is required',
          path: ['address', 'subDivision'],
        });
      }
      if (!data.address.location?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Location is required',
          path: ['address', 'location'],
        });
      }
      if (!data.address.coordinates?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Coordinates is required',
          path: ['address', 'coordinates'],
        });
      }
      if (!data.address.doorNo?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Door No is required',
          path: ['address', 'doorNo'],
        });
      }
      if (!data.address.mmc?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Mandal/Municipality/Corporation is required',
          path: ['address', 'mmc'],
        });
      }
    }

    if (data.address?.isOutsideAp === false) {
      if (!data.processingTypeDetails.type?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Type is required',
          path: ['processingTypeDetails', 'type'],
        });
      }
      if (!data.processingTypeDetails.apsscaNumber?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'APSSCA Number is required',
          path: ['processingTypeDetails', 'apsscaNumber'],
        });
      }
      if (!data.processingTypeDetails.validityDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Validity date is required',
          path: ['processingTypeDetails', 'validityDate'],
        });
      }
    }
  });