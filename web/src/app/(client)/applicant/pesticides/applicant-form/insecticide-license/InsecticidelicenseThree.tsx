import AddressComponents from '@/components/addressFields';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { OlmsFormInput } from '@/components/olmsInputField';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Text } from '@/components/ui/typography';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { insecticideRequiredDocsList,insecticidePartnerRequiredDocsList } from '@/sharedinterfaces/checkList/pestcides/insecticide/InsecticideLiscenseChecklist';
import { Document, Upload } from '@/sharedinterfaces/document/document.interface';
import { InsecticideApplication } from '@/sharedinterfaces/pesticides/insecticide/insecticideApplication.interface';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
// Define or import retailChecklist
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { PreviewModal } from '@/components/shared/models/PreviewModal';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { pesticideInsecticideFormThreeSChema } from '@/sharedvalidation/pesticides-schemas'; // Ensure the file exists at this path or correct the path
import { zodResolver } from '@hookform/resolvers/zod';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import { InsecticideFormData } from '@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface';
import { InsecticideApplicantRequiredDocs } from '@/sharedinterfaces/pesticides/insecticide/insecticideApplicantRequiredDocs.interface';
import { generatePesticidesManufacturingDeclarationPreview } from '@/actions/pdf-forms/pesticides/manufacturingDeclaration';
import { DeclarationDetails } from '@/sharedinterfaces/pesticides/manufacturing/declarationDetails.interface';
import { InsecticideApplicantQualification } from '@/sharedinterfaces/pesticides/insecticide/insecticideApplicantQualification.interface';
import OlmsPreviewModal from '@/components/olmsPreviewModal';
import { declarationDetails } from '@/sharedvalidation/validation-schema';
import { InsecticidePartnerDetails } from '@/sharedinterfaces/pesticides/insecticide/insecticidePartnerDetails.interface';
import { InsecticideResponsiblePersonDetails } from '@/sharedinterfaces/pesticides/insecticide/insecticideResponciblePersonDetails.interface';
import { encryptAadhaar } from "@/sharedutilities/crypto/aadhaarCrypto";
import OlmsAadhaarField from '@/components/aadhaarNumberField';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { insecticidePersonType } from '@/components/utils/dropdown-options';

export function InsecticidelicenseStepThree({
  onNext,
  onPrevious,
  applicationData,
}: {
  onNext: (data: Partial<InsecticideFormData>) => void;
  onPrevious: () => void;
  applicationData: InsecticideApplication;
}) {
  const form = useForm({
    resolver: zodResolver(pesticideInsecticideFormThreeSChema),
    mode: 'all',
  });

  const { control, handleSubmit, getValues, reset, watch, setValue } = form;
  const [showModel, setShowModel] = useState(false);
  const { handleFileUpload, handleFileRemove } = useFileHandlers();
  const [showModal, setShowModal] = useState(false);
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? '';
  const { id } = useParams<{ id: string }>();
  const authHeader = `Bearer ${accessToken}`;
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();
  const [previewLabel, setPreviewLabel] = useState<string>('');
  const onSubmit = (data: Partial<InsecticideFormData>) => {
    if(data.partnerDetails) {
      data.partnerDetails.map((x) => {
       if(x.aadharNumber) {
        x.aadharNumber = encryptAadhaar(x.aadharNumber)
       }
      }) 
    }
    if(data.insecticideResponsiblePerson) {
      data.insecticideResponsiblePerson.map((x) => {
       if(x.responsiblePerson?.aadharNumber) {
        x.responsiblePerson.aadharNumber = encryptAadhaar(x.responsiblePerson.aadharNumber)
       }
      }) 
    }
    onNext(data);
  };

  const handlePrevious = () => {
    onPrevious();
  };

  useEffect(() => {
    if (applicationData.formData) {
      const insecticideResponsiblePersons = Array.isArray(applicationData.formData.insecticideResponsiblePerson)
        ? applicationData.formData?.insecticideResponsiblePerson
        : applicationData.formData?.insecticideResponsiblePerson
          ? Object.values(applicationData.formData.insecticideResponsiblePerson)
          : [];

      form.reset({
        insecticideApplicantQualification: {
          ...applicationData.formData.insecticideApplicantQualification,
          fatherName: applicationData.formData?.insecticideApplicantQualification?.fatherName || '',
          requiredDocs: getInitialDocs(applicationData.formData),
        },
        isPartnerDetails: applicationData.formData?.isPartnerDetails,
        partnerDetails:
          applicationData.formData.partnerDetails?.length > 0
            ? applicationData.formData?.partnerDetails
            : [
              {
                name: '',
                email: '',
                aadharNumber: '',
                mobileNumber: '',
                photo: {} as Document,
                isSalesTurnOver: undefined,
                address: {
                  doorNo: '',
                  location: '',
                  vtc: '',
                  mmc: '',
                  district: '',
                  pinCode: '',
                },
                requiredDocs: getInitialDocs(applicationData.formData),
              },
            ],
        insecticideResponsiblePerson: insecticideResponsiblePersons,
      });
    }
  }, [applicationData, form]);

  const getInitialDocs = (data?: InsecticideFormData): InsecticideApplicantRequiredDocs => ({
    proofOfAge: data?.insecticideApplicantQualification?.requiredDocs?.proofOfAge || [],
    proofOfExperience: data?.insecticideApplicantQualification?.requiredDocs?.proofOfExperience || [],
    salesTurnOver: data?.insecticideApplicantQualification?.requiredDocs?.salesTurnOver || [],
    aadharCard: data?.insecticideApplicantQualification?.requiredDocs?.aadharCard || [],
    qualificationCertificate: data?.insecticideApplicantQualification?.requiredDocs?.qualificationCertificate || [],
  });

  const [uploadDocuments, setUploadDocuments] = useState<InsecticideApplicantRequiredDocs>(() =>
    getInitialDocs(applicationData?.formData)
  );

  // Handler for retailApplicantQualification.requiredDocs
  const { handleFilesUpload: handleApplicantFilesUpload, handleFilesRemove: handleApplicantFilesRemove } =
    createDocumentHandlers<any>({
      form,
      setUploadDocuments,
      id,
      authHeader,
      showLoading,
      hideLoading,
      handleApiError,
      fieldPrefix: 'insecticideApplicantQualification.requiredDocs',
    });

  // Handler for partnerDetails.retailRequiredDocs
  const createPartnerDocumentHandlers = (index: number) =>
    createDocumentHandlers<any>({
      form,
      setUploadDocuments,
      id,
      authHeader,
      showLoading,
      hideLoading,
      handleApiError,
      fieldPrefix: `partnerDetails.${index}.requiredDocs`,
    });

  // Handler for retailResponsiblePerson.qualificationCertificate
  const createQualificationCertificateHandlers = (index: number) =>
    createDocumentHandlers<any>({
      form,
      setUploadDocuments,
      id,
      authHeader,
      showLoading,
      hideLoading,
      handleApiError,
      fieldPrefix: `insecticideResponsiblePerson.${index}`,
    });

  const handleFileUploadWrapper = async (files: Upload, fieldName: string, id: string, index?: number) => {
    const uploadedDoc = await handleFileUpload(files, fieldName, id);
    if (uploadedDoc) {
      form.clearErrors(fieldName);
      form.setValue(`partnerDetails.${index}.photo`, uploadedDoc);
    }
  };

  const handleFileRemoveWrapper = async (docUrl: string, fieldName: string, id: string, index?: number) => {
    await handleFileRemove(form, fieldName, docUrl, id, applicationData);
    form.setValue(fieldName, {} as Document); // Use null or appropriate default based on form schema
    form.trigger(fieldName); // Trigger validation
  };

  const handleResponsiblePersonUpload = async (files: Upload, fieldName: string, id: string, index?: number) => {
    const uploadedDoc = await handleFileUpload(files, fieldName, id);
    if (uploadedDoc) {
      form.setValue(`insecticideResponsiblePerson.${index}.applicantPhoto`, uploadedDoc);
    }
  };

  const handleResponsiblePersonRemove = async (docUrl: string, fieldName: string, id: string, index?: number) => {
    await handleFileRemove(form, fieldName, docUrl, id, applicationData);
    form.setValue(fieldName, {} as Document); // Use null or appropriate default based on form schema
    form.trigger(fieldName); // Trigger validation
  };

  const partnerDetails = watch('partnerDetails') || [];
  const lastPartnerIndex = partnerDetails.length - 1;
  const lastPartnerEntry = partnerDetails[lastPartnerIndex];

  const isLastPartnerEntryValid = lastPartnerEntry
  ? !!lastPartnerEntry?.name?.trim() &&
    !!lastPartnerEntry?.email?.trim() &&
    !!lastPartnerEntry?.aadharNumber?.trim() &&
    !!lastPartnerEntry?.mobileNumber?.trim() &&
    !!lastPartnerEntry?.photo?.url &&
    lastPartnerEntry?.requiredDocs?.aadharCard?.length > 0 &&
    lastPartnerEntry?.requiredDocs?.qualificationCertificate?.length > 0 &&
    lastPartnerEntry?.requiredDocs?.proofOfAge?.length > 0 &&
    lastPartnerEntry?.requiredDocs?.proofOfExperience?.length > 0 &&
    !!lastPartnerEntry?.address &&
    Object.keys(lastPartnerEntry?.address)?.length > 0 &&
    !!lastPartnerEntry?.photo
  : false;

  const isLastResponsiblePersonEntry = watch('insecticideResponsiblePerson') || [];
  const lastPersonIndex = isLastResponsiblePersonEntry.length - 1;
  const lastPersonEntry = isLastResponsiblePersonEntry[lastPersonIndex];

  const isLastResponsiblePersonEntryValid =
    lastPersonEntry?.personType &&
    lastPersonEntry?.responsiblePerson?.name?.trim() &&
    lastPersonEntry?.responsiblePerson?.age &&
    lastPersonEntry?.responsiblePerson?.mobileNumber?.trim() &&
    lastPersonEntry?.responsiblePerson?.qualification?.trim() &&
    lastPersonEntry?.applicantPhoto?.url &&
    lastPersonEntry.presentAddress?.location?.trim() &&
    lastPersonEntry.presentAddress?.district?.trim() &&
    lastPersonEntry.presentAddress?.doorNo?.trim() &&
    lastPersonEntry.presentAddress?.mmc?.trim() &&
    lastPersonEntry.presentAddress?.vtc?.trim() &&
    lastPersonEntry.presentAddress?.pinCode?.length === 6 &&
    lastPersonEntry.permanantAddress?.location?.trim() &&
    lastPersonEntry.permanantAddress?.district?.trim() &&
    lastPersonEntry.permanantAddress?.doorNo?.trim() &&
    lastPersonEntry.permanantAddress?.mmc?.trim() &&
    lastPersonEntry.permanantAddress?.vtc?.trim() &&
    lastPersonEntry.permanantAddress?.pinCode?.length === 6;

  const [declarationDetails, setDeclarationDetails] = useState<DeclarationDetails[] | null>(null);

  const applicationDetailsData = watch('insecticideApplicantQualification');
  const partnerDetailsData = watch('partnerDetails');
  const isPartnerDetailsAvailable = watch('isPartnerDetails')

const generateDeclarationPdf = useCallback(
  (
    qualificationData: InsecticideApplicantQualification | undefined,
    partnerData: InsecticidePartnerDetails[] | undefined,
  ) => {
    let pdfData: {
      name: string;
      fatherName: string;
      capacity: string;
      attestedBy: string;
    }[] = [];

    // Determine which data to use
    if (qualificationData && previewLabel === 'Applicant') {
      // Only applicant data
      const { name, fatherName } = qualificationData;
      pdfData = [{ name, fatherName, capacity: '', attestedBy: '' }];
    } else if (partnerData && partnerData.length > 0 && previewLabel === 'Partner') {
      // Only partner data
      pdfData = partnerData.map(({ name, fatherName }) => ({
        name,
        fatherName: fatherName ?? '',
        capacity: '',
        attestedBy: '',
      }));
    } else {
      // Invalid or mixed scenario
      console.error('Please provide either only applicant or only partner details');
      return Promise.resolve(null);
    }
    return generatePesticidesManufacturingDeclarationPreview(pdfData, previewLabel);
  },
  [previewLabel]
);


  const memoizedGeneratePdf = useCallback(
    () => {
      if (!applicationDetailsData && (!partnerDetailsData || partnerDetailsData.length === 0)) {
        return Promise.resolve(null); // Handle missing data
      }
      return generateDeclarationPdf(applicationDetailsData, partnerDetailsData, );
    },
    [generateDeclarationPdf, applicationDetailsData, partnerDetailsData] // Include both data sources
  );

  let Label = '';
  const handlePreview = (label: string, isApplicant: boolean) => {
    Label = label;
    setShowModal(true);
    if(isApplicant){
      setPreviewLabel("Applicant");
      setDeclarationDetails([applicationDetailsData]);
    }else{
      setPreviewLabel("Partner");
      setDeclarationDetails([partnerDetailsData]);
    }
  };

  // Handle "same as present" checkbox change for a specific index
  const handleSameAsPresentChange = (index: number, checked: boolean) => {
    const presentAddress = form.getValues(`insecticideResponsiblePerson.${index}.presentAddress`);
    form.setValue(`insecticideResponsiblePerson.${index}.isSameAsPresentAddress`, checked, {
      shouldValidate: false,
      shouldDirty: true,
    });

    if (checked) {
      form.setValue(`insecticideResponsiblePerson.${index}.permanantAddress`, presentAddress, {
        shouldValidate: true,
      });
    } else {
      form.setValue(
        `insecticideResponsiblePerson.${index}.permanantAddress`,
        {
          doorNo: '',
          location: '',
          district: '',
          mmc: '',
          vtc: '',
          pinCode: '',
        },
        { shouldValidate: true }
      );
    }
  };
  const onerror = (errors: any) => {
    console.log('error', errors);
  };

      useEffect(() => {
          if ( isPartnerDetailsAvailable === false) {
              form.setValue('partnerDetails.', []);
              form.clearErrors('partnerDetails.');
          }
      }, [isPartnerDetailsAvailable, form]);

  const handleIsSalesTurnOverChange = (index: number) => {
    const isSalesTurnOver = form.getValues(`partnerDetails.${index}.isSalesTurnOver`);
    if (!isSalesTurnOver) {
      form.setValue(`partnerDetails.${index}.requiredDocs.salesTurnOver`, [], { shouldValidate: true });
    }
    form.trigger(`partnerDetails.${index}.requiredDocs.salesTurnOver`);
  };

  return (
    <div>
      {showModal && (
        <OlmsPreviewModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          generatePdfFunction={memoizedGeneratePdf}
          fileName={previewLabel || 'Declaration Document'}
        />
      )}
      <FormProvider {...form}>
        <div>
          <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
            Applicant qualification & details
            <span className="text-olms-secondary-red">*</span>
          </h3>
        </div>
        <form onSubmit={handleSubmit(onSubmit, onerror)}>
          <div className="mb-7">
            <Text className="text-olms-primary-dark text-lg font-semibold mb-2">
              Qualification of the applicante personnel under Employment of the Applicant
            </Text>
          </div>
          <div className="mb-16 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
            <OlmsFormInput
              control={control}
              name="insecticideApplicantQualification.name"
              label="Full Name"
              placeholder="Name of the Personnel"
            />
            <OlmsFormInput
              control={control}
              name="insecticideApplicantQualification.fatherName"
              label="Father Name"
              placeholder="Father's name of the applicant"
            />
            <OlmsFormInput
              control={control}
              name="insecticideApplicantQualification.email"
              label="Email"
              placeholder="Enter Email"
              type="email"
            />
            <OlmsFormInput
              control={control}
              name="insecticideApplicantQualification.designation"
              label="Designation"
              placeholder="Designation"
            />
            <OlmsFormInput
              control={control}
              name="insecticideApplicantQualification.qualification"
              label="Qualification"
              placeholder="Enter Qualification (Optional)"
            />
            <OlmsFormInput
              control={control}
              name="insecticideApplicantQualification.experience"
              label="Experience in Selling Insecticides"
              placeholder="Experience in Selling Insecticides"
            />
            <OlmsFormInput
              control={control}
              name="insecticideApplicantQualification.salesTurnOver"
              label="Sales Turn Over"
              placeholder="Sales Turn Over"
            />
          </div>

          <div className='my-5'>
           <div className="mb-6">
              <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
              Please add partner details (if any)
             </Text>
            </div>
              <OlmsRadioField
                control={form.control}
                  name="isPartnerDetails"
                  options={[
                     { label: 'Yes', value: true },
                    { label: 'No', value: false },
                    ]}
                  />
          </div>

          {isPartnerDetailsAvailable && (

          <div className="rounded-lg border-2 border-olms-primary-argent bg-olms-primary-white p-6">
            <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
              Partner qualification & details
              <span className="text-olms-secondary-red">*</span>
            </h3>
            <Text className="text-olms-primary-dark text-lg font-semibold mb-2">
              B.Sc (Ag)/B.Sc Bio-Chemistry/ B.Sc Biotechnology/ B.Sc B.Z.C/ B.Sc Life Sciences/ One Year Diploma in
              Agriculture or Horticulture or Course content related to Plant Protection and Pesticides Management/
              Certificate course of twelve-week duration with one class a week in Insecticides Management from any
              State Agriculture University or Krishi Vigyan Kendras or National Institute of Agricultural Extension
              Management, Hyderabad or National Institute of Rural Development and Panchayati Raj or National
              Institute of Plant Health Management, Hyderabad, State Agricultural Management and Extension Training
              Institute, Central or State research institutes or any other Government recognised university or
              institute/ Any other / Exempted from Qualifications
            </Text>
            <DynamicArrayInput
              name="partnerDetails"
              form={form}
              defaultValue={{
                name: '',
                email: '',
                designation: '',
                aadharNumber: '',
                mobileNumber: '',
                address: {
                  doorNo: '',
                  location: '',
                  vtc: '',
                  mmc: '',
                  district: '',
                  pinCode: '',
                } as Address,
                photo: {} as Document,
                requiredDocs: {
                  proofOfAge: [],
                  proofOfExperience: [],
                  salesTurnOver: [],
                  aadharCard: [],
                  qualificationCertificate: [],
                } as InsecticideApplicantRequiredDocs,
                isSalesTurnOver: undefined,
              }}
              addButton={<span className="text-white">+ Add Partner</span>}
              disable={!isLastPartnerEntryValid}
              title="partnerDetails"
            >
              {(index: number) => {
                return (
                  <div
                    key={index}
                    className="w-full rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke space-y-4"
                  >
                    <Text className="text-olms-primary-dark text-md font-bold mb-2">Partner {index + 1}</Text>
                    <div className="grid grid-cols-4 gap-x-11 gap-y-7">
                      <OlmsFormInput
                        control={form.control}
                        name={`partnerDetails.${index}.name`}
                        label="Name of Person"
                        placeholder="Enter Name of a Person"
                      />
                      <OlmsFormInput
                        control={form.control}
                        name={`partnerDetails.${index}.email`}
                        label="Email"
                        placeholder="Email"
                      />
                      <OlmsFormInput
                        control={form.control}
                        name={`partnerDetails.${index}.mobileNumber`}
                        label="MobileNumber"
                        placeholder="Enter Mobile Number"
                        maxLength={10}
                      />
                      <OlmsAadhaarField form={form} name={`partnerDetails.${index}.aadharNumber`} />
                    </div>
                    <div className="mb-16 mt-8 w-full">
                      <AddressComponents namePrefix={`partnerDetails.${index}.address`} control={control} />
                    </div>
                    <OlmsDocsUpload
                      isPDFAllowed={false}
                      control={control}
                      name={`partnerDetails.${index}.photo`}
                      label="photo"
                      onFileUpload={(files: Upload) => handleFileUploadWrapper(files, `photo`, id, index)}
                      subLabel="Partner photo"
                      customText="passport size photo is preferable"
                      onRemove={(doc) =>
                        handleFileRemoveWrapper(doc, `partnerDetails.${index}.photo`, id, index)
                      }
                    />
    
                    <div className="mb-7">
                      <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
                        List of the required documents of applicant
                        <span className="text-olms-secondary-red">*</span>
                      </h3>
                      <div className="grid gap-x-20 gap-y-6">
                        {insecticidePartnerRequiredDocsList.map(({ key, text }: { key: string; text: string }) => (
                          <OlmsFileUpload
                            key={key}
                            control={form.control}
                            name={`partnerDetails.${index}.requiredDocs.${key}`}
                            label={key}
                            text={text}
                            onFileUpload={(files) => {
                              const { handleFilesUpload } = createPartnerDocumentHandlers(index);
                              handleFilesUpload(files, key as keyof InsecticideApplicantRequiredDocs);
                            }}
                            selectedFiles={
                              uploadDocuments[key as keyof InsecticideApplicantRequiredDocs]?.map(
                                (doc) => doc.name
                              ) || []
                            }
                            onRemove={(doc) => {
                              const { handleFilesRemove } = createPartnerDocumentHandlers(index);
                              handleFilesRemove(
                                doc,
                                key as keyof InsecticideApplicantRequiredDocs,
                                id,
                                applicationData as any
                              );
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                );
              }}
            </DynamicArrayInput>
          </div>
          )
          }

          <div>
            <h3 className="mb-7 mt-7 text-2xl font-semibold text-olms-primary-dark-blue">
              Responsible/Technical Person Details
              <span className="text-olms-secondary-red">*</span>
            </h3>
            <div className="mb-7">
              <Text className="text-olms-primary-dark text-lg font-semibold mb-2">
                B.Sc (Ag)/B.Sc Bio Chemistry/ B.Sc Biotechnology/ B.Sc B.Z.C/ B.Sc Life Sciences/ One Year Diploma
                in Agriculture or Horticulture or Course content related to Plant Protection and Pesticides
                Management/ Certificate course of twelve week duration with one class a week in Insecticides
                Management from any State Agriculture University or Krishi Vigyan Kendras or National Institute of
                Agricultural Extension Management, Hyderabad or National Institute of Rural Development and
                Panchayati Raj, or National Institute of Plant Health Management, Hyderabad, State Agricultural
                Management and Extension Training Institute, Central or State research institutes or any other
                Government recognized university or institute/ Any other
              </Text>
            </div>
            <div className="rounded-lg border-2 border-olms-primary-argent bg-olms-primary-white p-6">
              <DynamicArrayInput
                name="insecticideResponsiblePerson"
                form={form}
                defaultValue={{
                  responsiblePerson: {
                    name: '',
                    fatherName:"",
                    age: '',
                    mobileNumber: '',
                    qualification: '',
                    aadhaarNumber: '',
                    email: '',
                  },
                  applicantPhoto: {} as Document,
                  presentAddress: {
                    doorNo: '',
                    location: '',
                    vtc: '',
                    mmc: '',
                    district: '',
                    pinCode: '',
                  } as Address,
                  permanantAddress: {
                    doorNo: '',
                    location: '',
                    vtc: '',
                    mmc: '',
                    district: '',
                    pinCode: '',
                  } as Address,
                  isSameAsPresentAddress: false, // Add to default value
                  personType: '',
                }}
                addButton={<span className="text-white">+ Add Person</span>}
                disable={!isLastResponsiblePersonEntryValid}
                title="Responsible Person Details"
              >
                {(index: number) => {
                  const isSameAsPresentAddress = watch(
                    `insecticideResponsiblePerson.${index}.isSameAsPresentAddress`
                  );
                  const selectedPersonType = watch(
                    `insecticideResponsiblePerson.${index}.personType`
                  );

                  const personTypeLabel =
                    selectedPersonType === 'Both'
                      ? 'Responsible/Technical'
                      : selectedPersonType === 'Responsible_Person' ? 'Responsible' : selectedPersonType === 'Technical_Person' ? 'Technical' : '';

                  return (
                    <div
                      key={index}
                      className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke space-y-4"
                    >
                      <Text className="text-olms-primary-dark text-md font-bold mb-2">
                        Person {index + 1}
                      </Text>
                      <div className="mb-16 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
                      <OlmsDropdownField
                          control={form.control}
                          name={`insecticideResponsiblePerson.${index}.personType`}
                          label="Person Type"
                          placeholder="Select Person Type"
                          items={insecticidePersonType}
                        />

                        <OlmsFormInput
                          control={form.control}
                          name={`insecticideResponsiblePerson.${index}.responsiblePerson.name`}
                          label="Full Name"
                          placeholder="Name of the Responsible Person"
                        />
                        <OlmsFormInput
                          control={form.control}
                          name={`insecticideResponsiblePerson.${index}.responsiblePerson.fatherName`}
                          label="Father Name"
                          placeholder="Person Father’s Name"
                        />
                        <OlmsFormInput
                          control={form.control}
                          name={`insecticideResponsiblePerson.${index}.responsiblePerson.age`}
                          label="Age"
                          placeholder="Enter Age"
                          type="number"
                        />
                        <OlmsFormInput
                          control={form.control}
                          name={`insecticideResponsiblePerson.${index}.responsiblePerson.mobileNumber`}
                          label="Mobile Number"
                          placeholder="Enter Mobile Number"
                          maxLength={10}
                        />
                        <OlmsFormInput
                          control={form.control}
                          name={`insecticideResponsiblePerson.${index}.responsiblePerson.email`}
                          label="Email"
                          placeholder="Enter Email"
                          type="email"
                        />
                        <OlmsAadhaarField form={form} name={`insecticideResponsiblePerson.${index}.responsiblePerson.aadharNumber`}/>
                        <OlmsFormInput
                          control={form.control}
                          name={`insecticideResponsiblePerson.${index}.responsiblePerson.designation`}
                          label="Designation"
                          placeholder="Enter Designation"
                        />
                        <OlmsFormInput
                          control={form.control}
                          name={`insecticideResponsiblePerson.${index}.responsiblePerson.qualification`}
                          label="Qualification"
                          placeholder="Enter Qualification"
                        />
                      </div>
                      <div className="w-full mb-16 mt-8">
                        <OlmsDocsUpload
                          isPDFAllowed={false}
                          control={form.control}
                          name={`insecticideResponsiblePerson.${index}.applicantPhoto`}
                          label="applicantPhoto"
                          onFileUpload={(files: Upload) =>
                            handleResponsiblePersonUpload(files, `applicantPhoto`, id, index)
                          }
                          subLabel={`${personTypeLabel} Person Photo`}
                          customText="Passport size photo is preferable"
                          onRemove={(doc) =>
                            handleResponsiblePersonRemove(
                              doc,
                              `insecticideResponsiblePerson.${index}.applicantPhoto`,
                              (id ?? applicationData?.id) || '',
                              index
                            )                            
                          }
                        />
                      </div>
                      <Text className="text-olms-primary-dark-blue text-2xl font-semibold mt-7">
                        {personTypeLabel} Person present address{' '}
                        <span className="text-olms-secondary-red">*</span>
                      </Text>
                      <div className="mb-16 mt-8 w-full">
                        <AddressComponents
                          control={form.control}
                          namePrefix={`insecticideResponsiblePerson.${index}.presentAddress`}
                        />
                      </div>
                      <Text className="text-olms-primary-dark-blue text-2xl font-semibold mt-7">
                        {personTypeLabel} Person permanent address{' '}
                        <span className="text-olms-secondary-red">*</span>
                      </Text>
                      <div className="mt-4 flex items-center space-x-2">
                        <Checkbox
                          id={`sameAsPresent-${index}`}
                          name={`insecticideResponsiblePerson.${index}.isSameAsPresentAddress`}
                          checked={isSameAsPresentAddress === true}
                          onCheckedChange={(checked) =>
                            handleSameAsPresentChange(index, checked === true)
                          }
                          className="h-5 w-5"
                        />
                        <Text className="text-sm font-semibold text-olms-primary-dark-blue">
                          Same as Present Address
                        </Text>
                      </div>
                      <div className="mb-16 mt-8 w-full">
                        <AddressComponents
                          control={form.control}
                          namePrefix={`insecticideResponsiblePerson.${index}.permanantAddress`}
                        />
                      </div>
                    </div>
                  );
                }}
              </DynamicArrayInput>
            </div>
          </div>

          <div className="mt-6 w-full">
            <PreviewModal
              label="Self Declaration of the Applicant"
              onPreview={() => handlePreview('Download declaration doc', true)}
            />
            <PreviewModal
              label="Self Declaration of the Partner"
              onPreview={() => handlePreview('Download partner declaration doc', false)}
            />
          </div>

          <div className="flex justify-between mb-52 items-center">
            <Button
              type="button"
              onClick={handlePrevious}
              className="w-48 h-14 mt-7 mr-5  text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 border-olms-primary-green flex justify-between items-center"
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
