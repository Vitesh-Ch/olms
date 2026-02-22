import { DocumentUpload, Upload } from '../../shared/interfaces/document/document.interface';
import { Form } from '../../shared/interfaces/license/myLicense.interface';
import { PesticidesFumigationApplication } from '../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationApplication';
import { PesticidesBothApplication } from '../../shared/interfaces/pesticides/manufacturing/pesticdesBothApplication.interface';
import { PesticidesFormulationsApplication } from '../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsApplication.interface';
import { PesticidesLeaveLicenseApplcation } from '../../shared/interfaces/pesticides/manufacturing/pesticidesLeaveLicenseApplcation.interface';
import { PesticidesNocFormBApplication } from '../../shared/interfaces/pesticides/manufacturing/pesticidesNocFormBApplication.interface';
import { PesticidesTechnicalApplication } from '../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalApplication.interface';
import { PesticideCoMarketingApplication } from '../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface';
import { ApPesticideMarketingOwnProductsApplication } from '../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface';
import { PesticideMarketingByOthersApplication } from '../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface';
import { NonApPesticidesMarketingOwnProductsApplication } from '../../shared/interfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsApplication.interface';
import {
  ApplicationType,
  PesticidesApplication,
  PesticidesManufacturingApplication,
  PesticidesMarketingApplication,
} from '../../shared/interfaces/seeds/seedsTypes';
import { Category } from '../../shared/utilities/enum/category';
import axiosInstance from '../shared/utilities/axios-interceptor';
import { InsecticideApplication } from '../../shared/interfaces/pesticides/insecticide/insecticideApplication.interface';
import { InsecticideFormData } from '../../shared/interfaces/pesticides/insecticide/insecticideFormData.interface';
import { NonFumigationApplication } from '../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface';
import { MarketingAmendmentType } from '../../shared/interfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { BASE_URL } from '@env';
import { BioPesticidesApplication } from '../../shared/interfaces/pesticides/bioPesticides/bioPesticidesApplication.interface';
import { PesticidesRenewalApplication } from '../../shared/interfaces/pesticides/renewal/pesticidesRenewalApplication';
import { ApplicationFormSearchParams } from '../../shared/interfaces/additionalInterfaces/ApplicationFormSearchParams.interface';
const API_URL = `${BASE_URL}/pesticides`;

export function usePesticides() {
  return {
    updatePesticidesManufactureNewLicense,
    getPesticidesManufactureNewLicense,
    updateApPesticideMarketingOwnProductsApplication,
    getApPesticideMarketingOwnProductsApplication,
    updateNonApPesticidesMarketingOwnProductsApplication,
    getNonApPesticidesMarketingOwnProductsApplication,
    updateCoMarketingApApplication,
    getCoMarketingApApplication,
    updateFormulationsNewLicense,
    getFormulationsNewLicense,
    updateTechnicalNewLicense,
    getTechnicalNewLicense,
    updateNocFormB,
    getNocFormB,
    updateLeaveLicense,
    getLeaveLicense,
    updatePCOApplication,
    updateOwnMarketingOtherApplication,
    getOwnMarketingOtherApplication,
    getPCOApplication,
    getInsecticideLicense,
    updateInsecticideLicense,
    gethouseholdLicense,
    updateHouseholdlLicense,
    updateMarketigAmendment,
    updatePesticideManufacturingAmendment,
    fileUpload,
    deleteUploadFile,
    updateBIOPesticidesApplication,
    getBIOPesticidesApplication,
    getOwnMarketingbyOtherApplication,
    updateBIOPesticideAmendement,
    updateInsecticideAmendments,

    updatePesticideRenwal,
    getPesticideRenewal,
    createPesticideRenewal,
    createFertilizersRenewal,

    updatePCOAmendments,

    updateNonFumigationAmendments
  };
}

const updatePesticidesManufactureNewLicense = async (
  pesticidesManufactureDetails: PesticidesBothApplication,
): Promise<PesticidesBothApplication> => {
  const params = new URLSearchParams();
  if (pesticidesManufactureDetails.id) {
    params.append('id', pesticidesManufactureDetails.id);
  }
  const response = await axiosInstance.put<PesticidesBothApplication>(
    `${API_URL}/state/manufacturing/both/${pesticidesManufactureDetails.id}`,
    pesticidesManufactureDetails,
    { params },
  );
  return response.data;
};

const getPesticidesManufactureNewLicense = async (
  id: string,
): Promise<PesticidesBothApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<PesticidesBothApplication>(
    `${API_URL}/state/manufacturing/both/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const updateFormulationsNewLicense = async (
  pesticidesManufactureDetails: PesticidesFormulationsApplication,
): Promise<PesticidesFormulationsApplication> => {
  const params = new URLSearchParams();
  if (pesticidesManufactureDetails.id) {
    params.append('id', pesticidesManufactureDetails.id);
  }
  const response = await axiosInstance.put<PesticidesFormulationsApplication>(
    `${API_URL}/state/manufacturing/formulations/${pesticidesManufactureDetails.id}`,
    pesticidesManufactureDetails,
    { params },
  );
  return response.data;
};

const getFormulationsNewLicense = async (
  id: string,
): Promise<PesticidesFormulationsApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<PesticidesFormulationsApplication>(
    `${API_URL}/state/manufacturing/formulations/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const updateTechnicalNewLicense = async (
  pesticidesManufactureDetails: PesticidesTechnicalApplication,
): Promise<PesticidesTechnicalApplication> => {
  const params = new URLSearchParams();
  if (pesticidesManufactureDetails.id) {
    params.append('id', pesticidesManufactureDetails.id);
  }
  const response = await axiosInstance.put<PesticidesTechnicalApplication>(
    `${API_URL}/state/manufacturing/technicals/${pesticidesManufactureDetails.id}`,
    pesticidesManufactureDetails,
    { params },
  );
  return response.data;
};

const getTechnicalNewLicense = async (id: string): Promise<PesticidesTechnicalApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<PesticidesTechnicalApplication>(
    `${API_URL}/state/manufacturing/technicals/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const updateApPesticideMarketingOwnProductsApplication = async (
  pesticidesManufactureDetails: ApPesticideMarketingOwnProductsApplication,
): Promise<ApPesticideMarketingOwnProductsApplication> => {
  const params = new URLSearchParams();
  if (pesticidesManufactureDetails.id) {
    params.append('id', pesticidesManufactureDetails.id);
  }
  const response = await axiosInstance.put<ApPesticideMarketingOwnProductsApplication>(
    `${API_URL}/state/marketing/own-products-AP/${pesticidesManufactureDetails.id}`,
    pesticidesManufactureDetails,
    { params },
  );
  return response.data;
};

const getApPesticideMarketingOwnProductsApplication = async (
  id: string,
): Promise<ApPesticideMarketingOwnProductsApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<ApPesticideMarketingOwnProductsApplication>(
    `${API_URL}/state/marketing/own-products-AP/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const updateNonApPesticidesMarketingOwnProductsApplication = async (
  pesticidesManufactureDetails: NonApPesticidesMarketingOwnProductsApplication,
): Promise<NonApPesticidesMarketingOwnProductsApplication> => {
  const params = new URLSearchParams();
  if (pesticidesManufactureDetails.id) {
    params.append('id', pesticidesManufactureDetails.id);
  }
  const response = await axiosInstance.put<NonApPesticidesMarketingOwnProductsApplication>(
    `${API_URL}/state/marketing/own-products-non-AP/${pesticidesManufactureDetails.id}`,
    pesticidesManufactureDetails,
    { params },
  );
  console.log('reponse from api: ', response.data);
  return response.data;
};

const getNonApPesticidesMarketingOwnProductsApplication = async (
  id: string,
): Promise<NonApPesticidesMarketingOwnProductsApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<NonApPesticidesMarketingOwnProductsApplication>(
    `${API_URL}/state/marketing/own-products-non-AP/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const updateCoMarketingApApplication = async (
  pesticidesManufactureDetails: PesticideCoMarketingApplication,
): Promise<PesticideCoMarketingApplication> => {
  const params = new URLSearchParams();
  if (pesticidesManufactureDetails.id) {
    params.append('id', pesticidesManufactureDetails.id);
  }
  const response = await axiosInstance.put<PesticideCoMarketingApplication>(
    `${API_URL}/state/marketing/both/${pesticidesManufactureDetails.id}`,
    pesticidesManufactureDetails,
    { params },
  );
  return response.data;
};

const getCoMarketingApApplication = async (
  id: string,
): Promise<PesticideCoMarketingApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<PesticideCoMarketingApplication>(
    `${API_URL}/state/marketing/both/${id}`,
    {
      params,
    },
  );
  return response.data;
};

// NOC-formB Manufacturing
const updateNocFormB = async (
  pesticidesManufactureDetails: PesticidesNocFormBApplication,
): Promise<PesticidesNocFormBApplication> => {
  const params = new URLSearchParams();
  if (pesticidesManufactureDetails.id) {
    params.append('id', pesticidesManufactureDetails.id);
  }
  const response = await axiosInstance.put<PesticidesNocFormBApplication>(
    `${API_URL}/state/manufacturing/nocFormB/${pesticidesManufactureDetails.id}`,
    pesticidesManufactureDetails,
    { params },
  );
  return response.data;
};

const getNocFormB = async (id: string): Promise<PesticidesNocFormBApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<PesticidesNocFormBApplication>(
    `${API_URL}/state/manufacturing/nocFormB/${id}`,
    {
      params,
    },
  );
  return response.data;
};

//Leave License in manufacturing

const updateLeaveLicense = async (
  pesticidesManufactureDetails: PesticidesLeaveLicenseApplcation,
): Promise<PesticidesLeaveLicenseApplcation> => {
  const params = new URLSearchParams();
  if (pesticidesManufactureDetails.id) {
    params.append('id', pesticidesManufactureDetails.id);
  }
  const response = await axiosInstance.put<PesticidesLeaveLicenseApplcation>(
    `${API_URL}/state/manufacturing/leaveLicense/${pesticidesManufactureDetails.id}`,
    pesticidesManufactureDetails,
    { params },
  );
  return response.data;
};

const getLeaveLicense = async (id: string): Promise<PesticidesLeaveLicenseApplcation> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<PesticidesLeaveLicenseApplcation>(
    `${API_URL}/state/manufacturing/leaveLicense/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const updateOwnMarketingOtherApplication = async (
  pesticidesManufactureDetails: PesticideMarketingByOthersApplication,
): Promise<PesticideMarketingByOthersApplication> => {
  const params = new URLSearchParams();
  if (pesticidesManufactureDetails.id) {
    params.append('id', pesticidesManufactureDetails.id);
  }
  const response = await axiosInstance.put<PesticideMarketingByOthersApplication>(
    `${API_URL}/state/marketing/own-products-marketing-by-others/${pesticidesManufactureDetails.id}`,
    pesticidesManufactureDetails,
    { params },
  );
  return response.data;
};

const getOwnMarketingbyOtherApplication = async (
  id: string,
): Promise<PesticideMarketingByOthersApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<PesticideMarketingByOthersApplication>(
    `${API_URL}/state/marketing/own-products-marketing-by-others/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const getOwnMarketingOtherApplication = async (
  id: string,
): Promise<PesticideMarketingByOthersApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<PesticideMarketingByOthersApplication>(
    `${API_URL}/state/marketing/own-products-non-AP/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const updatePCOApplication = async (
  pesticidesManufactureDetails: PesticidesFumigationApplication,
): Promise<PesticidesFumigationApplication> => {
  const params = new URLSearchParams();
  if (pesticidesManufactureDetails.id) {
    params.append('id', pesticidesManufactureDetails.id);
  }
  const response = await axiosInstance.put<PesticidesFumigationApplication>(
    `${API_URL}/state/pco/${pesticidesManufactureDetails.id}`,
    pesticidesManufactureDetails,
    { params },
  );
  return response.data;
};

const getPCOApplication = async (id: string): Promise<PesticidesFumigationApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<PesticidesFumigationApplication>(
    `${API_URL}/state/pco/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const gethouseholdLicense = async (id: string): Promise<NonFumigationApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<NonFumigationApplication>(
    `${API_URL}/district/nonFumigation/${id}`,
    {
      params,
    },
  );
  // console.log('getHouseholdLicense', response.data);
  return response.data;
};

const updateBIOPesticidesApplication = async (
  PesticidesBioPesticidesDetails: BioPesticidesApplication,
): Promise<BioPesticidesApplication> => {
  const params = new URLSearchParams();
  if (PesticidesBioPesticidesDetails.id) {
    params.append('id', PesticidesBioPesticidesDetails.id);
  }
  const response = await axiosInstance.put<BioPesticidesApplication>(
    `${API_URL}/state/bioPesticides/${PesticidesBioPesticidesDetails.id}`,
    PesticidesBioPesticidesDetails,
    { params },
  );
  return response.data;
};

const getBIOPesticidesApplication = async (id: string): Promise<BioPesticidesApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<BioPesticidesApplication>(
    `${API_URL}/state/bioPesticides/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const updateHouseholdlLicense = async (
  pesticidesHousholdDetails: NonFumigationApplication,
): Promise<NonFumigationApplication> => {
  // console.log('pesticidesHousholdDetails', pesticidesHousholdDetails);
  const params = new URLSearchParams();
  if (pesticidesHousholdDetails.id) {
    params.append('id', pesticidesHousholdDetails.id);
  }
  const response = await axiosInstance.put<NonFumigationApplication>(
    `${API_URL}/district/nonFumigation/${pesticidesHousholdDetails.id}`,
    pesticidesHousholdDetails,
    { params },
  );
  // console.log('updateHouseholdlLicense', response.data);
  return response.data;
};

const updatePesticideManufacturingAmendment = async (
  applicationData: PesticidesManufacturingApplication,
  License: Form,
): Promise<PesticidesManufacturingApplication> => {
  const params = new URLSearchParams();
  if (applicationData.id && License.subCategory) {
    params.append('id', applicationData.id);
    params.append('subCategory', License.subCategory);
  }
  try {
    const response = await axiosInstance.put<PesticidesManufacturingApplication>(
      `${BASE_URL}/pesticides/amendment/manufacturing/${applicationData.id}`,
      applicationData,
      { params },
    );
    return response.data;
  } catch (error) {
    // You might want to add more specific error handling here
    console.error('Error updating pesticide manufacturing amendment:', error);
    throw error;
  }
};
const updateBIOPesticideAmendement = async (
  applicationData: BioPesticidesApplication,
  License: Form,
): Promise<BioPesticidesApplication> => {
  const params = new URLSearchParams();
  if (applicationData.id && License.subCategory) {
    params.append('id', applicationData.id);
    params.append('subCategory', License.subCategory);
  }
  try {
    const response = await axiosInstance.put<BioPesticidesApplication>(
      `${BASE_URL}/pesticides/amendment/bioPesticides/${applicationData.id}`,
      applicationData,
      { params },
    );
    return response.data;
  } catch (error) {
    console.error('Error updating pesticide manufacturing amendment:', error);
    throw error;
  }
};
// File upload
const fileUpload = async (id: string, documents: Upload): Promise<DocumentUpload> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.put<DocumentUpload>(
    `${BASE_URL}/documents/${id}`,
    documents,
    {
      params,
    },
  );
  return response.data;
};

const deleteUploadFile = async (
  url: string,
  applicationId: string,
  applicationData?: ApplicationType,
) => {
  const params = new URLSearchParams();
  params.append('id', url);

  const requestBody = {
    applicationId,
    applicationData,
    isStaff: false
  };

  const response = await axiosInstance.delete(`${BASE_URL}/documents/${url}`, {
    data: requestBody,
    params,
  });

  return response.data;
};

const updateMarketigAmendment = async (
  pesticideMarketingAmendment: PesticidesMarketingApplication,
  License: Form,
): Promise<PesticidesMarketingApplication> => {
  const params = new URLSearchParams();
  if (pesticideMarketingAmendment.id) {
    params.append('id', pesticideMarketingAmendment.id);
    if (License?.subCategory) {
      params.append('subCategory', License.subCategory);
    }
  }
  const response = await axiosInstance.put<PesticidesMarketingApplication>(
    `${API_URL}/amendment/marketing/${pesticideMarketingAmendment.id}`,
    pesticideMarketingAmendment,
    { params },
  );
  console.log('response', response.data);
  return response.data;
};

const getInsecticideLicense = async (id: string): Promise<InsecticideApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<InsecticideApplication>(
    `${API_URL}/district/insecticide/${id}`,
    {
      params,
    },
  );
  // console.log('getInsecticideLicenseData: ', response);
  return response.data;
};

const updateInsecticideLicense = async (
  pesticidesInsecticideDetails: InsecticideApplication,
): Promise<InsecticideApplication> => {
  const params = new URLSearchParams();
  if (pesticidesInsecticideDetails.id) {
    params.append('id', pesticidesInsecticideDetails.id);
  }
  const response = await axiosInstance.put<InsecticideApplication>(
    `${API_URL}/district/insecticide/${pesticidesInsecticideDetails.id}`,
    pesticidesInsecticideDetails,
    { params },
  );
  // console.log('updateInsecticideLicense', response.data);
  return response.data;
};
const updateInsecticideAmendments = async (
  InsecticideAmendment: InsecticideApplication,
  License: Form,
): Promise<InsecticideApplication> => {
  const params = new URLSearchParams();
  if (InsecticideAmendment.id) {
    params.append('id', InsecticideAmendment.id);
    // if (License?.subCategory) {
    //   params.append('subCategory', License.subCategory);
    // }
  }
  // console.log('InsecticideAmendment', InsecticideAmendment);
  const response = await axiosInstance.put<InsecticideApplication>(
    `${API_URL}/amendment/retail/${InsecticideAmendment.id}`,
    InsecticideAmendment,
    { params },
  );
  console.log('updateInsecticideAmendmentsresponse', response.data);
  return response.data;
};

const updatePesticideRenwal = async (
  RenewalData: PesticidesApplication,
): Promise<PesticidesApplication> => {
  const params = new URLSearchParams();
  if (RenewalData.id) {
    params.append('id', RenewalData.id);
  }
  // console.log('InsecticideAmendment', InsecticideAmendment);
  const response = await axiosInstance.put<PesticidesApplication>(
    `${BASE_URL}/renewal/pesticides/${RenewalData.id}`,
    RenewalData,
    { params },
  );
  console.log('response', response.data);
  return response.data;
};

const getPesticideRenewal = async (id: string): Promise<PesticidesApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<PesticidesApplication>(
    `${BASE_URL}/renewal/pesticides/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const createPesticideRenewal = async (
  RenewalData: ApplicationFormSearchParams,
): Promise<ApplicationType> => {
  const response = await axiosInstance.post<ApplicationType>(`${BASE_URL}/amendment`, RenewalData);
  return response.data;
};

const createFertilizersRenewal = async (
  RenewalData: ApplicationFormSearchParams,
): Promise<ApplicationType> => {
  const response = await axiosInstance.post<ApplicationType>(`${BASE_URL}/amendment`, RenewalData);
  return response.data;
};




const updatePCOAmendments = async (
  pesticidePCOAmendment: PesticidesFumigationApplication,
  License: Form,
): Promise<PesticidesFumigationApplication> => {
  const params = new URLSearchParams();
  if (pesticidePCOAmendment.id) {
    params.append('id', pesticidePCOAmendment.id);
  }
  console.log('data',pesticidePCOAmendment)
  const response = await axiosInstance.put<PesticidesFumigationApplication>(
    `${API_URL}/amendment/pco/${pesticidePCOAmendment.id}`,
    pesticidePCOAmendment,
    { params },

  );
  console.log('response', response.data);
  return response.data;
};




const updateNonFumigationAmendments = async (
  pesticidePCOAmendment: NonFumigationApplication,
  License: Form,
): Promise<NonFumigationApplication> => {
  const params = new URLSearchParams();
  if (pesticidePCOAmendment.id) {
    params.append('id', pesticidePCOAmendment.id);
  }
  console.log('data',pesticidePCOAmendment)
  const response = await axiosInstance.put<NonFumigationApplication>(
    `${API_URL}/district/nonFumigation/${pesticidePCOAmendment.id}`,
    pesticidePCOAmendment,
    { params },

  );
  console.log('response', response.data);
  return response.data;
};

