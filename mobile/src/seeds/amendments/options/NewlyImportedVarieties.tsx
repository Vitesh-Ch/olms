import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { BreederDetails } from '../../../../shared/interfaces/additionalInterfaces/breederDetails.interface';
import { NonNotifiedDOC } from '../../../../shared/interfaces/additionalInterfaces/nonNotifiedDoc.interface';
import { SeedMulitplicationFarm } from '../../../../shared/interfaces/additionalInterfaces/seedMultiplicationFarm.interface';
import {
  InclusionOfNewlyImportedVarieties,
  RequiredDocsForNewlyImported,
  StateAmendmentType,
} from '../../../../shared/interfaces/seeds/amendment/amendment.interface';
import { DesignationType } from '../../../../shared/utilities/enum/designation';
import { Messages } from '../../../../shared/utilities/messages';
import {
  RandDPersonalDetailsSchema,
  RandDPersonalFacilitiesSchema,
  GermplasmDetailsSchema,
  SeedMultiplicationFarmSchema,
  nonNotifiedVarietiesSchema,
  DocumentSchemaMobile,
} from '../../../../shared/validation/schemas';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import { theme } from '../../../theme/core';
import GermPlasmExpandableFields from '../../state/non-notified/germPlasmDetails/GermPlasmExapandableFields';
import ExpandableStaffSection from '../../state/non-notified/personnelFacilities/BreederExpandableStaffSection';
import ProcessingRegExapandable from '../../state/non-notified/processingReg/ProcessingRegExapandable';
import RadioButtonGroup from '../../state/non-notified/RadioButtonGroup';
import ResearchExapandableFarm from '../../state/non-notified/researchFarm/ResearchFarmExapandable';
import TestingExpandable from '../../state/non-notified/testingLabs/TestingExpandable';
import VarietyExpandable from '../../state/non-notified/varietyFarm/VarietyExapandable';
import { formStyles } from '../../steps/formstyles';
import { SeedsStateApplicationType } from '../../../../shared/interfaces/seeds/seedsTypes';
import { PersonDetails } from '../../../../shared/interfaces/additionalInterfaces/rdPersonalDetails.interface';
import PersonDetailsSection from '../../state/non-notified/personDetails/personDetails';
import OlmsPdfuploading from '../../../shared/components/OLMSPdfUploading';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import { Document, Upload } from '../../../../shared/interfaces/document/document.interface';
import { useSeeds } from '../../../composable/seeds';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { NewlyImportedRequiredDocuments } from '../../../../shared/utilities/document-preview/seeds-amendments';
import { NonNotifiedVarieties } from '../../../../shared/interfaces/additionalInterfaces/nonNotifiedVarieties.interface';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import { addressValidation, ageValidation, dateValidation, nameValidation, numberValidation } from '../../../../shared/validation/validation-schema';

interface Step {
  application: SeedsStateApplicationType;
  nextStep: (data: Partial<StateAmendmentType>) => void;
  prevStep: () => void;
}

const NewlyImportedVarieties: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const amendmentStateNewlyImportedVarieties =
    application?.amendmentData?.inclusionOfNewlyImportedVarieties ??
    ({} as InclusionOfNewlyImportedVarieties);
   
  // Extract data matching web implementation structure
  const rdPersonalDetails = amendmentStateNewlyImportedVarieties?.rdPersonalDetails ?? {};
  const rdPersonalFacilities = amendmentStateNewlyImportedVarieties?.rdPersonalFacilities ?? {};
  const rdGermplasmDetails = amendmentStateNewlyImportedVarieties?.rdGermplasmDetails ?? [];
  const rAndDFarm = amendmentStateNewlyImportedVarieties?.rAndDFarm ?? [];
  const seedTestingLaboratories = amendmentStateNewlyImportedVarieties?.seedTestingLaboratories ?? false;
  const detailedRDFacilitiesDoc = amendmentStateNewlyImportedVarieties?.detailedRDFacilitiesDoc ?? undefined;
  const breederDetails = amendmentStateNewlyImportedVarieties?.breederDetails ?? [];
  const nonNotifiedVarietiesData = amendmentStateNewlyImportedVarieties?.nonNotifiedVarieties ?? [];
  const newlyImportedRequiredDocuments = amendmentStateNewlyImportedVarieties?.newlyImportedRequiredDocuments ?? {};

  const getBreedDefaultStaff = (): BreederDetails[] => [
    {
      name: '',
      qualification: '',
      experience: 0,
      dateOfJoining: undefined,
      shift: '',
      responsibility: '',
      postHeld: '',
    },
  ];

  const getSeedMultiplicationFarm = (): SeedMulitplicationFarm[] => [
    {
      surveyNumber: '',
      address: {
        doorNo: '',
        location: '',
        district: '',
        mmc: '',
        vtc: '',
        pinCode: '',
        coordinates: '',
        state: 'Andhra Pradesh',
      },
      areaInAcres: undefined,
      irrigationFacility: '',
      crop: '',
      mechanizationDetails: '',
      typeOfOwnership: '',
      taxDocument: undefined,
      dateOfValidity: undefined,
    },
  ];

  const getPersonDetails = (): PersonDetails[] => [
    {
      personType: '',
      personName: '',
      fatherName: '',
      personAge: undefined,
      personDOJ: undefined,
    },
  ];

  const _defaultValues: Partial<StateAmendmentType> = {
    inclusionOfNewlyImportedVarieties: {
      rdPersonalDetails: rdPersonalDetails && rdPersonalDetails.persons ? rdPersonalDetails : {
        persons: getPersonDetails(),
        unitAddress: {
          doorNo: '',
          location: '',
          district: '',
          mmc: '',
          vtc: '',
          pinCode: '',
          coordinates: '',
          state: 'Andhra Pradesh',
          subDivision: '',
          isOutsideAp: false,
        },
        dateOfEstablishment: undefined,
        isDsirRegister: false,
        dsirRegisterNo: '',
        dsirRegisterDateOfValidity: undefined,
        dsirCertificateDoc: undefined,
        otherUniversity: {
          registerOtherUniversity: false,
          dsirRegisterUniversityNo: '',
          dsirRegisterUniversityDate: undefined,
          registerUniversityDoc: undefined,
        },
      },
      rdPersonalFacilities: rdPersonalFacilities ? rdPersonalFacilities : {
        breedingStaff: '',
        seedProductionStaff: '',
        seedProcessingStaff: '',
        seedAnalystStaff: '',
      },
      rdGermplasmDetails:
        rdGermplasmDetails.length > 0
          ? rdGermplasmDetails
          : [
              {
                crop: undefined,
                noOfLines: undefined,
                country: '',
              },
            ],
      rAndDFarm:
        rAndDFarm.length > 0
          ? rAndDFarm
          : [
              {
                type: undefined,
                farmDetails: {
                  surveyNumber: '',
                  address: {
                    vtc: '',
                    location: '',
                    mmc: '',
                    district: '',
                    subDivision: '',
                    pinCode: '',
                    state: 'Andhra Pradesh',
                  },
                  areaInAcres: undefined,
                  irrigationFacility: '',
                  mechanizationDetails: '',
                  typeOfOwnership: '',
                  taxDocument: undefined,
                  dateOfValidity: undefined,
                  lessorDocument: undefined,
                  leaseDocument: undefined,
                },
              },
            ],
      seedTestingLaboratories: seedTestingLaboratories,
      detailedRDFacilitiesDoc: detailedRDFacilitiesDoc ? detailedRDFacilitiesDoc : undefined,
      breederDetails: breederDetails.length > 0 ? breederDetails : [],
      nonNotifiedVarieties:
        nonNotifiedVarietiesData.length > 0
          ? nonNotifiedVarietiesData
          : [
             {
              NameOfCrop: undefined,
              nameOfVariety: '',
              suitability: undefined,
              adaptability: false,
              responseToPest: '',
              expectedYeild: '',
              averageYield: '',
              howManyTrails: '',
              locationTrails: '',
              seasonAndYear: '',
              nonNotifiedDoc: {
                morphology: [],
                agronomic: [],
                dnaFingerprint: [],
                dusReport: [],
                labelOfVariety: [],
                multiLocation: [],
                geacApproval: [],
                leafLet: [],
                sauTrailReport: [],
              } as NonNotifiedDOC,
              breederDetails: {
                name: '',
                educationalQualification: '',
                educationalQualificationCertificate: { name: '', url: '' } as Document,
                breederCertificate: { name: '', url: '' } as Document,
              },
             } as NonNotifiedVarieties,
            ],
      newlyImportedRequiredDocuments: newlyImportedRequiredDocuments || {
        requestLetter: [] as Document[],
        originalSeedLicense: [] as Document[],
        selfCertifiedNonConvictionCertificate: [] as Document[],
        latestFormD: [] as Document[],
        seedProductionPlan: [] as Document[],
        marketPlan: [] as Document[],
        foreignCompanyAgreementAndQualityCert: [] as Document[],
        quarantineOrPhytosanitaryCertificate: [] as Document[],
        importPermit: [] as Document[],
        otherRelevantDocuments: [] as Document[],
      },
    },
  };

  const documentsSchema = z.object(
    Object.fromEntries(
      Object.keys(NewlyImportedRequiredDocuments).map((key) => [
        key,
        key === 'otherRelevantDocuments'
          ? z.array(DocumentSchemaMobile).optional()
          : z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      ]),
    ),
  );

  // Define proper schema for SeedsBreederDetails to avoid using 'any'
  const SeedsBreederDetailsSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    educationalQualification: z.string().min(1, 'Educational qualification is required'),
    educationalQualificationCertificate: DocumentSchemaMobile,
    breederCertificate: DocumentSchemaMobile,
  });

  // Create a custom schema that matches the component structure
  const customRandDPersonalDetailsSchema = z.object({
    unitAddress: addressValidation(false, true, false, true, true, true),
    dateOfEstablishment: dateValidation('Date of establishment'),
    persons: z.array(z.object({
      personType: nameValidation('Person type'),
      personName: nameValidation('Person name'),
      fatherName: nameValidation('Father name'),
      personAge: ageValidation(),
      personDOJ: dateValidation('Date of joining'),
      otherPersonType: nameValidation('Other person type').optional(),
    }).refine(
      (data) => {
        if (data.personType === DesignationType.OTHERS) {
          return data.otherPersonType && data.otherPersonType.trim().length > 0;
        }
        return true;
      },
      {
        message: 'Other person type is required when person type is Others',
        path: ['otherPersonType'],
      }
    )),
    isDsirRegister: z.boolean(),
    dsirRegisterNo: z.string().optional(),
    dsirRegisterDateOfValidity: z.date().optional(),
    dsirCertificateDoc: DocumentSchemaMobile.optional(),
    otherUniversity: z.object({
      registerOtherUniversity: z.boolean(),
      dsirRegisterUniversityNo: z.string().optional(),
      dsirRegisterUniversityDate: z.date().optional(),
      registerUniversityDoc: DocumentSchemaMobile.optional(),
    }),
  }).refine(
    (data) => {
      if (data.isDsirRegister) {
        return data.dsirRegisterNo && data.dsirRegisterNo.trim().length > 0 &&
               data.dsirRegisterDateOfValidity && data.dsirCertificateDoc;
      }
      return true;
    },
    {
      message: 'DSIR registration details are required when DSIR registered is Yes',
      path: ['dsirRegisterNo'],
    }
  ).refine(
    (data) => {
      if (data.otherUniversity.registerOtherUniversity) {
        return data.otherUniversity.dsirRegisterUniversityNo && 
               data.otherUniversity.dsirRegisterUniversityNo.trim().length > 0 &&
               data.otherUniversity.dsirRegisterUniversityDate && 
               data.otherUniversity.registerUniversityDoc;
      }
      return true;
    },
    {
      message: 'University registration details are required when university registered is Yes',
      path: ['otherUniversity', 'dsirRegisterUniversityNo'],
    }
  );
  const rAndDFarmSchema = z.object({
    type: nameValidation('Type').optional(),
    farmDetails: z.object({
      surveyNumber: z.string().min(1, 'Survey number is required'),
      address: z.object({
        doorNo: z.string().optional(),
        location: z.string().min(1, 'Location is required'),
        district: z.string().min(1, 'District is required'),
        mmc: z.string().min(1, 'MMC is required'),
        vtc: z.string().min(1, 'VTC is required'),
        pinCode: z.string().min(1, 'Pin code is required'),
        coordinates: z.string().optional(),
        state: z.string().min(1, 'State is required'),
        subDivision: z.string().min(1, 'Sub division is required'),
        isOutsideAp: z.boolean().optional(),
      }),
      areaInAcres: ageValidation(),
      irrigationFacility: nameValidation('Irrigation facility'),
      mechanizationDetails: nameValidation('Mechanization details'),
      typeOfOwnership: nameValidation('Type of ownership'),
      taxDocument: DocumentSchemaMobile.optional(),
      dateOfValidity: dateValidation('Date of validity').optional(),
      lessorDocument: DocumentSchemaMobile.optional(),
      leaseDocument: DocumentSchemaMobile.optional(),
    }).refine(
      (data) => {
        // Validate documents based on ownership type
        if (data.typeOfOwnership === 'OWN' || data.typeOfOwnership === 'Own') {
          // For owned property, tax document is required
          return !!data.taxDocument;
        }
        if (data.typeOfOwnership === 'RENTED' || data.typeOfOwnership === 'Rented') {
          // For rented property, lessor document, lease document, and validity date are required
          return !!(data.lessorDocument && data.leaseDocument && data.dateOfValidity);
        }
        // For other ownership types or if not specified, validation passes
        return true;
      },
      {
        message: 'Required documents are missing for the selected ownership type',
        path: ['typeOfOwnership'], // Point to the ownership field to indicate the issue
      }
    ).refine(
      (data) => {
        // Additional validation for owned property - ensure tax document exists
        if (data.typeOfOwnership === 'OWN' || data.typeOfOwnership === 'Own') {
          return !!data.taxDocument;
        }
        return true;
      },
      {
        message: 'Tax document is required for owned property',
        path: ['taxDocument'],
      }
    ).refine(
      (data) => {
        // Additional validation for rented property - ensure all required documents exist
        if (data.typeOfOwnership === 'RENTED' || data.typeOfOwnership === 'Rented') {
          return !!(data.lessorDocument && data.leaseDocument && data.dateOfValidity);
        }
        return true;
      },
      {
        message: 'Lessor document, lease document, and validity date are required for rented property',
        path: ['lessorDocument'],
      }
    )
  });

  const newlyImportedSchema = z.object({
    inclusionOfNewlyImportedVarieties: z.object({
      rdPersonalDetails: customRandDPersonalDetailsSchema,
      rdPersonalFacilities: RandDPersonalFacilitiesSchema,
      rdGermplasmDetails: z.array(GermplasmDetailsSchema),
      rAndDFarm: z.array(rAndDFarmSchema),
      seedTestingLaboratories: z.boolean(),
      detailedRDFacilitiesDoc: DocumentSchemaMobile.optional(),
      breederDetails: z.array(SeedsBreederDetailsSchema).optional(),
      nonNotifiedVarieties: z.array(nonNotifiedVarietiesSchema()),
      newlyImportedRequiredDocuments: documentsSchema,
    }),
  });

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    reset,
    setValue,
    watch,
    trigger
  } = useForm({
    resolver: zodResolver(newlyImportedSchema),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

  useEffect(() => {
   
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
      // Initialize radio button states with proper fallbacks
      setSelectedOption(rdPersonalDetails?.isDsirRegister ?? false);
      setUniversitySelectOption(rdPersonalDetails?.otherUniversity?.registerOtherUniversity ?? false);
      setIsOutsideAp(rdPersonalDetails?.unitAddress?.isOutsideAp ?? false);
      
      // Set form values for radio buttons to ensure they're properly initialized
      setValue('inclusionOfNewlyImportedVarieties.rdPersonalDetails.isDsirRegister', rdPersonalDetails?.isDsirRegister ?? false);
      setValue('inclusionOfNewlyImportedVarieties.rdPersonalDetails.otherUniversity.registerOtherUniversity', rdPersonalDetails?.otherUniversity?.registerOtherUniversity ?? false);
      setValue('inclusionOfNewlyImportedVarieties.rdPersonalDetails.unitAddress.isOutsideAp', rdPersonalDetails?.unitAddress?.isOutsideAp ?? false);
    }
  }, [amendmentStateNewlyImportedVarieties, control, reset, setValue]);

  const fieldNames = Messages.NonNotifiedForm;
  const rdDetails = Messages.NonNotifiedForm.RDDetails;

  const designationTypes = Object.entries(DesignationType).map(([key, value]) => ({
    label: value,
    value: key as DesignationType,
  }));

  const [selectedOption, setSelectedOption] = useState(false);
  const [universitySelectOption, setUniversitySelectOption] = useState(false);
  const [isOutsideAp, setIsOutsideAp] = useState(false);

  const [isBreederDetailsOpen, setBreederDetailsOpen] = useState(false);
  const [isGermplasmOpen, setGermplasmOpen] = useState(false);
  const [isRAndDFarmOpen, setIsRAndDFarmOpen] = useState(false);
  const [isVarietiesOpen, setisVarietiesOpen] = useState(false);

  const {
    fields: personalDetails,
    append: appendpersonalDetails,
    remove: removepersonalDetails,
  } = useFieldArray({
    control,
    name: 'inclusionOfNewlyImportedVarieties.rdPersonalDetails.persons',
  });

  const {
    fields: breederDetailsFields,
    append: appendBreederDetails,
    remove: removeBreederDetails,
  } = useFieldArray({
    control,
    name: 'inclusionOfNewlyImportedVarieties.breederDetails',
  });

  const {
    fields: germplasmDetails,
    append: appendGermPlasmDetails,
    remove: removeGermPlasmDetails,
  } = useFieldArray({
    control,
    name: 'inclusionOfNewlyImportedVarieties.rdGermplasmDetails',
  });

  const {
    fields: rAndDFarmDetails,
    append: appendRAndDFarmDetails,
    remove: removeRAndDFarmDetails,
  } = useFieldArray({
    control,
    name: 'inclusionOfNewlyImportedVarieties.rAndDFarm',
  });

  const {
    fields: nonVarietyDetails,
    append: appendNonVarietyDetails,
    remove: removeNonVarietyDetails,
  } = useFieldArray({
    control,
    name: 'inclusionOfNewlyImportedVarieties.nonNotifiedVarieties',
  });

  const lastBreederDetails = useWatch({
    control,
    name: `inclusionOfNewlyImportedVarieties.breederDetails.${breederDetailsFields.length - 1}`,
  });


  const germDetails = useWatch({
    control,
    name: `inclusionOfNewlyImportedVarieties.rdGermplasmDetails.${germplasmDetails.length - 1}`,
  });

  const lastRAndDFarmDetails = useWatch({
    control,
    name: `inclusionOfNewlyImportedVarieties.rAndDFarm.${rAndDFarmDetails.length - 1}`,
  });

  const nonVarietyData = useWatch({
    control,
    name: `inclusionOfNewlyImportedVarieties.nonNotifiedVarieties.${nonVarietyDetails.length - 1}`,
  });

  const lastPersonDetails = useWatch({
    control,
    name: `inclusionOfNewlyImportedVarieties.rdPersonalDetails.persons.${personalDetails.length - 1}`,
  });

  const handleDocumentUpload = async (field: keyof RequiredDocsForNewlyImported, file: Upload) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url ,label}) => ({ name, id, url ,label}));
        const existingDocs =
          watch(`inclusionOfNewlyImportedVarieties.newlyImportedRequiredDocuments.${field}`) || [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(
          `inclusionOfNewlyImportedVarieties.newlyImportedRequiredDocuments.${field}`,
          updatedDocs,
          {
            shouldValidate: true,
          },
        );
      }
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      hideLoading();
    }
  };

  const handleFileUploadRemove = async (
    field: keyof RequiredDocsForNewlyImported,
    fileName: string,
  ) => {
    try {
      if (!application?.id) return;
      showLoading();
      const docs =
        watch(`inclusionOfNewlyImportedVarieties.newlyImportedRequiredDocuments.${field}`) || [];
      const removeDoc = docs.find((doc) => doc.name === fileName);

      const updatedApplication: any = {
        ...application,
        amendmentData: {
          ...application?.amendmentData,
          requiredDocs: {
            ...application?.amendmentData?.inclusionOfNewlyImportedVarieties
              ?.newlyImportedRequiredDocuments,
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

      if (removeDoc && application.id)
        await deleteUploadFile(removeDoc.url, application.id, updatedApplication);
      setValue(
        `inclusionOfNewlyImportedVarieties.newlyImportedRequiredDocuments.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  const renderDocumentBox = () => {
    return (
      <View>
        {Object.entries(NewlyImportedRequiredDocuments).map(([key, text]) => (
          <View key={key}>
            <OLMSFileUploadItem
              control={control}
              text={text}
              name={`inclusionOfNewlyImportedVarieties.newlyImportedRequiredDocuments.${key as keyof RequiredDocsForNewlyImported}`}
              label={key}
              handleSelectFile={(upload) =>
                handleDocumentUpload(key as keyof RequiredDocsForNewlyImported, upload)
              }
              handleRemoveFile={(name) =>
                handleFileUploadRemove(key as keyof RequiredDocsForNewlyImported, name)
              }
              errorMessage={
                errors.inclusionOfNewlyImportedVarieties?.newlyImportedRequiredDocuments?.[
                  key as keyof RequiredDocsForNewlyImported
                ]?.message
              }
            />
          </View>
        ))}
      </View>
    );
  };

  const renderBreederDetails = () => {
    const isLastBreederValid =
      lastBreederDetails?.name &&
      lastBreederDetails?.educationalQualification &&
      lastBreederDetails?.educationalQualificationCertificate &&
      lastBreederDetails?.breederCertificate;

    return breederDetailsFields.map((field, index) => (
      <View key={field.id} style={{ width: '100%' }}>
        <View style={style.removeContainer}>
          <Text style={style.cardSubHeader}>Breeder details {index + 1}</Text>
          {index > 0 && (
            <View style={style.closeIcon}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() => removeBreederDetails(index)}
              />
            </View>
          )}
        </View>

        <ExpandableStaffSection
          control={control}
          namePrefix={`inclusionOfNewlyImportedVarieties.breederDetails.${index}`}
          errors={
            errors?.inclusionOfNewlyImportedVarieties?.breederDetails?.[index]
          }
        />

        {index === breederDetailsFields.length - 1 && (
          <View style={style.addButtonContainer}>
            <OLMSButton
              title="+ Add Breeder"
              onPress={() =>
                appendBreederDetails({
                  name: '',
                  educationalQualification: '',
                  educationalQualificationCertificate: {} as Document,
                  breederCertificate: {} as Document,
                })
              }
              buttonSizeStyle={formStyles.addButton}
              buttonStyle={formStyles.addPreviewButton}
              disabled={!isLastBreederValid}
            />
          </View>
        )}
      </View>
    ));
  };


  const renderGermplasmDetails = () => {
    const isLatGermValue = germDetails?.crop && germDetails?.noOfLines && germDetails?.country;
    return germplasmDetails.map((field, index) => (
      <View key={field.id} style={{ width: '100%' }}>
        <View style={style.removeContainer}>
          <Text style={style.cardSubHeader}>Germplasm details {index + 1}</Text>
          {index > 0 && (
            <View style={style.closeIcon}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() => removeGermPlasmDetails(index)}
              />
            </View>
          )}
        </View>
        <GermPlasmExpandableFields
          namePrefix={`inclusionOfNewlyImportedVarieties.rdGermplasmDetails.${index}`}
          control={control}
          errors={errors.inclusionOfNewlyImportedVarieties?.rdGermplasmDetails?.[index]}
        />
        {index === germplasmDetails.length - 1 && (
          <View style={style.addButtonContainer}>
            <OLMSButton
              title="+ Add Germplasm details"
              onPress={() =>
                appendGermPlasmDetails({
                  crop: undefined,
                  noOfLines: undefined,
                  country: '',
                })
              }
              buttonSizeStyle={formStyles.addButton}
              buttonStyle={formStyles.addPreviewButton}
              disabled={!isLatGermValue}
            />
          </View>
        )}
      </View>
    ));
  };

  const renderRAndDFarm = () => {
    const isFarmValid =
      lastRAndDFarmDetails?.farmDetails?.address?.location &&
      lastRAndDFarmDetails?.farmDetails?.address?.vtc &&
      lastRAndDFarmDetails?.farmDetails?.address?.district &&
      lastRAndDFarmDetails?.farmDetails?.address?.state &&
      lastRAndDFarmDetails?.farmDetails?.address?.mmc &&
      lastRAndDFarmDetails?.farmDetails?.address?.pinCode &&
      lastRAndDFarmDetails?.farmDetails?.areaInAcres &&
      lastRAndDFarmDetails?.farmDetails?.irrigationFacility &&
      lastRAndDFarmDetails?.farmDetails?.mechanizationDetails &&
      lastRAndDFarmDetails?.farmDetails?.typeOfOwnership;
    const isOwnershipValid =
      lastRAndDFarmDetails?.farmDetails?.typeOfOwnership === 'OWN' || 
      lastRAndDFarmDetails?.farmDetails?.typeOfOwnership === 'Own'
        ? !!lastRAndDFarmDetails?.farmDetails?.taxDocument
        : lastRAndDFarmDetails?.farmDetails?.typeOfOwnership === 'RENTED' || 
          lastRAndDFarmDetails?.farmDetails?.typeOfOwnership === 'Rented'
        ? !!(
            lastRAndDFarmDetails?.farmDetails?.lessorDocument &&
            lastRAndDFarmDetails?.farmDetails?.leaseDocument &&
            lastRAndDFarmDetails?.farmDetails?.dateOfValidity
          )
        : true; // For other ownership types or if not specified

    const isValid = isFarmValid && isOwnershipValid;
    return rAndDFarmDetails.map((field, index) => (
      <View key={field.id} style={{ width: '100%' }}>
        <View style={style.removeContainer}>
          <Text style={style.cardSubHeader}>R&D Farm {index + 1}</Text>
          {index > 0 && (
            <View style={style.closeIcon}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() => removeRAndDFarmDetails(index)}
              />
            </View>
          )}
        </View>
        <ResearchExapandableFarm
          namePrefix={`inclusionOfNewlyImportedVarieties.rAndDFarm.${index}`}
          control={control}
          errors={errors.inclusionOfNewlyImportedVarieties?.rAndDFarm?.[index]}
          farmType="ResearchFarm"
          setValue={setValue}
          application={application}
          watch={watch}
        />
        {index === rAndDFarmDetails.length - 1 && (
          <View style={style.addButtonContainer}>
            <OLMSButton
              title="+ Add R&D Farm"
              onPress={() =>
                appendRAndDFarmDetails({
                  type: undefined,
                  farmDetails: {
                    surveyNumber: '',
                    address: {
                      doorNo: '',
                      location: '',
                      state: 'Andhra Pradesh',
                      district: '',
                      mmc: '',
                      vtc: '',
                      pinCode: '',
                      subDivision: '',
                    },
                    areaInAcres: undefined,
                    irrigationFacility: '',
                    mechanizationDetails: '',
                    typeOfOwnership: '',
                    taxDocument: undefined,
                    dateOfValidity: undefined,
                    lessorDocument: undefined,
                    leaseDocument: undefined,
                  },
                })
              }
              buttonSizeStyle={formStyles.addButton}
              buttonStyle={formStyles.addPreviewButton}
              disabled={!isValid}
            />
          </View>
        )}
      </View>
    ));
  };



  const renderNonVariety = () => {
    const cropsToHideTrialConducted = ['PADDY', 'MAIZE', 'CHILLIES_DRIED', 'GREEN_CHILLI'];
    const cropsToHideGeacApproval = ['COTTON'];

    const shouldShowTrialConducted = cropsToHideTrialConducted.includes(
      nonVarietyData?.NameOfCrop ?? '',
    );
    const shouldShowGeacApproval = cropsToHideGeacApproval.includes(
      nonVarietyData?.NameOfCrop ?? '',
    );

    const isTrailDoc = shouldShowTrialConducted ? !!nonVarietyData?.trailDoc : true;

    const isGeacApprovalDoc = shouldShowGeacApproval
      ? Array.isArray(nonVarietyData?.nonNotifiedDoc?.geacApproval) &&
        nonVarietyData?.nonNotifiedDoc?.geacApproval.length > 0
      : true;

    const isNonVarietyValid =
      nonVarietyData?.NameOfCrop &&
      nonVarietyData?.suitability &&
      nonVarietyData?.nameOfVariety?.trim() !== '' &&
      nonVarietyData?.responseToPest?.trim() !== '' &&
      nonVarietyData?.seasonAndYear?.trim() !== '' &&
      nonVarietyData?.expectedYeild?.trim() !== '' &&
      nonVarietyData?.howManyTrails?.trim() !== '' &&
      nonVarietyData?.nonNotifiedDoc.agronomic &&
      nonVarietyData?.nonNotifiedDoc.dusReport &&
      nonVarietyData?.nonNotifiedDoc.dnaFingerprint &&
      nonVarietyData?.nonNotifiedDoc.labelOfVariety &&
      nonVarietyData?.nonNotifiedDoc.morphology &&
      nonVarietyData?.locationTrails?.trim();

    const isValid = isNonVarietyValid && isGeacApprovalDoc && isTrailDoc;

    return nonVarietyDetails.map((field, index) => (
      <View key={field.id} style={{ width: '100%' }}>
        <View style={style.removeContainer}>
          <Text style={style.cardSubHeader}>
            {Messages.DisplayMessages.ammendments.newImportedVariety.title} {index + 1}
          </Text>
          {index > 0 && (
            <View style={style.closeIcon}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() => removeNonVarietyDetails(index)}
              />
            </View>
          )}
        </View>

        <VarietyExpandable
          namePrefix={`inclusionOfNewlyImportedVarieties.nonNotifiedVarieties.${index}`}
          control={control}
          errors={errors.inclusionOfNewlyImportedVarieties?.nonNotifiedVarieties?.[index]}
          setValue={setValue}
          application={application}
          watch={watch}
          trigger={trigger}
        />

        {index === nonVarietyDetails.length - 1 && (
          <View style={style.addButtonContainer}>
            <OLMSButton
              title="+ Add new"
              onPress={() =>
                appendNonVarietyDetails({
                  NameOfCrop: undefined,
                  nameOfVariety: '',
                  suitability: undefined,
                  adaptability: false,
                  responseToPest: '',
                  expectedYeild: '',
                  howManyTrails: '',
                  seasonAndYear: '',
                  locationTrails: '',
                  nonNotifiedDoc: {} as NonNotifiedDOC,
                  trailDoc: undefined,
                })
              }
              buttonSizeStyle={formStyles.addButton}
              buttonStyle={formStyles.addPreviewButton}
              disabled={!isValid}
            />
          </View>
        )}
      </View>
    ));
  };

  const renderPersonDetails = () => {
    // Debug logging to understand the issue
   
    
    // Updated validation logic to match web implementation exactly
    const isLastPerson = personalDetails.length === 0 || (
      lastPersonDetails?.personType?.trim() &&
      (lastPersonDetails?.personType !== DesignationType.OTHERS || lastPersonDetails?.otherPersonType?.trim()) &&
      lastPersonDetails?.personName?.trim() &&
      lastPersonDetails?.fatherName?.trim() &&
      lastPersonDetails?.personAge &&
      lastPersonDetails?.personDOJ &&
      watch('inclusionOfNewlyImportedVarieties.rdPersonalDetails.unitAddress.doorNo')?.trim() &&
      watch('inclusionOfNewlyImportedVarieties.rdPersonalDetails.unitAddress.location')?.trim() &&
      watch('inclusionOfNewlyImportedVarieties.rdPersonalDetails.unitAddress.district')?.trim() &&
      watch('inclusionOfNewlyImportedVarieties.rdPersonalDetails.unitAddress.subDivision')?.trim() &&
      watch('inclusionOfNewlyImportedVarieties.rdPersonalDetails.unitAddress.mmc')?.trim() &&
      watch('inclusionOfNewlyImportedVarieties.rdPersonalDetails.unitAddress.vtc')?.trim() &&
      watch('inclusionOfNewlyImportedVarieties.rdPersonalDetails.unitAddress.pinCode')?.trim() &&
      watch('inclusionOfNewlyImportedVarieties.rdPersonalDetails.unitAddress.state')?.trim()
    );

    return personalDetails.map((field, index) => (
      <View key={field.id} style={{ width: '100%' }}>
        <View style={style.removeContainer}>
          <Text style={style.cardSubHeader}>Head of R & D unit {index + 1}</Text>
          {index > 0 && (
            <View style={style.closeIcon}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() => removepersonalDetails(index)}
              />
            </View>
          )}
        </View>

        <OLMSSelectField
          control={control}
          label={Messages.NonNotifiedForm.RDDetails.personType}
          data={designationTypes}
          name={`inclusionOfNewlyImportedVarieties.rdPersonalDetails.persons.${index}.personType`}
          errorMessage={
            errors?.inclusionOfNewlyImportedVarieties?.rdPersonalDetails?.persons?.[index]?.personType?.message
          }
        />
        
        {watch(`inclusionOfNewlyImportedVarieties.rdPersonalDetails.persons.${index}.personType`) === DesignationType.OTHERS && (
          <OLMSInputField
            control={control}
            label="Other Person Type"
            name={`inclusionOfNewlyImportedVarieties.rdPersonalDetails.persons.${index}.otherPersonType`}
            errorMessage={
              errors?.inclusionOfNewlyImportedVarieties?.rdPersonalDetails?.persons?.[index]?.otherPersonType?.message
            }
          />
        )}

        <PersonDetailsSection
          control={control}
          namePrefix={`inclusionOfNewlyImportedVarieties.rdPersonalDetails.persons.${index}`}
          errors={
            errors?.inclusionOfNewlyImportedVarieties?.rdPersonalDetails?.persons?.[index]
          }
        />

        {index === personalDetails.length - 1 && (
          <View style={style.addButtonContainer}>
            <OLMSButton
              title="+ Add Person"
              onPress={() =>
                appendpersonalDetails({
                  personType: '',
                  personName: '',
                  fatherName: '',
                  personAge: undefined,
                  personDOJ: undefined,
                })
              }
              buttonSizeStyle={formStyles.addButton}
              buttonStyle={formStyles.addPreviewButton}
              disabled={!isLastPerson}
            />
          </View>
        )}
      </View>
    ));
  };

  const submitNewlyImportedVarieties = (data: Partial<StateAmendmentType>) => {
   
    nextStep(data);
  };

  const handlePrevious = () => {
    prevStep();
  };

  return (
    <>
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>{Messages.PageDescriptions.step4.title}</Text>
        <Ionicons name="information-circle" size={20} color={theme.colors.olms_primary_black} />
      </View>
      <View style={style.textView}>
        <Text style={style.fieldsheader}>{fieldNames.varieties.varieties}</Text>
        <Text style={style.requiredIcon}>*</Text>
      </View>
      <View style={style.addressOutline}>
        <TouchableOpacity onPress={() => setisVarietiesOpen(!isVarietiesOpen)}>
          <View style={style.addressHeader}>
            <Text style={style.cardHeader}>
              {Messages.DisplayMessages.ammendments.newImportedVariety.title}
            </Text>
            <MaterialCommunityIcons
              name={isVarietiesOpen ? 'chevron-up' : 'chevron-down'}
              size={24}
              color={theme.colors.olms_primary_black}
            />
          </View>
        </TouchableOpacity>

        {isVarietiesOpen && <View style={style.insideAddress}>{renderNonVariety()}</View>}
      </View>
      <View style={style.textView}>
        <Text style={style.fieldsheader}>{rdDetails.rdDetails}</Text>
        <Text style={style.requiredIcon}>*</Text>
      </View>
      <View style={style.radioInside}>
        <Text style={style.cardHeader}>R&D Unit Address</Text>
        <View style={style.radioButtonContainer}>
          <TouchableOpacity
            style={[
              style.radioButton,
              !isOutsideAp ? style.selectedRadio : style.unselectedRadio,
            ]}
            onPress={() => {
              setValue('inclusionOfNewlyImportedVarieties.rdPersonalDetails.unitAddress.isOutsideAp', false);
              setIsOutsideAp(false);
              trigger('inclusionOfNewlyImportedVarieties.rdPersonalDetails.unitAddress.isOutsideAp');
            }}>
            <View
              style={[
                style.radioCircle,
                !isOutsideAp ? style.selectedRadioCircle : style.unSelectedRadioCircle,
              ]}>
              {!isOutsideAp && <View style={style.innerCircle} />}
            </View>
            <Text
              style={[
                style.radioText,
                !isOutsideAp ? style.selectedRadioText : style.unSelectedRadioText,
              ]}>
              Inside AP
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              style.radioButton,
              isOutsideAp ? style.selectedRadio : style.unselectedRadio,
            ]}
            onPress={() => {
              setValue('inclusionOfNewlyImportedVarieties.rdPersonalDetails.unitAddress.isOutsideAp', true);
              setIsOutsideAp(true);
              trigger('inclusionOfNewlyImportedVarieties.rdPersonalDetails.unitAddress.isOutsideAp');
            }}>
            <View
              style={[
                style.radioCircle,
                isOutsideAp ? style.selectedRadioCircle : style.unSelectedRadioCircle,
              ]}>
              {isOutsideAp && <View style={style.innerCircle} />}
            </View>
            <Text
              style={[
                style.radioText,
                isOutsideAp ? style.selectedRadioText : style.unSelectedRadioText,
              ]}>
              Outside AP
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      <OLMSAddressField
        control={control}
        title={rdDetails.unitAddress}
        namePrefix="inclusionOfNewlyImportedVarieties.rdPersonalDetails.unitAddress"
        errors={errors.inclusionOfNewlyImportedVarieties?.rdPersonalDetails?.unitAddress}
        isState={true}
      />
      <OLMSDatePicker
        label={rdDetails.dateOfEstablishment}
        control={control}
        name={'inclusionOfNewlyImportedVarieties.rdPersonalDetails.dateOfEstablishment'}
        errorMessage={
          errors.inclusionOfNewlyImportedVarieties?.rdPersonalDetails?.dateOfEstablishment
            ?.message
        }
      />
      <View style={style.radioInside}>
        <View>{renderPersonDetails()}</View>
      </View>

      <View style={style.radioInside}>
        <RadioButtonGroup
          control={control}
          name="inclusionOfNewlyImportedVarieties.rdPersonalDetails.isDsirRegister"
          label={rdDetails.isDsirRegister}
          setSelectedOption={setSelectedOption}
          setValue={setValue}
          trigger={trigger}
          errorMessage={errors.inclusionOfNewlyImportedVarieties?.rdPersonalDetails?.isDsirRegister?.message}
        />

        {selectedOption && (
          <>
            <OLMSInputField
              control={control}
              label={rdDetails.dsirRegisterNo}
              name="inclusionOfNewlyImportedVarieties.rdPersonalDetails.dsirRegisterNo"
              errorMessage={
                errors.inclusionOfNewlyImportedVarieties?.rdPersonalDetails?.dsirRegisterNo?.message
              }
            />
            <OLMSDatePicker
              control={control}
              label={rdDetails.dsirRegisterDateOfValidity}
              name={
                'inclusionOfNewlyImportedVarieties.rdPersonalDetails.dsirRegisterDateOfValidity'
              }
              errorMessage={
                errors.inclusionOfNewlyImportedVarieties?.rdPersonalDetails
                  ?.dsirRegisterDateOfValidity?.message
              }
            />

            <OlmsPdfuploading
              control={control}
              title="Upload DSIR register document."
              description="Supported formats: .pdf"
              name={'inclusionOfNewlyImportedVarieties.rdPersonalDetails.dsirCertificateDoc'}
              label="dsirRegisterDoc"
              application={application}
            />
          </>
        )}
      </View>
      <View style={style.radioInside}>
        <RadioButtonGroup
          control={control}
          name={'inclusionOfNewlyImportedVarieties.rdPersonalDetails.otherUniversity.registerOtherUniversity'}
          label={rdDetails.registerOtherUniversity}
          setSelectedOption={setUniversitySelectOption}
          setValue={setValue}
          trigger={trigger}
          errorMessage={errors.inclusionOfNewlyImportedVarieties?.rdPersonalDetails?.otherUniversity?.registerOtherUniversity?.message}
        />

        {universitySelectOption && (
          <>
            <OLMSInputField
              control={control}
              label="University register number"
              name="inclusionOfNewlyImportedVarieties.rdPersonalDetails.otherUniversity.dsirRegisterUniversityNo"
              errorMessage={
                errors.inclusionOfNewlyImportedVarieties?.rdPersonalDetails
                  ?.otherUniversity?.dsirRegisterUniversityNo?.message
              }
            />
            <OLMSDatePicker
              control={control}
              label="University register date of validity"
              name={
                'inclusionOfNewlyImportedVarieties.rdPersonalDetails.otherUniversity.dsirRegisterUniversityDate'
              }
              errorMessage={
                errors.inclusionOfNewlyImportedVarieties?.rdPersonalDetails
                  ?.otherUniversity?.dsirRegisterUniversityDate?.message
              }
            />

            <OlmsPdfuploading
              control={control}
              title="Upload university registered document."
              description="Supported formats: .pdf"
              name={'inclusionOfNewlyImportedVarieties.rdPersonalDetails.otherUniversity.registerUniversityDoc'}
              label="registerUniversityDoc"
              application={application}
            />
          </>
        )}
      </View>
      <View style={style.textView}>
        <Text style={style.fieldsheader}>{fieldNames.RDPersonalDetails.personalDetails}</Text>
        <Text style={style.requiredIcon}>*</Text>
      </View>
      {/* <View style={style.addressOutline}>
        <TouchableOpacity onPress={() => setBreederDetailsOpen(!isBreederDetailsOpen)}>
          <View style={style.addressHeader}>
            <Text style={style.cardHeader}>{fieldNames.RDPersonalDetails.breederDetails}</Text>
            <MaterialCommunityIcons
              name={isBreederDetailsOpen ? 'chevron-up' : 'chevron-down'}
              size={24}
              color={theme.colors.olms_primary_black}
            />
          </View>
        </TouchableOpacity>

        {isBreederDetailsOpen && <View style={style.insideAddress}>{renderBreederDetails()}</View>}
      </View> */}
      <Text style={style.cardHeader}>{fieldNames.RDPersonalDetails.breedingStaff}</Text>
      <OLMSInputField
        control={control}
        label="Staff available"
        name="inclusionOfNewlyImportedVarieties.rdPersonalFacilities.breedingStaff"
        errorMessage={errors.inclusionOfNewlyImportedVarieties?.rdPersonalFacilities?.breedingStaff?.message}
        keyboardType="numeric"
      />

      <Text style={style.cardHeader}>{fieldNames.RDPersonalDetails.seedProductionStaff}</Text>
      <OLMSInputField
        control={control}
        label="Staff available"
        name="inclusionOfNewlyImportedVarieties.rdPersonalFacilities.seedProductionStaff"
        errorMessage={errors.inclusionOfNewlyImportedVarieties?.rdPersonalFacilities?.seedProductionStaff?.message}
        keyboardType="numeric"
      />

      <Text style={style.cardHeader}>{fieldNames.RDPersonalDetails.seedProcessingStaff}</Text>
      <OLMSInputField
        control={control}
        label="Staff available"
        name="inclusionOfNewlyImportedVarieties.rdPersonalFacilities.seedProcessingStaff"
        errorMessage={errors.inclusionOfNewlyImportedVarieties?.rdPersonalFacilities?.seedProcessingStaff?.message}
        keyboardType="numeric"
      />

      <Text style={style.cardHeader}>{fieldNames.RDPersonalDetails.seedAnalystTestingStaff}</Text>
      <OLMSInputField
        control={control}
        label="Staff available"
        name="inclusionOfNewlyImportedVarieties.rdPersonalFacilities.seedAnalystStaff"
        errorMessage={errors.inclusionOfNewlyImportedVarieties?.rdPersonalFacilities?.seedAnalystStaff?.message}
        keyboardType="numeric"
      />
      {/* GermPlasmaDetails */}
      <View style={style.textView}>
        <Text style={style.fieldsheader}>{fieldNames.GermPlasmDetails.germPlasmDetails}</Text>
        <Text style={style.requiredIcon}>*</Text>
      </View>
      <View style={style.addressOutline}>
        <TouchableOpacity onPress={() => setGermplasmOpen(!isGermplasmOpen)}>
          <View style={style.addressHeader}>
            <Text style={style.cardHeader}>Germplasm details</Text>
            <MaterialCommunityIcons
              name={isGermplasmOpen ? 'chevron-up' : 'chevron-down'}
              size={24}
              color={theme.colors.olms_primary_black}
            />
          </View>
        </TouchableOpacity>
        {isGermplasmOpen && <View style={style.insideAddress}>{renderGermplasmDetails()}</View>}
      </View>
      {/* R & D Farm */}
      <View style={style.textView}>
        <Text style={style.fieldsheader}>R&D Farm</Text>
        <Text style={style.requiredIcon}>*</Text>
      </View>
      <View style={style.addressOutline}>
        <TouchableOpacity onPress={() => setIsRAndDFarmOpen(!isRAndDFarmOpen)}>
          <View style={style.addressHeader}>
            <Text style={style.cardHeader}>R&D Farm</Text>
            <MaterialCommunityIcons
              name={isRAndDFarmOpen ? 'chevron-up' : 'chevron-down'}
              size={24}
              color={theme.colors.olms_primary_black}
            />
          </View>
        </TouchableOpacity>

        {isRAndDFarmOpen && (
          <View style={style.insideAddress}>{renderRAndDFarm()}</View>
        )}
      </View>
      {/* Documents needs to be uploaded */}
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.ammendments.notifiedVarieties.requiredDocuments}
          <Text style={{ color: 'red' }}> *</Text>
        </Text>
      </View>
      <Text style={style.subHeadingText}>
        {Messages.DisplayMessages.ammendments.newImportedVariety.subTitle}
      </Text>
      {renderDocumentBox()}

      <View style={style.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.back}
          onPress={handlePrevious}
          leftIcon="chevron-back"
          disabled={isValid || isSubmitting}
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.buttonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title={Messages.DisplayMessages.submit}
          onPress={handleSubmit(submitNewlyImportedVarieties)}
          rightIcon="chevron-forward"
          disabled={!isValid || isSubmitting}
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </>
  );
};
const style = StyleSheet.create({
  headingTextContainer: {
    flexDirection: 'row',
    marginBottom: 10,
    marginTop: 20,
  },
  headingText: {
    fontSize: theme.fontSizes.olms_normal,
    fontWeight: 600,
    color: theme.colors.olms_dark_teal,
  },
  boxContainer: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray_2,
    borderRadius: 5,
    padding: 14,
    marginBottom: 20,
    backgroundColor: theme.colors.olms_primary_white,
  },

  buttonContainer: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  subHeadingText: {
    fontSize: theme.fontSizes.olms_medium,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    marginBottom: 8,
  },

  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardSubHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    opacity: 1,
    marginTop: 15,
  },
  closeIcon: {
    flexDirection: 'row-reverse',
  },
  addButtonContainer: {
    alignSelf: 'flex-end',
  },

  addressOutline: {
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_primary_white,
    marginTop: 10,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    marginLeft: 5,
  },
  cardHeader: {
    textAlign: 'left',
    fontSize: theme.fontSizes.olms_medium,
    letterSpacing: 0,
    fontWeight: 'bold',
    color: theme.colors.olms_primary_black,
    opacity: 1,
  },
  insideAddress: {
    paddingLeft: 10,
    paddingRight: 10,
    paddingBottom: 10,
    marginRight: 10,
    marginLeft: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_light_white,
  },
  textView: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 5,
  },
  fieldsheader: {
    marginTop: 10,
    fontSize: theme.fontSizes.olms_large,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
  },
  requiredIcon: {
    color: theme.colors.olms_error_red,
    marginTop: 5,
    marginLeft: 5,
    fontSize: theme.fontSizes.olms_normal,
  },
  radioInside: {
    padding: 10,
    marginTop: 5,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_light_white,
  },
  radioButtonContainer: {
    flexDirection: 'row',
    width: '100%',
    marginVertical: 10,
    gap: 23,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    width: '46%',
  },
  selectedRadio: {
    borderColor: theme.colors.olms_primary_dark_cyan,
    backgroundColor: theme.colors.olms_off_white,
  },
  unselectedRadio: {
    borderColor: theme.colors.olms_primary_black,
    backgroundColor: theme.colors.olms_primary_white,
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
  selectedRadioCircle: {
    borderColor: theme.colors.olms_primary_dark_cyan,
  },
  unSelectedRadioCircle: {
    borderColor: theme.colors.olms_primary_black,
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
  selectedRadioText: {
    color: theme.colors.olms_primary_dark_cyan,
  },
  unSelectedRadioText: {
    color: theme.colors.olms_primary_black,
  },
});

export default NewlyImportedVarieties;
