import OlmsAadhaarField from '@/components/aadhaarNumberField';
import AddressComponents from '@/components/addressFields';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { OlmsFormInput } from '@/components/olmsInputField';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { Button } from '@/components/ui/button';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import { NonFumigationApplication } from '@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationApplication.interface';
import {
  NonFumigationFormData,
  SalePointAddress,
} from '@/sharedinterfaces/pesticides/commericalNonFumigation/nonFumigationFormData.interface';
import {
  addressValidation,
  singleFileValidationSchema,
  nameValidation,
  dateValidation,
  fileValidation,
} from '@/sharedvalidation/validation-schema';
import {
  OperatorDetailsNonFumigation,
  OperatorNonFumigationDocs,
} from '@/sharedinterfaces/pesticides/commericalNonFumigation/operatorDetailsNonFumigation.interface';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { nonFumigationPartnersDocsList } from '@/sharedinterfaces/checkList/pestcides/nonFumigation/nonFumigationPartnerDocs';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react'; // Added useState
import { FormProvider, useForm } from 'react-hook-form';
import { z } from 'zod';
import { Text } from '@/components/ui/typography';
import { encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { SalePointTypes } from '@/components/utils/dropdown-options';
import { DatePickerViews } from '@/components/DatePicker';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { useSession } from 'next-auth/react'; // Added
import { useLoading } from '@/hooks/use-loading'; // Added

export function NonFumigationLicenseStepThree({
  onNext,
  onPrevious,
  applicationData,
}: {
  onNext: (data: Partial<NonFumigationFormData>) => void;
  onPrevious: () => void;
  applicationData?: NonFumigationApplication;
}) {
  const validationSchema = z.object({
    nonFumigationoperatorTraningDetails: z.array(
      z.object({
        nameOfOperator: z
          .string()
          .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
          .min(1, 'Name of the operator is required'),
        nameOfTrainig: z
          .string()
          .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
          .min(1, 'Name of the training/course is required'),
        durationOfTraining: z
          .string()
          .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
          .min(1, 'Duration of the training/course is required'),
        designation: nameValidation('Designation'),
        qualification: nameValidation('Qualification'),
        certificateAwardedDate: dateValidation('Certificate awarded date'),
        operatorPhoto: singleFileValidationSchema(true, 'Upload Operator photo'),
        operatorTrainingDetailsDocs: z.object({
          trainingCertificate: fileValidation(),
          bioDataCertificate: fileValidation(),
          appointmentLetter: fileValidation(),
          affidavitOperatorDoc: fileValidation(),
        }),
      })
    ),
    safteyEpquipmemtDocument: singleFileValidationSchema(true, 'upload safety Equipment document'), // Corrected property name
    salePointAddress: z
      .object({
        address: addressValidation(true, true, false, true, false, true),
        salePointType: nameValidation('salePoint'),
        photo: singleFileValidationSchema(true, 'Sale Point Photo is Required'),
        leaseDate: z.any().optional(),
      })
      .refine(
        (data) => {
          if (data.salePointType === 'LEASE') {
            return data.leaseDate !== undefined && data.leaseDate !== null;
          }
          return true;
        },
        {
          message: 'Rental Agreement Date is required when Sale Point Type is LEASE',
          path: ['leaseDate'],
        }
      ),
    godownAddress: z.array(
      z
        .object({
          goDownType: nameValidation('Godown Type'),
          address: addressValidation(true, true, false, true, false, true),
          photo: singleFileValidationSchema(true, 'Godown Photo is Required'),
          isAddressInResidentialArea: z
            .string()
            .regex(/^[^=+@*]*$/, { message: `cannot contain  =, +, @, or * ` })
            .nonempty('Residential area is required'),
          isFoodArticalsStored: z
            .string()
            .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
            .nonempty('Food articles are required'),
          goDownleaseDate: z.any().optional(),
        })
        .refine(
          (data) => {
            if (data.goDownType === 'LEASE') {
              return data.goDownleaseDate !== undefined && data.goDownleaseDate !== null;
            }
            return true;
          },
          {
            message: 'Rental Agreement Date is required when GoDown Type is LEASE',
            path: ['goDownleaseDate'],
          }
        )
    ),
  });

  const form = useForm({
    resolver: zodResolver(validationSchema),
    mode: 'all',
  });
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? '';
  const authHeader = `Bearer ${accessToken}`;

  const { showLoading, hideLoading } = useLoading();

  const handleApiError = useApiErrorHandler();

  const { handleSubmit, reset, control, watch, trigger } = form;

  const { id } = useParams<{ id: string }>();

  const { handleFileUpload, handleFileRemove } = useFileHandlers();


  const handlePhotoOfShopUploadWrapper = async (files: Upload) => {
    const uploadedDoc = await handleFileUpload(files, 'salePointAddress.photo', id);
    if (uploadedDoc) {
      form.clearErrors('salePointAddress.photo');
      form.setValue('salePointAddress.photo', uploadedDoc);
      trigger('salePointAddress.photo'); // Trigger validation
    }
  };

  const handlePhotoOfShopRemoveWrapper = async (docUrl: string) => {
    await handleFileRemove(form, 'salePointAddress.photo', docUrl, id, applicationData);
    form.setValue('salePointAddress.photo', {} as Document);
    trigger('salePointAddress.photo'); // Trigger validation
  };

  const handleDocUploadWrapper = async (files: Upload) => {
    const uploadedDoc = await handleFileUpload(files, 'safteyEpquipmemtDocument', id);
    if (uploadedDoc) {
      form.clearErrors('safteyEpquipmemtDocument');
      form.setValue('safteyEpquipmemtDocument', uploadedDoc);
      form.trigger('safteyEpquipmemtDocument'); // Trigger validation
    }
  };

  const handleDocRemoveWrapper = async (docUrl: string) => {
    await handleFileRemove(form, 'safteyEpquipmemtDocument', docUrl, id, applicationData);
    form.setValue('safteyEpquipmemtDocument', {} as Document);
    form.trigger('safteyEpquipmemtDocument'); // Trigger validation
  };

  const handleGodownFileUploadWrapper = async (files: Upload, fieldName: keyof SalePointAddress, index: number) => {
    const uploadedDoc = await handleFileUpload(files, fieldName, id);
    if (uploadedDoc) {
      form.clearErrors(`godownAddress.${index}.${fieldName}`);
      form.setValue(`godownAddress.${index}.${fieldName}`, uploadedDoc);
      trigger(`godownAddress.${index}.${fieldName}`); // Trigger validation
    }
  };

  const handleGodownRemoveWrapper = async (docUrl: string, fieldName: keyof SalePointAddress, index: number) => {
    await handleFileRemove(form, `godownAddress.${index}.${fieldName}`, docUrl, id, applicationData);
    form.setValue(`godownAddress.${index}.${fieldName}`, {} as Document);
    trigger(`godownAddress.${index}.${fieldName}`); // Trigger validation
  };

  const handleFileUploadWrapper = async (files: Upload, fieldName: keyof OperatorDetailsNonFumigation, index: number) => {
    const uploadedDoc = await handleFileUpload(files, fieldName, id);
    if (uploadedDoc) {
      form.clearErrors(`nonFumigationoperatorTraningDetails.${index}.${fieldName}`);
      form.setValue(`nonFumigationoperatorTraningDetails.${index}.${fieldName}`, uploadedDoc);
      trigger(`nonFumigationoperatorTraningDetails.${index}.${fieldName}`); // Trigger validation
    }
  };

  const handleRemoveWrapper = async (docUrl: string, fieldName: keyof OperatorDetailsNonFumigation, index: number) => {
    await handleFileRemove(form, `nonFumigationoperatorTraningDetails.${index}.${fieldName}`, docUrl, id, applicationData);
    form.setValue(`nonFumigationoperatorTraningDetails.${index}.${fieldName}`, {});
    trigger(`nonFumigationoperatorTraningDetails.${index}.${fieldName}`); // Trigger validation
  };

  const handlePrevious = () => {
    onPrevious();
  };

  const onSubmit = (data: Partial<NonFumigationFormData>) => {
    console.log('Step Three Data:', data);
    onNext(data);
  };

  const getInitialDocs = (data?: NonFumigationFormData): OperatorNonFumigationDocs[] =>
    data?.nonFumigationoperatorTraningDetails?.map((operator) => ({
      trainingCertificate: operator.operatorTrainingDetailsDocs?.trainingCertificate || [],
      bioDataCertificate: operator.operatorTrainingDetailsDocs?.bioDataCertificate || [],
      appointmentLetter: operator.operatorTrainingDetailsDocs?.appointmentLetter || [],
      affidavitOperatorDoc: operator.operatorTrainingDetailsDocs?.affidavitOperatorDoc || [],
    })) || [];

  const [uploadDocuments, setUploadDocuments] = useState<OperatorNonFumigationDocs[]>(() =>
    getInitialDocs(applicationData?.formData)
  );

  const createPartnerDocumentHandlers = (index: number) =>
    createDocumentHandlers<any>({
      form,
      setUploadDocuments,
      id,
      authHeader,
      showLoading,
      hideLoading,
      handleApiError,
      fieldPrefix: `nonFumigationoperatorTraningDetails.${index}.operatorTrainingDetailsDocs`,
    });

  useEffect(() => {
    if (applicationData?.formData) {
      const GoDownData = Array.isArray(applicationData.formData?.godownAddress)
        ? applicationData.formData?.godownAddress
        : applicationData.formData?.godownAddress
          ? (Object.values(applicationData.formData?.godownAddress) as SalePointAddress[])
          : [];
      reset({
        salePointAddress: {
          ...applicationData.formData?.salePointAddress,
          address: applicationData.formData?.salePointAddress?.address ?? {
            doorNo: '',
            location: '',
            vtc: '',
            mmc: '',
            district: '',
            pinCode: '',
            coordinates: '',
          },
          salePointType: applicationData.formData?.salePointAddress?.salePointType ?? '',
          photo: applicationData.formData?.salePointAddress?.photo ?? {},
          leaseDate: applicationData.formData?.salePointAddress?.leaseDate ?? '',
        },
        safteyEpquipmemtDocument: applicationData.formData?.safteyEpquipmemtDocument || {},
        nonFumigationoperatorTraningDetails: applicationData.formData?.nonFumigationoperatorTraningDetails?.map((operator) => ({
            nameOfOperator: operator.nameOfOperator,
            nameOfTrainig: operator.nameOfTrainig,
            durationOfTraining: operator.durationOfTraining,
            designation: operator.designation,
            qualification: operator.qualification,
            certificateAwardedDate: operator.certificateAwardedDate,
            operatorPhoto: operator.operatorPhoto,
            operatorTrainingDetailsDocs: {
                trainingCertificate: operator.operatorTrainingDetailsDocs?.trainingCertificate || [],
                bioDataCertificate: operator.operatorTrainingDetailsDocs?.bioDataCertificate || [],
                appointmentLetter: operator.operatorTrainingDetailsDocs?.appointmentLetter || [],
                affidavitOperatorDoc: operator.operatorTrainingDetailsDocs?.affidavitOperatorDoc || [],
            },
        })) || [],
        godownAddress: GoDownData,
      });
    }
  }, [applicationData, reset]);

  const householdOperatorTrainingDetails = watch('nonFumigationoperatorTraningDetails') || [];
  const lastOperatorIndex = householdOperatorTrainingDetails.length - 1;
  const lastOperatorEntry = householdOperatorTrainingDetails[lastOperatorIndex] || {};

  const isLastOperatorEntryValid =
    lastOperatorEntry.nameOfOperator?.trim() &&
    lastOperatorEntry.nameOfTrainig?.trim() &&
    lastOperatorEntry.durationOfTraining?.trim() &&
    lastOperatorEntry.certificateAwardedDate &&
    Object.keys(lastOperatorEntry.operatorPhoto).length > 0 && // Ensure operatorPhoto has a name or other required field
    lastOperatorEntry.operatorTrainingDetailsDocs?.trainingCertificate?.length > 0 &&
    lastOperatorEntry.operatorTrainingDetailsDocs?.bioDataCertificate?.length > 0 &&
    lastOperatorEntry.operatorTrainingDetailsDocs?.appointmentLetter?.length > 0 &&
    lastOperatorEntry.operatorTrainingDetailsDocs?.affidavitOperatorDoc?.length > 0;

  const onerror = (error: any) => {
    console.log(error, 'errors');
  };
  const salePointType = watch('salePointAddress.salePointType');
  console.log(salePointType, 'salePointType');

  const godownAddresses = watch('godownAddress') || [];
  const lastGodownAddressIndex = godownAddresses.length - 1;
  const lastGodownAddressEntry = godownAddresses[lastGodownAddressIndex];

  const isLastGodownAddressEntryValid =
    lastGodownAddressEntry &&
    lastGodownAddressEntry?.isAddressInResidentialArea?.trim() &&
    lastGodownAddressEntry?.goDownType?.trim() &&
    lastGodownAddressEntry?.photo?.url &&
    lastGodownAddressEntry?.isFoodArticalsStored?.trim() &&
    lastGodownAddressEntry?.address?.location?.trim() &&
    lastGodownAddressEntry?.address?.district?.trim() &&
    lastGodownAddressEntry?.address?.doorNo?.trim() &&
    lastGodownAddressEntry?.address?.mmc?.trim() &&
    lastGodownAddressEntry?.address?.vtc?.trim() &&
    lastGodownAddressEntry?.address?.pinCode?.trim()?.length === 6;

  return (
    <div>
      <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
        Sale Address of the premises for which the license is applied for
        <span className="text-olms-secondary-red">*</span>
      </h3>
      <FormProvider {...form}>
        <form onSubmit={handleSubmit(onSubmit, onerror)} className="space-y-6">
          <div className="mb-16 mt-8 w-full">
            <div className="my-4">
              <OlmsDropdownField
                name="salePointAddress.salePointType"
                control={control}
                label="Sale Point Type"
                items={SalePointTypes}
                placeholder="Select Sale Point Type"
              />
            </div>

            <AddressComponents namePrefix="salePointAddress.address" control={form.control} isGeolocation={true} />
            {salePointType === 'LEASE' && (
              <div className="my-4">
                <DatePickerViews
                  control={control}
                  name="salePointAddress.leaseDate"
                  label="Rental Agreement Validity Date"
                  placeHolder={'Rental Agreement Validity Date'}
                />
              </div>
            )}
          </div>
          <div className="w-full mb-16 mt-8">
            <OlmsDocsUpload
              isPDFAllowed={false}
              name={`salePointAddress.photo`}
              control={control}
              label="salePointAddress.photo"
              subLabel="Sale & Storage Point photo"
              onFileUpload={handlePhotoOfShopUploadWrapper}
              onRemove={handlePhotoOfShopRemoveWrapper}
            />
          </div>

          <div className="rounded-lg border-2 border-olms-primary-argent bg-olms-primary-white p-6">
            <DynamicArrayInput
              name="godownAddress"
              form={form}
              defaultValue={{
                goDownType: '',
                address: {
                  doorNo: '',
                  location: '',
                  vtc: '',
                  mmc: '',
                  district: '',
                  state: '',
                  pinCode: '',
                } as Address,
                photo: {} as Upload,
                isAddressInResidentialArea: '',
                isFoodArticalsStored: '',
                goDownleaseDate: undefined,
              }}
              addButton={<span className="text-white">+ Add New</span>}
              disable={!isLastGodownAddressEntryValid}
              title="godownAddress"
            >
              {(index: number) => {
                const godownAddressType = watch(`godownAddress.${index}.goDownType`);
                console.log(godownAddressType, 'godownAddress');
                return (
                  <div
                    key={index}
                    className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke space-y-4"
                  >
                    <Text className="text-olms-primary-dark text-lg font-semibold mb-2">
                      {`Godown Address ${index + 1}`}
                    </Text>

                    <OlmsDropdownField
                      name={`godownAddress.${index}.goDownType`}
                      control={control}
                      label="GoDownType"
                      items={SalePointTypes}
                      placeholder="Select GoDown Type"
                    />

                    <div className="mb-16 mt-8 w-full">
                      <AddressComponents
                        namePrefix={`godownAddress.${index}.address`}
                        control={control}
                        isGeolocation={true}
                      />
                    </div>
                    {godownAddressType === 'LEASE' && (
                      <div className="my-4">
                        <DatePickerViews
                          control={control}
                          name={`godownAddress.${index}.goDownleaseDate`}
                          label="Rental Agreement Validity Date"
                          placeHolder={'Rental Agreement Validity Date'}
                        />
                      </div>
                    )}

                    <h3 className="mb-7 text-l font-semibold text-olms-primary-dark">
                      Whether any of above premises is situated in residential area
                      <span className="text-olms-secondary-red">*</span>
                    </h3>
                    <OlmsRadioField
                      name={`godownAddress.${index}.isAddressInResidentialArea`}
                      control={control}
                      options={[
                        { label: 'Yes', value: 'yes' },
                        { label: 'No', value: 'no' },
                      ]}
                    />
                    <h3 className="mb-7 text-l font-semibold text-olms-primary-dark">
                      Whether food articles are also stored in any of the above premises
                      <span className="text-olms-secondary-red">*</span>
                    </h3>
                    <OlmsRadioField
                      name={`godownAddress.${index}.isFoodArticalsStored`}
                      control={control}
                      options={[
                        { label: 'Yes', value: 'yes' },
                        { label: 'No', value: 'no' },
                      ]}
                    />

                    <OlmsDocsUpload
                      isPDFAllowed={false}
                      name={`godownAddress.${index}.photo`}
                      control={control}
                      label="photo"
                      subLabel="Godown(S) photo"
                      onFileUpload={(files) => handleGodownFileUploadWrapper(files, 'photo', index)}
                      onRemove={(doc: string) => handleGodownRemoveWrapper(doc, 'photo', index)}
                    />
                  </div>
                );
              }}
            </DynamicArrayInput>
          </div>

          <Text className="text-olms-primary-dark-blue text-2xl font-semibold">
            Operator Training details
            <span className="text-olms-secondary-red">*</span>
          </Text>

          <div className="rounded-lg border-2 border-olms-primary-argent bg-olms-primary-white p-6">
            <DynamicArrayInput
              name="nonFumigationoperatorTraningDetails"
              form={form}
              addButton={<span className="text-white">+ Add Operator</span>}
              disable={!isLastOperatorEntryValid}
              title="Non-Fumigation Operator Traning Detail"
              defaultValue={{
                nameOfOperator: '',
                nameOfTrainig: '',
                durationOfTraining: '',
                certificateAwardedDate: '',
                designation: '',
                qualification: '',
                operatorPhoto: {} as Document,
                operatorTrainingDetailsDocs: {
                  trainingCertificate: [],
                  bioDataCertificate: [],
                  appointmentLetter: [],
                  affidavitOperatorDoc: [],
                },
              }}
            >
              {(index: number) => (
                <div
                  key={index}
                  className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke space-y-4"
                >
                  <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dar">
                    Operator {index + 1} Details
                  </h3>
                  <div className="grid grid-cols-3 gap-x-11 gap-y-7">
                    <OlmsFormInput
                      control={form.control}
                      name={`nonFumigationoperatorTraningDetails.${index}.nameOfOperator`}
                      label="Name of the operator"
                      placeholder="Name of the operator"
                    />
                    <OlmsFormInput
                      control={form.control}
                      name={`nonFumigationoperatorTraningDetails.${index}.nameOfTrainig`}
                      label="Name of the training/course"
                      placeholder="Name of the training/course"
                    />
                    <OlmsFormInput
                      control={form.control}
                      name={`nonFumigationoperatorTraningDetails.${index}.designation`}
                      label="Designation"
                      placeholder="Designation"
                    />
                    <OlmsFormInput
                      control={form.control}
                      name={`nonFumigationoperatorTraningDetails.${index}.qualification`}
                      label="Qualification"
                      placeholder="Qualification"
                    />
                    <OlmsFormInput
                      control={form.control}
                      name={`nonFumigationoperatorTraningDetails.${index}.durationOfTraining`}
                      label="Duration of the training/course"
                      placeholder="Duration of the training/course"
                    />
                    <DatePickerViews
                      control={form.control}
                      name={`nonFumigationoperatorTraningDetails.${index}.certificateAwardedDate`}
                      label="Certificate awarded date"
                      placeHolder="Certificate awarded date"
                      hideFutureDates
                    />
                  </div>

                  <OlmsDocsUpload
                    isPDFAllowed={false}
                    control={form.control}
                    name={`nonFumigationoperatorTraningDetails.${index}.operatorPhoto`}
                    label="operatorPhoto"
                    onFileUpload={(files: Upload) => handleFileUploadWrapper(files, 'operatorPhoto', index)}
                    onRemove={(docUrl: string) => handleRemoveWrapper(docUrl, 'operatorPhoto', index)}
                    subLabel="Technical person photo"
                    customText="passport size photo is preferable"
                  />

                  <div className="mb-7">
                    <div className="grid gap-x-20 gap-y-6">
                      {nonFumigationPartnersDocsList.map(({ key, text }: { key: string; text: string }) => (
                        <OlmsFileUpload
                          key={key}
                          control={form.control}
                          name={`nonFumigationoperatorTraningDetails.${index}.operatorTrainingDetailsDocs.${key}`}
                          label={key}
                          text={text}
                          onFileUpload={(files) => {
                            const { handleFilesUpload } = createPartnerDocumentHandlers(index);
                            handleFilesUpload(files, key as keyof OperatorNonFumigationDocs);
                          }}
                          // selectedFiles={
                          //   uploadDocuments[key as keyof OperatorNonFumigationDocs]?.map((doc: { name: string; }) => doc.name) || []
                          // }
                          onRemove={(doc) => {
                            const { handleFilesRemove } = createPartnerDocumentHandlers(index);
                            handleFilesRemove(
                              doc,
                              key as keyof OperatorNonFumigationDocs,
                              id,
                              applicationData as any
                            );
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </DynamicArrayInput>
          </div>

          <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
            Details of the safety equipment, antidotes and all other essential facilities
          </h3>

          <OlmsDocsUpload
            control={form.control}
            name="safteyEpquipmemtDocument"
            label="safteyEpquipmemtDocument"
            subLabel="Copy of Statement on essential fumigation/safety equipments, inspection and sampling kits for restricted insecticides"
            isPDFAllowed={true}
            onFileUpload={handleDocUploadWrapper}
            onRemove={handleDocRemoveWrapper}
          />

          <div className="flex justify-between mb-52 items-center">
            <Button
              onClick={handlePrevious}
              className="w-48 h-14 mt-7 mr-5 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 border-olms-primary-green flex justify-between items-center"
            >
              <ChevronLeft style={{ width: '30px', height: '30px' }} />
              <span className="flex-grow text-center">Prev</span>
            </Button>

            <Button
              type="submit"
              className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none disabled:opacity-50"
              style={{
                background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
              }}
            >
              <span className="flex-grow text-center">Next</span>
              <ChevronRight style={{ width: '30px', height: '30px' }} />
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
