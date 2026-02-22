import React, { useEffect, useMemo, useState } from 'react';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { FormProvider, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { fileValidation } from '@/sharedvalidation/validation-schema';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { SeedsStateNotifiedApplication } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedApplication.interface';
import { SeedsStateNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData';
import { RequiredDocumentsForNotified } from '@/sharedinterfaces/document/requiredDocuments.interface';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useLoading } from '@/hooks/use-loading';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { Text } from '@/components/ui/typography';
import { ResponsiblePersonType } from '@/sharedutilities/enum/responsiblePersonType';

export function StepFormSevenStateNotified({
  onNext,
  onPrevious,
  applicationData,
}: {
  onNext: (data: Partial<SeedsStateNotifiedFormData>) => void;
  onPrevious: () => void;
  applicationData: SeedsStateNotifiedApplication;
}) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken ?? '';
  const { id } = useParams<{ id: string }>();
  const authHeader = `Bearer ${accessToken}`;
  const { showLoading, hideLoading } = useLoading();
  const handleApiError = useApiErrorHandler();

  const documentsValidation = (isBoth: boolean) =>
    z.object({
      notifiedRequiredDocuments: z.object({
        uploadSignedFormA: fileValidation(),
        requestLetter: fileValidation(),
        proofOfOwnership: fileValidation(),
        legalCorrespondenceBioData: fileValidation(isBoth),
        dayToDayAdminBio: fileValidation(isBoth),
        bothBioData: fileValidation(isBoth ? false : true),
        selfDeclaration: fileValidation(),
        otherDocs: fileValidation(true),
        copyOfPlantRegistration: fileValidation(),
        processingFacility: fileValidation(),
        detailsOfFarmer: fileValidation(),
        detailsOfMarketPlan: fileValidation(),
        latestNotifiedBreeder: fileValidation(),
      }),
    });

  const isBoth = applicationData.formData?.responsiblePersons?.some(
    (person) => person.responsibleFor === ResponsiblePersonType.BOTH
  );

  const form = useForm({
    resolver: zodResolver(documentsValidation(isBoth)),
    mode: 'all',
  });

  type RequiredDocsFieldPaths = Exclude<keyof RequiredDocumentsForNotified, 'inspectionReport'>;

  const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    requestLetter: 'Request Letter of the Firm',
    uploadSignedFormA: 'Upload Signed Form-A',
    legalCorrespondenceBioData: 'Bio-data of person responsible for legal correspondence (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (ii) With age, residential address, AADHAAR No., phone No etc.',
    dayToDayAdminBio:
    'Nomination of authorized signatory of person responsible for day-to-day administration (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (ii) with age, residential address, AADHAAR No., phone No. etc. ',
    bothBioData:
    'Bio-data of person responsible for legal correspondence and day-to-day administration (i) on a non-judicial stamp paper of not less than Rs.100/- with notary bearing the responsibility of the compliance to terms & conditions of the license (ii) With age, residential address, AADHAAR No., phone No etc.',
    selfDeclaration:
    'In case of (i) Proprietorship firm- Self declaration (ii) Partnership firm- Partnership deed (iii) Private/Private Ltd -Memorandum of articles of association registered under companies Act (iv) Registered societies/Cooperatives/Federations Bye laws are to be furnished.',
    copyOfPlantRegistration: 'In case of rental premises of Sale/ Storage/ Processing & Packing Units - Lease agreement on a non-judicial stamp paper of not less than Rs.100/- duly furnishing (i) Purpose and period of lease, (ii) Schedule of property (iii) Lessee and Lessor signatures.',
    proofOfOwnership: 'Supporting tax receipts/ proof of owner ship of owner or lessor for Sale/ Storage/ Processing & Packing Units is to be furnished.',
    processingFacility: 'Details of processing facilities- (i) Details of machinery available, (ii) Crops that can be processed, (iii) Capacity of unit (iv) Certificate of APSSCA/SSCA (v) Electricity service connection particulars (vi)Lease agreement and the list of firms to whom the custom processing extended by the Lessor (in case of custom processing) etc.',
    latestNotifiedBreeder:
    'Latest Authentic original scanned copies of Purchase bills for Notified Breeder seed/Foundation seed/Parental lines duly mentioning the (i) Class of seed (ii) Label No.s/Tag No.s/Lot No.s (iii) date, Signature & stamp of SAU/ARS/ICAR/Govt Seed Supplying Agencies like AP Seeds, APOILFED, NSC etc.',
    detailsOfFarmer: 'Details of Farmer wise, variety wise seed production plan.',
    detailsOfMarketPlan: 'District wise Market plan.',
    otherDocs: 'Other documents if any relevant to Clause 5 of SCO,1983(Optional)',
  };

  const getInitialDocs = (data?: SeedsStateNotifiedFormData): RequiredDocumentsForNotified => ({
    uploadSignedFormA: data?.notifiedRequiredDocuments?.uploadSignedFormA ?? [],
    requestLetter: data?.notifiedRequiredDocuments?.requestLetter ?? [],
    proofOfOwnership: data?.notifiedRequiredDocuments?.proofOfOwnership ?? [],
    legalCorrespondenceBioData: data?.notifiedRequiredDocuments?.legalCorrespondenceBioData ?? [],
    dayToDayAdminBio: data?.notifiedRequiredDocuments?.dayToDayAdminBio ?? [],
    bothBioData: data?.notifiedRequiredDocuments?.bothBioData ?? [],
    selfDeclaration: data?.notifiedRequiredDocuments?.selfDeclaration ?? [],
    otherDocs: data?.notifiedRequiredDocuments?.otherDocs ?? [],
    copyOfPlantRegistration: data?.notifiedRequiredDocuments?.copyOfPlantRegistration ?? [],
    processingFacility: data?.notifiedRequiredDocuments?.processingFacility ?? [],
    detailsOfFarmer: data?.notifiedRequiredDocuments?.detailsOfFarmer ?? [],
    detailsOfMarketPlan: data?.notifiedRequiredDocuments?.detailsOfMarketPlan ?? [],
    latestNotifiedBreeder: data?.notifiedRequiredDocuments?.latestNotifiedBreeder ?? [],
  });

  const documentFields: RequiredDocsFieldPaths[] = useMemo(() => {
    return isBoth
      ? [
        'requestLetter',
        'uploadSignedFormA',
        'bothBioData',
        'selfDeclaration',
        'copyOfPlantRegistration',
        'proofOfOwnership',
        'processingFacility',
        'latestNotifiedBreeder',
        'detailsOfFarmer',
        'detailsOfMarketPlan',
        'otherDocs',
      ]
      : [
        'requestLetter',
        'uploadSignedFormA',
        'legalCorrespondenceBioData',
        'dayToDayAdminBio',
        'selfDeclaration',
        'copyOfPlantRegistration',
        'proofOfOwnership',
        'processingFacility',
        'latestNotifiedBreeder',
        'detailsOfFarmer',
        'detailsOfMarketPlan',
        'otherDocs',
      ];
  }, [isBoth]);

  const [uploadDocuments, setUploadDocuments] = useState<RequiredDocumentsForNotified>(() =>
    getInitialDocs(applicationData.formData)
  );

  const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
    form,
    setUploadDocuments,
    id,
    authHeader,
    showLoading,
    hideLoading,
    handleApiError,
    fieldPrefix: 'notifiedRequiredDocuments',
  });

  const onSubmit = (data: Partial<SeedsStateNotifiedFormData>) => {
    onNext(data);
  };

  useEffect(() => {
    if (applicationData && applicationData.formData) {
      form.reset({
        notifiedRequiredDocuments: {
          ...applicationData.formData?.notifiedRequiredDocuments,
        },
      });
    }
  }, [applicationData]);

  // const documentFields = [
  //   { key: 'uploadSignedFormA', text: 'Upload Signed Form-A.' },
  //   { key: 'requestLetter', text: 'Request Letter of the Firm.' },
  //   {
  //     key: 'proofOfOwnership',
  //     text: 'Proof of ownership or rental agreement if rent along with proof of ownership.',
  //   },
  //   {
  //     key: 'legalCorrespondenceBioData',
  //     text: 'Bio-data of person responsible for legal correspondence on a non-judicial stamp paper of not less than Rs.100/- with notary.',
  //   },
  //   {
  //     key: 'dayToDayAdminBio',
  //     text: 'Person responsible for day to day administration on a non-judicial stamp paper of not less than Rs.100/- with notary.',
  //   },
  //   {
  //     key: 'selfDeclaration',
  //     text: 'Copy of Self declaration of Proprietorship/ Partnership/ memorandum of articles of association if Registered Limited Company/ Registered Societies/ Cooperatives/ Federations - By laws are to be furnished.',
  //   },
  //   {
  //     key: 'copyOfPlantRegistration',
  //     text: 'In case of processing plant, copy of registration certificate issued by APSSCA.',
  //   },
  //   { key: 'processingFacility', text: 'Details of processing facilities.' },
  //   {
  //     key: 'detailsOfFarmer',
  //     text: 'Details of Farmer wise, variety wise and district wise seed production plan.',
  //   },
  //   { key: 'detailsOfMarketPlan', text: 'District wise Market plan.' },
  //   {
  //     key: 'latestNotifiedBreeder',
  //     text: 'Latest Authentic original scanned copies of Purchase bills for Notified Breeder seed/ Foundation seed/Parental lines.',
  //   },
  //   {
  //     key: 'otherDocs',
  //     text: 'Other documents if any relevant to Clause 5 of SCO,1983',
  //   },
  // ];

  return (
    <div>
      <div className="mb-20 mt-7">
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div>
              <Text className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
                List of the Required Documents <span className="text-olms-secondary-red">*</span>
              </Text>
            </div>
            <div className="grid gap-x-20 gap-y-6">
              {documentFields.map((field) => (
                <OlmsFileUpload
                  key={field}
                  control={form.control}
                  name={`notifiedRequiredDocuments.${field}` as keyof RequiredDocumentsForNotified}
                  label={field}
                  text={fieldToEnumMap[field]}
                  onFileUpload={(files) => handleFilesUpload(files, field as keyof RequiredDocumentsForNotified)}
                  selectedFiles={
                    uploadDocuments[field as keyof RequiredDocumentsForNotified]?.map(
                      (doc: Document) => doc.name
                    ) || []
                  }
                  onRemove={(doc: string) =>
                    handleFilesRemove(doc, field as keyof RequiredDocumentsForNotified, id, applicationData)
                  }
                />
              ))}
            </div>

            <div className="flex justify-end mb-52 items-center">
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
                <span className="flex-grow text-center">Finish</span>
                <ChevronRight style={{ width: '30px', height: '30px' }} />
              </Button>
            </div>
          </form>
        </FormProvider>
      </div>
    </div>
  );
}
