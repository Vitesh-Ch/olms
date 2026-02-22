import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../../../theme/core';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Messages } from '../../../../shared/utilities/messages';
import { Document } from '../../../../shared/interfaces/document/document.interface';
import {
  DocumentSchemaMobile,
  GermplasmDetailsSchema,
  nonNotifiedVarietiesSchema,
  notifiedkindFormSchema,
  RandDPersonalDetailsSchema,
  RandDPersonalDetailsSchemaWEB,
  RandDPersonalFacilitiesSchema,
  ResearchFarmaAndGrowOutFarmSchema,
  SeedMultiplicationFarmSchema,
  SeedProcessingPlanSchema,

} from '../../../../shared/validation/schemas';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import { DesignationType } from '../../../../shared/utilities/enum/designation';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import OLMSButton from '../../../shared/components/OLMSButton';
import { SeedMulitplicationFarm } from '../../../../shared/interfaces/additionalInterfaces/seedMultiplicationFarm.interface';
import { z } from 'zod';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import BothNotifiedKind from '../both/BothNotifiedKind';
import { NonNotifiedDOC } from '../../../../shared/interfaces/additionalInterfaces/nonNotifiedDoc.interface';
import OlmsPdfuploading from '../../../shared/components/OLMSPdfUploading';
import { confirmDelete } from '../../../shared/utilities/confirm-delete';
import { formStyles } from '../../steps/formstyles';
import { PersonDetails } from '../../../../shared/interfaces/additionalInterfaces/rdPersonalDetails.interface';
import PersonDetailsSection from '../non-notified/personDetails/personDetails';
import ExpandableStaffSection from '../non-notified/personnelFacilities/BreederExpandableStaffSection';
import GermPlasmExpandableFields from '../non-notified/germPlasmDetails/GermPlasmExapandableFields';
import ResearchExapandableFarm from '../non-notified/researchFarm/ResearchFarmExapandable';
import ProcessingRegExapandable from '../non-notified/processingReg/ProcessingRegExapandable';
import TestingExpandable from '../non-notified/testingLabs/TestingExpandable';
import VarietyExpandable from '../non-notified/varietyFarm/VarietyExapandable';
import RadioButtonGroup from '../non-notified/RadioButtonGroup';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import { MultiplicationFarmType, RandDFarmDetails } from '../../../../shared/interfaces/additionalInterfaces/seedsShared.interface';
import { booleanValidation, dateValidation, nameValidation, nameValidationWithChars, numberValidation, singleFileValidationSchema } from '../../../../shared/validation/validation-schema';
import OLMSRadioButton from '../../steps/OLMSRadio';
import { SeedsStateNonNotifiedFormData } from '../../../../shared/interfaces/seeds/state/seedsStateNonNotifiedFormData';
import { SeedsStateNonNotifiedApplication } from '../../../../shared/interfaces/seeds/state/seedsStateNonNotifiedApplication';
import { patterns } from '../../../../shared/utilities/regEx';
interface Step {
  applicationData: SeedsStateNonNotifiedApplication;
  nextStep: (data: Partial<SeedsStateNonNotifiedFormData>) => void;
  prevStep: () => void;
}

const NonNotifiedStepFourForm: React.FC<Step> = ({ applicationData, nextStep, prevStep }) => {
  const randDPersonnalDetails = applicationData?.formData?.rdPersonalDetails ?? {};

  const randDPersonalFacilities = applicationData?.formData?.rdPersonalFacilities ?? {};

  const randDGermplasmDetails = applicationData?.formData?.rdGermplasmDetails ?? [];

  const randDFarmDetails = applicationData?.formData?.rAndDFarm ?? [];
  // Top-level breederDetails removed; breeder details are now per variety

  const testingLabs = applicationData?.formData?.seedTestingLaboratories ?? [];

  const nonNotifiedVarieties = applicationData?.formData?.nonNotifiedVarieties ?? [];


  // Removed breeder staff helpers; not needed here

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
  const getRandDFarmDetails = (): RandDFarmDetails[] => [
    {
      type: undefined,
      farmDetails: {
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
          isOutsideAp: true
        },
        areaInAcres: undefined,
        irrigationFacility: '',
        crop: '',
        mechanizationDetails: '',
        typeOfOwnership: '',
        taxDocument: undefined,
        dateOfValidity: undefined,
      },
    },
  ];
  const getPersonDetails = (): PersonDetails[] => [
    {
      personType: '',
      personName: '',
      fatherName: '',
      personDesignation: '',
      personSpecialization: '',
      personDOJ: undefined,
    },
  ];

  const handleStepFour = (data: Partial<SeedsStateNonNotifiedFormData>) => {
    console.log('Validated Data step four:', data);
    nextStep(data);
  };

  const handleValidation = (errors: unknown) => {
    console.log('errors', JSON.stringify(errors, null, 2));
  };

  const handlePrevious = () => {
    prevStep();
  };
  const addressValidation = (
    isCoordinatesRequired = false,
    isDoorNumber = true,
    isState = false,
    isPincode = true,
    isOutsideAp = false,
    isSubDivision = false,
    isLocation = true, // Added isLocation parameter with default value true
  ) =>
    z.object({
      doorNo: isDoorNumber
        ? z
          .string({ required_error: Messages.ErrorMessages.address.doorNo.required })
          .trim()
          .min(1, { message: Messages.ErrorMessages.address.doorNo.required })
        : z.string().trim().optional(),
      state: isState
        ? z
          .string({ required_error: Messages.ErrorMessages.address.state.required })
          .trim()
          .min(1, { message: Messages.ErrorMessages.address.state.required })
        : z.string().trim().optional(),
      subDivision: isSubDivision
        ? z
          .string({ required_error: Messages.ErrorMessages.address.subDivision.required })
          .trim()
          .min(1, { message: Messages.ErrorMessages.address.subDivision.required })
        : z.string().trim().optional(),
      isOutsideAp: isOutsideAp ? booleanValidation('This field') : z.boolean().optional(),
      location: isLocation
        ? z
          .string({ required_error: Messages.ErrorMessages.address.location.required })
          .trim()
          .min(1, { message: Messages.ErrorMessages.address.location.required })
        : z.string().trim().optional(), // Updated to respect isLocation parameter
      vtc: z
        .string({ required_error: Messages.ErrorMessages.address.vtc.required })
        .trim()
        .min(1, { message: Messages.ErrorMessages.address.vtc.required }),
      mmc: z
        .string({ required_error: Messages.ErrorMessages.address.mmc.required })
        .trim()
        .min(1, { message: Messages.ErrorMessages.address.mmc.required }),
      district: z
        .string({ required_error: Messages.ErrorMessages.address.district.required })
        .trim()
        .min(1, { message: Messages.ErrorMessages.address.district.required }),
      pinCode: isPincode
        ? z
          .string({ required_error: Messages.ErrorMessages.address.pincode.required })
          .trim()
          .length(6, { message: Messages.ErrorMessages.address.pincode.length })
          .regex(patterns.pincode, { message: Messages.ErrorMessages.address.pincode.invalid })
        : z.string().trim().optional(),
      coordinates: isCoordinatesRequired
        ? z
          .string({ required_error: Messages.ErrorMessages.address.coordinates.required })
          .trim()
          .min(1, { message: Messages.ErrorMessages.address.coordinates.required })
        : z.string().trim().optional(),
    });
  const SeedMultiplicationFarmSchema = z
    .object({
      surveyNumber: nameValidationWithChars('Survey Number'),
      address: addressValidation(false, false, true, true, false, true, false),
      areaInAcres: numberValidation('Area in Acres'),
      irrigationFacility: nameValidation('Irrigation Facility'),
      mechanizationDetails: nameValidation('Mechanization Details'),
      typeOfOwnership: nameValidation('Type Of Ownership'),
      taxDocument: singleFileValidationSchema().optional(),
      dateOfValidity: dateValidation('date of validity').optional(),
      lessorDocument: singleFileValidationSchema().optional(),
      leaseDocument: singleFileValidationSchema().optional(),
    })
    .refine(
      (data) =>
        data.typeOfOwnership !== 'OWN' ||
        (data.taxDocument && Object.keys(data.taxDocument).length > 0),
      {
        message: 'Tax Document is required when ownership is Own',
        path: ['taxDocument'],
      },
    )
    .refine(
      (data) =>
        data.typeOfOwnership !== 'RENTED' ||
        (data.lessorDocument && Object.keys(data.lessorDocument).length > 0),
      {
        message: 'Lessor Document is required when ownership is Rented',
        path: ['lessorDocument'],
      },
    )
    .refine(
      (data) =>
        data.typeOfOwnership !== 'RENTED' ||
        (data.leaseDocument && Object.keys(data.leaseDocument).length > 0),
      {
        message: 'Lease Document is required when ownership is Rented',
        path: ['leaseDocument'],
      },
    )
    .refine((data) => data.typeOfOwnership !== 'RENTED' || data.dateOfValidity, {
      message: 'Date of Validity is required when ownership is Rented',
      path: ['dateOfValidity'],
    });
  const rAndDFarmSchema = z.object({
    type: nameValidation('Type'),
    farmDetails: SeedMultiplicationFarmSchema
  });
  // Removed local breederDetailsSchema; validation is within nonNotifiedVarietiesSchema now
  const nonNotifiedSchema = z.object({
    rdPersonalDetails: RandDPersonalDetailsSchemaWEB,
    rdPersonalFacilities: RandDPersonalFacilitiesSchema,
    rdGermplasmDetails: z.array(GermplasmDetailsSchema),
    rAndDFarm: z.array(rAndDFarmSchema),
    seedTestingLaboratories: booleanValidation('Seed Testing Laboratories'),
    detailedRDFacilitiesDoc: singleFileValidationSchema(true, 'Detailed R & D facilities document is required'),
    nonNotifiedVarieties: z.array(nonNotifiedVarietiesSchema()),

  });


  const _defaultValues: Partial<SeedsStateNonNotifiedFormData> = {
    rdPersonalDetails: {
      unitAddress: {
        doorNo: randDPersonnalDetails.unitAddress?.doorNo || '',
        vtc: randDPersonnalDetails.unitAddress?.vtc || '',
        mmc: randDPersonnalDetails.unitAddress?.mmc || '',
        subDivision: randDPersonnalDetails.unitAddress?.subDivision || '',
        district: randDPersonnalDetails.unitAddress?.district || '',
        state: randDPersonnalDetails.unitAddress?.state || 'Andhra Pradesh',
        pinCode: randDPersonnalDetails.unitAddress?.pinCode || '',
        location: randDPersonnalDetails.unitAddress?.location || '',
        isOutsideAp: true,
      },
      dateOfEstablishment: randDPersonnalDetails.dateOfEstablishment || undefined,
      persons: randDPersonnalDetails.persons?.length ? randDPersonnalDetails.persons : getPersonDetails(),
      dsirRegisterNo: randDPersonnalDetails.dsirRegisterNo || '',
      isDsirRegister: randDPersonnalDetails.isDsirRegister,
      dsirRegisterDateOfValidity: randDPersonnalDetails.dsirRegisterDateOfValidity || undefined,
      otherUniversity: {
        registerOtherUniversity: randDPersonnalDetails.otherUniversity?.registerOtherUniversity || false,
        dsirRegisterUniversityNo: randDPersonnalDetails.otherUniversity?.dsirRegisterUniversityNo || '',
        recognizedBy: randDPersonnalDetails.otherUniversity?.recognizedBy || '',
        dsirRegisterUniversityDate: randDPersonnalDetails.otherUniversity?.dsirRegisterUniversityDate || undefined,
        registerUniversityDoc: randDPersonnalDetails.otherUniversity?.registerUniversityDoc || undefined
      },
      dsirCertificateDoc: randDPersonnalDetails.dsirCertificateDoc || undefined,
    },
    rdPersonalFacilities: {
      breedingStaff: randDPersonalFacilities.breedingStaff || '',
      seedProductionStaff: randDPersonalFacilities.seedProductionStaff || '',
      seedProcessingStaff: randDPersonalFacilities.seedProcessingStaff || '',
      seedAnalystStaff: randDPersonalFacilities.seedAnalystStaff || '',
    },
    rdGermplasmDetails: randDGermplasmDetails?.length
      ? randDGermplasmDetails
      : [
        {
          crop: undefined,
          noOfLines: undefined,
          country: '',
        },
      ],
    rAndDFarm: randDFarmDetails?.length
      ? randDFarmDetails.map(farm => ({
        ...farm,
        farmDetails: {
          ...farm.farmDetails,
          address: {
            ...farm.farmDetails.address,
            isOutsideAp: true,
          },
        },
      }))
      : [
        {
          type: undefined,
          farmDetails: {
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
              isOutsideAp: true,
            },
            areaInAcres: undefined,
            irrigationFacility: '',
            crop: '',
            mechanizationDetails: '',
            typeOfOwnership: '',
            taxDocument: undefined,
            dateOfValidity: undefined,
          },
        },
      ],
    nonNotifiedVarieties: nonNotifiedVarieties?.length
      ? nonNotifiedVarieties
      : [
        {
          NameOfCrop: undefined,
          nameOfVariety: '',
          suitability: undefined,
          adaptability: undefined,
          responseToPest: '',
          expectedYeild: '',
          howManyTrails: '',
          locationTrails: '',
          seasonAndYear: '',
          nonNotifiedDoc: {} as NonNotifiedDOC,
          breederDetails: {
            name: '',
            educationalQualification: '',
            educationalQualificationCertificate: {} as Document,
            breederCertificate: {} as Document,
          },
          // isTrailConducted: undefined,
          trailDoc: undefined,
        },
      ],
    seedTestingLaboratories: applicationData?.formData?.seedTestingLaboratories,
    detailedRDFacilitiesDoc: applicationData?.formData?.detailedRDFacilitiesDoc || undefined,
  };
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
    trigger
  } = useForm({
    resolver: zodResolver(nonNotifiedSchema),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

  // useEffect(() => {
  //   if (applicationData?.formData) {
  //     // Reset the entire form with default values first
  //     reset(_defaultValues);

  //     // Then manually set specific fields that need special handling
  //     setSelectedOption(randDPersonnalDetails.isDsirRegister ?? false);
  //     setUniversitySelectOption(randDPersonnalDetails.otherUniversity?.registerOtherUniversity ?? false);

  //     // Ensure radio button values are properly set
  //     setValue('rdPersonalDetails.isDsirRegister', randDPersonnalDetails.isDsirRegister ?? false);
  //     setValue('rdPersonalDetails.otherUniversity.registerOtherUniversity', 
  //       randDPersonnalDetails.otherUniversity?.registerOtherUniversity ?? false);

  //     // Ensure seedTestingLaboratories is properly set
  //     setValue('seedTestingLaboratories', applicationData?.formData?.seedTestingLaboratories ?? false);
  //   }
  // }, [
  //   randDPersonnalDetails,
  //   randDPersonalFacilities,
  //   randDGermplasmDetails,
  //   randDFarmDetails,
  //   testingLabs,
  //   nonNotifiedVarieties,
  //   applicationData?.formData?.breederDetails,
  //   reset,
  //   setValue
  // ]);
  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
    }
  }, [
    reset,
    control._defaultValues,
  ]);
  const fieldNames = Messages.NonNotifiedForm;
  const rdDetails = Messages.NonNotifiedForm.RDDetails;
  const bothKind = Messages.NonNotifiedForm.notifiedKind;

  const farmTypes = Object.entries(MultiplicationFarmType).map(([key, value]) => ({
    label: value,
    value: key as MultiplicationFarmType,
  }));

  const designationTypes = Object.entries(DesignationType).map(([key, value]) => ({
    label: value,
    value: key as DesignationType,
  }));
  const ownershipTypes = [
    { label: 'Own', value: 'OWN' },
    { label: 'Rented', value: 'RENTED' },
  ];

  // const [selectedDesigType, setSelectedDisgType] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState(false);
  const [universitySelectOption, setUniversitySelectOption] = useState(false);
  const [isNotifyKindOpen, setNotifyKindOpen] = useState(false);
  const [isBreederDetailsOpen, setBreederDetailsOpen] = useState(false);
  const [isBreederStaffOpen, setBreederStaffOpen] = useState(false);
  const [isSeedProductionOpen, setSeedProductionOpen] = useState(false);
  const [isSeedProcessingOpen, setSeedProcessingOpen] = useState(false);
  const [isSeedAnalystOpen, setSeedAnalystOpen] = useState(false);
  const [isGermplasmOpen, setGermplasmOpen] = useState(false);
  const [isSeedMultiplicationOpen, setIsSeedMultiplicationOpen] = useState(false);
  const [isResearchFarmOpen, setIsResearchOpen] = useState(false);
  const [isGrowOutOpen, setIsGrowOutOpen] = useState(false);
  const [isPlanRegOpen, setIsPlanRegOpen] = useState(false);
  const [isTestingLabOpen, setIsTestingLabOpen] = useState(false);
  const [isVarietiesOpen, setisVarietiesOpen] = useState(false);
  const [isRandDFarmOpen, setRandDFarmOpen] = useState(false);
  const {
    fields: personalDetails,
    append: appendpersonalDetails,
    remove: removepersonalDetails,
  } = useFieldArray({
    control,
    name: 'rdPersonalDetails.persons',
  });
  // Removed top-level breederDetails field array and watcher

  const {
    fields: germplasmDetails,
    append: appendGermPlasmDetails,
    remove: removeGermPlasmDetails,
  } = useFieldArray({
    control,
    name: 'rdGermplasmDetails',
  });

  // const {
  //   fields: seedMultiplicationDetails,
  //   append: appendSeedMultiplicationDetails,
  //   remove: removeSeedMultiplicationDetails,
  // } = useFieldArray({
  //   control,
  //   name: 'rdSeedMultiplicationFarm',
  // });
  const {
    fields: randDFarmFields,
    append: appendRandDFarmDetails,
    remove: removeRandDFarmDetails,
  } = useFieldArray({
    control,
    name: 'rAndDFarm',
  });
  // const {
  //   fields: researchFarmDetails,
  //   append: appendResearchFarmDetails,
  //   remove: removeResearchFarmDetails,
  // } = useFieldArray({
  //   control,
  //   name: 'researchFarm',
  // });

  // const {
  //   fields: growOutFarmDetails,
  //   append: appendGrowOutDetails,
  //   remove: removeGrowOutDetails,
  // } = useFieldArray({
  //   control,
  //   name: 'growOutTestingFarmDetails',
  // });

  // const {
  //   fields: plantRegDeatails,
  //   append: appendPlanRegDetails,
  //   remove: removePlanRegDetails,
  // } = useFieldArray({
  //   control,
  //   name: 'seedProcessingRegistration',
  // });

  // const {
  //   fields: testingLabDetails,
  //   append: appendTestingLabDetails,
  //   remove: removeTestingLabDetails,
  // } = useFieldArray({
  //   control,
  //   name: 'seedTestingLaboratories',
  // });

  const {
    fields: nonVarietyDetails,
    append: appendNonVarietyDetails,
    remove: removeNonVarietyDetails,
  } = useFieldArray({
    control,
    name: 'nonNotifiedVarieties',
  });



  const lastPersonDetails = useWatch({
    control,
    name: `rdPersonalDetails.persons.${personalDetails.length - 1}`,
  });


  const lastRandDFarmDetails = useWatch({
    control,
    name: `rAndDFarm.${randDFarmFields.length - 1}`,
  });


  const germDetails = useWatch({
    control,
    name: `rdGermplasmDetails.${germplasmDetails.length - 1}`,
  });



  const nonVarietyData = useWatch({
    control,
    name: `nonNotifiedVarieties.${nonVarietyDetails.length - 1}`,
  });

  const renderPersonDetails = () => {
    const isLastPerson =
      lastPersonDetails?.personName &&
      lastPersonDetails?.fatherName &&
      lastPersonDetails?.personType &&
      lastPersonDetails?.personAge &&
      // lastPersonDetails?.personSpecialization &&
      lastPersonDetails?.personDOJ;

    return personalDetails.map((field, index) => (
      <View key={field.id} style={{ width: '100%' }}>
        <View style={style.removeContainer}>
          <Text style={style.cardSubHeader}>Head of R&D Unit {index + 1}</Text>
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
          name={`rdPersonalDetails.persons.${index}.personType`}
          errorMessage={errors.rdPersonalDetails?.persons?.[index]?.personType?.message}
        // onSelect={setSelectedDisgType}
        />
        <PersonDetailsSection
          control={control}
          namePrefix={`rdPersonalDetails.persons.${index}`}
          errors={errors?.rdPersonalDetails?.persons?.[index]}
        />

        {index === personalDetails.length - 1 && (
          <View style={style.addButtonContainer}>
            <OLMSButton
              title="+ Add Person"
              onPress={() => {
                appendpersonalDetails({
                  personName: '',
                  fatherName: '',
                  personType: '',
                  personAge: undefined,
                  personDOJ: undefined,
                })
              }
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
          control={control}
          namePrefix={`rdGermplasmDetails.${index}`}
          errors={errors.rdGermplasmDetails?.[index]}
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


  const renderRandDFarmDetails = () => {
    return randDFarmFields.map((field, index) => {
      const farmType = watch(`rAndDFarm.${index}.type`);
      const isLastFarmValid =
        lastRandDFarmDetails?.type &&
        lastRandDFarmDetails?.farmDetails?.address?.subDivision &&
        lastRandDFarmDetails?.farmDetails?.address?.vtc &&
        lastRandDFarmDetails?.farmDetails?.address?.district &&
        lastRandDFarmDetails?.farmDetails?.address?.state &&
        lastRandDFarmDetails?.farmDetails?.address?.mmc &&
        lastRandDFarmDetails?.farmDetails?.address?.pinCode &&
        lastRandDFarmDetails?.farmDetails?.areaInAcres &&
        lastRandDFarmDetails?.farmDetails?.irrigationFacility &&
        lastRandDFarmDetails?.farmDetails?.mechanizationDetails &&
        lastRandDFarmDetails?.farmDetails?.typeOfOwnership &&
        lastRandDFarmDetails?.farmDetails?.surveyNumber &&
        (lastRandDFarmDetails?.farmDetails?.typeOfOwnership === 'OWN'
          ? !!lastRandDFarmDetails?.farmDetails?.taxDocument
          : !!(
            lastRandDFarmDetails?.farmDetails?.lessorDocument &&
            lastRandDFarmDetails?.farmDetails?.leaseDocument &&
            lastRandDFarmDetails?.farmDetails?.dateOfValidity
          ));

      return (
        <View key={field.id} style={{ width: '100%' }}>
          <View style={style.removeContainer}>
            <Text style={style.cardSubHeader}>Farm {index + 1}</Text>
            {index > 0 && (
              <View style={style.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this farm ${index + 1}?`,
                      () => removeRandDFarmDetails(index),
                    )
                  }
                />
              </View>
            )}
          </View>
          <OLMSSelectField
            control={control}
            label="Farm Type"
            data={farmTypes}
            name={`rAndDFarm.${index}.type`}
            errorMessage={errors.rAndDFarm?.[index]?.message}
          />
          {/* Only show the rest if farmType is selected */}
          {farmType && (
            <>
              <OLMSAddressField
                control={control}
                title="Farm Address"
                namePrefix={`rAndDFarm.${index}.farmDetails.address`}
                errors={errors.rAndDFarm?.[index]?.farmDetails?.address}
                isDoorNo={false}
                isState={true}
                isLocation={false}

              />
              <OLMSInputField
                control={control}
                label="Survey Number"
                name={`rAndDFarm.${index}.farmDetails.surveyNumber`}
                errorMessage={errors.rAndDFarm?.[index]?.farmDetails?.surveyNumber?.message}
              />
              <OLMSInputField
                control={control}
                label="Area in Acres"
                name={`rAndDFarm.${index}.farmDetails.areaInAcres`}
                errorMessage={errors.rAndDFarm?.[index]?.farmDetails?.areaInAcres?.message}
                keyboardType="numeric"
              />
              <OLMSInputField
                control={control}
                label="Irrigation Facility"
                name={`rAndDFarm.${index}.farmDetails.irrigationFacility`}
                errorMessage={errors.rAndDFarm?.[index]?.farmDetails?.irrigationFacility?.message}
              />
              <OLMSInputField
                control={control}
                label="Mechanization Details"
                name={`rAndDFarm.${index}.farmDetails.mechanizationDetails`}
                errorMessage={errors.rAndDFarm?.[index]?.farmDetails?.mechanizationDetails?.message}
              />
              <OLMSSelectField
                control={control}
                label="Type of Ownership"
                data={ownershipTypes}
                name={`rAndDFarm.${index}.farmDetails.typeOfOwnership`}
                errorMessage={errors.rAndDFarm?.[index]?.farmDetails?.typeOfOwnership?.message}
              />
              <View style={{ display: watch(`rAndDFarm.${index}.farmDetails.typeOfOwnership`) === 'OWN' ? 'flex' : 'none' }}>
                <OlmsPdfuploading
                  control={control}
                  title="Upload owner proof"
                  description="Supported formats: .pdf"
                  name={`rAndDFarm.${index}.farmDetails.taxDocument`}
                  label="taxDocument"
                  application={applicationData}
                  errorMessage={errors.rAndDFarm?.[index]?.farmDetails?.taxDocument?.message}
                />
              </View>
              <View style={{ display: watch(`rAndDFarm.${index}.farmDetails.typeOfOwnership`) === 'RENTED' ? 'flex' : 'none' }}>
                <OLMSDatePicker
                  control={control}
                  label="Date of Validity"
                  name={`rAndDFarm.${index}.farmDetails.dateOfValidity`}
                  errorMessage={errors.rAndDFarm?.[index]?.farmDetails?.dateOfValidity?.message}
                  allowPastDates={false}
                />
                <OlmsPdfuploading
                  control={control}
                  title="Upload Lessor Document"
                  description="Supported formats: .pdf"
                  name={`rAndDFarm.${index}.farmDetails.lessorDocument`}
                  label="lessorDocument"
                  application={applicationData}
                  errorMessage={errors.rAndDFarm?.[index]?.farmDetails?.lessorDocument?.message}
                />
                <OlmsPdfuploading
                  control={control}
                  title="Upload Lease Agreement"
                  description="Supported formats: .pdf"
                  name={`rAndDFarm.${index}.farmDetails.leaseDocument`}
                  label="leaseDocument"
                  application={applicationData}
                  errorMessage={errors.rAndDFarm?.[index]?.farmDetails?.leaseDocument?.message}
                />
              </View>
            </>
          )}
          {index === randDFarmFields.length - 1 && (
            <View style={style.addButtonContainer}>
              <OLMSButton
                title="+ Add Farm"
                onPress={() => {
                  appendRandDFarmDetails({
                    type: undefined,
                    farmDetails: {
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
                  })
                }
                }
                buttonSizeStyle={formStyles.addButton}
                buttonStyle={formStyles.addPreviewButton}
                disabled={!isLastFarmValid}
              />
            </View>
          )}
        </View>
      );
    });
  };
  const renderNonVariety = () => {
    const cropsToShowTrialConducted = ['PADDY', 'SUNFLOWER', 'MAIZE', 'GREEN_CHILLI', 'COTTON', 'CHILLIES_DRIED', 'BT_COTTON'];
    const cropsToShowGeacApprovalandLeaflet = ['BT_COTTON'];

    const shouldShowTrialConducted = cropsToShowTrialConducted.includes(
      nonVarietyData?.NameOfCrop ?? '',
    );
    const shouldShowGeacApproval = cropsToShowGeacApprovalandLeaflet.includes(
      nonVarietyData?.NameOfCrop ?? '',
    );

    // const isTrailDoc = shouldShowTrialConducted ? !!nonVarietyData?.trailDoc : true;

    const isGeacApprovalDoc = shouldShowGeacApproval
      ? Array.isArray(nonVarietyData?.nonNotifiedDoc?.geacApproval) &&
      Array.isArray(nonVarietyData?.nonNotifiedDoc?.leafLet) &&
      nonVarietyData?.nonNotifiedDoc?.geacApproval.length > 0 &&
      nonVarietyData?.nonNotifiedDoc?.leafLet.length > 0
      : true;
    const isSauApproval = shouldShowTrialConducted
      ? Array?.isArray(nonVarietyData?.nonNotifiedDoc?.sauTrailReport) &&
      nonVarietyData?.nonNotifiedDoc?.sauTrailReport?.length > 0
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
      // nonVarietyData?.nonNotifiedDoc.dnaFingerprint &&
      nonVarietyData?.nonNotifiedDoc?.multiLocation &&
      nonVarietyData?.nonNotifiedDoc.labelOfVariety &&
      nonVarietyData?.nonNotifiedDoc.morphology &&
      nonVarietyData?.locationTrails?.trim();


    return nonVarietyDetails.map((field, index) => {
      const isValid = isNonVarietyValid && isGeacApprovalDoc && isSauApproval && !errors.nonNotifiedVarieties?.[index];
      return (
        <View key={field.id} style={{ width: '100%' }}>
          <View style={style.removeContainer}>
            <Text style={style.cardSubHeader}>Non-notified variety {index + 1}</Text>
            {index > 0 && (
              <View style={style.closeIcon}>
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={theme.colors.olms_error_red}
                  onPress={() =>
                    confirmDelete(
                      `Are you sure you want to delete this non-notified variety ${index + 1}?`,
                      () => removeNonVarietyDetails(index),
                    )
                  }
                />
              </View>
            )}
          </View>

          <VarietyExpandable
            control={control}
            trigger={trigger}
            namePrefix={`nonNotifiedVarieties.${index}`}
            errors={errors.nonNotifiedVarieties?.[index]}
            application={applicationData}
            setValue={setValue}
            watch={watch}
          />

          {index === nonVarietyDetails.length - 1 && (
            <View style={style.addButtonContainer}>
              <OLMSButton
                title="+ Add Non-notified varieties"
                onPress={() =>
                  appendNonVarietyDetails({
                    NameOfCrop: undefined,
                    nameOfVariety: '',
                    suitability: undefined,
                    adaptability: undefined,
                    responseToPest: '',
                    expectedYeild: '',
                    howManyTrails: '',
                    seasonAndYear: '',
                    locationTrails: '',
                    nonNotifiedDoc: {} as NonNotifiedDOC,
                    // isTrailConducted: false,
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
      )
  });
  };
  // Removed top-level breederDetails renderer; breeder details are within each variety

  return (
    <View style={style.container}>

      <View style={style.textView}>
        <Text style={style.fieldsheader}>{rdDetails.rdDetails}</Text>
        <Text style={style.requiredIcon}>*</Text>
      </View>
      <OLMSAddressField
        control={control}
        title={rdDetails.unitAddress}
        namePrefix="rdPersonalDetails.unitAddress"
        errors={errors.rdPersonalDetails?.unitAddress}

      />
      <OLMSDatePicker
        control={control}
        label={rdDetails.dateOfEstablishment}
        name={'rdPersonalDetails.dateOfEstablishment'}
        errorMessage={errors.rdPersonalDetails?.dateOfEstablishment?.message}
        allowFutureDates={false}
      />
      <View style={style.radioInside}>

        {renderPersonDetails()}

      </View>

      <View style={style.radioInside}>
        <RadioButtonGroup
          control={control}
          name={'rdPersonalDetails.isDsirRegister'}
          label={rdDetails.isDsirRegister}
          setSelectedOption={setSelectedOption}
          setValue={setValue}
        />
        {selectedOption && (
          <>
            <OLMSInputField
              control={control}
              label={rdDetails.dsirRegisterNo}
              name="rdPersonalDetails.dsirRegisterNo"
              errorMessage={errors.rdPersonalDetails?.dsirRegisterNo?.message}
            />
            <OLMSDatePicker
              control={control}
              label={rdDetails.dsirRegisterDateOfValidity}
              name={'rdPersonalDetails.dsirRegisterDateOfValidity'}
              errorMessage={errors.rdPersonalDetails?.dsirRegisterDateOfValidity?.message}
              allowPastDates={false}
            />

            <OlmsPdfuploading
              control={control}
              title="Upload DSIR register document."
              description="Supported formats: .pdf"
              name={'rdPersonalDetails.dsirCertificateDoc'}
              label="dsirRegisterDoc"
              application={applicationData || ''}
              errorMessage={errors.rdPersonalDetails?.dsirCertificateDoc?.message}
            />
          </>
        )}
      </View>
      <View style={style.radioInside}>
        <RadioButtonGroup
          control={control}
          name={'rdPersonalDetails.otherUniversity.registerOtherUniversity'}
          label={rdDetails.registerOtherUniversity}
          setSelectedOption={setUniversitySelectOption}
          setValue={setValue}
        />

        {universitySelectOption && (
          <>
            <OLMSInputField
              control={control}
              label="University register number"
              name="rdPersonalDetails.otherUniversity.dsirRegisterUniversityNo"
              errorMessage={errors.rdPersonalDetails?.otherUniversity?.dsirRegisterUniversityNo?.message}
            />
            <OLMSInputField
              control={control}
              label="Recognized By"
              name="rdPersonalDetails.otherUniversity.recognizedBy"
              errorMessage={errors.rdPersonalDetails?.otherUniversity?.recognizedBy?.message}
            />
            <OLMSDatePicker
              control={control}
              label="University register date of validity"
              name={'rdPersonalDetails.otherUniversity.dsirRegisterUniversityDate'}
              errorMessage={errors.rdPersonalDetails?.otherUniversity?.dsirRegisterUniversityDate?.message}
              allowPastDates={false}
            />

            <OlmsPdfuploading
              control={control}
              title="Upload university registered document."
              description="Supported formats: .pdf"
              name={'rdPersonalDetails.otherUniversity.registerUniversityDoc'}
              label="registerUniversityDoc"
              application={applicationData}
              errorMessage={
                errors.rdPersonalDetails?.otherUniversity?.registerUniversityDoc?.message
              }
            />
          </>
        )}
      </View>
      {/* R&D Personnel facilities */}
      <View style={style.textView}>
        <Text style={style.fieldsheader}>{fieldNames.RDPersonalDetails.personalDetails}</Text>
        <Text style={style.requiredIcon}>*</Text>
      </View>


      <Text style={style.cardHeader}>{fieldNames.RDPersonalDetails.breedingStaff}</Text>
      <OLMSInputField
        control={control}
        label="count"
        name='rdPersonalFacilities.breedingStaff'
        errorMessage={errors.rdPersonalFacilities?.breedingStaff?.message}
        keyboardType="numeric"
      />

      <Text style={style.cardHeader}>{fieldNames.RDPersonalDetails.seedProductionStaff}</Text>
      <OLMSInputField
        control={control}
        label="count"
        name='rdPersonalFacilities.seedProductionStaff'
        errorMessage={errors.rdPersonalFacilities?.seedProductionStaff?.message}
        keyboardType="numeric"
      />

      <Text style={style.cardHeader}>{fieldNames.RDPersonalDetails.seedProcessingStaff}</Text>
      <OLMSInputField
        control={control}
        label="count"
        name='rdPersonalFacilities.seedProcessingStaff'
        errorMessage={errors.rdPersonalFacilities?.seedProcessingStaff?.message}
        keyboardType="numeric"
      />


      <Text style={style.cardHeader}>{fieldNames.RDPersonalDetails.seedAnalystTestingStaff}</Text>
      <OLMSInputField
        control={control}
        label="count"
        name='rdPersonalFacilities.seedAnalystStaff'
        errorMessage={errors.rdPersonalFacilities?.seedAnalystStaff?.message}
        keyboardType="numeric"
      />

      {/* // GermPlasmaDetails */}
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
      <View style={style.textView}>
        <Text style={style.fieldsheader}>R & D Farm Details</Text>
        <Text style={style.requiredIcon}>*</Text>
      </View>
      <View style={style.addressOutline}>
        <TouchableOpacity onPress={() => setRandDFarmOpen(!isRandDFarmOpen)}>
          <View style={style.addressHeader}>
            <Text style={style.cardHeader}>R & D Farm Details</Text>
            <MaterialCommunityIcons
              name={isRandDFarmOpen ? 'chevron-up' : 'chevron-down'}
              size={24}
              color={theme.colors.olms_primary_black}
            />
          </View>
        </TouchableOpacity>
        {isRandDFarmOpen && <View style={style.insideAddress}>{renderRandDFarmDetails()}</View>}
      </View>

      <View style={style.textView}>
        <Text style={style.fieldsheader}>{fieldNames.SeedTestingLab.testingLab}</Text>
        <Text style={style.requiredIcon}>*</Text>
      </View>

      <View style={style.radioInside}>
        <RadioButtonGroup
          control={control}
          name="seedTestingLaboratories"
          label={fieldNames.SeedTestingLab.testingLab}
          setSelectedOption={(value: boolean) => setValue('seedTestingLaboratories', value)}
          setValue={setValue}
          errorMessage={errors.seedTestingLaboratories?.message}
        />

        <OlmsPdfuploading
          control={control}
          title="Upload Detailed R&D Facilities Document"
          description="Supported formats: .pdf"
          name="detailedRDFacilitiesDoc"
          label="detailedRDFacilitiesDoc"
          application={applicationData}
          errorMessage={errors.detailedRDFacilitiesDoc?.message}
        />
      </View>

      <View style={style.textView}>
        <Text style={style.fieldsheader}>{fieldNames.varieties.varieties}</Text>
        <Text style={style.requiredIcon}>*</Text>
      </View>
      <View style={style.addressOutline}>
        <TouchableOpacity onPress={() => setisVarietiesOpen(!isVarietiesOpen)}>
          <View style={style.addressHeader}>
            <Text style={style.cardHeader}>Non-notified variety</Text>
            <MaterialCommunityIcons
              name={isVarietiesOpen ? 'chevron-up' : 'chevron-down'}
              size={24}
              color={theme.colors.olms_primary_black}
            />
          </View>
        </TouchableOpacity>

        {isVarietiesOpen && <View style={style.insideAddress}>{renderNonVariety()}</View>}
      </View>

      {/* Breeder Details section removed (moved inside each variety) */}

      <View style={style.buttonContainer}>
        <OLMSButton
          title={Messages.DisplayMessages.prev}
          onPress={handlePrevious}
          leftIcon="chevron-back"
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.buttonText}
          linearColors={['#FFFFFF', '#FFFFFF']}
          isPrev
        />
        <OLMSButton
          title={Messages.DisplayMessages.next}
          onPress={handleSubmit(handleStepFour, handleValidation)}
          rightIcon="chevron-forward"
          // disabled={!isValid || isSubmitting}
          buttonSizeStyle={formStyles.nextButtonSize}
          buttonStyle={formStyles.PreviewButton}
        />
      </View>
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    paddingLeft: 20,
    paddingBottom: 20,
    paddingRight: 20,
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
    marginTop: 3,
    color: theme.colors.olms_primary_black,
    opacity: 1,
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
  radioInside: {
    padding: 10,
    marginTop: 5,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_light_white,
  },
  removeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  removeButton: {
    width: 150,
  },

  closeIcon: {
    flexDirection: 'row-reverse',
  },
  addButtonContainer: {
    alignSelf: 'flex-end',
  },

  textContainer: {
    padding: 10,
    flexDirection: 'column',
    justifyContent: 'space-between',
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
  buttonContainer: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  subHeader: {
    marginTop: 10,
    fontSize: theme.fontSizes.olms_medium,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
  },
});

export default NonNotifiedStepFourForm;


