"use server";
import { FormType, SubCategory } from "@/sharedutilities/enum/type";
import { Level } from "@/sharedutilities/enum/level";
import { FormStatus } from "@/sharedutilities/enum/formStatus";
import { stat } from "fs";
import { findLicenseByID } from "./license";
import {
  AmendmentSnapShot,
  AmendmentType,
  FertilizersFormDataTypeForRetailAndWholesale,
  FormDataType,
  PesticidePDFSFormDataType,
  PesticidesFormDataType,
  PesticidesFormIIIDowloadDocs,
  PesticidesPDFFormDataType,
  SeedsAndFertilizersFormDataType,
  SeedsApplicationType,
  SeedsFormDataType,
} from "@/sharedinterfaces/seeds/seedsTypes";
import { Category } from "@/sharedutilities/enum/category";
import { Department } from "@/sharedutilities/enum/department";
import { preAuthorizeApplicant } from "../applicant/authorizeApplicant";
import { findApplicationByID } from "../application/application";
import { NonFumigationFormData } from "@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface";
import { ApPesticideMarketingOwnProductsFormData } from "@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface";
import { SeedsDistrictFormData } from "@/sharedinterfaces/seeds/district/seedsDistrictFormData";
import { SeedsStateNotifiedFormData } from "@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData";
import { SeedsStateNonNotifiedFormData } from "@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData";
import { SeedsStateBothFormData } from "@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface";
import { FertilizersManufacturingFLicenseFormData } from "@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData";
import { sub } from "date-fns";
import { FertilizersManufacturingA2LicenseFormData } from "@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData";
import { FertilizersWholesaleFormData } from "@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface";
import { FertilizersRetailFormData } from "@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface";
import { DownloadParams } from "@/sharedinterfaces/additionalInterfaces/ApplicationFormSearchParams.interface";
import { prisma } from "../../../lib/prisma";
import { Type } from "@/sharedutilities/enum/type";
import { setSessionVariablesForSystem } from "../utils/rls/setSessionVariables";
import { checkLegacyAmendment } from "../legacy/seeds/seedsLegacyApplication";
import { preAuthorizeForDocUpload } from "../admin/authorizeAdmin";


export const getDocumentUrl = async (params: DownloadParams): Promise<string> => {
  const {
    licenseId,
    applicationId,
    accessToken,
    level,
    status,
    subCategory,
    department,
    category,
    formType
  } = params;

  try {

    console.log('Download Params:', params);
    await preAuthorizeForDocUpload(accessToken ?? '');

    let fileUrl: string | undefined;
    let formData: any;


    // Ensure licenseId and accessToken are defined before calling the function
    if (!licenseId || !accessToken) {
      throw new Error("licenseId and accessToken are required");
    }


    if (formType === FormType.LICENSE) {
      console.log('Fetching license for ID:', licenseId);
      const license = await findLicenseByID(licenseId);
      console.log('License found:', license ? JSON.stringify(license?.licenseData, null, 2) : 'No');
      console.log('licenseDoc url found:', license ? JSON.stringify((license.licenseData as unknown as SeedsAndFertilizersFormDataType).licenseDoc?.url) : 'No');
      const legacyId = (license.licenseData as unknown as SeedsFormDataType).legacyId;
      console.log('Legacy ID:', legacyId);

      if (legacyId && Department.PESTICIDES === department) {
        console.log('Department PESTICIDES match');
        fileUrl = (license.licenseData as unknown as SeedsAndFertilizersFormDataType).licenseDoc?.url;
        console.log('Pesticides URL:', fileUrl);
        return fileUrl || '';
      }

      if (legacyId && Department.SEEDS === department) {
        console.log('Department SEEDS match');
        const isApprovedAmendment = await checkLegacyAmendment(license.id);
        if (isApprovedAmendment) {
          console.log('Has approved amendment');
          fileUrl = (license.licenseData as unknown as SeedsFormDataType).licenseDoc?.url;
          return fileUrl || '';
        } else {
          console.log('Checking legacy document');
          const legacyDocument = await checkAmendmentAndGetLegacyDocument(licenseId, legacyId, accessToken);
          console.log('Legacy document result:', legacyDocument);
          if (legacyDocument && legacyDocument.documentUrl) {
            fileUrl = legacyDocument?.documentUrl;
            return fileUrl || '';
          }
        }
      }

      // If legacy checks don't return, fall through to default logic? 
      // Or should we log if it skips these?
      console.log('Fallthrough from specific Legacy checks');
    }

    const fetchApplication = async () => {
      return await findApplicationByID(applicationId, accessToken);
    };



    // Case 1: Amendment Approved
    if (formType === FormType.AMENDMENT && status === FormStatus.APPROVED) {
      const application = await fetchApplication();
      fileUrl = (application?.amendmentData as unknown as AmendmentSnapShot)?.snapShot?.url;
    }

    // Case 2: Submitted / Returned / Rejected
    else if (
      status === FormStatus.SUBMITTED ||
      status === FormStatus.RETURNED ||
      status === FormStatus.REJECTED
    ) {
      const application = await fetchApplication();

      if (formType === FormType.AMENDMENT) {
        fileUrl = (application?.amendmentData as unknown as AmendmentSnapShot)?.snapShot?.url;
      } else if (department === Department.PESTICIDES) {
        if (category === Category.MARKETING) {
          formData = application.formData as unknown as PesticidePDFSFormDataType;
          fileUrl = formData.pdfs?.[1]?.url;
        } else {
          formData = application.formData as unknown as PesticidesPDFFormDataType;
          fileUrl = formData.pdf?.url;
        }
      } else if (department === Department.SEEDS) {
        if (level === Level.DISTRICT) {
          formData = application.formData as unknown as SeedsDistrictFormData;
          fileUrl = formData?.requiredDocuments?.uploadSignedFormA?.[0]?.url;
        } else if (subCategory === SubCategory.NOTIFIED) {
          formData = application.formData as unknown as SeedsStateNotifiedFormData;
          fileUrl = formData?.notifiedRequiredDocuments?.uploadSignedFormA?.[0]?.url;
        } else if (subCategory === SubCategory.NON_NOTIFIED) {
          formData = application.formData as unknown as SeedsStateNonNotifiedFormData;
          fileUrl = formData?.nonNotifiedRequiredDocuments?.uploadSignedFormA?.[0]?.url;
        } else {
          formData = application.formData as unknown as SeedsStateBothFormData;
          fileUrl = formData?.requiredDocumenetsForBoth?.uploadSignedFormA?.[0]?.url;
        }
      } else {
        // Fertilizers
        if (subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
          formData = application.formData as unknown as FertilizersManufacturingFLicenseFormData;
          fileUrl = formData.requiredDocsForFLicense?.uploadFormD?.[0]?.url;
        } else if (subCategory === SubCategory.MANUFACTURING_A2_LICENSE) {
          formData = application.formData as unknown as FertilizersManufacturingA2LicenseFormData;
          fileUrl = formData.requiredDocsForA2License?.memorandumFormD?.[0]?.url;
        } else if (category === Category.WHOLESALE) {
          formData = application.formData as unknown as FertilizersWholesaleFormData;
          fileUrl = formData.requiredDocsForWholesale?.memorandomOfIntimation?.[0]?.url;
        } else {
          formData = application.formData as unknown as FertilizersRetailFormData;
          fileUrl = formData.fertilizersRetailRequiredDocs?.memorandomOfIntimation?.[0]?.url;
        }
      }
    }

    // Case 3: Other statuses (approved licenses, etc.)
    else {
      if (!licenseId) return '';
      const license = await findLicenseByID(licenseId);
      if (!license) return '';
      formData = license.licenseData as unknown as SeedsAndFertilizersFormDataType;
      fileUrl = formData?.licenseDoc?.url;
    }

    return fileUrl || '';
  } catch (error) {
    console.error("Error generating PDF:", error);
    return '';
  }
};

/**
 * Checks if there are any approved amendment applications for a license
 * If no approved amendments found, fetches legacy data document URL
 * @param licenseId - The license ID to check
 * @param accessToken - Access token for authorization
 * @returns Object with hasApprovedAmendment (boolean) and documentUrl (string)
 */
export const checkAmendmentAndGetLegacyDocument = async (
  licenseId: string,
  legacyId: string,
  accessToken: string
): Promise<{ documentUrl: string }> => {
  try {
    await preAuthorizeApplicant(accessToken);
    await setSessionVariablesForSystem();
    // First, check if there are any approved amendment applications for this license
    // const approvedAmendmentApplications = await prisma.application.findMany({
    //   where: {
    //     existingLicenseId: licenseId,
    //     isDeleted: false,
    //     status: FormStatus.APPROVED,
    //     applicationForm: {
    //       type: Type.AMMENDMENT,
    //     },
    //   },
    //   include: {
    //     applicationForm: true,
    //   },
    // });

    // If approved amendment applications found, return true
    // if (approvedAmendmentApplications.length > 0) {
    //   return {
    //     documentUrl: "",
    //   };
    // }

    // If no approved amendments found, fetch the license to get legacy ID
    // Fetch legacy data using the legacy ID

    const legacyData = await prisma.legacyData.findUnique({
      where: {
        id: legacyId,
        isDeleted: false,
      },
    });

    if (!legacyData) {
      throw new Error("Legacy data not found");
    }

    // Extract document_upload URL from legacy data
    const documentUpload = legacyData.documentUpload as any;
    const documentUrl = documentUpload?.url || "";

    return {
      documentUrl
    };
  } catch (error) {
    console.error("Error in checkAmendmentAndGetLegacyDocument:", error);
    throw error;
  }
};

export const getApplicationSnapshotUrl = async (params: DownloadParams): Promise<string> => {
  const { applicationId, accessToken, status, formType } = params;

  try {
    await preAuthorizeForDocUpload(accessToken ?? '');
    if (!applicationId || !accessToken) {
      throw new Error("applicationId and accessToken are required");
    }

    const application = await findApplicationByID(applicationId, accessToken);
    let fileUrl: string | undefined;

    if (formType === FormType.AMENDMENT) {
      fileUrl = (application?.amendmentData as unknown as AmendmentSnapShot)?.snapShot?.url;
    } else {
      const formData = application?.formData as any;

      if ((application?.renewalData as any)?.snapShot?.url) {
        fileUrl = (application?.renewalData as any)?.snapShot?.url;
      } else if (formData?.pdf?.url) {
        fileUrl = formData.pdf.url;
      } else if (formData?.snapShot?.url) {
        fileUrl = formData.snapShot.url;
      } else if (Array.isArray(formData?.pdfs) && formData.pdfs.length > 0) {
        fileUrl = formData.pdfs[1]?.url || formData.pdfs[0]?.url;
      }
    }

    return fileUrl || '';
  } catch (error: any) {
    throw new Error(error);
  }
};