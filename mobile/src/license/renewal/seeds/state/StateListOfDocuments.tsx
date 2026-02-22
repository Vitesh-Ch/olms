import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  StateRenewalDocs,
  SeedsRenewalFormData,
} from '../../../../../shared/interfaces/seeds/renewal/renewalAmendment';
import { useSeeds } from '../../../../composable/seeds';
import { useLoadingSpinner } from '../../../../shared/components/OLMSLoading';
import { Document, Upload } from '../../../../../shared/interfaces/document/document.interface';
import { formStyles } from '../../../../seeds/steps/formstyles';
import { Messages } from '../../../../../shared/utilities/messages';
import OLMSButton from '../../../../shared/components/OLMSButton';
import OLMSFileUploadItem from '../../../../shared/components/OLMSFileUploadItem';
import { z } from 'zod';
import { DocumentSchemaMobile } from '../../../../../shared/validation/schemas';
import { SeedsApplicationType } from '../../../../../shared/interfaces/seeds/seedsTypes';
import { Applicant } from '../../../../../shared/interfaces/applicant/Applicant.interface';
import { Address } from '../../../../../shared/interfaces/address/address.interface';
import { FirmDetails } from '../../../../../shared/interfaces/additionalInterfaces/firmDetails.interface';
import { ChallanDetails } from '../../../../../shared/interfaces/additionalInterfaces/challanDetails.interface';

interface Step {
  seedsApplication: SeedsApplicationType;
  nextStep: (data: Partial<SeedsRenewalFormData>) => void;
  prevStep: () => void;
}

const StateListOfDocuments: React.FC<Step> = ({ seedsApplication, nextStep, prevStep }) => {
  const requiredDocsData =
    seedsApplication?.renewalData?.formData?.requiredDocsForState ?? ({} as StateRenewalDocs);

  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  // Define the correct document fields based on web implementation
  const stateDocumentFields = {
    requestLetterOfTheFirm: 'Request Letter of the Firm',
    formC: 'Form-C (Duly signed by person to whom license issued.)',
    originalSeedLicense: 'Original Seed License (Do not upload Photostat copy)',
    seedSales: 'Seed sales particulars for 3 years.',
    nonConvictionCertificate: 'Self certified latest Non Conviction Certificate stating that the applicant has not been convicted under the EC Act, 1955 or any order issued thereunder within three years preceding the date of application.',
    rentalPremises: 'In case of rental premises of Sale/ Storage/ Processing & Packing Units - Lease agreement on a non-judicial stamp paper of not less than Rs.100/- duly furnishing (i) Purpose and period of lease, (ii) Schedule of property (iii) Lessee and Lessor signatures.',
    proofOfOwnership: 'Supporting tax receipts/ proof of owner ship of owner or lessor for Sale/ Storage/ Processing & Packing Units is to be furnished.',
    validRandDCertificate: 'Valid R&D Certificate - DSIR certificate (In House recognition of R&D Unit) or Certificate issued by IIHR in case of Horticulture crops.',
    RandDFacilities: 'R & D facilities available duly mentioning all the particulars of the Breeder of the firm.',
    validLeaseAgreement: 'Valid Lease agreement/ sale deed of R&D Farm on a non-judicial stamp paper of not less than Rs100/- with (i) extent of farm land (minimum-5 Acres (ii) lease period - 3 years (minimum) (iii) Source of irrigation.',
    otherDocs: 'Other Documents Relevant to Clause 5 of SCO, 1983 (if any)',
  };

  const documentsSchema = z.object({
    requiredDocsForState: z.object({
      requestLetterOfTheFirm: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      formC: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      originalSeedLicense: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      seedSales: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      nonConvictionCertificate: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      rentalPremises: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      proofOfOwnership: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      validRandDCertificate: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      RandDFacilities: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      validLeaseAgreement: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      otherDocs: z.array(DocumentSchemaMobile).optional(),
    }),
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(documentsSchema),
    mode: 'all',
    defaultValues: {
      requiredDocsForState: {
        requestLetterOfTheFirm: requiredDocsData.requestLetterOfTheFirm ?? ([] as Document[]),
        formC: requiredDocsData.formC ?? ([] as Document[]),
        originalSeedLicense: requiredDocsData.originalSeedLicense ?? ([] as Document[]),
        seedSales: requiredDocsData.seedSales ?? ([] as Document[]),
        nonConvictionCertificate: requiredDocsData.nonConvictionCertificate ?? ([] as Document[]),
        rentalPremises: requiredDocsData.rentalPremises ?? ([] as Document[]),
        proofOfOwnership: requiredDocsData.proofOfOwnership ?? ([] as Document[]),
        validRandDCertificate: requiredDocsData.validRandDCertificate ?? ([] as Document[]),
        RandDFacilities: requiredDocsData.RandDFacilities ?? ([] as Document[]),
        validLeaseAgreement: requiredDocsData.validLeaseAgreement ?? ([] as Document[]),
        otherDocs: requiredDocsData.otherDocs ?? ([] as Document[]),
      },
    },
  });

  useEffect(() => {
    const defaultValues = {
      requiredDocsForState: requiredDocsData,
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [seedsApplication, requiredDocsData, control, reset]);

  const handleDocumentUpload = async (field: keyof StateRenewalDocs, file: Upload) => {
    if (!file || !seedsApplication?.id) return;

    showLoading();
    try {
      const res = await fileUpload(seedsApplication.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url, label }) => ({ name, id, url, label }));

        const existingDocs = watch(`requiredDocsForState.${field}` as any) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(`requiredDocsForState.${field}` as any, updatedDocs, { shouldValidate: true });
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (field: keyof StateRenewalDocs, fileName: string) => {
    try {
      showLoading();
      const docs = watch(`requiredDocsForState.${field}` as any) || [];
      const docToRemove = docs.find((doc: any) => doc.name === fileName);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const updatedApplication: SeedsApplicationType = {
        ...seedsApplication,
        renewalData: {
          ...seedsApplication.renewalData,
          challanDetails: seedsApplication.renewalData?.challanDetails || {} as ChallanDetails,
          formData: {
            ...seedsApplication.renewalData?.formData,
            // challanDetails: {
            //   ...seedsApplication?.renewalData?.formData?.challanDetails
            // },
            requiredDocsForState: {
              ...seedsApplication.renewalData?.formData?.requiredDocsForState,
              [field]: docs.reduce((acc: Document[], doc: any) => {
                if ((doc as any).name === fileName) {
                  return acc;
                } else {
                  return [...acc, doc];
                }
              }, [] as Document[]),
            },
            // Ensure required fields are present
            applicantDetails: seedsApplication.renewalData?.formData?.applicantDetails || {} as Applicant,
            postalAddress: seedsApplication.renewalData?.formData?.postalAddress || {} as Address,
            firmDetails: seedsApplication.renewalData?.formData?.firmDetails || {} as FirmDetails,
            saleAddress: seedsApplication.renewalData?.formData?.saleAddress || {} as Address,
            storageAddresses: seedsApplication.renewalData?.formData?.storageAddresses || [],
            processingAddresses: seedsApplication.renewalData?.formData?.processingAddresses || [],
            rdPersonalDetails: seedsApplication.renewalData?.formData?.rdPersonalDetails || {},
            rAndDFarm: seedsApplication.renewalData?.formData?.rAndDFarm || [],
            responsiblePersons: seedsApplication.renewalData?.formData?.responsiblePersons || [],
            notifiedKinds: seedsApplication.renewalData?.formData?.notifiedKinds || [],
            nonNotifiedVarieties: seedsApplication.renewalData?.formData?.nonNotifiedVarieties || [],
          } as SeedsRenewalFormData
        },
      };
      if (docToRemove && seedsApplication.id)
        await deleteUploadFile((docToRemove as any).url, seedsApplication.id, updatedApplication);

      setValue(
        `requiredDocsForState.${field}` as any,
        docs.filter((doc: any) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const handlePrevious = () => {
    prevStep();
  };

  const handleStepSix = async (data: Partial<SeedsRenewalFormData>) => {

    nextStep(data);
  };

  return (
    <View style={formStyles.sixth_form_head}>
      <View style={formStyles.sixth_form}>
        <View style={formStyles.header_view}>
          <Text style={formStyles.sixth_header_text}>
            {Messages.ApplicantFormMessages.six_header_text}
          </Text>
          <Text style={formStyles.asterisk}>{Messages.ApplicantFormMessages.asterisk}</Text>
        </View>
        <View>
          {Object.entries(stateDocumentFields).map(([key, text]) => (
            <View key={key}>
              <OLMSFileUploadItem
                control={control}
                text={text}
                name={`requiredDocsForState.${key}` as any}
                label={key}
                handleSelectFile={(upload) =>
                  handleDocumentUpload(key as keyof StateRenewalDocs, upload)
                }
                handleRemoveFile={(name) => handleRemove(key as keyof StateRenewalDocs, name)}
                errorMessage={(errors.requiredDocsForState as any)?.[key]?.message}
              />
            </View>
          ))}
        </View>

        <View style={formStyles.buttonContainer}>
          <OLMSButton
            title={Messages.DisplayMessages.prev}
            onPress={handlePrevious}
            isPrev={true}
            leftIcon="chevron-back"
            buttonSizeStyle={formStyles.nextButtonSize}
            buttonStyle={formStyles.buttonText}
            linearColors={['#fff', '#fff']}
          />
          <OLMSButton
            title="Next"
            onPress={handleSubmit(handleStepSix)}
            rightIcon="chevron-forward"
            buttonSizeStyle={formStyles.nextButtonSize}
            buttonStyle={formStyles.PreviewButton}
          />
        </View>
      </View>
    </View>
  );
};

export default StateListOfDocuments;
