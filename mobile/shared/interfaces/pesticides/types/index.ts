import { PesticidesManufacturingApplicationFormData } from './manufacturing/formData.ts';
import { PesticidesMarketingApplicationFormData } from './marketing/formData.ts';
import { PesticidesFumigationFormData } from './fumigation/formData.ts';
import { NonFumigationFormData } from './commericalNonFumigation/formData.ts';
import { InsecticideFormData } from './insecticide/formData.ts';
import {
  PesticideManufacturingAmendments,
  PesticideMarketingAmendments,
  PesticidePCOAmendments,
  PesticidesNonFumigationAmendments,
} from './amendmentData.ts';
import { PesticidesRenewalApplication } from '../renewal/pesticidesRenewalApplication.ts';

export type BioPesticideTypes = Omit<
  PesticideManufacturingAmendments,
  'updationOfPCBConsentFormulation' | 'updationOfPCBConsentTechnicals'
>;

export interface PesticidesApplicationFormData
  extends PesticidesManufacturingApplicationFormData,
    PesticidesMarketingApplicationFormData,
    PesticidesFumigationFormData,
    NonFumigationFormData,
    InsecticideFormData {}

export interface PesticidesApplicationAmendmentData
  extends PesticideManufacturingAmendments,
    PesticideMarketingAmendments,
    PesticidesNonFumigationAmendments,
    PesticidePCOAmendments {}

export type PesticidesApplicationRenewalData = PesticidesRenewalApplication;
