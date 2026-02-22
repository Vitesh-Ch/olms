import { Person } from '../../shared/interfaces/person/person.interface';
import { BASE_URL } from '@env';
import axiosInstance from '../shared/utilities/axios-interceptor';
import { DeclarationDetails } from '../../shared/interfaces/pesticides/manufacturing/declarationDetails.interface';
import {
  FormPdfWithData,
  PesticidesFormPdfWithData,
} from '../../shared/interfaces/additionalInterfaces/formPdfWithData.interface';
import { PesticidesFormulationsFormData } from '../../shared/interfaces/pesticides/manufacturing/pesticidesFormulationsFormData.interface';
import { PesticidesTechnicalFormData } from '../../shared/interfaces/pesticides/manufacturing/pesticidesTechnicalFormData.interface';
import { BioPesticidesFormData } from '../../shared/interfaces/pesticides/bioPesticides/bioPesticidesFormData.interface';
import { DetailsOfChemist, PersonResponsibleDetails } from '../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { NonFumigationFormData } from '../../shared/interfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import { SubCategory, Type } from '../../shared/utilities/enum/type';
import { SeedsFormDataType } from '../../shared/interfaces/seeds/seedsTypes';
import { SeedsReportsData } from '../../shared/interfaces/seeds/reports/SeedsReportsData';
import base64 from 'react-native-base64';
import { Buffer } from 'buffer';
import { PesticidesReportsData } from '../../shared/interfaces/pesticides/reports/pesticidesReportApplication.interface';
import { Address } from '../../shared/interfaces/address/address.interface';
import { Level } from '../../shared/utilities/enum/level';
// import { PersonResponsibleDetails, DetailsOfChemist } from '../../shared/interfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';

const API_URL = `${BASE_URL}/pdf-forms`;

export function usePreview() {
  return {
    previewDataMarketingAmendments,
    seedsPdfPreview,
    responsiblePersonPreview,
    pesticidesManufacturePreview,
    pesticidesManufactureFormulations,
    pesticidesManufactureTechnical,
    pesticidesManufactureDeclaration,
    getPDF,
    FormTwoFormulations,
    FormTwoTechnical,
    FormTwoBoth,
    ownPDf,
    fetchDocument,
    seedsFormCPreview,
    bioPesticidesMicrobialPreview,
    bioPesticidesBotanicalPreview,
    bioPesticidesBaculovirusesPreview,
    bioPesticidesGenerateFinalPreview,
    pesticidesManufactureFormulationsSnapshot,
    pcoGenerateFinalPreview,
    PCOSnapshot,
    householdDeclarationPreview,
    requestLetter,
    affidavit,
    copyOfResolution,
    addresses,
    resolution,
    nonConviction,
    seedsReportYearlyPdfPreview,
    pesticidesRetailPreview,
    seedsReportMonthlyPdfPreview,
    seedsReportMarketPlanPdfPreview,
    // FertilizersResponsiblePreview,
    FertilizersResponsiblePersonPreview,
    FertilizersChemistPreview,
    UploadDocumentPreview,
    pesticidesRenewalPreview,
    renewalPdfPreview,
    fertilizersA2FormA1Preview,
    fertilizersFFormDPreview
  };
}

const seedsPdfPreview = async (id: string, path: string) => {
  try {
    const params = new URLSearchParams();
    params.append('id', id);
    const url = `${API_URL}/seed/form-A/${path}/${id}`;
    const response = await axiosInstance.get(url, { params });
    return response;
  } catch (error) {
    console.error('seedsPdfPreview error:', error);
    throw error;
  }
};

const seedsFormCPreview = async (
  id: string, 
  type: Level, 
  applicationId: string
): Promise<Uint8Array> => {
  const params = {
    type: type,
    applicationId: applicationId,
    id: id
  };
  const response = await axiosInstance.get(`${API_URL}/seed/form-C/${id}`, {
    params,
    responseType: 'arraybuffer', // Handle binary PDF data
  });
  return new Uint8Array(response.data);
}

const responsiblePersonPreview = async (firmName: string,saleAddress: Address , person: Person): Promise<Uint8Array> => {
  const params = new URLSearchParams();
  params.append('firmName', firmName);
  params.append('saleaddress' , JSON.stringify(saleAddress))
  const response = await axiosInstance.post<Uint8Array>(`${API_URL}/responsible-person`, person, {
    params,
  });
  return response.data;
};
const pesticidesManufacturePreview = async (id: string) => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get(`${API_URL}/pesticides/form-II`, {
    params,
  });
  return response.data;
};

const pesticidesRenewalPreview = async (id: string) => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get(`${API_URL}/pesticides/form-III/disrtict/nonfumigation/${id}`, {
    params,
  });
  return response;
};
const pesticidesManufactureFormulations = async (formulations: PesticidesFormulationsFormData) => {
  const response = await axiosInstance.post(`${API_URL}/pesticides/formulations/`, formulations);
  return response.data;
};
const pesticidesManufactureTechnical = async (formulations: PesticidesTechnicalFormData) => {
  const response = await axiosInstance.post(`${API_URL}/pesticides/technicals/`, formulations);
  return response.data;
};
const pesticidesManufactureDeclaration = async (formulations: DeclarationDetails[]) => {
  const response = await axiosInstance.post(`${API_URL}/pesticides/declaration/`, formulations);
  return response.data;
};

const requestLetter = async (id: string): Promise<Uint8Array> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<Uint8Array>(
    `${API_URL}/pesticides/marketing/marketing-download-pdf/requestletter`,
    { params },
  );
  return response.data;
};
const affidavit = async (id: string): Promise<Uint8Array> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<Uint8Array>(
    `${API_URL}/pesticides/marketing/marketing-download-pdf/affidavitDocument`,
    { params },
  );
  return response.data;
};
const copyOfResolution = async (id: string): Promise<Uint8Array> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<Uint8Array>(
    `${API_URL}/pesticides/marketing/marketing-download-pdf/directorsOrPartners`,
    { params },
  );
  return response.data;
};
const addresses = async (id: string): Promise<Uint8Array> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<Uint8Array>(
    `${API_URL}/pesticides/marketing/marketing-download-pdf/officeAddress`,
    { params },
  );
  return response.data;
};
const resolution = async (id: string): Promise<Uint8Array> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<Uint8Array>(
    `${API_URL}/pesticides/marketing/marketing-download-pdf/resolution`,
    { params },
  );
  return response.data;
};
const nonConviction = async (id: string): Promise<Uint8Array> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<Uint8Array>(
    `${API_URL}/pesticides/marketing/marketing-download-pdf/nonConvictionCert`,
    { params },
  );
  return response.data;
};

const getPDF = async (url: string): Promise<{ base64: string; contentType: string }> => {
  try {
    const response = await axiosInstance.get<{ base64: string; contentType: string }>(
      `${BASE_URL}/files/${url}`,
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching PDF:', error);
    throw error;
  }
};

const FormTwoFormulations = async (id: string): Promise<FormPdfWithData> => {
  try {
    const params = new URLSearchParams();
    params.append('id', id);
    const response = await axiosInstance.get<FormPdfWithData>(
      `${API_URL}/pesticides/form-II/manufacturing/formulations/${id}`,
      { params },
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching PDF:', error);
    throw error;
  }
};

const pesticidesManufactureFormulationsSnapshot = async (id: string): Promise<Uint8Array> => {
  try {
    const params = new URLSearchParams();
    params.append('id', id);
    const response = await axiosInstance.get<Uint8Array>(
      `${API_URL}/pesticides/form-II/manufacturing/formulations/snapshot/${id}`,
      { params },
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching PDF:', error);
    throw error;
  }
};
const FormTwoTechnical = async (id: string): Promise<FormPdfWithData> => {
  try {
    const params = new URLSearchParams();
    params.append('id', id);
    const response = await axiosInstance.get<FormPdfWithData>(
      `${API_URL}/pesticides/form-II/manufacturing/technical/${id}`,
      { params },
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching PDF:', error);
    throw error;
  }
};
const FormTwoBoth = async (id: string): Promise<FormPdfWithData> => {
  try {
    const params = new URLSearchParams();
    params.append('id', id);
    const response = await axiosInstance.get<FormPdfWithData>(
      `${API_URL}/pesticides/form-II/manufacturing/both/${id}`,
      { params },
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching PDF:', error);
    throw error;
  }
};

const ownPDf = async (id: string): Promise<PesticidesFormPdfWithData> => {
  try {
    const response = await axiosInstance.get<PesticidesFormPdfWithData>(
      `${API_URL}/pesticides/marketing/own-products-in-ap/${id}`,
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching PDF:', error);
    throw error;
  }
};

const fetchDocument = async (documentType: string) => {
  try {
    const response = await axiosInstance.get(
      `${API_URL}/pesticides/marketing/marketing-download-pdf/${documentType}`,
    );
    return response.data;
  } catch (error) {
    console.error(`Error fetching ${documentType} document:`, error);
    throw error;
  }
};
const bioPesticidesMicrobialPreview = async (formulations: BioPesticidesFormData) => {
  const response = await axiosInstance.post(
    `${API_URL}/pesticides/bioPesticides/microbialBioPesticidesPreview/`,
    formulations,
  );
  return response.data;
};

const bioPesticidesBotanicalPreview = async (formulations: BioPesticidesFormData) => {
  const response = await axiosInstance.post(
    `${API_URL}/pesticides/bioPesticides/botanicalBioPesticidesPreview/`,
    formulations,
  );
  return response.data;
};

const householdDeclarationPreview = async (formulations: NonFumigationFormData) => {
  const response = await axiosInstance.post(
    `${API_URL}/pesticides/declaration/`,
    formulations,
  );
  return response.data;
};

const bioPesticidesBaculovirusesPreview = async (formulations: BioPesticidesFormData) => {
  const response = await axiosInstance.post(
    `${API_URL}/pesticides/bioPesticides/baculovirusesBioPesticidesPreview/`,
    formulations,
  );
  return response.data;
};

const bioPesticidesGenerateFinalPreview = async (id: string) => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get(
    `${API_URL}/pesticides/bioPesticides/generateFinalBioPesticidesPreview/${id}`,
    { params },
  );
  return response;
};

const pcoGenerateFinalPreview = async (id: string) => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get(`${API_URL}/pesticides/commercial-PCO/${id}`, {
    params,
  });
  // console.log(response);
  return response;
};

const PCOSnapshot = async (id: string): Promise<Uint8Array> => {
  try {
    const params = new URLSearchParams();
    params.append('id', id);
    const response = await axiosInstance.get<Uint8Array>(
      `${API_URL}/pesticides/pco/snapshot/${id}`,
      { params },
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching PDF:', error);
    throw error;
  }


};

const previewDataMarketingAmendments = async (id: string, type: SubCategory) => {
  const params = new URLSearchParams();
  params.append("id", id);
  const url = `${API_URL}/pesticides/amendments/with-in-ap/${id}`
  const response = await axiosInstance.get(url, {
    params: { type },
  });
  return response.data;
}

export const seedsReportYearlyPdfPreview = async (data: SeedsReportsData) => {
  const res = await axiosInstance.post(
    `${API_URL}/seed/reports/production`,
    data,
    { responseType: "text" }    // get raw base-64 text
  );

  let b64 = res.data as string;
  // if it comes back with extra quotes, strip them:
  if (b64.startsWith('"') && b64.endsWith('"')) {
    b64 = b64.slice(1, -1);
  }

  // now decode
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    arr[i] = bin.charCodeAt(i);
  }
  return arr;
};

const pesticidesRetailPreview = async (data: any) => {
  // const params = new URLSearchParams();
  // params.append('id', id);
  const response = await axiosInstance.post(`${API_URL}/pesticides/declaration`, data);

  let b64 = response.data as string;
  if (b64.startsWith('"') && b64.endsWith('"')) {
    b64 = b64.slice(1, -1);
  }
  // now decode
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    arr[i] = bin.charCodeAt(i);
  }
  return arr;
};

export const seedsReportMonthlyPdfPreview = async (id: string, data: SeedsReportsData) => {
  const res = await axiosInstance.post(
    `${API_URL}/seed/form-D/${id}`,
    data,
    { responseType: "text" }    // get raw base-64 text
  );

  let b64 = res.data as string;
  // if it comes back with extra quotes, strip them:
  if (b64.startsWith('"') && b64.endsWith('"')) {
    b64 = b64.slice(1, -1);
  }

  // now decode
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    arr[i] = bin.charCodeAt(i);
  }
  return arr;
};

export const seedsReportMarketPlanPdfPreview = async (data: SeedsReportsData) => {
  const res = await axiosInstance.post(
    `${API_URL}/seed/reports/marketplan`,
    data,
    { responseType: "text" }    // get raw base-64 text
  );

  let b64 = res.data as string;

  // if it comes back with extra quotes, strip them:
  if (b64.startsWith('"') && b64.endsWith('"')) {
    b64 = b64.slice(1, -1);
  }
  // now decode
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    arr[i] = bin.charCodeAt(i);
  }
  return arr;
};

const FertilizersResponsiblePersonPreview = async (
  person: PersonResponsibleDetails
): Promise<Uint8Array> => {
  const response = await axiosInstance.post(
    `${API_URL}/fertilizers/manufacturingFlicense/reponsePerson`,
    person,
    { responseType: 'arraybuffer' }
  );
  return new Uint8Array(response.data);
};

const FertilizersChemistPreview = async (
  person: DetailsOfChemist
): Promise<Uint8Array> => {
  const response = await axiosInstance.post(
    `${API_URL}/fertilizers/manufacturingFlicense/chemistDetails`,
    person,
    { responseType: 'arraybuffer' }
  );
  return new Uint8Array(response.data);
};

export const UploadDocumentPreview = async (
  url: string
): Promise<Uint8Array> => {
  // 1) Fetch JSON, not arraybuffer
  const response = await axiosInstance.get<{ base64: string }>(
    `${BASE_URL}/files/${url}`
  );

  // 2) Extract the Base64 string
  const base64str = response.data.base64;
  // console.log('got base64 length:', base64str.length);

  // 3) Convert the Base64 into binary
  const buffer = Buffer.from(base64str, 'base64');

  // 4) Return as Uint8Array
  return new Uint8Array(buffer);
};


export const pesticidesappendixBpreview = async (id: string, data: Partial<PesticidesReportsData>) => {
  const res = await axiosInstance.post(
    `${API_URL}/pesticides/reports/appendix-b`,
    data,
  );
  // console.log("data preview : ", res.data);
  return res;
}

export const renewalPdfPreview = async (fileUrl: string)=>{
  const res = await axiosInstance.get(
    `${BASE_URL}/files/${fileUrl}`,
    
  );
  return res;
}

// Fertilizers A2 Form A1 preview
const fertilizersA2FormA1Preview = async (
  id: string,
  type: string = 'NEW',
  licenseType: string = 'A2'
): Promise<FormPdfWithData> => {
  try {
    const params = new URLSearchParams();
    params.append('type', type);
    params.append('licenseType', licenseType);
    const response = await axiosInstance.get<FormPdfWithData>(
      `${API_URL}/fertilizers/a2-license/${encodeURIComponent(id)}?${params.toString()}`
    );
    return response.data;
  } catch (error) {
    console.error('fertilizersA2FormA1Preview error:', error);
    throw error;
  }
};

const fertilizersFFormDPreview = async (
  id: string,
  type: string = 'NEW',
  licenseType: string = 'F'
): Promise<FormPdfWithData> => {
  try {
    //wrong route add correct one !!
    const params = new URLSearchParams();
    params.append('type', type);
    const response = await axiosInstance.get<FormPdfWithData>(
      `${API_URL}/fertilizers/f-License/${encodeURIComponent(id)}?${params.toString()}`
    );
    return response.data;
  } catch (error) {
    console.error('fertilizersFFormDPreview error:', error);
    throw error;
  }
};