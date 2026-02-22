import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useMemo, useState } from 'react';
import { Path, set, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';
import { Messages } from '../../../../shared/utilities/messages';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import { theme } from '../../../theme/core';
import { Document, Upload } from '../../../../shared/interfaces/document/document.interface';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { useSeeds } from '../../../composable/seeds';
import { AadharNumberValidation, addressValidation, ageValidation, emailValidation, EncryptedAadhaarValidation, ImageSchemaMobile, mobileNumberValidation, nameValidation } from '../../../../shared/validation/validation-schema';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import OLMSCheckbox from '../../../shared/components/OLMSCheckbox';
import { InsecticideApplication } from '../../../../shared/interfaces/pesticides/insecticide/insecticideApplication.interface';
import { InsecticideFormData } from '../../../../shared/interfaces/pesticides/insecticide/insecticideFormData.interface';
import { InsecticideApplicantRequiredDocs } from '../../../../shared/interfaces/pesticides/insecticide/insecticideApplicantRequiredDocs.interface';
import { InsecticidePartnerDetails } from '../../../../shared/interfaces/pesticides/insecticide/insecticidePartnerDetails.interface';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import OlmsFileUploader from '../../../shared/components/OLMSFileUploader';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import { InsecticideResponsiblePersonDetails } from '../../../../shared/interfaces/pesticides/insecticide/insecticideResponciblePersonDetails.interface';
import PreviewCheck from '../../../shared/components/OLMSPreviewCheck';
import { InsecticideApplicantQualification } from '../../../../shared/interfaces/pesticides/insecticide/insecticideApplicantQualification.interface';
import { DeclarationDetails } from '../../../../shared/interfaces/pesticides/manufacturing/declarationDetails.interface';
import { usePreview } from '../../../composable/Pdf';
import { decryptAadhaar, encryptAadhaar } from '../../../../shared/utilities/crypto/aadhaarCryptoUtils';
import AadhaarInputField from '../../../shared/components/AadhaarInputField';

interface Step {
  nextStep: (
    data: Partial<InsecticideFormData>,
  ) => void;
  prevStep: () => void;
  pesticidesData: InsecticideApplication
}

const StepThreeScreen: React.FC<Step> = ({ nextStep, prevStep, pesticidesData }) => {

  const { pesticidesRetailPreview } = usePreview();

  const DocumentSchemaMobile = z.object({
    id: z.string().optional(),
    name: z.string(),
    url: z.string().optional(),
    base64Url: z.string().optional(),
    label: z.string().optional(),
    type: z
      .string()
      .refine((type) => type === 'application/pdf', {
        message: 'Only PDF files are allowed',
      })
      .optional(),
  });

  const ApplicantDocsSchema = z.object({
    proofOfAge: z.array(DocumentSchemaMobile).nonempty({
      message: 'Document related to Age proof is required',
    }),
    proofOfExperience: z.array(DocumentSchemaMobile).nonempty({
      message: 'Document related to Experience is required',
    }),
    salesTurnOver: z.array(DocumentSchemaMobile).nonempty({
      message: 'Document related to Sales is required',
    }),
    aadharCard: z.array(DocumentSchemaMobile).nonempty({
      message: 'Aadhar card is required',
    }),
    qualificationCertificate: z.array(DocumentSchemaMobile).nonempty({
      message: 'Qualification certificate is required',
    }),
  });

  const ApplicantQualificationSchema = z
    .object({
      name: nameValidation('Name'),
      fatherName: nameValidation('Father Name'),
      email: emailValidation(),
      designation: nameValidation('Designation'),
      qualification: z.string().optional(),
      experience: nameValidation('Experience'),
      salesTurnOver: nameValidation('Sales Turn Over'),
      requiredDocs: ApplicantDocsSchema,
    });

  const InsecticidePartnerDetailsSchema = z.object({
    name: nameValidation('Name'),
    fatherName: nameValidation('Father Name'),
    mobileNumber: mobileNumberValidation(),
    email: emailValidation(),
    aadharNumber: EncryptedAadhaarValidation(),
    address: addressValidation(false, true, false, true, false, true),
    photo: z
      .custom<z.infer<typeof ImageSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message: 'Photo is required',
      }),
    requiredDocs: ApplicantDocsSchema,
  });

  const PartnerDetailsSchema = z.array(InsecticidePartnerDetailsSchema).nonempty({
    message: "At least one partner detail is required",
  });

  const ResponsiblePersonSchema = z.object({
    responsiblePerson: z.object({
      name: nameValidation('Name'),
      age: ageValidation(),
      fatherName: nameValidation('Name'),
      emailId: emailValidation(),
      mobileNumber: mobileNumberValidation(),
      aadharNumber: EncryptedAadhaarValidation(),
      designation: nameValidation('Designation'),
      qualification: nameValidation('Qualification'),
    }),
    photo: z
      .custom<z.infer<typeof ImageSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message: 'Photo is required',
      }),
    qualificationCertificate: z.array(DocumentSchemaMobile).nonempty({
      message: 'Qualification certificate is required',
    }),
    presentAddress: addressValidation(false, true, false, true, false, true),
    permanantAddress: addressValidation(false, true, false, true, false, true),
    isSameAsPresentAddress: z.boolean().optional(),
    isSameAsApplicant: z.boolean().optional()
  })

  const RetailResponsiblePersonSchema = z.array(ResponsiblePersonSchema).nonempty({
    message: "At least one partner detail is required",
  });

  const emptyDocument: Document = {
    name: '',
    url: '',
    id: '',
  };

  const stepThreeValidation = z.object({
    insecticideApplicantQualification: ApplicantQualificationSchema,
    partnerDetails: PartnerDetailsSchema,
    insecticideResponsiblePerson: RetailResponsiblePersonSchema,
  });

  const defaultPartner: InsecticidePartnerDetails = {
    name: '',
    fatherName: '',
    mobileNumber: '',
    email: '',
    aadharNumber: '',
    address: {
      doorNo: '',
      location: '',
      vtc: '',
      mmc: '',
      district: '',
      subDivision: '',
      pinCode: '',
    },
    photo: emptyDocument,
    requiredDocs: {
      proofOfAge: [],
      proofOfExperience: [],
      salesTurnOver: [],
      aadharCard: [],
      qualificationCertificate: [],
    },
  };

  const defaultResponsiblePerson: InsecticideResponsiblePersonDetails = {
    responsiblePerson: {
      name: '',
      age: '',
      fatherName: '',
      emailId: '',
      mobileNumber: '',
      aadharNumber: '',
      designation: '',
      qualification: '',
    },
    photo: [],
    qualificationCertificate: [],
    presentAddress: {
      doorNo: '',
      location: '',
      vtc: '',
      mmc: '',
      district: '',
      subDivision: '',
      pinCode: '',
    },
    permanantAddress: {
      doorNo: '',
      location: '',
      vtc: '',
      mmc: '',
      district: '',
      pinCode: '',
    },
    isSameAsPresentAddress: false,
    isSameAsApplicant: false
  };

  const insecticideApplicantQualification = pesticidesData?.formData?.insecticideApplicantQualification ?? {};
  const applicantDetails = pesticidesData?.formData?.applicantDetails ?? {};
  const applicantAddressDetails = pesticidesData?.formData?.applicantAddress ?? {};
  const [data, setData] = useState<Uint8Array | null>(null);
  const decryptedPartnerDetails = (pesticidesData?.formData?.partnerDetails ?? []).map(partner => ({
    ...partner,
    aadharNumber: partner.aadharNumber
      ? /^\d{12}$/.test(partner.aadharNumber)
        ? partner.aadharNumber
        : decryptAadhaar(partner.aadharNumber) ?? ''
      : '',
  }));

  const decryptedResponsiblePerson = (pesticidesData?.formData?.insecticideResponsiblePerson ?? []).map(person => ({
    ...person,
    responsiblePerson: {
      ...person.responsiblePerson,
      name: person?.responsiblePerson?.name ?? '',
      age: person?.responsiblePerson?.age ?? '',
      fatherName: person?.responsiblePerson?.fatherName ?? '',
      emailId: person?.responsiblePerson?.emailId ?? '',
      mobileNumber: person?.responsiblePerson?.mobileNumber ?? '',
      aadharNumber: person?.responsiblePerson?.aadharNumber
        ? /^\d{12}$/.test(person.responsiblePerson.aadharNumber)
          ? person.responsiblePerson.aadharNumber
          : decryptAadhaar(person.responsiblePerson.aadharNumber) ?? ''
        : '',
      designation: person?.responsiblePerson?.designation ?? '',
      qualification: person?.responsiblePerson?.qualification ?? '',
    },
  }));

  // Decrypt applicantDetails.aadharNumber for handleApplicantCheckBox
  const decryptedApplicantAadhaar = applicantDetails.aadharNumber
    ? /^\d{12}$/.test(applicantDetails.aadharNumber)
      ? applicantDetails.aadharNumber
      : decryptAadhaar(applicantDetails.aadharNumber) ?? ''
    : '';

  const _defaultValues: Partial<InsecticideFormData> = {
    insecticideApplicantQualification: {
      name: insecticideApplicantQualification?.name || '',
      fatherName: insecticideApplicantQualification?.fatherName || '',
      email: insecticideApplicantQualification?.email || '',
      designation: insecticideApplicantQualification?.designation || '',
      qualification: insecticideApplicantQualification?.qualification || '',
      experience: insecticideApplicantQualification?.experience || '',
      salesTurnOver: insecticideApplicantQualification?.salesTurnOver || '',
      requiredDocs: {
        proofOfAge: insecticideApplicantQualification?.requiredDocs?.proofOfAge as Document[] || [],
        proofOfExperience: insecticideApplicantQualification?.requiredDocs?.proofOfExperience as Document[] || [],
        salesTurnOver: insecticideApplicantQualification?.requiredDocs?.salesTurnOver as Document[] || [],
        aadharCard: insecticideApplicantQualification?.requiredDocs?.aadharCard as Document[] || [],
        qualificationCertificate: insecticideApplicantQualification?.requiredDocs?.qualificationCertificate as Document[] || [],
      },
    },
    partnerDetails: decryptedPartnerDetails.length > 0
      ? decryptedPartnerDetails
      : [defaultPartner],
    insecticideResponsiblePerson: decryptedResponsiblePerson.length > 0
      ? decryptedResponsiblePerson
      : [defaultResponsiblePerson],
  }

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
    setValue,
    getValues,
  } = useForm<Partial<InsecticideFormData>>({
    resolver: zodResolver(stepThreeValidation),
    mode: 'all',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
  }, [
    insecticideApplicantQualification,
    decryptedPartnerDetails,
    decryptedResponsiblePerson,
    reset,
    control._defaultValues,
  ]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'partnerDetails',
  });

  const { fields: responsibleFields, append: responsibleAppend, remove: responsibleRemove } = useFieldArray({
    control,
    name: 'insecticideResponsiblePerson',
  });


  const handleStepThree = (
    data: Partial<InsecticideFormData>,
  ) => {
    // Encrypt Aadhaar numbers before submission
    const encryptedData: Partial<InsecticideFormData> = {
      ...data,
      partnerDetails: data.partnerDetails?.map(partner => ({
        ...partner,
        aadharNumber: partner.aadharNumber ? encryptAadhaar(partner.aadharNumber) ?? '' : '',
      })),
      insecticideResponsiblePerson: data.insecticideResponsiblePerson?.map(person => ({
        ...person,
        responsiblePerson: {
          ...person.responsiblePerson,
          aadharNumber: person?.responsiblePerson?.aadharNumber ? encryptAadhaar(person?.responsiblePerson?.aadharNumber) ?? '' : '',
        },
      })),
    };
    nextStep(encryptedData);
  };
  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();

  const handlePreview = async () => {
    const formulatedData = watch('insecticideApplicantQualification');
    const formData: InsecticideFormData = {
      ...(pesticidesData?.formData ?? {}),
      insecticideApplicantQualification: formulatedData as InsecticideApplicantQualification,
    };
    const body = {
      data:[{
        name: formData.insecticideApplicantQualification.name,
        fatherName: formData.insecticideApplicantQualification.fatherName,
        capacity: '',
        attestedBy: '',
      }] as DeclarationDetails[],
      filename:'Applicant'
    }
    try {
      const res = await pesticidesRetailPreview(body);
      if (res) {
        setData(res);
      } else {
        console.error('Error generating PDF preview');
      }

    } catch (error) {
      console.error('error', error);
    }
  }

  const handlePreview2 = async () => {

    const formulatedData = watch('partnerDetails');
    const formData: InsecticideFormData = {
      ...(pesticidesData?.formData ?? {}),
      partnerDetails: formulatedData as InsecticidePartnerDetails[],
    };
    const data = formulatedData?.map(partner => ({
      name: partner.name,
      fatherName: partner.fatherName ?? '',
      capacity: '',
      attestedBy: '',
    })) || [];
    const body = {
      data,
      filename:'Partner'
    }

    try {

      const res = await pesticidesRetailPreview(body);
      if (res) {
        setData(res);
      } else {
        console.error('Error generating PDF preview');
      }
    } catch (error) {
      console.error('error', error);
    }
  }


  const handleApplicantCheckBox = (checked: boolean) => {

    // make sure there’s at least one slot
    if (responsibleFields.length === 0) {
      responsibleAppend(defaultResponsiblePerson);
    }

    responsibleFields.forEach((_, index) => {
      if (checked) {
        setValue(
          `insecticideResponsiblePerson.${index}.responsiblePerson`,
          {
            name: applicantDetails.fullName,
            fatherName: applicantDetails.fatherName || '',
            age: applicantDetails.age || '',
            emailId: applicantDetails.emailID || '',
            mobileNumber: applicantDetails.mobileNumber,
            aadharNumber:decryptedApplicantAadhaar || '',
            designation: applicantDetails.designation || '',
            qualification: '',
          },
          { shouldValidate: true }
        );
        setValue(
          `insecticideResponsiblePerson.${index}.presentAddress`,
          applicantAddressDetails,
          { shouldValidate: true }
        );
      } else {
        setValue(
          `insecticideResponsiblePerson.${index}`,
          defaultResponsiblePerson,
          { shouldValidate: true }
        );
      }
      setValue(
        `insecticideResponsiblePerson.${index}.isSameAsApplicant`,
        checked,
        { shouldValidate: true }
      );
    });
  };


  const handleCheckBox = (checked: boolean, index: number) => {
    const present = getValues(`insecticideResponsiblePerson.${index}.presentAddress`);

    if (checked) {
      setValue(`insecticideResponsiblePerson.${index}.permanantAddress`, present, {
        shouldValidate: true,
      });
    } else {
      setValue(
        `insecticideResponsiblePerson.${index}.permanantAddress`,
        {
          doorNo: '',
          location: '',
          vtc: '',
          mmc: '',
          district: '',
          subDivision: '',
          pinCode: '',
        },
        { shouldValidate: true }
      );
    }
    setValue(`insecticideResponsiblePerson.${index}.isSameAsPresentAddress`, checked, {
      shouldValidate: true,
    });
  };



  const handleStepThreePrevious = () => prevStep();
  const handleValidation = (errors: unknown) =>
    console.log('Validation Errors:', JSON.stringify(errors));

  const handleDocumentUpload = async (
    label: keyof InsecticideApplicantRequiredDocs,
    file: Upload,
    basePath: string = "insecticideApplicantQualification.requiredDocs"
  ) => {
    if (!file || !pesticidesData?.id) return;

    showLoading();
    try {
      const res = await fileUpload(pesticidesData.id, file);
      if (!res || !res[label]) {
        console.warn(`Upload for ${label} failed or not returned in response`, res);
        return;
      }
      const newDocs = res[label].map(({ name, id, url, type , label }) => ({
        name: name || "Unnamed",
        id,
        url,
        type: type || "application/pdf",
        label
      }));

      const fieldPath = (`${basePath}.${label}` as unknown) as Path<Partial<InsecticideFormData>>;

      const existingDocs = (control._getWatch(fieldPath) as Document[] | undefined) || [];

      const updatedDocs = [
        ...existingDocs,
        ...newDocs,
      ].filter((doc, index, self) =>
        index === self.findIndex((d) => d.id === doc.id)
      );
      setValue(fieldPath, updatedDocs, { shouldValidate: true });
    } catch (error) {
      console.error("Upload error:", error);
    } finally {
      hideLoading();
    }
  };

  const handleImageDelete = (url: string, label: string) => {
    if (!url || !pesticidesData?.id) return;
    showLoading();
    try {
      const id = pesticidesData?.id;
      const application: any = {
        ...pesticidesData,
        formData: {
          ...pesticidesData.formData,
          applicantDetails: {
            ...pesticidesData.formData.applicantDetails,
            [label]: {} as Document,
          },
        },
      };
      deleteUploadFile(url, id, application);
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  const handleRemove = async (
    label: keyof InsecticideApplicantRequiredDocs,
    fileName: string,
    basePath: string = "insecticideApplicantQualification.requiredDocs"
  ) => {
    try {
      showLoading();
      const fieldPath = (`${basePath}.${label}` as unknown) as Path<Partial<InsecticideFormData>>;
      const docs = (watch(fieldPath) as Document[] | undefined) || [];
      const docToRemove = docs.find((doc) => doc.name === fileName);
      if (docToRemove?.name) {
        await deleteUploadFile(docToRemove.url, pesticidesData?.id || "", pesticidesData);
      } else {
        console.warn("Document not found for deletion:", fileName);
      }
      const updatedDocs = [...docs].filter((doc) => doc.name !== fileName);
      setValue(fieldPath, updatedDocs, { shouldValidate: true });
    } catch (error) {
      console.error("Error removing document:", error);
    } finally {
      hideLoading();
    }
  };

  const renderPartnerDetails = () => {
    return fields.map((item, index) => {
      const isLastField = index === fields.length - 1;
      const photoObj = getValues(`partnerDetails.${index}.photo`) as Document | undefined;
      const hasPhoto = !!photoObj?.name;
      const isLastFieldValid = isLastField
        ? !!(
          getValues(`partnerDetails.${index}.name`) &&
          getValues(`partnerDetails.${index}.fatherName`) &&
          getValues(`partnerDetails.${index}.email`) &&
          getValues(`partnerDetails.${index}.aadharNumber`) &&
          getValues(`partnerDetails.${index}.mobileNumber`) &&
          getValues(`partnerDetails.${index}.address.doorNo`) &&
          getValues(`partnerDetails.${index}.address.location`) &&
          getValues(`partnerDetails.${index}.address.vtc`) &&
          getValues(`partnerDetails.${index}.address.mmc`) &&
          getValues(`partnerDetails.${index}.address.district`) &&
          getValues(`partnerDetails.${index}.address.subDivision`) &&
          getValues(`partnerDetails.${index}.address.pinCode`) &&
          hasPhoto &&
          Array.isArray(getValues(`partnerDetails.${index}.requiredDocs.proofOfAge`)) &&
          getValues(`partnerDetails.${index}.requiredDocs.proofOfAge`).length > 0 &&
          Array.isArray(getValues(`partnerDetails.${index}.requiredDocs.proofOfExperience`)) &&
          getValues(`partnerDetails.${index}.requiredDocs.proofOfExperience`).length > 0 &&
          Array.isArray(getValues(`partnerDetails.${index}.requiredDocs.salesTurnOver`)) &&
          getValues(`partnerDetails.${index}.requiredDocs.salesTurnOver`).length > 0 &&
          Array.isArray(getValues(`partnerDetails.${index}.requiredDocs.aadharCard`)) &&
          getValues(`partnerDetails.${index}.requiredDocs.aadharCard`).length > 0 &&
          Array.isArray(getValues(`partnerDetails.${index}.requiredDocs.qualificationCertificate`)) &&
          getValues(`partnerDetails.${index}.requiredDocs.qualificationCertificate`).length > 0
        )
        : true;

      return (
        <View key={item.id} style={styles.patnerContainer}>
          <View style={styles.rowHeader}>
            <Text style={styles.title}>Partner {index + 1} Details</Text>
            {index > 0 && (
              <View style={styles.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this Partner ${index + 1}?  details`,
                      () => remove(index)
                    )
                  }
                />
              </View>
            )}
          </View>
          <OLMSInputField
            label="Name of the Partner"
            control={control}
            name={`partnerDetails.${index}.name`}
            errorMessage={errors.partnerDetails?.[index]?.name?.message}
          />
          <OLMSInputField
            label="Father Name"
            control={control}
            name={`partnerDetails.${index}.fatherName`}
            errorMessage={errors.partnerDetails?.[index]?.fatherName?.message}
          />
          <OLMSInputField
            label="Phone Number"
            keyboardType="numeric"
            maxlength={10}
            control={control}
            name={`partnerDetails.${index}.mobileNumber`}
            errorMessage={errors.partnerDetails?.[index]?.mobileNumber?.message}
          />
          <OLMSInputField
            label="Email"
            control={control}
            name={`partnerDetails.${index}.email`}
            errorMessage={errors.partnerDetails?.[index]?.email?.message}
          />
          <AadhaarInputField
            label="Aadhaar Number"
            control={control}
            name={`partnerDetails.${index}.aadharNumber`}
            errorMessage={
              errors.partnerDetails?.[index]?.aadharNumber &&
                typeof errors.partnerDetails[index]?.aadharNumber === 'object'
                ? (errors.partnerDetails[index]?.aadharNumber as { message?: string }).message
                : undefined
            }
            editable={true}
          />
          <OLMSAddressField
            control={control}
            namePrefix={`partnerDetails.${index}.address`}
            errors={errors.partnerDetails?.[index]?.address}
          />
          <OlmsFileUploader
            title="Upload Partner Photo"
            subTitle="Passport size photo is preferable"
            description="Supported formats: .jpeg, .jpg, .png"
            control={control}
            name={`partnerDetails.${index}.photo`}
            errorMessage={errors.partnerDetails?.[index]?.photo?.message}
            label="photo"
            id={pesticidesData?.id || ''}
            onRemove={(url) => handleImageDelete(url, 'photo')}
          />
          <View style={styles.centerTextContainer}>
            <Text style={styles.title}>Required Documents for Partner</Text>
            <Text style={styles.requiredIcon}>*</Text>
          </View>
          <View>
            <OLMSFileUploadItem
              control={control}
              name={`partnerDetails.${index}.requiredDocs.proofOfAge`}
              label="proofOfAge"
              text="Proof of Age (SSC Memorandum / Birth Certificate / Aadhar Card / Any other relevant document)"
              handleSelectFile={(upload) =>
                handleDocumentUpload('proofOfAge', upload, `partnerDetails.${index}.requiredDocs`)
              }
              handleRemoveFile={(name) =>
                handleRemove('proofOfAge', name, `partnerDetails.${index}.requiredDocs`)
              }
              errorMessage={errors.partnerDetails?.[index]?.requiredDocs?.proofOfAge?.message}
            />
            <OLMSFileUploadItem
              control={control}
              name={`partnerDetails.${index}.requiredDocs.proofOfExperience`}
              label="proofOfExperience"
              text="Proof of Experience in Selling Insecticides (Declaration from the Applicant along with valid proof)"
              handleSelectFile={(upload) =>
                handleDocumentUpload('proofOfExperience', upload, `partnerDetails.${index}.requiredDocs`)
              }
              handleRemoveFile={(name) =>
                handleRemove('proofOfExperience', name, `partnerDetails.${index}.requiredDocs`)
              }
              errorMessage={errors.partnerDetails?.[index]?.requiredDocs?.proofOfExperience?.message}
            />
            <OLMSFileUploadItem
              control={control}
              name={`partnerDetails.${index}.requiredDocs.salesTurnOver`}
              label="salesTurnOver"
              text="Proof of Sales Turn Over (Declaration from the Applicant along with valid proof)"
              handleSelectFile={(upload) =>
                handleDocumentUpload('salesTurnOver', upload, `partnerDetails.${index}.requiredDocs`)
              }
              handleRemoveFile={(name) =>
                handleRemove('salesTurnOver', name, `partnerDetails.${index}.requiredDocs`)
              }
              errorMessage={errors.partnerDetails?.[index]?.requiredDocs?.salesTurnOver?.message}
            />
            <OLMSFileUploadItem
              control={control}
              name={`partnerDetails.${index}.requiredDocs.aadharCard`}
              label="aadharCard"
              text="Aadhar Card of the Applicant"
              handleSelectFile={(upload) =>
                handleDocumentUpload('aadharCard', upload, `partnerDetails.${index}.requiredDocs`)
              }
              handleRemoveFile={(name) =>
                handleRemove('aadharCard', name, `partnerDetails.${index}.requiredDocs`)
              }
              errorMessage={errors.partnerDetails?.[index]?.requiredDocs?.aadharCard?.message}
            />
            <OLMSFileUploadItem
              control={control}
              name={`partnerDetails.${index}.requiredDocs.qualificationCertificate`}
              label="qualificationCertificate"
              text="Qualification certificate of the Partner"
              handleSelectFile={(upload) =>
                handleDocumentUpload('qualificationCertificate', upload, `partnerDetails.${index}.requiredDocs`)
              }
              handleRemoveFile={(name) =>
                handleRemove('qualificationCertificate', name, `partnerDetails.${index}.requiredDocs`)
              }
              errorMessage={errors.partnerDetails?.[index]?.requiredDocs?.qualificationCertificate?.message}
            />
          </View>
          {isLastField && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add Partner"
                onPress={() => append(defaultPartner)}
                disabled={!isLastFieldValid}
                buttonSizeStyle={styles.nextButtonSize}
                buttonStyle={styles.buttonText}
                linearColors={['#4BBA5C', '#008F83']}
              />
            </View>
          )}
        </View>
      );
    });
  };

  const renderResponsiblePersonDetails = () => {
    return (
      <>
        {/* Render checkbox once before the first person */}
        {/* {responsibleFields.length > 0 && (
          // <OLMSCheckbox
          //   text="Same as applicant details"
          //   checked={getValues(`insecticideResponsiblePerson.0.isSameAsApplicant`) || false}
          //   onChange={(checked: boolean) => handleApplicantCheckBox(checked)}
          // />
        )} */}

        {responsibleFields.map((item, index) => {
          const isLastField = index === responsibleFields.length - 1;
          const photoObj = getValues(`insecticideResponsiblePerson.${index}.photo`) as Document | undefined;
          const hasPhoto = !!photoObj?.name;
          const qualificationCertificate = watch(
            `insecticideResponsiblePerson.${index}.qualificationCertificate`
          ) as Document[] | undefined;
          const hasCertificate = Array.isArray(qualificationCertificate) && qualificationCertificate.length > 0;
          const isLastFieldValid = isLastField
            ? !!(
              getValues(`insecticideResponsiblePerson.${index}.responsiblePerson.name`) &&
              getValues(`insecticideResponsiblePerson.${index}.responsiblePerson.emailId`) &&
              getValues(`insecticideResponsiblePerson.${index}.responsiblePerson.mobileNumber`) &&
              getValues(`insecticideResponsiblePerson.${index}.responsiblePerson.aadharNumber`) &&
              getValues(`insecticideResponsiblePerson.${index}.responsiblePerson.designation`) &&
              getValues(`insecticideResponsiblePerson.${index}.responsiblePerson.qualification`) &&
              hasPhoto &&
              getValues(`insecticideResponsiblePerson.${index}.permanantAddress.doorNo`) &&
              getValues(`insecticideResponsiblePerson.${index}.permanantAddress.location`) &&
              getValues(`insecticideResponsiblePerson.${index}.permanantAddress.vtc`) &&
              getValues(`insecticideResponsiblePerson.${index}.permanantAddress.mmc`) &&
              getValues(`insecticideResponsiblePerson.${index}.permanantAddress.district`) &&
              getValues(`insecticideResponsiblePerson.${index}.permanantAddress.subDivision`) &&
              getValues(`insecticideResponsiblePerson.${index}.permanantAddress.pinCode`) &&
              getValues(`insecticideResponsiblePerson.${index}.presentAddress.doorNo`) &&
              getValues(`insecticideResponsiblePerson.${index}.presentAddress.location`) &&
              getValues(`insecticideResponsiblePerson.${index}.presentAddress.vtc`) &&
              getValues(`insecticideResponsiblePerson.${index}.presentAddress.mmc`) &&
              getValues(`insecticideResponsiblePerson.${index}.presentAddress.district`) &&
              getValues(`insecticideResponsiblePerson.${index}.presentAddress.pinCode`) &&
              hasCertificate
            )
            : true;

          const isSameAddress = watch(`insecticideResponsiblePerson.${index}.isSameAsPresentAddress`) || false;

          return (
            <View key={item.id} style={styles.patnerContainer}>
              <View style={styles.rowHeader}>
                <Text style={styles.title}>Person {index + 1}</Text>
                {index > 0 && (
                  <View style={styles.closeIcon}>
                    <MaterialCommunityIcons
                      name="trash-can-outline"
                      size={18}
                      color={theme.colors.olms_error_red}
                      onPress={() =>
                        confirmDelete(
                          `Are you sure you want to delete this Person${index + 1}? details`,
                          () => responsibleRemove(index)
                        )
                      }
                    />
                  </View>
                )}
              </View>
              <OLMSInputField
                label="Name of the Personnel"
                control={control}
                name={`insecticideResponsiblePerson.${index}.responsiblePerson.name`}
                errorMessage={errors.insecticideResponsiblePerson?.[index]?.responsiblePerson?.name?.message}
              />
              <OLMSInputField
                label="Father Name"
                control={control}
                name={`insecticideResponsiblePerson.${index}.responsiblePerson.fatherName`}
                errorMessage={errors.insecticideResponsiblePerson?.[index]?.responsiblePerson?.fatherName?.message}
              />
              <OLMSInputField
                label="Age"
                control={control}
                name={`insecticideResponsiblePerson.${index}.responsiblePerson.age`}
                errorMessage={errors.insecticideResponsiblePerson?.[index]?.responsiblePerson?.age?.message}
                keyboardType="numeric"
              />
              <OLMSInputField
                label="Email"
                control={control}
                name={`insecticideResponsiblePerson.${index}.responsiblePerson.emailId`}
                errorMessage={errors.insecticideResponsiblePerson?.[index]?.responsiblePerson?.emailId?.message}
              />
              <OLMSInputField
                label={Messages.DisplayMessages.mobile_number}
                keyboardType="numeric"
                maxlength={10}
                control={control}
                name={`insecticideResponsiblePerson.${index}.responsiblePerson.mobileNumber`}
                errorMessage={errors.insecticideResponsiblePerson?.[index]?.responsiblePerson?.mobileNumber?.message}
              />
             <AadhaarInputField
                label="Aadhaar Number"
                control={control}
                name={`insecticideResponsiblePerson.${index}.responsiblePerson.aadharNumber`}
                errorMessage={
                  errors.insecticideResponsiblePerson?.[index]?.responsiblePerson?.aadharNumber &&
                  typeof errors.insecticideResponsiblePerson[index]?.responsiblePerson?.aadharNumber === 'object'
                    ? (errors.insecticideResponsiblePerson[index]?.responsiblePerson?.aadharNumber as { message?: string }).message
                    : undefined
                }
                editable={true}
              />
              <OLMSInputField
                label="Designation"
                control={control}
                name={`insecticideResponsiblePerson.${index}.responsiblePerson.designation`}
                errorMessage={errors.insecticideResponsiblePerson?.[index]?.responsiblePerson?.designation?.message}
              />
              <OLMSInputField
                label="Qualification"
                control={control}
                name={`insecticideResponsiblePerson.${index}.responsiblePerson.qualification`}
                errorMessage={errors.insecticideResponsiblePerson?.[index]?.responsiblePerson?.qualification?.message}
              />
              <OlmsFileUploader
                title="Upload Photo"
                subTitle="Passport size photo is preferable"
                description="Supported formats: .jpeg, .jpg, .png"
                control={control}
                name={`insecticideResponsiblePerson.${index}.photo`}
                errorMessage={errors.insecticideResponsiblePerson?.[index]?.photo?.message}
                label="photo"
                id={pesticidesData?.id || ''}
                onRemove={(url) => handleImageDelete(url, 'photo')}
              />
              <View style={{ marginVertical: 5 }}></View>
              <OLMSFileUploadItem
                control={control}
                name={`insecticideResponsiblePerson.${index}.qualificationCertificate`}
                label="qualificationCertificate"
                text="Qualification certificate of the Responsible Person"
                handleSelectFile={(upload) =>
                  handleDocumentUpload('qualificationCertificate', upload, `insecticideResponsiblePerson.${index}`)
                }
                handleRemoveFile={(name) =>
                  handleRemove('qualificationCertificate', name, `insecticideResponsiblePerson.${index}`)
                }
                errorMessage={errors.insecticideResponsiblePerson?.[index]?.qualificationCertificate?.message}
              />
              <View style={styles.responsibleContainer}>
                <View style={styles.textContainer}>
                  <Text style={styles.title}>Responsible person present address</Text>
                  <Text style={styles.requiredIcon}>*</Text>
                </View>
                <OLMSAddressField
                  control={control}
                  namePrefix={`insecticideResponsiblePerson.${index}.presentAddress`}
                  errors={errors.insecticideResponsiblePerson?.[index]?.presentAddress}
                />
              </View>
              <OLMSCheckbox
                text="Same as Present address"
                checked={isSameAddress}
                onChange={(checked: boolean) => handleCheckBox(checked, index)}
              />
              <View style={styles.responsibleContainer}>
                <View style={styles.textContainer}>
                  <Text style={styles.title}>Responsible person permanent address</Text>
                  <Text style={styles.requiredIcon}>*</Text>
                </View>
                <OLMSAddressField
                  control={control}
                  namePrefix={`insecticideResponsiblePerson.${index}.permanantAddress`}
                  errors={errors.insecticideResponsiblePerson?.[index]?.permanantAddress}
                />
              </View>

              {isLastField && (
                <View style={styles.addButtonContainer}>
                  <OLMSButton
                    title="+ Add Person"
                    onPress={() => responsibleAppend(defaultResponsiblePerson)}
                    disabled={!isLastFieldValid}
                    buttonSizeStyle={styles.nextButtonSize}
                    buttonStyle={styles.buttonText}
                    linearColors={['#4BBA5C', '#008F83']}
                  />
                </View>
              )}
            </View>
          );
        })}
      </>
    );
  };


  return (
    <View style={styles.formContainer}>
      <View style={styles.textContainer}>
        <Text style={styles.title}>Applicant qualification & details</Text>
        <Text style={styles.requiredIcon}>*</Text>
      </View>
      <Text style={styles.description}>
        Qualification of the applicant personnel under Employment of the Applicant
      </Text>
      <Text style={styles.summary}>
        B.Sc (Ag)/B.Sc Bio-Chemistry/ B.Sc Biotechnology/ B.Sc B.Z.C/ B.Sc Life Sciences/ One Year Diploma in Agriculture or Horticulture or Course content related to Plant Protection and Pesticides Management/ Certificate course of twelve-week duration with one class a week in Insecticides Management from any State Agriculture University or Krishi Vigyan Kendras or National Institute of Agricultural Extension Management, Hyderabad or National Institute of Rural Development and Panchayati Raj or National Institute of Plant Health Management, Hyderabad, State Agricultural Management and Extension Training Institute, Central or State research institutes or any other Government recognised university or institute/ Any other / Exempted from Qualifications
      </Text>
      <View style={styles.topMargin}>
        <OLMSInputField
          label="Name of the Personnel"
          control={control}
          name="insecticideApplicantQualification.name"
          errorMessage={errors.insecticideApplicantQualification?.name?.message}
        />
        <OLMSInputField
          label="Father Name"
          control={control}
          name="insecticideApplicantQualification.fatherName"
          errorMessage={errors.insecticideApplicantQualification?.fatherName?.message}
        />
        <OLMSInputField
          label="Email"
          control={control}
          name="insecticideApplicantQualification.email"
          errorMessage={errors.insecticideApplicantQualification?.email?.message}
        />
        <OLMSInputField
          label="Designation"
          control={control}
          name="insecticideApplicantQualification.designation"
          errorMessage={errors.insecticideApplicantQualification?.designation?.message}
        />
        <OLMSInputField
          label="Qualification (Optional)"
          control={control}
          name="insecticideApplicantQualification.qualification"
          errorMessage={errors.insecticideApplicantQualification?.qualification?.message}
        />
        <OLMSInputField
          label="Experience in Selling Insecticides"
          control={control}
          name="insecticideApplicantQualification.experience"
          errorMessage={errors.insecticideApplicantQualification?.experience?.message}
        />
        <OLMSInputField
          label="Sales Turn Over"
          control={control}
          name="insecticideApplicantQualification.salesTurnOver"
          errorMessage={errors.insecticideApplicantQualification?.salesTurnOver?.message}
        />
        <View style={styles.centerTextContainer}>
          <Text style={styles.title}>
            List of the required documents of applicant
          </Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
        <View>
          <OLMSFileUploadItem
            control={control}
            name="insecticideApplicantQualification.requiredDocs.proofOfAge"
            label="proofOfAge"
            text="Proof of Age (SSC Memorandum / Birth Certificate / Aadhar Card / Any other relevant document)"
            handleSelectFile={(upload) =>
              handleDocumentUpload('proofOfAge', upload)
            }
            handleRemoveFile={(name) => handleRemove('proofOfAge', name)}
            errorMessage={errors.insecticideApplicantQualification?.requiredDocs?.proofOfAge?.message} />
          <OLMSFileUploadItem
            control={control}
            name="insecticideApplicantQualification.requiredDocs.proofOfExperience"
            label="proofOfExperience"
            text="Proof of Experience in Selling Insecticides (Declaration from the Applicant along with valid proof)"
            handleSelectFile={(upload) =>
              handleDocumentUpload('proofOfExperience', upload)
            }
            handleRemoveFile={(name) => handleRemove('proofOfExperience', name)}
            errorMessage={errors.insecticideApplicantQualification?.requiredDocs?.proofOfExperience?.message} />
          <OLMSFileUploadItem
            control={control}
            name="insecticideApplicantQualification.requiredDocs.salesTurnOver"
            label="salesTurnOver"
            text="Proof of Sales Turn Over (Declaration from the Applicant along with valid proof)"
            handleSelectFile={(upload) =>
              handleDocumentUpload('salesTurnOver', upload)
            }
            handleRemoveFile={(name) => handleRemove('salesTurnOver', name)}
            errorMessage={errors.insecticideApplicantQualification?.requiredDocs?.salesTurnOver?.message} />
          <OLMSFileUploadItem
            control={control}
            name="insecticideApplicantQualification.requiredDocs.aadharCard"
            label="aadharCard"
            text="Aadhar Card of the Applicant"
            handleSelectFile={(upload) =>
              handleDocumentUpload('aadharCard', upload)
            }
            handleRemoveFile={(name) => handleRemove('aadharCard', name)}
            errorMessage={errors.insecticideApplicantQualification?.requiredDocs?.aadharCard?.message} />
          <OLMSFileUploadItem
            control={control}
            name="insecticideApplicantQualification.requiredDocs.qualificationCertificate"
            label="qualificationCertificate"
            text="Qualification certificate of the Applicant"
            handleSelectFile={(upload) =>
              handleDocumentUpload('qualificationCertificate', upload)
            }
            handleRemoveFile={(name) => handleRemove('qualificationCertificate', name)}
            errorMessage={errors.insecticideApplicantQualification?.requiredDocs?.qualificationCertificate?.message} />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.title}>Partner Qualification & Details</Text>
          <Text style={styles.requiredIcon}>*</Text>
        </View>
        <Text style={styles.summary}>
          B.Sc (Ag)/B.Sc Bio-Chemistry/ B.Sc Biotechnology/ B.Sc B.Z.C/ B.Sc Life Sciences/ One Year Diploma in Agriculture or Horticulture or Course content related to Plant Protection and Pesticides Management/ Certificate course of twelve-week duration with one class a week in Insecticides Management from any State Agriculture University or Krishi Vigyan Kendras or National Institute of Agricultural Extension Management, Hyderabad or National Institute of Rural Development and Panchayati Raj or National Institute of Plant Health Management, Hyderabad, State Agricultural Management and Extension Training Institute, Central or State research institutes or any other Government recognised university or institute/ Any other / Exempted from Qualifications.
        </Text>
        {renderPartnerDetails()}
        <View style={styles.responsibleContainer}>
          <View style={styles.textContainer}>
            <Text style={styles.title}>
              Responsible/Technical Person Details
            </Text>
            <Text style={styles.requiredIcon}>*</Text>
          </View>
          <Text style={styles.summary}>
            B.Sc (Ag)/B.Sc Bio Chemistry/ B.Sc Biotechnology/ B.Sc B.Z.C/ B.Sc Life Sciences/ One Year Diploma in Agriculture or Horticulture or Course content related to Plant Protection and Pesticides Management/ Certificate course of twelve week duration with one class a week in Insecticides Management from any State Agriculture University or Krishi Vigyan Kendras or National Institute of Agricultural Extension Management, Hyderabad or National Institute of Rural Development and Panchayati Raj, or National Institute of Plant Health Management, Hyderabad, State Agricultural Management and Extension Training Institute, Central or State research institutes or any other Government recognized university or institute/ Any other
          </Text>

          {renderResponsiblePersonDetails()}
        </View>
        <PreviewCheck
          text="Self Declaration of the Applicant"
          onPress={() => handlePreview()}
          fileName="Applicant Declaration"
          pdfBytes={data}
        />
      </View>
      <View>
        <PreviewCheck
          text="Self Declaration of the Partner"
          onPress={() => handlePreview2()}
          fileName="Partner Declaration"
          pdfBytes={data}
        />
      </View>
      {/* Navigation Buttons */}
      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handleStepThreePrevious}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(
            (data) => handleStepThree(data as Partial<InsecticideFormData>),
            handleValidation,
          )}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.previewButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
  },
  textContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonSize: {
    width: Platform.OS === 'android' ? 100 : 120,
    height: Platform.OS === 'android' ? 40 : 60,
    fontSize: theme.fontSizes.olms_normal,
  },
  buttonText: {
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    color: theme.colors.olms_primary_white,
    fontWeight: 'bold',
    marginRight: Platform.OS === 'android' ? 0 : 20,
  },
  nextButtonSize: {
    width: Platform.OS === 'android' ? 110 : 130,
    color: theme.colors.olms_primary_white,
    fontSize: theme.fontSizes.olms_normal,
  },
  topMargin: {
    marginTop: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    marginTop: 20,
  },
  title: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_dark_teal,
    fontWeight: 'bold',
  },
  previewButton: {
    paddingLeft: Platform.OS === 'android' ? 10 : 30,
    paddingRight: Platform.OS === 'android' ? 10 : 20,
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -20,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  description: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
    marginVertical: 6,
  },
  addButtonContainer: {
    justifyContent: 'center',
    marginTop: 20,
    alignItems: 'flex-end',
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  summary: {
    fontSize: theme.fontSizes.olms_x_small,
    color: theme.colors.olms_primary_black,
    marginVertical: 6,
    fontWeight: 'bold'
  },
  centerTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
  },
  patnerContainer: {
    backgroundColor: theme.colors.olms_light_white,
    borderColor: theme.colors.olms_light_gray_2,
    borderWidth: 1,
    borderRadius: 5,
    justifyContent: 'center',
    padding: 10,
    marginTop: 20,
  },
  responsibleContainer: {
    marginTop: 20
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
});

export default StepThreeScreen;