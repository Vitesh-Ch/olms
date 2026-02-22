'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useForm, FormProvider, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { OlmsFormInput } from '@/components/olmsInputField';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/typography';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { DatePickerViews } from '@/components/DatePicker';
import { seedInspectionFormSchema } from '@/sharedvalidation/insepection-reports-schema';
import InspectionBlock from '../InspectionBlock';
import { Type } from '@/sharedutilities/enum/type';
import {
  findApplicationStatusById,
  updateApplicationStatusById,
} from '@/actions/applicationStatus/applicationStatus';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { SeedsInspectionReport, AddressInspectionReport } from '@/sharedinterfaces/seeds/reports/seedsInspectionReport.interface';
import StaffConfirmOptModal from '@/components/shared/models/StaffConfirmOptModal';
import { getMandal } from '@/components/utils/helpers';
import LegacyAddressComponent from '../../../legacy-data/LegacyAddressComponent';
import { Address } from '@/sharedinterfaces/address/address.interface';
import AddressComponents from '@/components/addressFields';
import { Level } from '@/sharedutilities/enum/level';
import { SeedsStateFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';

const isAddressNonEmpty = (address: Address | undefined | null): boolean => {
  if (!address) return false;
  const addressFields: (keyof Address)[] = [
    'doorNo',
    'location',
    'district',
    'mmc',
    'subDivision',
    'vtc',
    'pinCode',
    'state',
    'coordinates',
  ];
  return addressFields.every(
    (field) => address[field] !== undefined && address[field] !== null && address[field] !== ''
  );
};

export default function InspectionForm() {
  const { data: session } = useSession();
  const router = useRouter();
  const { id } = useParams();
  const ID = id as string;
  const [applicationData, setApplicationData] = useState<ApplicationStatus>(
    {} as ApplicationStatus
  );
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();
  const accessToken = session?.accessToken ?? '';
  const [selectedMobileNumber, setSelectedMobileNumber] = useState<
    string | undefined
  >();
  const [isSame, setSame] = useState<boolean>(false);
  const [isSaleStorage, setSaleStorageSame] = useState<boolean>(false);
  const [isSaleProcess, setSaleProcessSame] = useState<boolean>(false);
  const [isStorageProcess, setStorageProcess] = useState<boolean>(false);
  const [isSaleRequired, setSaleRequired] = useState<boolean>(false);
  const [isStorageRequired, setStorageRequired] = useState<boolean>(false);
  const [isProcessRequired, setProcessRequired] = useState<boolean>(false);
  const [isProcessSame, setIsProcessSame] = useState<boolean>(false);
  const [isState, setIsState] = useState<boolean>(false);

  useEffect(() => {
    if (id) {
      fetchApplicationData(ID, accessToken);
    }
  }, [id, accessToken]);

  const fetchApplicationData = useCallback(
    async (id: string, accessToken: string) => {
      try {
        showLoading();
        const response = await findApplicationStatusById(id, accessToken);
        setApplicationData(response);
      } catch (error) {
        handleApiError(error);
      } finally {
        hideLoading();
      }
    },
    [showLoading, hideLoading, handleApiError]
  );

  const form = useForm<SeedsInspectionReport>({
    resolver: zodResolver(seedInspectionFormSchema(isSame, isSaleRequired, isProcessRequired, isStorageRequired, isProcessSame, isState)),
    mode: 'all',
  });

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);


  useEffect(() => {
    const data = applicationData.verificationData as SeedsInspectionReport;
    setIsState(applicationData?.application?.applicationForm?.level === Level.STATE)
    if (applicationData.verificationData) {
      const defaultAddress: Address = {
        doorNo: '',
        location: '',
        district: '',
        mmc: '',
        subDivision: '',
        vtc: '',
        pinCode: '',
        state: '',
        coordinates: '',
      };

      form.reset({
        nameOfInspector: data?.nameOfInspector || '',
        headQuarters:
          `${data.headQuarters} (${getMandal(
            data.firmAddress?.district ?? "",
            data.firmAddress?.subDivision || '',
            data.firmAddress?.mmc ?? ""
          )})` || '',
        dateOfInspection: data.dateOfInspection
          ? new Date(data.dateOfInspection)
          : new Date(new Date().toDateString()),
        firmName: data.firmName || '',
        firmAddress: {
          ...defaultAddress,
          ...data.firmAddress,
        },
        applicationType: data.applicationType || Type.NEW,
        licenseNumber: data.licenseNumber || '',
        validity: data.validity ? new Date(data.validity) : undefined,
        saleInspectionDetails: data.saleInspectionDetails
          ? {
            ...data.saleInspectionDetails,
            siteAddress: { ...defaultAddress, ...data.saleInspectionDetails.siteAddress },
            usedForSale: data.saleInspectionDetails.usedForSale || 'Sale',
          }
          : undefined,
        storageInspectionDetails: data.storageInspectionDetails?.map((item) => ({
          ...item,
          siteAddress: { ...defaultAddress, ...item.siteAddress },
          usedForSale: item.usedForSale || 'Storage',
        })) || [],
        processingInspectionDetails: data.processingInspectionDetails?.map((item) => {
          const matchingProcessingAddress = (applicationData.application?.formData as SeedsStateFormDataType)
            .processingAddresses.find((x) => x.processingTypeDetails);

          return {
            ...item,
            siteAddress: { ...defaultAddress, ...item.siteAddress },
            usedForSale: item.usedForSale || 'Processing & Packing',
            apsscaRegNo: matchingProcessingAddress?.processingTypeDetails.apsscaNumber || '',
            apsscaValidity: matchingProcessingAddress?.processingTypeDetails.validityDate
              ? new Date(matchingProcessingAddress.processingTypeDetails.validityDate)
              : undefined,
          };
        }) || [],

        inspectionReportDoc: data.inspectionReportDoc || undefined,
        sameSaleStorageProcessingDetails: data.sameSaleStorageProcessingDetails
          ? {
            ...data.sameSaleStorageProcessingDetails,
            siteAddress: {
              ...defaultAddress,
              ...data.sameSaleStorageProcessingDetails.siteAddress,
            },
            usedForSale: data.sameSaleStorageProcessingDetails.usedForSale || '',
          }
          : undefined,
      } as SeedsInspectionReport);
    }
  }, [applicationData, form]);

  const handleBack = useCallback(() => {
    router.push('/inspection-reports');
  }, [router]);

  const handleClose = useCallback(() => {
    setIsModalOpen(false);
    setSelectedMobileNumber(undefined);
  }, [router]);

  const compareAddresses = useCallback(
    (addr1: Address | undefined, addr2: Address | undefined): boolean => {
      if (!addr1 || !addr2) return false;

      const defaultAddress: Address = {
        doorNo: '',
        location: '',
        district: '',
        mmc: '',
        subDivision: '',
        vtc: '',
        pinCode: '',
        state: '',
        coordinates: '',
      };

      const normalizedAddr1 = { ...defaultAddress, ...addr1 };
      const normalizedAddr2 = { ...defaultAddress, ...addr2 };

      return (
        normalizedAddr1.doorNo === normalizedAddr2.doorNo &&
        normalizedAddr1.location === normalizedAddr2.location &&
        normalizedAddr1.district === normalizedAddr2.district &&
        normalizedAddr1.mmc === normalizedAddr2.mmc &&
        normalizedAddr1.subDivision === normalizedAddr2.subDivision &&
        normalizedAddr1.vtc === normalizedAddr2.vtc &&
        normalizedAddr1.pinCode === normalizedAddr2.pinCode &&
        normalizedAddr1.coordinates === normalizedAddr2.coordinates
      );
    },
    []
  );

  const saleAddress = form.watch('saleInspectionDetails.siteAddress');
  const storageAddress = form.watch('storageInspectionDetails.0.siteAddress');
  const processingAddress = form.watch('processingInspectionDetails.0.siteAddress');

  const saleAddresses = useWatch({ control: form.control, name: "saleInspectionDetails.siteAddress" });
  const storageAddresses= useWatch({ control: form.control, name: "storageInspectionDetails.0.siteAddress" });
  const processingAddresses = useWatch({ control: form.control, name: "processingInspectionDetails.0.siteAddress" });

  const isAnyAddressSame = useMemo(
    () =>
      saleAddress || storageAddress || processingAddress
        ? compareAddresses(saleAddress, storageAddress) ||
        compareAddresses(saleAddress, processingAddress) ||
        compareAddresses(storageAddress, processingAddress)
        : false,
    [saleAddress, storageAddress, processingAddress, compareAddresses]
  );

  const verificationData = applicationData?.verificationData as SeedsInspectionReport;
  const isSaleAddressDisabled = isAddressNonEmpty(verificationData?.saleInspectionDetails?.siteAddress);
  const isStorageAddressDisabled = verificationData?.storageInspectionDetails?.some((item) =>
    isAddressNonEmpty(item.siteAddress)
  );
  const isProcessingAddressDisabled = verificationData?.processingInspectionDetails?.some((item) =>
    isAddressNonEmpty(item.siteAddress)
  );
 const isFirmAddressDisabled = isAddressNonEmpty(verificationData?.firmAddress);
  const isSameAddressDisabled = isAddressNonEmpty(
    verificationData?.sameSaleStorageProcessingDetails?.siteAddress
  );

  useEffect(() => {
  if (!isSameAddressDisabled && isAnyAddressSame) {
    form.setValue(
      "sameSaleStorageProcessingDetails.siteAddress",
      saleAddress || storageAddress || processingAddress
    );
  }
}, [saleAddresses, storageAddresses, processingAddresses, isSameAddressDisabled, isAnyAddressSame]);

  useEffect(() => {
    if (!saleAddress && !storageAddress && !processingAddress) {
      resetSameAddress();
      return;
    }

    const saleEqualsStorage = compareAddresses(saleAddress, storageAddress);
    const saleEqualsProcessing = compareAddresses(saleAddress, processingAddress);
    const storageEqualsProcessing = compareAddresses(storageAddress, processingAddress);

    setSaleProcessSame(saleEqualsProcessing);
    setSaleStorageSame(saleEqualsStorage);
    setStorageProcess(storageEqualsProcessing);

    const data = applicationData.verificationData as SeedsInspectionReport;

    const isSaleRequired = !!data?.saleInspectionDetails && !saleEqualsProcessing && !saleEqualsStorage;
    const isStorageRequired = !!data?.storageInspectionDetails && !saleEqualsStorage && !storageEqualsProcessing;
    const isProcessRequired = !!data?.processingInspectionDetails && !saleEqualsProcessing && !storageEqualsProcessing;

    setSaleRequired(isSaleRequired);
    setStorageRequired(isStorageRequired);
    setProcessRequired(isProcessRequired);

    const isProcessSame = saleEqualsProcessing || storageEqualsProcessing;
    setIsProcessSame(isProcessSame);

    const anyMatch = saleEqualsStorage || saleEqualsProcessing || storageEqualsProcessing;
    if (anyMatch) {
      const completeAddress: Address = {
        ... (saleAddress || storageAddress || processingAddress),
      };

      setSame(true);

      let usedForSaleValue = '';
      let apsscaRegNo = '';
      let apsscaValidity: Date | undefined;

      // Check if processingAddress exists and matches with sale or storage
      const hasProcessingAddress = !!processingAddress && (saleEqualsProcessing || storageEqualsProcessing);

      if (hasProcessingAddress) {
        const matchingProcessingAddress = (applicationData.application?.formData as SeedsStateFormDataType)
          ?.processingAddresses?.find((x) => x.processingTypeDetails);
        apsscaRegNo = matchingProcessingAddress?.processingTypeDetails?.apsscaNumber || '';
        apsscaValidity = matchingProcessingAddress?.processingTypeDetails?.validityDate
          ? new Date(matchingProcessingAddress.processingTypeDetails.validityDate)
          : undefined;
      }

      if (saleEqualsStorage && saleEqualsProcessing) {
        usedForSaleValue = 'Sale, Storage, Process';
      } else if (saleEqualsStorage) {
        usedForSaleValue = 'Sale, Storage';
      } else if (saleEqualsProcessing) {
        usedForSaleValue = 'Sale, Process';
      } else if (storageEqualsProcessing) {
        usedForSaleValue = 'Storage, Process';
      } else if (saleAddress) {
        usedForSaleValue = 'Sale';
      } else if (storageAddress) {
        usedForSaleValue = 'Storage';
      } else if (processingAddress) {
        usedForSaleValue = 'Processing & Packing';
      }

      form.setValue('sameSaleStorageProcessingDetails', {
        siteAddress: {
          district: completeAddress.district,
          coordinates: completeAddress.coordinates,
          doorNo: completeAddress.doorNo,
          mmc: completeAddress.mmc,
          location: completeAddress.location,
          subDivision: completeAddress.subDivision,
          vtc: completeAddress.vtc,
          pinCode: completeAddress.pinCode,
        },
        usedForSale: usedForSaleValue,
        ...(hasProcessingAddress && {
          apsscaRegNo,
          apsscaValidity,
        }),
      } as AddressInspectionReport, { shouldValidate: true });

      let selectedForMandal: Address;
      if (saleEqualsStorage || saleEqualsProcessing) {
        selectedForMandal = saleAddress!;
      } else {
        selectedForMandal = storageAddress!;
      }
      const mandal = getMandal(
        selectedForMandal.district ?? "",
        selectedForMandal.subDivision || '',
        selectedForMandal.mmc ?? ""
      );
      form.setValue(
        'headQuarters',
        `${data.headQuarters || ''} (${mandal})`
      );
    } else {
      resetSameAddress();

      let selectedForMandal: Address | undefined = undefined;
      if (storageAddress) {
        selectedForMandal = storageAddress;
      } else if (saleAddress) {
        selectedForMandal = saleAddress;
      } else if (processingAddress) {
        selectedForMandal = processingAddress;
      }
      if (selectedForMandal) {
        const mandal = getMandal(
          selectedForMandal.district ?? "",
          selectedForMandal.subDivision || '',
          selectedForMandal.mmc ?? ""
        );
        form.setValue(
          'headQuarters',
          `${data.headQuarters || ''} (${mandal})`
        );
      } else {
        const firmMandal = getMandal(
          data.firmAddress?.district ?? "",
          data.firmAddress?.subDivision || '',
          data.firmAddress?.mmc ?? ""
        );
        form.setValue(
          'headQuarters',
          `${data.headQuarters || ''} (${firmMandal})`
        );
      }
    }

    function resetSameAddress() {
      setSame(false);
      form.setValue('sameSaleStorageProcessingDetails', undefined);
    }
  }, [saleAddress, storageAddress, processingAddress, form, compareAddresses, applicationData]);


  const onSubmit = useCallback(
    async (data: SeedsInspectionReport) => {
      try {
        showLoading();
        const updatedData: ApplicationStatus = {
          ...applicationData,
          verificationData: {
            ...applicationData.verificationData,
            ...data,
          } as SeedsInspectionReport,
        };
        if (!updatedData.id) return;
        const response = await updateApplicationStatusById(
          updatedData.id,
          updatedData,
          accessToken
        );
        setIsModalOpen(true);
      } catch (error) {
        handleApiError(error);
      } finally {
        hideLoading();
      }
    },
    [applicationData, accessToken, showLoading, hideLoading, handleApiError]
  );

  const applicationTypeDetail = form.watch('applicationType');

  const onErrors = (error: unknown) => {
    console.log("applicationData", applicationData)
    console.log("isSame", isSame)
    console.log("onerrors", error);
  }

  return (
    <div className="max-w-full">
      <div className="min-h-screen py-24 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center space-x-2 mb-4">
          <ArrowLeft
            className="w-5 h-5 sm:w-6 sm:h-6 cursor-pointer text-[#0B5F72] hover:text-[#008F83]"
            onClick={handleBack}
          />
          <Text className="text-sm sm:text-base font-semibold text-[#0B5F72]">
            Back
          </Text>
        </div>
        <div className="mb-6">
          <Text className="text-lg sm:text-xl font-semibold text-[#0B5F72]">
            Inspections Report Form
          </Text>
        </div>
        <div className="bg-white p-4 sm:p-6 shadow rounded-[8px]">
          <FormProvider {...form}>
            <form onSubmit={form.handleSubmit(onSubmit, onErrors)} className="space-y-6">
              <div>
                <Text className="text-[#0B5F72] text-base sm:text-lg font-semibold mb-2">
                  Name of Seeds Inspector & Head Quarters
                </Text>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 sm:gap-x-6 gap-y-4">
                  <OlmsFormInput
                    control={form.control}
                    name="nameOfInspector"
                    label="Inspector Name"
                    placeholder="Inspector Name"
                    disable={true}
                  />
                  <OlmsFormInput
                    control={form.control}
                    name="headQuarters"
                    label="Head Quarters / Mandal Name"
                    placeholder="Head Quarters"
                    disable={true}
                  />
                </div>
              </div>
              <div>
                <Text className="text-[#0B5F72] text-base sm:text-lg font-semibold mb-2">
                  Date of Inspection
                </Text>
                <div className="grid grid-cols-1 gap-y-4">
                  <DatePickerViews
                    control={form.control}
                    name="dateOfInspection"
                    label="Date of Inspection"
                    placeHolder="Inspection Date"
                    hidePastDates={true}
                    views={['year', 'month', 'day']}
                  />
                </div>
              </div>
              <div>
                <Text className="text-[#0B5F72] text-base sm:text-lg font-semibold mb-2">
                  Name & Address of the Seed Firm
                </Text>
                <div className="mt-4">
                  <OlmsFormInput
                    control={form.control}
                    name="firmName"
                    label="Firm Name"
                    placeholder="Firm Name"
                  />
                </div>
                <div className="mt-4">
                  <AddressComponents
                    control={form.control}
                    isState={false}
                    namePrefix={`firmAddress`}
                    isTextFields={false}
                    disable={isFirmAddressDisabled}
                  />
                </div>
              </div>
              <div>
                <Text className="text-[#0B5F72] text-base sm:text-lg font-semibold mb-2">
                  Whether the Application is for Fresh/ Renewal/ Amendment
                </Text>
                <OlmsDropdownField
                  control={form.control}
                  name="applicationType"
                  label="Application Type"
                  placeholder="Select Application Type"
                  items={[
                    { label: 'Fresh', value: Type.NEW },
                    { label: 'Renewal', value: Type.RENEWAL },
                    { label: 'Amendment', value: Type.AMMENDMENT },
                  ]}
                  disable
                />
              </div>
              {applicationTypeDetail !== Type.NEW && (
                <div>
                  <Text className="text-[#0B5F72] text-base sm:text-lg font-semibold mb-2">
                    Seed License Number and Its Validity
                  </Text>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 sm:gap-x-6 gap-y-4">
                    <OlmsFormInput
                      control={form.control}
                      name="licenseNumber"
                      label="Seed License Number"
                      placeholder="License Number"
                    />
                    <DatePickerViews
                      control={form.control}
                      name="validity"
                      label="License Validity"
                      placeHolder="Validity (e.g., DD/MM/YYYY)"
                      views={['year', 'month', 'day']}
                    />
                  </div>
                </div>
              )}


              {(applicationData?.verificationData as SeedsInspectionReport)?.saleInspectionDetails && !isSaleProcess && !isSaleStorage && (
                <InspectionBlock
                  form={form}
                  namePrefix="saleInspectionDetails"
                  title="Sale Premises Inspected"
                  applicationData={applicationData}
                  disable={isSaleAddressDisabled}
                />
              )}
              {(applicationData?.verificationData as SeedsInspectionReport)?.storageInspectionDetails?.map(
                (storageAddressDetail, index) =>
                  !isSaleStorage && !isStorageProcess && (
                    <InspectionBlock
                      key={index}
                      form={form}
                      namePrefix={`storageInspectionDetails.${index}`}
                      title="Storage Premises Inspected"
                      applicationData={applicationData}
                      disable={isStorageAddressDisabled}
                    />
                  )
              )}
              {(applicationData?.verificationData as SeedsInspectionReport)?.processingInspectionDetails?.map(
                (processingAddressDetail, index) => (
                  !isSaleProcess && !isStorageProcess && (
                    <InspectionBlock
                      key={index}
                      form={form}
                      namePrefix={`processingInspectionDetails.${index}`}
                      title="Processing Premises Inspected"
                      applicationData={applicationData}
                      disable={isProcessingAddressDisabled}
                    />
                  )
                )
              )}

              <div>
                {isSaleStorage && !isStorageProcess && !isSaleProcess && <div>
                    <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">Sale Address</Text>
                    <AddressComponents
                      namePrefix={'saleInspectionDetails.siteAddress'}
                      control={form.control}
                      isState={false}
                      isTextFields={false}
                      isGeolocation={true}
                      disable={isSaleAddressDisabled}
                    />
                    <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">Storage Address</Text>
                    <AddressComponents
                      namePrefix={'storageInspectionDetails.0.siteAddress'}
                      control={form.control}
                      isState={false}
                      isTextFields={false}
                      isGeolocation={true}
                      disable={isStorageAddressDisabled}
                    />
                  </div>
                }
                {isStorageProcess && !isSaleStorage && !isSaleProcess && <div>
                    <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">Storage Address</Text>
                    <AddressComponents
                      namePrefix={'storageInspectionDetails.0.siteAddress'}
                      control={form.control}
                      isState={false}
                      isTextFields={false}
                      isGeolocation={true}
                      disable={isStorageAddressDisabled}
                    />
                    <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">Process Address</Text>
                    <AddressComponents
                      namePrefix={'processingInspectionDetails.0.siteAddress'}
                      control={form.control}
                      isState={false}
                      isTextFields={false}
                      isGeolocation={true}
                      disable={isProcessingAddressDisabled}
                    />
                  </div>
                }
                {isSaleProcess && !isStorageProcess && !isSaleStorage && <div>
                    <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">Sale Address</Text>
                    <AddressComponents
                      namePrefix={'saleInspectionDetails.siteAddress'}
                      control={form.control}
                      isState={false}
                      isTextFields={false}
                      isGeolocation={true}
                      disable={isSaleAddressDisabled}
                    />
                    <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">Process Address</Text>
                    <AddressComponents
                      namePrefix={'processingInspectionDetails.0.siteAddress'}
                      control={form.control}
                      isState={false}
                      isTextFields={false}
                      isGeolocation={true}
                      disable={isProcessingAddressDisabled}
                    />
                  </div>
                }
                {isSaleProcess && isStorageProcess && isSaleStorage && <div>
                    <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">Sale Address</Text>
                    <AddressComponents
                      namePrefix={'saleInspectionDetails.siteAddress'}
                      control={form.control}
                      isState={false}
                      isTextFields={false}
                      isGeolocation={true}
                      disable={isSaleAddressDisabled}
                    />
                    <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">Storage Address</Text>
                    <AddressComponents
                      namePrefix={'storageInspectionDetails.0.siteAddress'}
                      control={form.control}
                      isState={false}
                      isTextFields={false}
                      isGeolocation={true}
                      disable={isStorageAddressDisabled}
                    />
                    <Text className="text-olms-primary-dark-blue text-lg font-semibold mb-2">Process Address</Text>
                    <AddressComponents
                      namePrefix={'processingInspectionDetails.0.siteAddress'}
                      control={form.control}
                      isState={false}
                      isTextFields={false}
                      isGeolocation={true}
                      disable={isProcessingAddressDisabled}
                    />
                  </div>
                }
                {isAnyAddressSame && <InspectionBlock
                    form={form}
                    namePrefix="sameSaleStorageProcessingDetails"
                    title={'Inspection Details'}
                    applicationData={applicationData}
                    disable={isSameAddressDisabled}
                  />
                }
              </div>

              <div className="flex justify-center mt-6">
                <Button
                  type="submit"
                  className="w-full sm:w-48 h-12 sm:h-14 bg-gradient-to-br from-[#4BBA5C] to-[#008F83] text-white text-base sm:text-xl rounded-md hover:opacity-90 focus:outline-none"
                >
                  Submit
                </Button>
              </div>
              <StaffConfirmOptModal
                isOpen={isModalOpen}
                onClose={handleClose}
                onOtpSubmit={() => router.push('/inspection-reports')}
                mobileNumber={session?.user.phoneNumber}
                applicationId={ID}
                accessToken={accessToken}
              />
            </form>
          </FormProvider>
        </div>
      </div>
    </div>
  );
}
