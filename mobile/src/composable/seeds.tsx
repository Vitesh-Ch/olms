import { SeedsDistrictApplication } from '../../shared/interfaces/seeds/district/seedsDistrictApplication.interface';
import { ApplicationFormSearchParams } from '../../shared/interfaces/additionalInterfaces/ApplicationFormSearchParams.interface';
import { SeedsStateNotifiedApplication } from '../../shared/interfaces/seeds/state/seedsStateNotifiedApplication.interface';
import { SeedsStateNonNotifiedApplication } from '../../shared/interfaces/seeds/state/seedsStateNonNotifiedApplication';
import { BASE_URL } from '@env';
import axiosInstance from '../shared/utilities/axios-interceptor';
import { SeedsStateBothApplication } from '../../shared/interfaces/seeds/state/both/seedsStateBothApplication.interface';
import { DocumentUpload, Upload } from '../../shared/interfaces/document/document.interface';
import { SubCategory } from '../../shared/utilities/enum/type';
import {
  ApplicationType,
  RenewalApplicationType,
  SeedsApplicationType,
  SeedsStateApplicationType,
} from '../../shared/interfaces/seeds/seedsTypes';
import { SeedsRenewalApplication, SeedsRenewalFormData } from '../../shared/interfaces/seeds/renewal/renewalAmendment';
import { FertilizersManufacturingFLicenseApplication } from '../../shared/interfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';
import { PesticidesReportApplication } from '../../shared/interfaces/pesticides/reports/pesticidesReportApplication.interface';
// import { Form } from '../../shared/interfaces/license/myLicense.interface';

const API_URL = `${BASE_URL}/seeds/application`;
const AMENDMENT_URL = `${BASE_URL}/seeds/amendment`;
const FILE_URL = `${BASE_URL}`;
const RENEWAL_URL = `${BASE_URL}/renewal`

export function useSeeds() {
  return {
    createLicense,
    getDistrictSeedLicense,
    updateDistrictSeedLicense,
    getStateNotifiedSeedLicense,
    updateStateNotifiedSeedLicense,
    getStateNonNotifiedSeedLicense,
    updateStateNonNotifiedSeedLicense,
    fileUpload,
    getBothSeedLicense,
    updateStateBothSeedLicense,
    deleteUploadFile,

    createAmendment,
    createRenewal,
    updateSeedsRenewalData,
    getSeedsRenewalData,
    updateDistrictSeedAmendment,
    updateStateSeedAmendment,
    createFertilizersRenewal,
    createAmendmentForLegacy,
    findApplicationFormById,
  };
}

const createLicense = async (
  applicantData: ApplicationFormSearchParams,
): Promise<SeedsDistrictApplication> => {
  const response = await axiosInstance.post<SeedsDistrictApplication>(
    `${FILE_URL}/application`,
    applicantData,
  );
  return response.data;
};

const getDistrictSeedLicense = async (id: string): Promise<SeedsDistrictApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<SeedsDistrictApplication>(`${API_URL}/district/${id}`, {
    params,
  });
  return response.data;
};

const updateDistrictSeedLicense = async (
  seedsDistrictApplicationData: SeedsDistrictApplication,
): Promise<SeedsDistrictApplication> => {
  const params = new URLSearchParams();
  if (seedsDistrictApplicationData.id) {
    params.append('id', seedsDistrictApplicationData.id);
  }
  const response = await axiosInstance.put<SeedsDistrictApplication>(
    `${API_URL}/district/${seedsDistrictApplicationData.id}`,
    seedsDistrictApplicationData,
    { params },
  );
  return response.data;
};

const getStateNotifiedSeedLicense = async (id: string): Promise<SeedsStateNotifiedApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  params.append('subCategory', SubCategory.NOTIFIED);
  const response = await axiosInstance.get<SeedsStateNotifiedApplication>(
    `${API_URL}/state/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const updateStateNotifiedSeedLicense = async (
  seedsStateNotifiedApplicationData: SeedsStateNotifiedApplication,
): Promise<SeedsStateNotifiedApplication> => {
  const params = new URLSearchParams();
  if (seedsStateNotifiedApplicationData.id) {
    params.append('id', seedsStateNotifiedApplicationData.id);
  }
  params.append('subCategory', SubCategory.NOTIFIED);
  const response = await axiosInstance.put<SeedsStateNotifiedApplication>(
    `${API_URL}/state/${seedsStateNotifiedApplicationData.id}`,
    seedsStateNotifiedApplicationData,
    { params },
  );
  return response.data;
};

const getStateNonNotifiedSeedLicense = async (
  id: string,
): Promise<SeedsStateNonNotifiedApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  params.append('subCategory', SubCategory.NON_NOTIFIED);
  const response = await axiosInstance.get<SeedsStateNonNotifiedApplication>(
    `${API_URL}/state/${id}`,
    {
      params,
    },
  );
  return response.data;
};

const updateStateNonNotifiedSeedLicense = async (
  seedsStateNonNotifiedApplicationData: SeedsStateNonNotifiedApplication,
): Promise<SeedsStateNonNotifiedApplication> => {
  const params = new URLSearchParams();
  if (seedsStateNonNotifiedApplicationData.id) {
    params.append('id', seedsStateNonNotifiedApplicationData.id);
  }
  params.append('subCategory', SubCategory.NON_NOTIFIED);
  const response = await axiosInstance.put<SeedsStateNonNotifiedApplication>(
    `${API_URL}/state/${seedsStateNonNotifiedApplicationData.id}`,
    seedsStateNonNotifiedApplicationData,
    { params },
  );
  return response.data;
};

const getBothSeedLicense = async (id: string): Promise<SeedsStateBothApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  params.append('subCategory', SubCategory.BOTH);
  const response = await axiosInstance.get<SeedsStateBothApplication>(`${API_URL}/state/${id}`, {
    params,
  });
  return response.data;
};

const updateStateBothSeedLicense = async (
  seedsStateBothApplication: SeedsStateBothApplication,
): Promise<SeedsStateBothApplication> => {
  const params = new URLSearchParams();
  if (seedsStateBothApplication.id) {
    params.append('id', seedsStateBothApplication.id);
  }
  params.append('subCategory', SubCategory.BOTH);
  const response = await axiosInstance.put<SeedsStateBothApplication>(
    `${API_URL}/state/${seedsStateBothApplication.id}`,
    seedsStateBothApplication,
    { params },
  );
  return response.data;
};

const fileUpload = async (id: string, documents: Upload): Promise<DocumentUpload> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.put<DocumentUpload>(
    `${FILE_URL}/documents/${id}`,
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
  applicationData?: ApplicationType | FertilizersManufacturingFLicenseApplication | PesticidesReportApplication,
) => {
  const params = new URLSearchParams();
  params.append('id', url);

  const requestBody = {
    applicationId,
    applicationData,
    isStaff: false
  };

  const response = await axiosInstance.delete(`${FILE_URL}/documents/${url}`, {
    data: requestBody,
    params,
  });

  return response.data;
};

// baseurl/documents/url/?{id}

const createAmendment = async (
  applicantData: ApplicationFormSearchParams,
): Promise<ApplicationType> => {
  const response = await axiosInstance.post<ApplicationType>(
    `${FILE_URL}/amendment`,
    applicantData,
  );
  return response.data;

};

const createAmendmentForLegacy = async (
  applicantData: ApplicationFormSearchParams,
): Promise<ApplicationType> => {
  const response = await axiosInstance.post<ApplicationType>(
    `${FILE_URL}/amendmentForLegacy`,
    applicantData,
  );
  return response.data;
}

const createRenewal = async (applicantData: ApplicationFormSearchParams,): Promise<ApplicationType> => {
  const response = await axiosInstance.post<ApplicationType>(
    `${RENEWAL_URL}`,
    applicantData,
  );
  return response.data;
}

const getSeedsRenewalData = async (id: string): Promise<SeedsApplicationType> => {
  const params = new URLSearchParams();
  params.append("id", id);

  const response = await axiosInstance.get<SeedsApplicationType>(
    `${RENEWAL_URL}/seeds/${id}`,
    { params }
  )
  return response.data;



}

const updateSeedsRenewalData = async (formData: SeedsApplicationType): Promise<SeedsApplicationType> => {
  const params = new URLSearchParams();
  const id = formData.id;

  if (id) {
    params.append("id", id)
  }

  const response = await axiosInstance.put<SeedsApplicationType>(
    `${RENEWAL_URL}/seeds/${id}`,
    formData,
    { params }
  )

  return response.data;
}

const updateDistrictSeedAmendment = async (
  seedsDistrictAmendment: SeedsDistrictApplication,
): Promise<SeedsDistrictApplication> => {
  const params = new URLSearchParams();
  if (seedsDistrictAmendment.id) {
    params.append('id', seedsDistrictAmendment.id);
  }
  const response = await axiosInstance.put<SeedsDistrictApplication>(
    `${AMENDMENT_URL}/district/${seedsDistrictAmendment.id}`,
    seedsDistrictAmendment,
    { params },
  );
  return response.data;
};

const updateStateSeedAmendment = async (
  seedsStateNotifiedApplicationData: SeedsStateApplicationType,
  category: SubCategory,
): Promise<SeedsStateApplicationType> => {
  const params = new URLSearchParams();
  if (seedsStateNotifiedApplicationData.id) {
    params.append('id', seedsStateNotifiedApplicationData.id);
  }
  params.append('subCategory', category);
  const response = await axiosInstance.put<SeedsStateApplicationType>(
    `${AMENDMENT_URL}/state/${seedsStateNotifiedApplicationData.id}`,
    seedsStateNotifiedApplicationData,
    { params },
  );
  return response.data;
};

// const updateStateNonNotifiedSeedAmendment = async (
//   seedsStateNonNotifiedApplicationData: SeedsStateNonNotifiedApplication,
// ): Promise<SeedsStateNonNotifiedApplication> => {
//   const params = new URLSearchParams();
//   if (seedsStateNonNotifiedApplicationData.id) {
//     params.append('id', seedsStateNonNotifiedApplicationData.id);
//   }
//   params.append('subCategory', SubCategory.NON_NOTIFIED);
//   const response = await axiosInstance.put<SeedsStateNonNotifiedApplication>(
//     `${AMENDMENT_URL}/state/${seedsStateNonNotifiedApplicationData.id}`,
//     seedsStateNonNotifiedApplicationData,
//     { params },
//   );
//   return response.data;
// };

// const updateStateBothSeedAmendment = async (
//   seedsStateBothApplication: SeedsStateBothApplication,
// ): Promise<SeedsStateBothApplication> => {
//   const params = new URLSearchParams();
//   if (seedsStateBothApplication.id) {
//     params.append('id', seedsStateBothApplication.id);
//   }
//   params.append('subCategory', SubCategory.BOTH);
//   const response = await axiosInstance.put<SeedsStateBothApplication>(
//     `${AMENDMENT_URL}/state/${seedsStateBothApplication.id}`,
//     seedsStateBothApplication,
//     { params },
//   );
//   return response.data;
// };


const createFertilizersRenewal = async (
  RenewalData: ApplicationFormSearchParams,
): Promise<ApplicationType> => {
  const response = await axiosInstance.post<ApplicationType>(`${BASE_URL}/amendment`, RenewalData);
  return response.data;
};


const findApplicationFormById = async (id: string): Promise<string | undefined> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get(`${BASE_URL}/applicationForm${id}`, {
    params
  }
  );
  return response.data;
};