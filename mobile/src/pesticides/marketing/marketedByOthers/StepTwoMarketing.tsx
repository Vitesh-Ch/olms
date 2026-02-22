import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useMemo, useState } from 'react';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { z } from 'zod';
import { PesticideCoMarketingApplication } from '../../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface';
import { PesticideCoMarketingFormData } from '../../../../shared/interfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { ApPesticideMarketingOwnProductsFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import { PesticideMarketingByOthersApplication } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface';
import { PesticideMarketingByOthersFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import { NonApPesticidesMarketingOwnProductsFormData } from '../../../../shared/interfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { Qualification } from '../../../../shared/interfaces/pesticides/qualification.interface';
import { stepTwoPesticideMarketedByOthers } from '../../../../shared/utilities/document-preview/pesticides';
import { Messages } from '../../../../shared/utilities/messages';
import { DocumentSchemaMobile } from '../../../../shared/validation/schemas';
import { AadharNumberValidation, ageValidation, mobileNumberValidation, nameValidation } from '../../../../shared/validation/validation-schema';
import { usePreview } from '../../../composable/Pdf';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSCheckbox from '../../../shared/components/OLMSCheckbox';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OlmsPdfuploading from '../../../shared/components/OLMSPdfUploading';
import PreviewCheck from '../../../shared/components/OLMSPreviewCheck';
import OLMSRadioGroup from '../../../shared/components/OLMSRadioGroup';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import { theme } from '../../../theme/core';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { decryptAadhaar, encryptAadhaar } from '../../../../shared/utilities/crypto/aadhaarCryptoUtils';
import AadhaarInputField from '../../../shared/components/AadhaarInputField';


interface Step {
  nextStep: (
    data: Partial<PesticideMarketingByOthersFormData
    >,
  ) => void;
  prevStep: () => void;
  pesticidesData: PesticideMarketingByOthersApplication

  downloadDocs?: boolean;
}

const StepTwoMarketing: React.FC<Step> = ({ nextStep, prevStep, pesticidesData, downloadDocs }) => {
  const applicantQualification = pesticidesData?.formData?.applicantQualification || {};
  const chemistQualification =
    pesticidesData?.formData?.chemistQualification || ([] as Qualification[]);
  const responsibleQualityPerson = pesticidesData?.formData?.responsibleQualityPerson || {};
  const responsibleDayToDayPerson = pesticidesData?.formData?.responsibleDayToDayPerson || {};
  const responsibleAuthorizedPerson = pesticidesData?.formData?.responsibleAuthorizedPerson || {};

  const [pdfBytesMap, setPdfBytesMap] = useState<Record<string, Uint8Array | null>>({});
  const { requestLetter, affidavit, copyOfResolution, addresses, resolution, nonConviction } =
    usePreview();

  const [checkedQualityControlDaytoDay, setCheckedQualityControlDaytoDay] = useState(false);
  const [checkedQualityControlAuthorized, setCheckedQualityControlAuthorized] = useState(false);
  const [checkedDayToDay, setCheckedDayToDay] = useState(false);
  const ownUnits = pesticidesData?.formData?.manufacturingUnitWithinAp || [];
  const otherUnits = pesticidesData?.formData?.manufacturingUnitsOtherThanAp || [];
  const coMarketingUnits = pesticidesData?.formData?.coMarketingbyOthersManufacturingUnit || [];

  // Combine and extract firm names from all types
  const allFirms = [
    ...ownUnits.map(unit => unit?.firmName).filter(Boolean),
    ...otherUnits.map(unit => unit?.firmName).filter(Boolean),
    ...coMarketingUnits.map(unit => unit?.firmName).filter(Boolean),
  ];

  // Remove duplicates, if any
  const uniqueFirms = Array.from(new Set(allFirms));

  // Map to dropdown format
  const manufacturingUnitData = uniqueFirms
    .filter((firmName): firmName is string => !!firmName)
    .map(firmName => ({
      label: firmName,
      value: firmName,
    }));
  const ResponsiblePersonSchema = z.object({
    name: nameValidation('Name'),
    fatherName: nameValidation('Father name'),
    age: ageValidation(),
    designation: nameValidation('Designation'),
    qualification: nameValidation('Qualification'),
    residentialAddress: nameValidation('Permanent Address'),
    postalAddress: nameValidation('Postal Address'),
    mobileNumber: mobileNumberValidation(),
    aadharNumber: AadharNumberValidation(),
  });
  const chemistQualificationSchema = z.object({
    name: nameValidation('Name'),
    designation: nameValidation('Designation'),
    qualification: nameValidation('Qualification'),
    experience: nameValidation('Experienece'),
    // isQualified: z.boolean().optional(),
    qualificationDocs: z
      .custom<z.infer<typeof DocumentSchemaMobile>>()
      .refine((value) => value?.name && value.name.trim().length > 0, {
        message: 'Qualification Document is required',
      }),
    manufactureUnit: nameValidation('Manufacturing Unit'),
  });

  const ApplicantQualificationSchema = z
    .object({
      name: z.string().optional(),
      fatherName: z.string().optional(),
      designation: z.string().optional(),
      qualification: z.string().optional(),
      experience: z.string().optional(),
      isQualified: z.boolean().optional(),
      qualificationDoc: DocumentSchemaMobile.optional(),
    })
    .optional();

  const stepTwoValidation = z.object({
    applicantQualification: ApplicantQualificationSchema,
    chemistQualification: z.array(chemistQualificationSchema),
    responsibleQualityPerson: z.array(ResponsiblePersonSchema),
    responsibleDayToDayPerson: z.array(ResponsiblePersonSchema),
    responsibleAuthorizedPerson: z.array(ResponsiblePersonSchema),
  });
  const decryptedResponsibleQualityPerson = (Array.isArray(responsibleQualityPerson) ? responsibleQualityPerson : []).map(person => ({
    ...person,
    aadharNumber: person?.aadharNumber ? decryptAadhaar(person.aadharNumber) ?? '' : '',
  }));

  const decryptedResponsibleDayToDayPerson = responsibleDayToDayPerson.map(person => ({
    ...person,
    aadharNumber: person?.aadharNumber ? decryptAadhaar(person.aadharNumber) ?? '' : '',
  }));

  const decryptedResponsibleAuthorizedPerson = responsibleAuthorizedPerson.map(person => ({
    ...person,
    aadharNumber: person?.aadharNumber ? decryptAadhaar(person.aadharNumber) ?? '' : '',
  }));
  const _defaultValues: Partial<PesticideMarketingByOthersFormData> = {
    applicantQualification: {
      name: applicantQualification?.name || '',
      fatherName: applicantQualification?.fatherName || '',
      designation: applicantQualification?.designation || '',
      qualification: applicantQualification?.qualification || '',
      experience: applicantQualification?.experience || '',
      isQualified: applicantQualification?.isQualified ?? undefined,
      qualificationDocs: applicantQualification?.qualificationDocs ?? undefined,
    },
    chemistQualification:
      chemistQualification.length > 0
        ? chemistQualification
        : [
          {
            name: '',
            designation: '',
            qualification: '',
            experience: '',
            qualificationDocs: '',
            manufactureUnit: '',
          },
        ] as any,
    responsibleQualityPerson: decryptedResponsibleQualityPerson.length > 0
      ? decryptedResponsibleQualityPerson
      : [
        {
          name: '',
          fatherName: '',
          age: '',
          designation: '',
          mobileNumber: '',
          aadharNumber: '',
          residentialAddress: '',
          qualification: '',
          postalAddress: '',
        },
      ],
    responsibleDayToDayPerson: decryptedResponsibleDayToDayPerson.length > 0
      ? decryptedResponsibleDayToDayPerson
      : [
        {
          name: '',
          fatherName: '',
          age: '',
          designation: '',
          mobileNumber: '',
          aadharNumber: '',
          residentialAddress: '',
          qualification: '',
          postalAddress: '',
        },
      ] as any,
    responsibleAuthorizedPerson: decryptedResponsibleAuthorizedPerson.length > 0
      ? decryptedResponsibleAuthorizedPerson
      : [
        {
          name: '',
          fatherName: '',
          age: '',
          designation: '',
          mobileNumber: '',
          aadharNumber: '',
          residentialAddress: '',
          qualification: '',
          postalAddress: '',
        },
      ] as any,
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    getValues,
    reset,
  } = useForm({
    resolver: zodResolver(stepTwoValidation),
    mode: 'all',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
  }, [
    applicantQualification,
    chemistQualification,
    responsibleQualityPerson,
    responsibleDayToDayPerson,
    responsibleAuthorizedPerson,
    reset,
    control._defaultValues,
  ]);

  const responsiblQualityPerson = useWatch({ control, name: 'responsibleQualityPerson' });
  const responsiblDayToDayPerson = useWatch({ control, name: 'responsibleDayToDayPerson' });

  const isQualityControlDetailsFilled = useMemo(() => {
    return (
      responsiblQualityPerson?.[0]?.name?.trim() &&
      responsiblQualityPerson?.[0]?.fatherName?.trim() &&
      responsiblQualityPerson?.[0]?.age?.trim() &&
      responsiblQualityPerson?.[0]?.designation?.trim() &&
      responsiblQualityPerson?.[0]?.mobileNumber?.trim() &&
      responsiblQualityPerson?.[0]?.aadharNumber?.trim()
    );
  }, [responsiblQualityPerson]);

  const isDaytoDayDetailsFilled = useMemo(() => {
    return (
      responsiblDayToDayPerson?.[0]?.name?.trim() &&
      responsiblDayToDayPerson?.[0]?.fatherName?.trim() &&
      responsiblDayToDayPerson?.[0]?.age?.trim() &&
      responsiblDayToDayPerson?.[0]?.designation?.trim() &&
      responsiblDayToDayPerson?.[0]?.mobileNumber?.trim() &&
      responsiblDayToDayPerson?.[0]?.aadharNumber?.trim()
    );
  }, [responsiblDayToDayPerson]);

  const handleSameAsQualityControlDaytoDay = (value: boolean) => {
    if (value) {
      const qualityControlData = getValues('responsibleQualityPerson');
      setValue('responsibleDayToDayPerson', qualityControlData, { shouldValidate: true });
    }
    setCheckedQualityControlDaytoDay(value);
  };

  const handleSameAsQualityControlAuthorized = (value: boolean) => {
    if (value) {
      const qualityControlData = getValues('responsibleQualityPerson');
      setValue('responsibleAuthorizedPerson', qualityControlData, { shouldValidate: true });
      setCheckedDayToDay(false);
    }
    setCheckedQualityControlAuthorized(value);
  };

  const handleSameAsDaytoDayAdmin = (value: boolean) => {
    if (value) {
      const dayToDayData = getValues('responsibleDayToDayPerson');
      setValue('responsibleAuthorizedPerson', dayToDayData, { shouldValidate: true });
      setCheckedQualityControlAuthorized(false);
    }
    setCheckedDayToDay(value);
  };

  const handlePreview = async (key: string) => {
    try {
      let response: Uint8Array | null = null;

      switch (key) {
        case 'requestLetter':
          response = await requestLetter(pesticidesData.id ?? '');
          break;
        case 'affidavit':
          response = await affidavit(pesticidesData.id ?? '');
          break;
        case 'copyOfResolution':
          response = await copyOfResolution(pesticidesData.id ?? '');
          break;
        case 'addresses':
          response = await addresses(pesticidesData.id ?? '');
          break;
        case 'resolution':
          response = await resolution(pesticidesData.id ?? '');
          break;
        case 'nonConviction':
          response = await nonConviction(pesticidesData.id ?? '');
          break;

        default:
          console.error('Invalid preview key:', key);
          return;
      }

      if (response) {
        setPdfBytesMap((prev) => ({ ...prev, [key]: response }));
      }
    } catch (error) {
      console.error('Error fetching preview for key:', key, error);
    }
  };

  const handleStepTwo = (data: Partial<PesticideMarketingByOthersFormData>) => {
    // Encrypt Aadhaar numbers before submission
    const encryptedData = {
      ...data,
      responsibleQualityPerson: data.responsibleQualityPerson?.map(person => ({
        ...person,
        aadharNumber: person.aadharNumber ? encryptAadhaar(person.aadharNumber) ?? '' : '',
      })),
      responsibleDayToDayPerson: data.responsibleDayToDayPerson?.map(person => ({
        ...person,
        aadharNumber: person.aadharNumber ? encryptAadhaar(person.aadharNumber) ?? '' : '',
      })),
      responsibleAuthorizedPerson: data.responsibleAuthorizedPerson?.map(person => ({
        ...person,
        aadharNumber: person.aadharNumber ? encryptAadhaar(person.aadharNumber) ?? '' : '',
      })),
    };
    nextStep(encryptedData);
  };
  const handleStepTwoPrevious = () => {
    prevStep();
  };

  const handleValidation = (errors: unknown) => {
    console.log('Validation Errors:', errors);
  };

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'chemistQualification',
  });

  const renderChemist = () => {
    return fields.map((field, index) => {
      const isLastField = index === fields.length - 1;
      const isLastFieldValid = isLastField
        ? !!(
          getValues(`chemistQualification.${index}.name`) &&
          getValues(`chemistQualification.${index}.qualification`) &&
          getValues(`chemistQualification.${index}.designation`) &&
          getValues(`chemistQualification.${index}.experience`) &&
          getValues(`chemistQualification.${index}.manufactureUnit`) &&
          getValues(`chemistQualification.${index}.qualificationDocs`)?.name?.trim()
        )
        : true;
      return (
        <View key={field.id} style={styles.insideAddress}>
          <View style={styles.removeContainer}>
            <Text style={styles.cardHeader}>Registered Company {index + 1}</Text>
            {index > 0 && (
              <View style={styles.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this company details ${index + 1}?`,
                      () => remove(index),
                    )
                  }
                />
              </View>
            )}
          </View>
          <View style={styles.chemistCard}>
            <OLMSInputField
              label="Name of the Personnel"
              control={control}
              name={`chemistQualification.${index}.name`}
              errorMessage={errors.chemistQualification?.[index]?.name?.message}
            />
            <OLMSInputField
              label="Designation"
              control={control}
              name={`chemistQualification.${index}.designation`}
              errorMessage={errors.chemistQualification?.[index]?.designation?.message}
            />
            <OLMSInputField
              label="Qualification"
              control={control}
              name={`chemistQualification.${index}.qualification`}
              errorMessage={errors.chemistQualification?.[index]?.qualification?.message}
            />
            <OLMSInputField
              label="Experience (in Years and Months)"
              control={control}
              name={`chemistQualification.${index}.experience`}
              errorMessage={errors.chemistQualification?.[index]?.experience?.message}
            />
            <OLMSSelectField
              label="Choose Manufacturing Unit"
              data={manufacturingUnitData}
              name={`chemistQualification.${index}.manufactureUnit`}
              control={control}
              errorMessage={errors.chemistQualification?.[index]?.manufactureUnit?.message}

            />
            <Text style={styles.uploadTitle}>Upload biodata & qualification certificate</Text>
            <OlmsPdfuploading
              title="Upload biodata & qualification certificate"
              description="Supported formats: .pdf"
              control={control}
              name={`chemistQualification.${index}.qualificationDocs`}
              errorMessage={errors.chemistQualification?.[index]?.qualificationDocs?.message}
              label="chemistQualified"
              application={pesticidesData}
            />
          </View>
          {index === fields.length - 1 && (
            <View style={styles.addButtonContainer}>
              <OLMSButton
                title="+ Add Chemist"
                onPress={() =>
                  append({
                    name: '',
                    designation: '',
                    qualification: '',
                    experience: '',
                    isQualified: undefined,
                    qualificationDocs: { name: '', url: '' },
                  })
                }
                disabled={!isLastFieldValid}
                buttonSizeStyle={styles.addButton}
                buttonStyle={styles.previewButton}
              />
            </View>
          )}
        </View>
      );
    });
  };

  return (
    <View style={styles.formContainer}>
      {/* Applicant Qualification Section */}
      <View style={styles.textContainer}>
        <Text style={styles.title}>Applicant qualification</Text>
        <Text style={styles.description}>
          Qualification of the applicante personnel under Employment of the Applicant
        </Text>
      </View>

      <View style={styles.topMargin}>
        <OLMSInputField
          label="Name of the Personnel"
          control={control}
          name="applicantQualification.name"
          errorMessage={errors.applicantQualification?.name?.message}
        />
        <OLMSInputField
          label="Father name"
          control={control}
          name="applicantQualification.fatherName"
          errorMessage={errors.applicantQualification?.fatherName?.message}
        />
        <OLMSInputField
          label="Designation"
          control={control}
          name="applicantQualification.designation"
          errorMessage={errors.applicantQualification?.designation?.message}
        />
        <OLMSInputField
          label="Qualification"
          control={control}
          name="applicantQualification.qualification"
          errorMessage={errors.applicantQualification?.qualification?.message}
        />
        <OLMSInputField
          label="Experience (in Years and Months)"
          control={control}
          name="applicantQualification.experience"
          errorMessage={errors.applicantQualification?.experience?.message}
        />

        <Text style={styles.uploadTitle}>Upload biodata & qualification certificate</Text>
        <OlmsPdfuploading
          title="Upload biodata & qualification certificate"
          description="Supported formats: .pdf"
          control={control}
          name="applicantQualification.qualificationDocs"
          label="qualificationDocs"
          application={pesticidesData}
        />
      </View>

      {/* Chemist Qualification Section */}
      <View style={styles.chemistContainer}>
        <View style={styles.chemist}>
          <Text style={styles.title}>Chemist technical Personnel qualification</Text>
          <Text style={styles.astrick}>*</Text>
        </View>
        <Text style={styles.description}>
          Qualification of the Chemist technical Personnel under Employment of the Applicant
        </Text>
        {renderChemist()}
      </View>

      {/* Responsiable person */}
      <View style={styles.chemistContainer}>
        <View style={styles.chemist}>
          <Text style={styles.title}>Responsible & legal person qualification</Text>
          <Text style={styles.astrick}>*</Text>
        </View>
        <Text style={styles.description}>
          Details of the Person(s) Responsible for Quality Control, Day to Day Administration and
          authorized personnel to sign on Principal Certificate on behalf of the manufacturing unit.
        </Text>
        <Text style={styles.title1}>Responsible for Quality Control</Text>
        <OLMSInputField
          label="Name of the person"
          control={control}
          name="responsibleQualityPerson.0.name"
          errorMessage={errors.responsibleQualityPerson?.[0]?.name?.message}
        />
        <OLMSInputField
          label="Person father’s name"
          control={control}
          name="responsibleQualityPerson.0.fatherName"
          errorMessage={errors.responsibleQualityPerson?.[0]?.fatherName?.message}
        />
        <OLMSInputField
          label="Age"
          control={control}
          name="responsibleQualityPerson.0.age"
          errorMessage={errors.responsibleQualityPerson?.[0]?.age?.message}
        />
        <OLMSInputField
          label="Mobile"
          control={control}
          name="responsibleQualityPerson.0.mobileNumber"
          errorMessage={errors.responsibleQualityPerson?.[0]?.mobileNumber?.message}
          maxlength={10}
        />
        <OLMSInputField
          label="Designation"
          control={control}
          name="responsibleQualityPerson.0.designation"
          errorMessage={errors.responsibleQualityPerson?.[0]?.designation?.message}
        />
        <OLMSInputField
          label="Qualification"
          control={control}
          name="responsibleQualityPerson.0.qualification"
          errorMessage={errors.responsibleQualityPerson?.[0]?.qualification?.message}
        />
        <OLMSInputField
          label="Permanent Address"
          control={control}
          name="responsibleQualityPerson.0.residentialAddress"
          errorMessage={errors.responsibleQualityPerson?.[0]?.residentialAddress?.message}
        />
        <OLMSInputField
          label="Postal Address"
          control={control}
          name="responsibleQualityPerson.0.postalAddress"
          errorMessage={errors.responsibleQualityPerson?.[0]?.postalAddress?.message}
        />
        <AadhaarInputField
          label="Aadhaar Number"
          control={control}
          name="responsibleQualityPerson.0.aadharNumber"
          errorMessage={
            errors.responsibleQualityPerson?.[0]?.aadharNumber &&
              typeof errors.responsibleQualityPerson[0].aadharNumber === 'object'
              ? (errors.responsibleQualityPerson[0].aadharNumber as { message?: string }).message
              : undefined
          }

        />
        <View style={styles.container}>
          <OLMSCheckbox
            text="Same as Quality Control"
            checked={checkedQualityControlDaytoDay}
            disabled={!isQualityControlDetailsFilled}
            onChange={handleSameAsQualityControlDaytoDay}
          />
        </View>
        <Text style={styles.title1}>Responsible for Day to Day Administration</Text>
        <OLMSInputField
          label="Name of the person"
          control={control}
          name="responsibleDayToDayPerson.0.name"
          errorMessage={errors.responsibleDayToDayPerson?.[0]?.name?.message}
        />
        <OLMSInputField
          label="Person father’s name"
          control={control}
          name="responsibleDayToDayPerson.0.fatherName"
          errorMessage={errors.responsibleDayToDayPerson?.[0]?.fatherName?.message}
        />
        <OLMSInputField
          label="Age"
          control={control}
          name="responsibleDayToDayPerson.0.age"
          errorMessage={errors.responsibleDayToDayPerson?.[0]?.age?.message}
        />
        <OLMSInputField
          label="Mobile"
          control={control}
          name="responsibleDayToDayPerson.0.mobileNumber"
          errorMessage={errors.responsibleDayToDayPerson?.[0]?.mobileNumber?.message}
          maxlength={10}
        />
        <OLMSInputField
          label="Designation"
          control={control}
          name="responsibleDayToDayPerson.0.designation"
          errorMessage={errors.responsibleDayToDayPerson?.[0]?.designation?.message}
        />
        <OLMSInputField
          label="Qualification"
          control={control}
          name="responsibleDayToDayPerson.0.qualification"
          errorMessage={errors.responsibleDayToDayPerson?.[0]?.qualification?.message}
        />
        <OLMSInputField
          label="Permanent Address"
          control={control}
          name="responsibleDayToDayPerson.0.residentialAddress"
          errorMessage={errors.responsibleDayToDayPerson?.[0]?.residentialAddress?.message}
        />
        <OLMSInputField
          label="Postal Address"
          control={control}
          name="responsibleDayToDayPerson.0.postalAddress"
          errorMessage={errors.responsibleDayToDayPerson?.[0]?.postalAddress?.message}
        />
        <AadhaarInputField
          label="Aadhaar Number"
          control={control}
          name="responsibleDayToDayPerson.0.aadharNumber"
          errorMessage={
            errors.responsibleDayToDayPerson?.[0]?.aadharNumber &&
              typeof errors.responsibleDayToDayPerson[0].aadharNumber === 'object'
              ? (errors.responsibleDayToDayPerson[0].aadharNumber as { message?: string }).message
              : undefined
          }

        />
        <View style={styles.container}>
          <OLMSCheckbox
            text="Same as Quality Control"
            checked={checkedQualityControlAuthorized}
            disabled={!isQualityControlDetailsFilled}
            onChange={handleSameAsQualityControlAuthorized}
          />
          <OLMSCheckbox
            text="Same as Day to Day Administration"
            checked={checkedDayToDay}
            disabled={!isDaytoDayDetailsFilled}
            onChange={handleSameAsDaytoDayAdmin}
          />
        </View>
        <Text style={styles.title1}>
          Responsible for Legal Matters -Authorized person to sign on PC
        </Text>
        <OLMSInputField
          label="Name of the person"
          control={control}
          name="responsibleAuthorizedPerson.0.name"
          errorMessage={errors.responsibleAuthorizedPerson?.[0]?.name?.message}
        />
        <OLMSInputField
          label="Person father’s name"
          control={control}
          name="responsibleAuthorizedPerson.0.fatherName"
          errorMessage={errors.responsibleAuthorizedPerson?.[0]?.fatherName?.message}
        />
        <OLMSInputField
          label="Age"
          control={control}
          name="responsibleAuthorizedPerson.0.age"
          errorMessage={errors.responsibleAuthorizedPerson?.[0]?.age?.message}
        />
        <OLMSInputField
          label="Mobile"
          control={control}
          name="responsibleAuthorizedPerson.0.mobileNumber"
          errorMessage={errors.responsibleAuthorizedPerson?.[0]?.mobileNumber?.message}
          maxlength={10}
        />
        <OLMSInputField
          label="Designation"
          control={control}
          name="responsibleAuthorizedPerson.0.designation"
          errorMessage={errors.responsibleAuthorizedPerson?.[0]?.designation?.message}
        />
        <OLMSInputField
          label="Qualification"
          control={control}
          name="responsibleAuthorizedPerson.0.qualification"
          errorMessage={errors.responsibleAuthorizedPerson?.[0]?.qualification?.message}
        />
        <OLMSInputField
          label="Permanent Address"
          control={control}
          name="responsibleAuthorizedPerson.0.residentialAddress"
          errorMessage={errors.responsibleAuthorizedPerson?.[0]?.residentialAddress?.message}
        />
        <OLMSInputField
          label="Postal Address"
          control={control}
          name="responsibleAuthorizedPerson.0.postalAddress"
          errorMessage={errors.responsibleAuthorizedPerson?.[0]?.postalAddress?.message}
        />
         <AadhaarInputField
          label="Aadhaar Number"
          control={control}
          name="responsibleAuthorizedPerson.0.aadharNumber"
          errorMessage={
            errors.responsibleAuthorizedPerson?.[0]?.aadharNumber &&
              typeof errors.responsibleAuthorizedPerson[0].aadharNumber === 'object'
              ? (errors.responsibleAuthorizedPerson[0].aadharNumber as { message?: string }).message
              : undefined
          }

        />
      </View>

      {/* download documents */}
      {downloadDocs && (
        <View style={styles.chemistContainer}>
          <View style={styles.chemist}>
            <Text style={styles.title}>Must download documents</Text>
            <Text style={styles.astrick}>*</Text>
          </View>
          <Text style={styles.description}>
            Check the details, download, and scan on company letter head with respective signature
            and seal, and upload it in the checklist.
          </Text>

          {stepTwoPesticideMarketedByOthers.map((preview) => (
            <View key={preview.key}>
              <PreviewCheck
                text={preview.text}
                onPress={() => handlePreview(preview.key)}
                fileName={preview.name}
                pdfBytes={pdfBytesMap[preview.key] || null}
              />
            </View>
          ))}
        </View>
      )}

      {/* Navigation Buttons */}
      <View style={styles.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handleStepTwoPrevious}
          isPrev={true}
          leftIcon="chevron-back"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.buttonText}
          linearColors={['#fff', '#fff']}
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(handleStepTwo, handleValidation)}
          rightIcon="chevron-forward"
          buttonSizeStyle={styles.nextButtonSize}
          buttonStyle={styles.previewButton}
        />
      </View>
    </View>
  );
};

export default StepTwoMarketing;

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    paddingHorizontal: 30,
  },
  textContainer: {
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  buttonSize: {
    width: Platform.OS === 'android' ? 100 : 120,
    height: Platform.OS === 'android' ? 40 : 60,
    color: theme.colors.olms_primary_white,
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
  errorText: {
    color: 'red',
    fontSize: 12,
  },
  topMargin: {
    marginTop: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  title: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_dark_teal,
    fontWeight: 'bold',
  },
  title1: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
  },
  previewButton: {
    textAlign: 'left',
    marginBottom: Platform.OS === 'android' ? 0 : 20,
    marginLeft: Platform.OS === 'android' ? 0 : -30,
    color: theme.colors.olms_primary_white,
    fontWeight: Platform.OS === 'android' ? '500' : '600',
  },
  description: {
    fontSize: theme.fontSizes.olms_small,
    color: theme.colors.olms_primary_black,
    fontWeight: '500',
    marginVertical: 6,
  },
  qDescription: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    marginTop: 10,
  },
  radioButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginVertical: 20,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    width: '40%',
  },
  selectedRadio: {
    borderColor: theme.colors.olms_primary_dark_cyan,
    backgroundColor: theme.colors.olms_off_white,
  },
  unselectedRadio: {
    borderColor: theme.colors.olms_primary_black,
    backgroundColor: theme.colors.olms_primary_white,
  },
  selectedRadioCircle: {
    borderColor: theme.colors.olms_primary_dark_cyan,
  },
  unSelectedRadioCircle: {
    borderColor: theme.colors.olms_primary_black,
  },
  selectedRadioText: {
    color: theme.colors.olms_primary_dark_cyan,
  },
  unSelectedRadioText: {
    color: theme.colors.olms_primary_black,
  },
  radioCircle: {
    width: 15,
    height: 15,
    borderRadius: 10,
    borderWidth: 2,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerCircle: {
    width: 8,
    height: 8,
    borderRadius: 6,
    backgroundColor: theme.colors.olms_primary_dark_cyan,
  },
  radioText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  uploadTitle: {
    fontSize: theme.fontSizes.olms_medium,
    color: theme.colors.olms_primary_black,
    fontWeight: 'bold',
  },
  chemistContainer: {
    marginVertical: 30,
  },
  chemist: {
    display: 'flex',
    flexDirection: 'row',
  },
  astrick: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  chemistBox: {
    backgroundColor: theme.colors.olms_primary_white,
    padding: 10,
    borderRadius: 10,
  },
  addButton: {
    width: 170,
  },
  chemistSection: {
    marginBottom: 20,
    position: 'relative',
  },
  sectionWithRemove: {
    paddingTop: 25,
  },
  removeButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 1,
  },
  chemistCard: {
    backgroundColor: theme.colors.olms_light_gray_3,
    borderRadius: 8,
    marginVertical: 10,
    padding: 15,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  cardContent: {
    marginTop: 15,
  },
  responsibaleContainer: {
    marginVertical: 10,
  },
  container: {
    paddingVertical: 20,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    // backgroundColor: 'white',
    // borderColor: '#008F83'
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  checked: {
    width: 12,
    height: 12,
    backgroundColor: '#008F83',
    borderRadius: 2,
  },
  insideAddress: {
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray_3,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_primary_white,
    marginHorizontal: 0,
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    color: theme.colors.olms_primary_black,
    opacity: 1,
    fontWeight: 'bold',
  },
  addButtonContainer: {
    marginTop: 10,
    alignSelf: 'flex-end',
  },
});
