
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
    pesticideMarketingByOtherReqDocsSchema,
} from '@/sharedvalidation/pesticides-schemas';
import { Button } from '@/components/ui/button';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useEffect, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useLoading } from '@/hooks/use-loading';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import { PesticideMarketingByOthersFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import { PesticideMarketingByOthersApplication } from '@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface';
import { PesticideMarketingByOthersRequiredDocs, OtherMarketersRequiredDocs } from "@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersRequiredDocs.interface";
import {  OwnOtherMarketingRequiredDocs, CoMarketingRequiredDocs } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingRequiredDocs';
import { z } from 'zod';
import { CoMarketingDocList } from '@/sharedinterfaces/checkList/pestcides/marketing/coMarketingList';

const isValidUnit = (unit: any): boolean => {
    // Define key fields that must have non-empty values
    const requiredFields = ['name', 'firmName', 'licenseNo', 'validity', 'licenseAuthority'];
    return requiredFields.some((field) => unit[field] && unit[field].toString().trim() !== '');
  };

export function PesticidesMarketingByOthersStepSeven({
  onPrevious,
  onNext,
  applicationData,
}: {
  onNext: (data: Partial<PesticideMarketingByOthersFormData>) => void;
  onPrevious: () => void;
  applicationData: PesticideMarketingByOthersApplication;
}) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? '';
  const { id } = useParams<{ id: string }>();
  const authHeader = `Bearer ${accessToken}`;
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();

  // Debug data
  console.log('applicationData.formData:', applicationData?.formData);
  const hasOwn = Array.isArray(applicationData?.formData?.manufacturingUnitWithinAp) &&
    applicationData?.formData?.manufacturingUnitWithinAp.some(isValidUnit) || Array.isArray(applicationData?.formData?.manufacturingUnitsOtherThanAp) &&
    applicationData?.formData?.manufacturingUnitsOtherThanAp.some(isValidUnit);

  const hasCoMarketing = Array.isArray(applicationData?.formData?.coMarketingbyOthersManufacturingUnit) &&
    applicationData?.formData?.coMarketingbyOthersManufacturingUnit.some(isValidUnit);
  console.log('hasOwn:', hasOwn, 'hasCoMarketing:', hasCoMarketing);


      const validationSchema = z.object({
        marketingByOthersRequiredDocs: pesticideMarketingByOtherReqDocsSchema(hasOwn, hasCoMarketing)

    })
  const form = useForm({
    resolver: zodResolver(validationSchema),
    mode: 'all',
  });

  const onSubmit = (data: Partial<PesticideMarketingByOthersFormData>) => {
    console.log('data', data)
    onNext(data);
  };

  const getInitialDocs = (data?: PesticideMarketingByOthersFormData): PesticideMarketingByOthersRequiredDocs => ({
    ownMarketingByOtherDocs: {
      requestLetter: data?.marketingByOthersRequiredDocs?.ownMarketingByOtherDocs?.requestLetter || [],
      formIII: data?.marketingByOthersRequiredDocs?.ownMarketingByOtherDocs?.formIII || [],
      affidavit: data?.marketingByOthersRequiredDocs?.ownMarketingByOtherDocs?.affidavit || [],
      undertakingDocs: data?.marketingByOthersRequiredDocs?.ownMarketingByOtherDocs?.undertakingDocs || [],
      resolutionCopy: data?.marketingByOthersRequiredDocs?.ownMarketingByOtherDocs?.resolutionCopy || [],
      responsiblePersonDocs: data?.marketingByOthersRequiredDocs?.ownMarketingByOtherDocs?.responsiblePersonDocs || [],
      authorizedPersonDocs: data?.marketingByOthersRequiredDocs?.ownMarketingByOtherDocs?.authorizedPersonDocs || [],
      nonOffenceCertificate: data?.marketingByOthersRequiredDocs?.ownMarketingByOtherDocs?.nonOffenceCertificate || [],
      qualityPerformanceCertificate: data?.marketingByOthersRequiredDocs?.ownMarketingByOtherDocs?.qualityPerformanceCertificate || [],
      cibrcDocs: data?.marketingByOthersRequiredDocs?.ownMarketingByOtherDocs?.cibrcDocs || [],
      leaflets: data?.marketingByOthersRequiredDocs?.ownMarketingByOtherDocs?.leaflets || [],
      addressOfOffice: data?.marketingByOthersRequiredDocs?.ownMarketingByOtherDocs?.addressOfOffice || [],
      declaration: data?.marketingByOthersRequiredDocs?.ownMarketingByOtherDocs?.declaration || [],
      districtLicense: data?.marketingByOthersRequiredDocs?.ownMarketingByOtherDocs?.districtLicense || [],
    },
    coMarketingByOthersDocs: {
      coMarketingRequestLetter: data?.marketingByOthersRequiredDocs?.coMarketingByOthersDocs?.coMarketingRequestLetter || [],
      coMarketingformIII: data?.marketingByOthersRequiredDocs?.coMarketingByOthersDocs?.coMarketingformIII || [],
      coMarketingEndorsement: data?.marketingByOthersRequiredDocs?.coMarketingByOthersDocs?.coMarketingEndorsement || [],
      coMarketingAgreement: data?.marketingByOthersRequiredDocs?.coMarketingByOthersDocs?.coMarketingAgreement || [],
      coMarketingChemistAffidavit: data?.marketingByOthersRequiredDocs?.coMarketingByOthersDocs?.coMarketingChemistAffidavit || [],
      coMarketingUndertakingDocs: data?.marketingByOthersRequiredDocs?.coMarketingByOthersDocs?.coMarketingUndertakingDocs || [],
      coMarketingQualityCert: data?.marketingByOthersRequiredDocs?.coMarketingByOthersDocs?.coMarketingQualityCert || [],
      coMarketingCIBRCCert: data?.marketingByOthersRequiredDocs?.coMarketingByOthersDocs?.coMarketingCIBRCCert || [],
      coMarketingLeaflets: data?.marketingByOthersRequiredDocs?.coMarketingByOthersDocs?.coMarketingLeaflets || [],
    },
    otherMarketersDocs: {
      marketersEndorsement: data?.marketingByOthersRequiredDocs?.otherMarketersDocs?.marketersEndorsement || [],
      marketersAgreement: data?.marketingByOthersRequiredDocs?.otherMarketersDocs?.marketersAgreement || [],
      marketersLeaflets: data?.marketingByOthersRequiredDocs?.otherMarketersDocs?.marketersLeaflets || [],
      otherMarketersPL: data?.marketingByOthersRequiredDocs?.otherMarketersDocs?.otherMarketersPL || [],
      marketersPC: data?.marketingByOthersRequiredDocs?.otherMarketersDocs?.marketersPC || [],
    }
  });

  const [uploadDocuments, setUploadDocuments] = useState<PesticideMarketingByOthersRequiredDocs>(() =>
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
    fieldPrefix: 'marketingByOthersRequiredDocs.ownMarketingByOtherDocs',
  });
  
  const coMarketingDocHandlers = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: 'marketingByOthersRequiredDocs.coMarketingByOthersDocs',
  });
  const otherMarketersDocHandlers = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: 'marketingByOthersRequiredDocs.otherMarketersDocs',
  });
  

  useEffect(() => {
    if (applicationData && applicationData.formData) {
      form.reset({
        marketingByOthersRequiredDocs: {
            ownMarketingByOtherDocs: hasOwn ? applicationData.formData?.marketingByOthersRequiredDocs?.ownMarketingByOtherDocs || {} : undefined,
          coMarketingByOthersDocs: hasCoMarketing ? applicationData.formData?.marketingByOthersRequiredDocs?.coMarketingByOthersDocs || {} : undefined,
          otherMarketersDocs: applicationData.formData?.marketingByOthersRequiredDocs?.otherMarketersDocs || {},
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
                    {CoMarketingDocList[0].items.map(({ key, text }) => (
                      <OlmsFileUpload
                        key={key}
                        control={form.control}
                        name={`marketingByOthersRequiredDocs.ownMarketingByOtherDocs.${key}`}
                        label={key}
                        text={text}
                        onFileUpload={(files) =>
                        //   handleFilesUpload(files, `ownCoMarketingDocs.${key}` as keyof OwnCoMarketingRequiredDocs )
                        ownCoMarketingDocHandlers.handleFilesUpload(files, key as keyof OwnOtherMarketingRequiredDocs)
                        }
                        selectedFiles={
                          uploadDocuments.ownMarketingByOtherDocs?.[key as keyof OwnOtherMarketingRequiredDocs]?.map((doc) => doc.name) || []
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
                    {CoMarketingDocList[1].items.map(({ key, text }) => (
                      <OlmsFileUpload
                        key={key}
                        control={form.control}
                        name={`marketingByOthersRequiredDocs.coMarketingByOthersDocs.${key}`}
                        label={key}
                        text={text}
                        onFileUpload={(files) =>
                            coMarketingDocHandlers.handleFilesUpload(files, key as keyof CoMarketingRequiredDocs)
                          
                            // handleFilesUpload(files, `coMarketingDocs.${key}` as keyof CoMarketingRequiredDocs)
                        }
                        selectedFiles={
                          uploadDocuments.coMarketingByOthersDocs?.[key as keyof CoMarketingRequiredDocs]?.map((doc) => doc.name) || []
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
              {/* {hasMarketers && ( */}
                <div className="mt-8">
                  <h2 className="text-xl font-bold mb-4">{CoMarketingDocList[2].title}</h2>
                  <p className="text-gray-600 mb-4">{CoMarketingDocList[2].description}</p>
                  <div className="grid gap-x-20 gap-y-6">
                    {CoMarketingDocList[2].items.map(({ key, text }) => (
                      <OlmsFileUpload
                        key={key}
                        control={form.control}
                        name={`marketingByOthersRequiredDocs.otherMarketersDocs.${key}`}
                        label={key}
                        text={text}
                        onFileUpload={(files) =>
                            otherMarketersDocHandlers.handleFilesUpload(files, key as keyof OtherMarketersRequiredDocs) 
                          
                            // handleFilesUpload(files, `coMarketingDocs.${key}` as keyof CoMarketingRequiredDocs)
                        }
                        selectedFiles={
                          uploadDocuments.otherMarketersDocs?.[key as keyof OtherMarketersRequiredDocs]?.map((doc) => doc.name) || []
                        }
                        onRemove={(doc) =>
                            otherMarketersDocHandlers.handleFilesRemove(doc, key as keyof OtherMarketersRequiredDocs, id, applicationData)
                          
                            // handleFilesRemove(doc, `coMarketingDocs.${key}` as keyof CoMarketingRequiredDocs, id, applicationData)
                        }
                      />
                    ))}
                  </div>
                </div>
              {/* )} */}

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