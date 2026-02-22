import { Button } from '@/components/ui/button';
import React, { useEffect } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { z } from 'zod';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { Text } from '@/components/ui/typography';
import { sourceCertificatesSchema } from '@/sharedvalidation/schemas';
import { SourceCertificateForm } from './sourceCertificateForm';
import { SeedsDistrictFormData } from '@/sharedinterfaces/seeds/district/seedsDistrictFormData';
import { SeedsDistrictApplication } from '@/sharedinterfaces/seeds/district/seedsDistrictApplication.interface';
import { SourceCertificate } from '@/sharedinterfaces/additionalInterfaces/sourceCertificate.interface';

export function StepFourDistrict({
  onNext,
  onPrevious,
  applicationData,
}: {
  onNext: (data: Partial<SeedsDistrictFormData>) => void;
  onPrevious: () => void;
  applicationData: SeedsDistrictApplication;
}) {
  const validationSchema = z.object({
    sourceCertificateDetails: z.array(sourceCertificatesSchema),
  });

  const form = useForm({
    resolver: zodResolver(validationSchema),
    mode: 'all',
  });

  const { handleSubmit, formState, reset } = form;

  useEffect(() => {
    if (applicationData?.formData?.sourceCertificateDetails) {
      const sourceCertificates: SourceCertificate[] = Array.isArray(applicationData.formData.sourceCertificateDetails)
        ? applicationData.formData.sourceCertificateDetails
        : Object.values(applicationData.formData.sourceCertificateDetails) as SourceCertificate[];

      reset({
        sourceCertificateDetails: sourceCertificates,
      });
    }
  }, [applicationData, reset]);

  const onSubmit = (data: Partial<SeedsDistrictFormData>) => {
    onNext(data);
  };

  return (
    <FormProvider {...form}>
      <div>
        <Text className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">
          Details of seeds to be handled <span className="text-olms-secondary-red">*</span>
        </Text>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="w-full rounded-lg border-2 border-[#C1C1C1] p-6">
          <Text className="text-md text-left font-semibold text-black">Source Certificate</Text>
          <DynamicArrayInput
            form={form}
            name="sourceCertificateDetails"
            defaultValue={{
              slNo: '',
              firmName: '',
              firmAddress: '',
              licenseNumber: '',
              expiryDate: '',
              cropKind: [],
              sourceCertificate: []
            }}
            addButton={<span className="text-white">+ Add Certificate</span>}
            disable={!formState.isValid}
            title='Source Certificate'
          >
            {(index: number) => (
              <div className="mt-4 w-full rounded-lg border-2 border-[#C1C1C1] p-6">
                <Text className="text-md mb-4 text-left font-semibold text-black">
                  Source Certificate {index + 1}
                </Text>
                <SourceCertificateForm form={form} applicationData={applicationData} namePrefix={`sourceCertificateDetails.${index}`} />
              </div>
            )}
          </DynamicArrayInput>
        </div>

          <div className="mb-52 flex items-center justify-end">
            <Button
              onClick={onPrevious}
              type="button"
              className="mr-5 mt-7 flex h-14 w-48 items-center justify-between rounded-lg rounded-md border-2 border-olms-primary-green bg-olms-primary-white px-4 py-5 text-xl text-olms-primary-green hover:opacity-90 focus:outline-none"
            >
              <ChevronLeft style={{ width: '30px', height: '30px' }} />
              <span className="flex-grow text-center">Prev</span>
            </Button>

            <Button
              type="submit"
              className="mt-7 h-14 w-48 rounded-md bg-olms-linear-gradient px-4 py-4 text-xl text-white hover:opacity-90 focus:outline-none"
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
  );
}
