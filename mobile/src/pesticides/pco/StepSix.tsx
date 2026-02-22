import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PesticidesFumigationApplication } from '../../../shared/interfaces/pesticides/Fumigation/PesticidesFumigationApplication';
import { RequiredDocsForPesticidesFumigation } from '../../../shared/interfaces/pesticides/Fumigation/RequiredDocsForPesticidesFumigation';
import { stepSixPCO } from '../../../shared/utilities/document-preview/pesticides';
import { useSeeds } from '../../composable/seeds';
import { useLoadingSpinner } from '../../shared/components/OLMSLoading';
import { DocumentSchemaMobile } from '../../../shared/validation/schemas';
import { Upload } from '../../../shared/interfaces/document/document.interface';
import { formStyles } from '../../seeds/steps/formstyles';
import { Messages } from '../../../shared/utilities/messages';
import OLMSFileUploadItem from '../../shared/components/OLMSFileUploadItem';
import OLMSButton from '../../shared/components/OLMSButton';

interface Step {
  pesticidesData: PesticidesFumigationApplication;
  nextStep: (data: RequiredDocsForPesticidesFumigation) => void;
  prevStep: () => void;
}

const StepSix: React.FC<Step> = ({ pesticidesData, nextStep, prevStep }) => {
  const requiredDocsData =
    pesticidesData?.formData?.requiredDocsForPesticidesFumigation ??
    ({} as RequiredDocsForPesticidesFumigation);

  const { fileUpload, deleteUploadFile } = useSeeds();
  const { showLoading, hideLoading } = useLoadingSpinner();

  // const stepSixSchema = z.object({
  //   requiredDocsForPesticidesFumigation: z.object(
  //     Object.fromEntries(
  //       Object.keys(stepSixPCO).map((key) => [
  //         key,
  //         key === 'otherDocs'
  //           ? z.array(DocumentSchemaMobile).optional()
  //           : z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  //       ]),
  //     ),
  //   ),
  // });

  const stepSixSchema = z.object({
    copyOfSSIM: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    copyOfAffidavit: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    copyOfGST: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    copyOfPANCard: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    copyOfStoreRoomPlan: z
      .array(DocumentSchemaMobile)
      .nonempty('At least one document is required'),
    copyOfCertificateOfApproval: z
      .array(DocumentSchemaMobile)
      .nonempty('At least one document is required'),
    copyOfCertificateOfRecognition: z
      .array(DocumentSchemaMobile)
      .nonempty('At least one document is required'),
    copyOfOwnerShip: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    copyOfAcademics: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    copyOfStatementShowStock: z
      .array(DocumentSchemaMobile)
      .nonempty('At least one document is required'),
    copyOfStatementEssentialFumigation: z
      .array(DocumentSchemaMobile)
      .nonempty('At least one document is required'),
    attestedCopiesOfRegistrationCertificates: z
      .array(DocumentSchemaMobile)
      .nonempty('At least one document is required'),
    copiesOfPrincipalCertificates: z
      .array(DocumentSchemaMobile)
      .nonempty('At least one document is required'),
    copyOfSignedStatementonLicense: z
      .array(DocumentSchemaMobile)
      .nonempty('At least one document is required'),
    copyOfParticulars: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
    copyofDeclaration: z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
  });

  const  defaultValues : Partial<RequiredDocsForPesticidesFumigation> = {
      copyOfSSIM: requiredDocsData.copyOfSSIM ?? [],
      copyOfAffidavit: requiredDocsData.copyOfAffidavit ?? ([] as Document[]),
      copyOfGST: requiredDocsData.copyOfGST ?? ([] as Document[]),
      copyOfPANCard: requiredDocsData.copyOfPANCard ?? ([] as Document[]),
      copyOfStoreRoomPlan: requiredDocsData.copyOfStoreRoomPlan ?? ([] as Document[]),
      copyOfCertificateOfApproval:
        requiredDocsData.copyOfCertificateOfApproval ?? ([] as Document[]),
      copyOfCertificateOfRecognition:
        requiredDocsData.copyOfCertificateOfRecognition ?? ([] as Document[]),
      copyOfOwnerShip: requiredDocsData.copyOfOwnerShip ?? ([] as Document[]),
      copyOfAcademics: requiredDocsData.copyOfAcademics ?? ([] as Document[]),
      copyOfStatementShowStock: requiredDocsData.copyOfStatementShowStock ?? ([] as Document[]),
      copyOfStatementEssentialFumigation:
        requiredDocsData.copyOfStatementEssentialFumigation ?? ([] as Document[]),
      attestedCopiesOfRegistrationCertificates:
        requiredDocsData.attestedCopiesOfRegistrationCertificates ?? ([] as Document[]),
      copiesOfPrincipalCertificates:
        requiredDocsData.copiesOfPrincipalCertificates ?? ([] as Document[]),
      copyOfSignedStatementonLicense:
        requiredDocsData.copyOfSignedStatementonLicense ?? ([] as Document[]),
      copyOfParticulars: requiredDocsData.copyOfParticulars ?? ([] as Document[]),
      copyofDeclaration: requiredDocsData.copyofDeclaration ?? ([] as Document[]),
    }

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(stepSixSchema),
    mode: 'all',
   defaultValues
  });

  useEffect(() => {
    const defaultValues = {
      copyOfSSIM: requiredDocsData.copyOfSSIM ?? [],
      copyOfAffidavit: requiredDocsData.copyOfAffidavit ?? ([] as Document[]),
      copyOfGST: requiredDocsData.copyOfGST ?? ([] as Document[]),
      copyOfPANCard: requiredDocsData.copyOfPANCard ?? ([] as Document[]),
      copyOfStoreRoomPlan: requiredDocsData.copyOfStoreRoomPlan ?? ([] as Document[]),
      copyOfCertificateOfApproval:
        requiredDocsData.copyOfCertificateOfApproval ?? ([] as Document[]),
      copyOfCertificateOfRecognition:
        requiredDocsData.copyOfCertificateOfRecognition ?? ([] as Document[]),
      copyOfOwnerShip: requiredDocsData.copyOfOwnerShip ?? ([] as Document[]),
      copyOfAcademics: requiredDocsData.copyOfAcademics ?? ([] as Document[]),
      copyOfStatementShowStock: requiredDocsData.copyOfStatementShowStock ?? ([] as Document[]),
      copyOfStatementEssentialFumigation:
        requiredDocsData.copyOfStatementEssentialFumigation ?? ([] as Document[]),
      attestedCopiesOfRegistrationCertificates:
        requiredDocsData.attestedCopiesOfRegistrationCertificates ?? ([] as Document[]),
      copiesOfPrincipalCertificates:
        requiredDocsData.copiesOfPrincipalCertificates ?? ([] as Document[]),
      copyOfSignedStatementonLicense:
        requiredDocsData.copyOfSignedStatementonLicense ?? ([] as Document[]),
      copyOfParticulars: requiredDocsData.copyOfParticulars ?? ([] as Document[]),
      copyofDeclaration: requiredDocsData.copyofDeclaration ?? ([] as Document[]),
    };
    if (JSON.stringify(defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(defaultValues);
    }
  }, [pesticidesData, requiredDocsData, control, reset]);

  const handleDocumentUpload = async (
    field: keyof RequiredDocsForPesticidesFumigation,
    file: Upload,
  ) => {
    if (!file || !pesticidesData?.id) return;

    showLoading();
    try {
      const res = await fileUpload(pesticidesData.id, file);
       if (res && Array.isArray(res[field])) {
                const newDocs = res[field].map(({ name, id, url, label }) => ({ name, id, url, label }));
                const existingDocs = watch(`${field}`) || [];
                const updatedDocs = [...existingDocs, ...newDocs].filter(
                    (doc, index, self) =>
                        index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
                );
                setValue(`${field}`, updatedDocs, { shouldValidate: true });
            }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (
    field: keyof RequiredDocsForPesticidesFumigation,
    fileName: string,
  ) => {
    try {
      showLoading();
        const docs = watch(`${field}`) || [];
            const docToRemove = docs.find((doc) => doc.name === fileName);
            const updatedFormData: any = {
                ...pesticidesData,
                formData: {
                    ...pesticidesData.formData,
                    requiredDocs: {
                        ...pesticidesData.formData.requiredDocsForPesticidesFumigation,
                        [field]: docs.reduce((acc: Document[], doc) => {
                            if (doc.name === fileName) {
                                return acc;
                            } else {
                                return [...acc, doc];
                            }
                        }, [] as Document[]),
                    },
                },
            };
      if (docToRemove && pesticidesData.id)
        await deleteUploadFile(docToRemove.url, pesticidesData.id, updatedFormData);

      setValue(
                `${field}`,
                docs.filter((doc) => doc.name !== fileName),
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

  const handleStepSix = async (data: RequiredDocsForPesticidesFumigation) => {
    nextStep(data);
  };

  const handleStepSixError = (errors: unknown) => {
    console.log('handleStepSixError', JSON.stringify(errors));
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
          <OLMSFileUploadItem
            control={control}
            name="copyOfSSIM"
            label="copyOfSSIM"
            text= 'Copy of SSI/MSME/Certificate Of Incorporation (COI) / Memorandum of Articles of Association (MoA)/Partnership Deed / Resolution of the Board of Directors or Partners'
            handleSelectFile={(upload) => handleDocumentUpload('copyOfSSIM', upload)}
            handleRemoveFile={(name) => handleRemove('copyOfSSIM', name)}
            errorMessage={errors.copyOfSSIM?.message}
          />

          <OLMSFileUploadItem
            control={control}
            name="copyOfAffidavit"
            label="copyOfAffidavit"
            text="Copy of Affidavit of the Managing Director on NJS on worth of Rs.20/-"
            handleSelectFile={(upload) => handleDocumentUpload('copyOfAffidavit', upload)}
            handleRemoveFile={(name) => handleRemove('copyOfAffidavit', name)}
            errorMessage={errors.copyOfAffidavit?.message}
          />

          <OLMSFileUploadItem
            control={control}
            name="copyOfGST"
            label="copyOfGST"
            text="Copy of GST"
            handleSelectFile={(upload) => handleDocumentUpload('copyOfGST', upload)}
            handleRemoveFile={(name) => handleRemove('copyOfGST', name)}
            errorMessage={errors.copyOfGST?.message}
          />

          <OLMSFileUploadItem
            control={control}
            name="copyOfPANCard"
            label="copyOfPANCard"
            text="Copy of PAN Card"
            handleSelectFile={(upload) => handleDocumentUpload('copyOfPANCard', upload)}
            handleRemoveFile={(name) => handleRemove('copyOfPANCard', name)}
            errorMessage={errors.copyOfPANCard?.message}
          />

          <OLMSFileUploadItem
            control={control}
            name="copyOfStoreRoomPlan"
            label="copyOfStoreRoomPlan"
            text="Copy of Store Room Plan & Root Map of Unit Premises"
            handleSelectFile={(upload) => handleDocumentUpload('copyOfStoreRoomPlan', upload)}
            handleRemoveFile={(name) => handleRemove('copyOfStoreRoomPlan', name)}
            errorMessage={errors.copyOfStoreRoomPlan?.message}
          />

          <OLMSFileUploadItem
            control={control}
            name="copyOfCertificateOfApproval"
            label="copyOfCertificateOfApproval"
            text="Copy of Certificate of Approval & Registration of Fumigation Agency by PPA to GOI"
            handleSelectFile={(upload) =>
              handleDocumentUpload('copyOfCertificateOfApproval', upload)
            }
            handleRemoveFile={(name) => handleRemove('copyOfCertificateOfApproval', name)}
            errorMessage={errors.copyOfCertificateOfApproval?.message}
          />

          <OLMSFileUploadItem
            control={control}
            name="copyOfCertificateOfRecognition"
            label="copyOfCertificateOfRecognition"
            text="Copy of Certificate of Recognition & Accreditation of Fumigation Operator(s) along with verification & accreditation card by PPA to GOI."
            handleSelectFile={(upload) =>
              handleDocumentUpload('copyOfCertificateOfRecognition', upload)
            }
            handleRemoveFile={(name) => handleRemove('copyOfCertificateOfRecognition', name)}
            errorMessage={errors.copyOfCertificateOfRecognition?.message}
          />

          <OLMSFileUploadItem
            control={control}
            name="copyOfOwnerShip"
            label="copyOfOwnerShip"
            text="Copy of Ownership / Lease Agreement for office cum stock point"
            handleSelectFile={(upload) => handleDocumentUpload('copyOfOwnerShip', upload)}
            handleRemoveFile={(name) => handleRemove('copyOfOwnerShip', name)}
            errorMessage={errors.copyOfOwnerShip?.message}
          />

          <OLMSFileUploadItem
            control={control}
            name="copyOfAcademics"
            label="copyOfAcademics"
            text="Copy of Academic / Qualification Certificates of Fumigation Operator(s) - Copy of B.Sc., (Ag.) or B.Sc. Degree with Chemistry as a subject"
            handleSelectFile={(upload) => handleDocumentUpload('copyOfAcademics', upload)}
            handleRemoveFile={(name) => handleRemove('copyOfAcademics', name)}
            errorMessage={errors.copyOfAcademics?.message}
          />

          <OLMSFileUploadItem
            control={control}
            name="copyOfStatementShowStock"
            label="copyOfStatementShowStock"
            text="Copy of Statement showing existing stock particulars of insecticides used for Pest Control Operations"
            handleSelectFile={(upload) => handleDocumentUpload('copyOfStatementShowStock', upload)}
            handleRemoveFile={(name) => handleRemove('copyOfStatementShowStock', name)}
            errorMessage={errors.copyOfStatementShowStock?.message}
          />

          <OLMSFileUploadItem
            control={control}
            name="copyOfStatementEssentialFumigation"
            label="copyOfStatementEssentialFumigation"
            text="Copy of Statement on Essential Fumigation / Safety Equipment, Inspection and sampling kits for restricted insecticides."
            handleSelectFile={(upload) =>
              handleDocumentUpload('copyOfStatementEssentialFumigation', upload)
            }
            handleRemoveFile={(name) => handleRemove('copyOfStatementEssentialFumigation', name)}
            errorMessage={errors.copyOfStatementEssentialFumigation?.message}
          />

          <OLMSFileUploadItem
            control={control}
            name="attestedCopiesOfRegistrationCertificates"
            label="attestedCopiesOfRegistrationCertificates"
            text="Attested copies of Registration Certificates of the products issued by CIB & RC"
            handleSelectFile={(upload) =>
              handleDocumentUpload('attestedCopiesOfRegistrationCertificates', upload)
            }
            handleRemoveFile={(name) =>
              handleRemove('attestedCopiesOfRegistrationCertificates', name)
            }
            errorMessage={errors.attestedCopiesOfRegistrationCertificates?.message}
          />

          <OLMSFileUploadItem
            control={control}
            name="copiesOfPrincipalCertificates"
            label="copiesOfPrincipalCertificates"
            text="Copies of the Principal Certificates"
            handleSelectFile={(upload) =>
              handleDocumentUpload('copiesOfPrincipalCertificates', upload)
            }
            handleRemoveFile={(name) => handleRemove('copiesOfPrincipalCertificates', name)}
            errorMessage={errors.copiesOfPrincipalCertificates?.message}
          />

          <OLMSFileUploadItem
            control={control}
            name="copyOfSignedStatementonLicense"
            label="copyOfSignedStatementonLicense"
            text="Copy of Signed Statement on the details of Licenses obtained in other States"
            handleSelectFile={(upload) =>
              handleDocumentUpload('copyOfSignedStatementonLicense', upload)
            }
            handleRemoveFile={(name) => handleRemove('copyOfSignedStatementonLicense', name)}
            errorMessage={errors.copyOfSignedStatementonLicense?.message}
          />

          <OLMSFileUploadItem
            control={control}
            name="copyOfParticulars"
            label="copyOfParticulars"
            text="Copy of Particulars of Fee paid by the Applicant for an amount of Rs.1000/- per each place of operation (Head Of Account: 0401001070001000000VN, District- AP Capital Region, Treasury Pay & Accounts Office, DDO Code:27000102006)"
            handleSelectFile={(upload) => handleDocumentUpload('copyOfParticulars', upload)}
            handleRemoveFile={(name) => handleRemove('copyOfParticulars', name)}
            errorMessage={errors.copyOfParticulars?.message}
          />

          <OLMSFileUploadItem
            control={control}
            name="copyofDeclaration"
            label="copyofDeclaration"
            text="Copy of Declaration of the Applicant / Firm"
            handleSelectFile={(upload) => handleDocumentUpload('copyofDeclaration', upload)}
            handleRemoveFile={(name) => handleRemove('copyofDeclaration', name)}
            errorMessage={errors.copyofDeclaration?.message}
          />
        </View>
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
          title="Preview"
          onPress={handleSubmit(
            (data) => handleStepSix(data as unknown as RequiredDocsForPesticidesFumigation),
            handleStepSixError,
          )}
          rightIcon="chevron-forward"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </View>
  );
};

export default StepSix;
