
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  pesticideCoMarketingReqDocsSchema,
} from '@/sharedvalidation/pesticides-schemas';
import { Button } from '@/components/ui/button';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useEffect, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useLoading } from '@/hooks/use-loading';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import { CoMarketingDocList } from '@/sharedinterfaces/checkList/pestcides/marketing/coMarketingList';
import { PesticideCoMarketingApplication } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface';
import { PesticideCoMarketingFormData } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { PesticidesCoMarketingRequiredDocs, OwnOtherMarketingRequiredDocs, CoMarketingRequiredDocs } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingRequiredDocs';
import { z } from 'zod';

const isValidUnit = (unit: any): boolean => {
    // Define key fields that must have non-empty values
    const requiredFields = ['name', 'firmName', 'licenseNo', 'validity', 'licenseAuthority'];
    return requiredFields.some((field) => unit[field] && unit[field].toString().trim() !== '');
  };

export function PesticidesComarketingStepSeven({
  onPrevious,
  onNext,
  applicationData,
}: {
  onNext: (data: Partial<PesticideCoMarketingFormData>) => void;
  onPrevious: () => void;
  applicationData: PesticideCoMarketingApplication;
}) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? '';
  const { id } = useParams<{ id: string }>();
  const authHeader = `Bearer ${accessToken}`;
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();

  // Debug data
  console.log('applicationData.formData:', applicationData?.formData);
  const hasOwn = Array.isArray(applicationData?.formData?.ownManufactureUnitDetails) &&
    applicationData?.formData?.ownManufactureUnitDetails.some(isValidUnit) || Array.isArray(applicationData?.formData?.otherManufactureUnitDetails) &&
    applicationData?.formData?.otherManufactureUnitDetails.some(isValidUnit);

  const hasCoMarketing = Array.isArray(applicationData?.formData?.coMarketingManufactureUnitDetails) &&
    applicationData?.formData?.coMarketingManufactureUnitDetails.some(isValidUnit);
  console.log('hasOwn:', hasOwn, 'hasCoMarketing:', hasCoMarketing);


  const validationSchema = z.object({
    coMarketingApRequiredDocs: pesticideCoMarketingReqDocsSchema(hasOwn, hasCoMarketing),
  });
  const form = useForm({
    resolver: zodResolver(validationSchema),
    mode: 'all',
  });

  const onSubmit = (data: Partial<PesticideCoMarketingFormData>) => {
    console.log('data', data)
    onNext(data);
  };

  const getInitialDocs = (data?: PesticideCoMarketingFormData): PesticidesCoMarketingRequiredDocs => ({
    ownCoMarketingDocs: {
      requestLetter: data?.coMarketingApRequiredDocs?.ownCoMarketingDocs?.requestLetter || [],
      formIII: data?.coMarketingApRequiredDocs?.ownCoMarketingDocs?.formIII || [],
      affidavit: data?.coMarketingApRequiredDocs?.ownCoMarketingDocs?.affidavit || [],
      undertakingDocs: data?.coMarketingApRequiredDocs?.ownCoMarketingDocs?.undertakingDocs || [],
      resolutionCopy: data?.coMarketingApRequiredDocs?.ownCoMarketingDocs?.resolutionCopy || [],
      responsiblePersonDocs: data?.coMarketingApRequiredDocs?.ownCoMarketingDocs?.responsiblePersonDocs || [],
      authorizedPersonDocs: data?.coMarketingApRequiredDocs?.ownCoMarketingDocs?.authorizedPersonDocs || [],
      nonOffenceCertificate: data?.coMarketingApRequiredDocs?.ownCoMarketingDocs?.nonOffenceCertificate || [],
      qualityPerformanceCertificate: data?.coMarketingApRequiredDocs?.ownCoMarketingDocs?.qualityPerformanceCertificate || [],
      cibrcDocs: data?.coMarketingApRequiredDocs?.ownCoMarketingDocs?.cibrcDocs || [],
      leaflets: data?.coMarketingApRequiredDocs?.ownCoMarketingDocs?.leaflets || [],
      addressOfOffice: data?.coMarketingApRequiredDocs?.ownCoMarketingDocs?.addressOfOffice || [],
      declaration: data?.coMarketingApRequiredDocs?.ownCoMarketingDocs?.declaration || [],
      districtLicense: data?.coMarketingApRequiredDocs?.ownCoMarketingDocs?.districtLicense || [],
    },
    coMarketingDocs: {
      coMarketingRequestLetter: data?.coMarketingApRequiredDocs?.coMarketingDocs?.coMarketingRequestLetter || [],
      coMarketingformIII: data?.coMarketingApRequiredDocs?.coMarketingDocs?.coMarketingformIII || [],
      coMarketingEndorsement: data?.coMarketingApRequiredDocs?.coMarketingDocs?.coMarketingEndorsement || [],
      coMarketingAgreement: data?.coMarketingApRequiredDocs?.coMarketingDocs?.coMarketingAgreement || [],
      coMarketingChemistAffidavit: data?.coMarketingApRequiredDocs?.coMarketingDocs?.coMarketingChemistAffidavit || [],
      coMarketingUndertakingDocs: data?.coMarketingApRequiredDocs?.coMarketingDocs?.coMarketingUndertakingDocs || [],
      coMarketingQualityCert: data?.coMarketingApRequiredDocs?.coMarketingDocs?.coMarketingQualityCert || [],
      coMarketingCIBRCCert: data?.coMarketingApRequiredDocs?.coMarketingDocs?.coMarketingCIBRCCert || [],
      coMarketingLeaflets: data?.coMarketingApRequiredDocs?.coMarketingDocs?.coMarketingLeaflets || [],
    },
  });

  const [uploadDocuments, setUploadDocuments] = useState<PesticidesCoMarketingRequiredDocs>(() =>
    getInitialDocs(applicationData.formData)
  );


const ownCoMarketingDocHandlers = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: 'coMarketingApRequiredDocs.ownCoMarketingDocs',
  });
  
  const coMarketingDocHandlers = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: 'coMarketingApRequiredDocs.coMarketingDocs',
  });
  

  useEffect(() => {
    if (applicationData && applicationData.formData) {
      form.reset({
        coMarketingApRequiredDocs: {
          ownCoMarketingDocs: hasOwn ? applicationData.formData?.coMarketingApRequiredDocs?.ownCoMarketingDocs || {} : undefined,
          coMarketingDocs: hasCoMarketing ? applicationData.formData?.coMarketingApRequiredDocs?.coMarketingDocs || {} : undefined,
        },
      });
    }
  }, [applicationData, form, hasOwn, hasCoMarketing]);

  const onError  =(errors: any) => {
    console.log(errors, 'erros')
  }

  return (
    <div>
      <div className="mb-20 mt-7">
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit, onError)}>
            <div className="grid gap-x-20 gap-y-6">
              {hasOwn && (
                <div>
                  <h2 className="text-xl font-bold mb-4">{CoMarketingDocList[0].title}</h2>
                  <p className="text-gray-600 mb-4">{CoMarketingDocList[0].description}</p>
                  <div className="grid gap-x-20 gap-y-6">
                    {CoMarketingDocList[0].items?.map(({ key, text }) => (
                      <OlmsFileUpload
                        key={key}
                        control={form.control}
                        name={`coMarketingApRequiredDocs.ownCoMarketingDocs.${key}`}
                        label={key}
                        text={text}
                        onFileUpload={(files) =>
                        //   handleFilesUpload(files, `ownCoMarketingDocs.${key}` as keyof OwnCoMarketingRequiredDocs )
                        ownCoMarketingDocHandlers.handleFilesUpload(files, key as keyof OwnOtherMarketingRequiredDocs)
                        }
                        selectedFiles={
                          uploadDocuments.ownCoMarketingDocs?.[key as keyof OwnOtherMarketingRequiredDocs]?.map((doc) => doc.name) || []
                        }
                        onRemove={(doc) =>
                        //   handleFilesRemove(doc, `ownCoMarketingDocs.${key}` as keyof OwnCoMarketingRequiredDocs, id, applicationData)
                        ownCoMarketingDocHandlers.handleFilesRemove(doc, key as keyof OwnOtherMarketingRequiredDocs, id, applicationData)
                        }
                      />
                    ))}
                  </div>
                </div>
              )}

              {hasCoMarketing && (
                <div className="mt-8">
                  <h2 className="text-xl font-bold mb-4">{CoMarketingDocList[1].title}</h2>
                  <p className="text-gray-600 mb-4">{CoMarketingDocList[1].description}</p>
                  <div className="grid gap-x-20 gap-y-6">
                    {CoMarketingDocList[1].items?.map(({ key, text }) => (
                      <OlmsFileUpload
                        key={key}
                        control={form.control}
                        name={`coMarketingApRequiredDocs.coMarketingDocs.${key}`}
                        label={key}
                        text={text}
                        onFileUpload={(files) =>
                            coMarketingDocHandlers.handleFilesUpload(files, key as keyof CoMarketingRequiredDocs )
                          
                            // handleFilesUpload(files, `coMarketingDocs.${key}` as keyof CoMarketingRequiredDocs)
                        }
                        selectedFiles={
                          uploadDocuments.coMarketingDocs?.[key as keyof CoMarketingRequiredDocs]?.map((doc) => doc.name) || []
                        }
                        onRemove={(doc) =>
                            coMarketingDocHandlers.handleFilesRemove(doc, key as keyof CoMarketingRequiredDocs, id, applicationData)
                          
                            // handleFilesRemove(doc, `coMarketingDocs.${key}` as keyof CoMarketingRequiredDocs, id, applicationData)
                        }
                      />
                    ))}
                  </div>
                </div>
              )}

              {!(hasOwn || hasCoMarketing) && (
                <p className="text-gray-600">No manufacturing units selected. Please provide own or co-marketing unit details to upload documents.</p>
              )}
            </div>

            <div className="flex justify-between mb-52 items-center">
              <Button
                onClick={onPrevious}
                type="button"
                className="w-48 h-14 mr-5 mt-7 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 rounded-lg border-olms-primary-green flex justify-between items-center"
              >
                <ChevronLeft style={{ width: '30px', height: '30px' }} />
                <span className="flex-grow text-center">Prev</span>
              </Button>

              <Button
                type="submit"
                className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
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
    </div>
  );
}