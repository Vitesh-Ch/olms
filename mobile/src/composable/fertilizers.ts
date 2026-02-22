import { FertilizerManufacturingA2LicenseApplication } from '../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { FertilizersManufacturingFLicenseApplication } from '../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { FertilizersWholesaleApplication } from '../../shared/interfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { FertilizerRetailApplication } from '../../shared/interfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import axiosInstance from '../shared/utilities/axios-interceptor';
import { BASE_URL } from '@env';
import { ManufacturingA2LicenseRenewalApplication } from '../../shared/interfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import { FertilizerManufacturingFLicenseRenewalApplication } from '../../shared/interfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';
import { FertilizersRetailRenewalApplication } from '../../shared/interfaces/fertilizers/renewal/fertilizersRetailRenewal.interface';

import { FertilizerApplicationDataType } from '../../shared/interfaces/seeds/seedsTypes';

import { Form } from '../../shared/interfaces/license/myLicense.interface';
import { LegacyFertilizerDetails } from '../../shared/interfaces/legacy/legacy.interface';
import { ApplicationFormSearchParams } from '../../shared/interfaces/additionalInterfaces/ApplicationFormSearchParams.interface';
import { AllFertilizersCategories, FertilizersSubcategory } from '../../shared/interfaces/fertilizers/products/fertilizersProducts.interface';

const API_URL = `${BASE_URL}/fertilizers`;
export function useFertilizers() {
  return {
    updatePesticideManufacturingFLicense,
    getPesticideManufacturingFLicense,
    updateFertilizerManufacturingA2License,
    getFertilizerManufacturingA2License,
    updateFertilizerWholesaleLicense,
    getFertilizerWholesaleLicense,
    getRetailLicense,
    updateRetailLicense,
    updateFertilizerManufacturingA2Renewal,
    getFertilizerManufacturingA2Renewal,
    getFLicenseRenewal,
    updateFLicenseRenewal,
    getRetailLicenseRenewal,
    updateRetailLicenseRenewal,
    updateWholesaleLicenseRenewal,
    getWholesaaleLicenseRenewal,
    updateLegacyFertilizers,
    updateAmandmentWholesale,
    getWholesaleAmandment,
    updateA2Amendment,
    getA2Amendment,
    getFertilizersFlicenseApplication,
    getFertilizersA2licenseApplication,
    updateManufacturingAmendment,
    getAllLegacyDataForApplicant,
    getLegacyFertilizerById,
    getAllSearchLicenses
    , findAllFertilizersCategories
    , getFertilizersDraftLicenses
    , getGradesBySubCategoryId
  };
}

const updatePesticideManufacturingFLicense = async (
  FertizersManufacturingDetails: FertilizersManufacturingFLicenseApplication,
): Promise<FertilizersManufacturingFLicenseApplication> => {
  const params = new URLSearchParams();
  if (FertizersManufacturingDetails.id) {
    params.append('id', FertizersManufacturingDetails.id);
  }
  const response = await axiosInstance.put<FertilizersManufacturingFLicenseApplication>(
    `${API_URL}/manufacturing/fLicense/${FertizersManufacturingDetails.id}`,
    FertizersManufacturingDetails,
    { params },
  );
  return response.data;
};

const getPesticideManufacturingFLicense = async (
  id: string,
): Promise<FertilizersManufacturingFLicenseApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<FertilizersManufacturingFLicenseApplication>(
    `${API_URL}/manufacturing/fLicense/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const updateFertilizerManufacturingA2License = async (
  fertilizerssManufacturingA2Details: FertilizerManufacturingA2LicenseApplication,
): Promise<FertilizerManufacturingA2LicenseApplication> => {
  const params = new URLSearchParams();
  if (fertilizerssManufacturingA2Details.id) {
    params.append('id', fertilizerssManufacturingA2Details.id);
  }
  const response = await axiosInstance.put<FertilizerManufacturingA2LicenseApplication>(
    `${API_URL}/manufacturing/a2License/${fertilizerssManufacturingA2Details.id}`,
    fertilizerssManufacturingA2Details,
    { params },
  );
  return response.data;
};

const getFertilizerManufacturingA2License = async (
  id: string,
): Promise<FertilizerManufacturingA2LicenseApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<FertilizerManufacturingA2LicenseApplication>(
    `${API_URL}/manufacturing/a2License/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const updateFertilizerWholesaleLicense = async (
  fertilizersWholesaleDetails: FertilizersWholesaleApplication,
): Promise<FertilizersWholesaleApplication> => {
  const params = new URLSearchParams();
  if (fertilizersWholesaleDetails.id) {
    params.append('id', fertilizersWholesaleDetails.id);
  }
  const response = await axiosInstance.put<FertilizersWholesaleApplication>(
    `${API_URL}/wholesale/${fertilizersWholesaleDetails.id}`,
    fertilizersWholesaleDetails,
    { params },
  );
  return response.data;
};

const getFertilizerWholesaleLicense = async (
  id: string,
): Promise<FertilizersWholesaleApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<FertilizersWholesaleApplication>(
    `${API_URL}/wholesale/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const getRetailLicense = async (id: string): Promise<FertilizerRetailApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<FertilizerRetailApplication>(`${API_URL}/retail/${id}`, {
    params,
  });
  return response.data;
};

const updateRetailLicense = async (
  fertilizersRetailDetails: FertilizerRetailApplication,
): Promise<FertilizerRetailApplication> => {
  const params = new URLSearchParams();
  if (fertilizersRetailDetails.id) {
    params.append('id', fertilizersRetailDetails.id);
  }
  const response = await axiosInstance.put<FertilizerRetailApplication>(
    `${API_URL}/retail/${fertilizersRetailDetails.id}`,
    fertilizersRetailDetails,
    { params },
  );
  return response.data;
};

const updateFertilizerManufacturingA2Renewal = async (
  fertilizerssManufacturingA2Details: FertilizerManufacturingA2LicenseApplication,
): Promise<FertilizerManufacturingA2LicenseApplication> => {
  const params = new URLSearchParams();
  if (fertilizerssManufacturingA2Details.id) {
    params.append('id', fertilizerssManufacturingA2Details.id);
  }
  const response = await axiosInstance.put<FertilizerManufacturingA2LicenseApplication>(
    `${BASE_URL}/renewal/fertilizers/${fertilizerssManufacturingA2Details.id}`,
    fertilizerssManufacturingA2Details,
    { params },
  );
  return response.data;
};

const getFertilizerManufacturingA2Renewal = async (
  id: string,
): Promise<FertilizerManufacturingA2LicenseApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<FertilizerManufacturingA2LicenseApplication>(
    `${BASE_URL}/renewal/fertilizers/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const getFLicenseRenewal = async (
  id: string,
): Promise<FertilizersManufacturingFLicenseApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<FertilizersManufacturingFLicenseApplication>(
    `${BASE_URL}/renewal/fertilizers/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const updateFLicenseRenewal = async (
  fertilizersRetailDetails: Partial<FertilizersManufacturingFLicenseApplication>,
): Promise<FertilizersManufacturingFLicenseApplication> => {
  const params = new URLSearchParams();
  if (fertilizersRetailDetails.id) {
    params.append('id', fertilizersRetailDetails.id);
  }
  const response = await axiosInstance.put<FertilizersManufacturingFLicenseApplication>(
    `${BASE_URL}/renewal/fertilizers/${fertilizersRetailDetails.id}`,
    fertilizersRetailDetails,
    { params },
  );
  return response.data;
};
const getWholesaaleLicenseRenewal = async (
  id: string,
): Promise<FertilizersWholesaleApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<FertilizersWholesaleApplication>(
    `${BASE_URL}/renewal/fertilizers/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const updateWholesaleLicenseRenewal = async (
  fertilizersWholesaleDetails: FertilizersWholesaleApplication,
): Promise<FertilizersWholesaleApplication> => {
  const params = new URLSearchParams();
  if (fertilizersWholesaleDetails.id) {
    params.append('id', fertilizersWholesaleDetails.id);
  }
  const response = await axiosInstance.put<FertilizersWholesaleApplication>(
    `${BASE_URL}/renewal/fertilizers/${fertilizersWholesaleDetails.id}`,
    fertilizersWholesaleDetails,
    { params },
  );
  return response.data;
};

const getRetailLicenseRenewal = async (id: string): Promise<FertilizerRetailApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<FertilizerRetailApplication>(
    `${BASE_URL}/renewal/fertilizers/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const updateRetailLicenseRenewal = async (
  fertilizersRetailDetails: FertilizerRetailApplication,
): Promise<FertilizerRetailApplication> => {
  const params = new URLSearchParams();
  if (fertilizersRetailDetails.id) {
    params.append('id', fertilizersRetailDetails.id);
  }
  const response = await axiosInstance.put<FertilizerRetailApplication>(
    `${BASE_URL}/renewal/fertilizers/${fertilizersRetailDetails.id}`,
    fertilizersRetailDetails,
    { params },
  );
  return response.data;
};

const getWholesaleAmandment = async (id: string): Promise<FertilizerApplicationDataType> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<FertilizerApplicationDataType>(
    `${BASE_URL}/fertilizers/amendment/${id}`,
    {
      params,
    },
  );
  return response.data;
};
const updateAmandmentWholesale = async (
  fertilizersRetailDetails: FertilizerApplicationDataType,
): Promise<FertilizerApplicationDataType> => {
  const params = new URLSearchParams();
  if (fertilizersRetailDetails.id) {
    params.append('id', fertilizersRetailDetails.id);
  }
  const response = await axiosInstance.put<FertilizerApplicationDataType>(
    `${BASE_URL}/fertilizers/amendment/${fertilizersRetailDetails.id}`,
    fertilizersRetailDetails,
    { params },
  );
  return response.data;
};
const getA2Amendment = async (id: string): Promise<FertilizerManufacturingA2LicenseApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<FertilizerManufacturingA2LicenseApplication>(
    `${BASE_URL}/fertilizers/amendment/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const updateA2Amendment = async (
  fertilizersA2Details: FertilizerManufacturingA2LicenseApplication,
  License: Form,
) => {
  const params = new URLSearchParams();
  if (fertilizersA2Details.id) {
    params.append('id', fertilizersA2Details.id);
    if (License?.subCategory) {
      params.append('subCategory', License.subCategory);
    }
  }
  const response = await axiosInstance.put<FertilizerManufacturingA2LicenseApplication>(
    `${API_URL}/amendment/${fertilizersA2Details.id}`,
    fertilizersA2Details,
    { params },
  );
  console.log('response', response.data);
  return response.data;
};

const updateManufacturingAmendment = async (
  fertilizerMarketingAmendment: FertilizersManufacturingFLicenseApplication,
  License: Form,
) => {
  const params = new URLSearchParams();
  if (fertilizerMarketingAmendment.id) {
    params.append('id', fertilizerMarketingAmendment.id);
    if (License?.subCategory) {
      params.append('subCategory', License.subCategory);
    }
  }
  const response = await axiosInstance.put<FertilizersManufacturingFLicenseApplication>(
    `${API_URL}/amendment/${fertilizerMarketingAmendment.id}`,
    fertilizerMarketingAmendment,
    { params },
  );
  console.log('response', response.data);
  return response.data;
};

const getFertilizersFlicenseApplication = async (id: string) => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<FertilizersManufacturingFLicenseApplication>(
    `${API_URL}/manufacturing/fLicense/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const getFertilizersA2licenseApplication = async (id: string) => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<FertilizersManufacturingFLicenseApplication>(
    `${API_URL}/manufacturing/a2License/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const getAllLegacyDataForApplicant = async (number: string): Promise<LegacyFertilizerDetails[]> => {
  const params = new URLSearchParams();
  params.append('licenseNumber', number);
  const response = await axiosInstance.get<LegacyFertilizerDetails[]>(
    `${API_URL}/legacy`,
    {
      params,
    }
  );
  return response.data;
}

const updateLegacyFertilizers = async (id: string, applicantId: string, data: Partial<LegacyFertilizerDetails>) => {
  const response = await axiosInstance.put<LegacyFertilizerDetails>(
    `${API_URL}/legacy`,
    data ,
    {
      params: {
        id: id,
        applicantId: applicantId
      }
    }
  );
  return response.data;
};

export const getLegacyFertilizerById = async (
  id: string
): Promise<LegacyFertilizerDetails> => {
  if (!id) throw new Error('Missing fertilizer ID');

  const response = await axiosInstance.get<LegacyFertilizerDetails>(
    `${API_URL}/legacy/${encodeURIComponent(id)}`
  );

  return response.data;

};

export const getAllSearchLicenses = async (licenseNumber: string) => {
  if (!licenseNumber) return;

  const response = await axiosInstance.get(`${API_URL}`, {
    params: { licenseNumber }
  });

  return response.data;
}


export async function findAllFertilizersCategories(excludeImported: boolean = false): Promise<AllFertilizersCategories[]> {
  const response = await axiosInstance.get<AllFertilizersCategories[]>(`${API_URL}/products`, {
    params: {
      // Ensure server receives a string 'true'/'false' via query string
      excludeImported: excludeImported,
    },
  });
  return response.data;
}

export async function getFertilizersDraftLicenses(
  searchParams: ApplicationFormSearchParams,
): Promise<ApplicationFormSearchParams[]> {
  const result = await axiosInstance.post<ApplicationFormSearchParams[]>(
    `${BASE_URL}/license`,
    searchParams
  );
  return result.data;
}

export async function getGradesBySubCategoryId(subCategoryId: string , signal?: AbortSignal) :Promise<Array<{id:string , label:string}>>{
  const res = await axiosInstance.get<Array<{id:string , label:string}>>(`${API_URL}/products/${subCategoryId}` ,{signal})
  return res.data;
}

export async function findAllOtherSubcategories(): Promise<FertilizersSubcategory[]> {
  const response = await axiosInstance.get<FertilizersSubcategory[]>(
    `${API_URL}/products/other-subcategories`
  );
  return response.data;
}

