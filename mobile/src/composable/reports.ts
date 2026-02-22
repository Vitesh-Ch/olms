import { BASE_URL } from '@env';
import { ApplicationFormSearchParams } from '../../shared/interfaces/additionalInterfaces/ApplicationFormSearchParams.interface';
import { SeedsReportsApplication } from '../../shared/interfaces/seeds/reports/SeedsReportsApplication.interface';
import axiosInstance from '../shared/utilities/axios-interceptor';
import { SeedsReportType } from '../../shared/interfaces/seeds/reports/SeedsReportsData';
import { PesticidesReportApplication } from '../../shared/interfaces/pesticides/reports/pesticidesReportApplication.interface';

const seedUrl = `${BASE_URL}/seeds/reports`;
const pesticideUrl = `${BASE_URL}/pesticides/reports`;

export function useReports() {
  return {
    createSeedReport,
    getSeedReports,
    getSeedReportById,
    updateSeedReport,
    createPesticideReport,
    getPesticideReports,
    getPesticideReportById,
    updatePesticideReport,
  };
}

const createSeedReport = async (
  applicantData: ApplicationFormSearchParams,
): Promise<SeedsReportsApplication> => {
  const response = await axiosInstance.post<SeedsReportsApplication>(`${seedUrl}`, applicantData);
  return response.data;
};

const getSeedReports = async (type: SeedsReportType, id: string): Promise<SeedsReportsApplication[]> => {
  const params = new URLSearchParams();
  params.append('reportType', type);
  params.append('id', id)
  const response = await axiosInstance.get<SeedsReportsApplication[]>(`${seedUrl}`, { params });
  return response.data;
};

const getSeedReportById = async (id: string): Promise<SeedsReportsApplication> => {
  const params = new URLSearchParams();
  params.append('id', id);
  const response = await axiosInstance.get<SeedsReportsApplication>(`${seedUrl}/${id}`, {
    params,
  });
  return response.data;
};

const updateSeedReport = async (
  seedsReportsApplication: SeedsReportsApplication,
): Promise<SeedsReportsApplication> => {
  const params = new URLSearchParams();
  // console.log('seedsReportsApplication', seedsReportsApplication);
  if (seedsReportsApplication.id) {
    params.append('id', seedsReportsApplication.id);
  }
  const response = await axiosInstance.put<SeedsReportsApplication>(
    `${seedUrl}/${seedsReportsApplication.id}`,
    seedsReportsApplication,
    { params },
  );
  return response.data;
};

const createPesticideReport = async (
  applicantData: ApplicationFormSearchParams,
): Promise<PesticidesReportApplication> => {
  const response = await axiosInstance.post<PesticidesReportApplication>(`${pesticideUrl}`, applicantData);
  return response.data;
};

const getPesticideReports = async (id: string): Promise<PesticidesReportApplication[]> => {
  const params = new URLSearchParams();
  params.append('id', id)
  const response = await axiosInstance.get<PesticidesReportApplication[]>(`${pesticideUrl}/license/${id}`);
  return response.data;
};

const getPesticideReportById = async (id: string): Promise<PesticidesReportApplication> => {
  const response = await axiosInstance.get<PesticidesReportApplication>(`${pesticideUrl}/${id}`);
  return response.data;
};

const updatePesticideReport = async (
  PesticidesReportApplication: PesticidesReportApplication,
): Promise<PesticidesReportApplication> => {
  const params = new URLSearchParams();
  if (PesticidesReportApplication.id) {
    params.append('id', PesticidesReportApplication.id);
  }
  const response = await axiosInstance.put<PesticidesReportApplication>(
    `${pesticideUrl}/${PesticidesReportApplication.id}`,
    PesticidesReportApplication,
    { params },
  );
  return response.data;
};