import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { z } from 'zod';
import {
  RequiredDocsForBothVarieties,
  StateAmendmentType,
} from '../../../../shared/interfaces/seeds/amendment/amendment.interface';
import { useLoadingSpinner } from '../../../shared/components/OLMSLoading';
import { useSeeds } from '../../../composable/seeds';
import { NonNotifiedDOC } from '../../../../shared/interfaces/additionalInterfaces/nonNotifiedDoc.interface';
import { RandDFarmDetails, MultiplicationFarmType } from '../../../../shared/interfaces/additionalInterfaces/seedsShared.interface';
import { Upload } from '../../../../shared/interfaces/document/document.interface';
import { DesignationType } from '../../../../shared/utilities/enum/designation';
import { Messages } from '../../../../shared/utilities/messages';
import {
  RandDPersonalDetailsSchemaWEB,
  RandDPersonalFacilitiesSchema,
  GermplasmDetailsSchema,
  nonNotifiedVarietiesSchema,
  DocumentSchemaMobile,
} from '../../../../shared/validation/schemas';
import { SeedMultiplicationFarmSchema } from '../../../../shared/validation/schemas';
import { 
  nameValidation, 
  varietyValidation, 
  classOfSeedValidation, 
  purchasedQuantityValidation, 
  billNoValidation, 
  dateValidation, 
  universityDetailsValidation,
  ageValidation
} from '../../../../shared/validation/validation-schema';
import OLMSButton from '../../../shared/components/OLMSButton';
import OLMSDatePicker from '../../../shared/components/OLMSDatePicker';
import OLMSFileUploadItem from '../../../shared/components/OLMSFileUploadItem';
import OLMSInputField from '../../../shared/components/OLMSInputField';
import OlmsPdfuploading from '../../../shared/components/OLMSPdfUploading';
import OLMSSelectField from '../../../shared/components/OLMSSelectField';
import OLMSAddressField from '../../../shared/components/OLMSAddressField';
import { theme } from '../../../theme/core';
import BothNotifiedKind from '../../state/both/BothNotifiedKind';
import GermPlasmExpandableFields from '../../state/non-notified/germPlasmDetails/GermPlasmExapandableFields';
import RadioButtonGroup from '../../state/non-notified/RadioButtonGroup';
import ResearchExapandableFarm from '../../state/non-notified/researchFarm/ResearchFarmExapandable';
import VarietyExpandable from '../../state/non-notified/varietyFarm/VarietyExapandable';
import { formStyles } from '../../steps/formstyles';
import { SeedsStateApplicationType } from '../../../../shared/interfaces/seeds/seedsTypes';
import { InclusionOfBothVarietiesDocs } from '../../../../shared/utilities/document-preview/seeds-amendments';
import { RandDPersonnalDetails } from '../../../../shared/interfaces/additionalInterfaces/rdPersonalDetails.interface';
import { RandDPersonnalFacilities } from '../../../../shared/interfaces/additionalInterfaces/rdPersonalFacilities.interface';
import PersonDetailsSection from '../../state/non-notified/personDetails/personDetails';

interface Step {
  application: SeedsStateApplicationType;
  nextStep: (data: Partial<StateAmendmentType>) => void;
  prevStep: () => void;
}

const BothAmendments: React.FC<Step> = ({ application, nextStep, prevStep }) => {
  const amendmentStateNonNotifiedApplication =
    application?.amendmentData?.inclusionOfBothNotifiedNonNotifiedVarieties;
  const notifiedKindsData = amendmentStateNonNotifiedApplication?.notifiedKinds ?? [];

  const rdPersonalDetails =
    amendmentStateNonNotifiedApplication?.rdPersonalDetails ?? ({} as RandDPersonnalDetails);
  const rdPersonalFacilities =
    amendmentStateNonNotifiedApplication?.rdPersonalFacilities ?? ({} as RandDPersonnalFacilities);
  const rdGermplasmDetails = amendmentStateNonNotifiedApplication?.rdGermplasmDetails ?? [];
  const rAndDFarm = amendmentStateNonNotifiedApplication?.rAndDFarm ?? [];
  const seedTestingLaboratories =
    amendmentStateNonNotifiedApplication?.seedTestingLaboratories ?? [];
  const nonNotifiedVarieties = amendmentStateNonNotifiedApplication?.nonNotifiedVarieties ?? [];

  const requiredDocumenetsForBoth =
    amendmentStateNonNotifiedApplication?.requiredDocumenetsForBoth ??
    ({} as RequiredDocsForBothVarieties);

  const { showLoading, hideLoading } = useLoadingSpinner();
  const { fileUpload, deleteUploadFile } = useSeeds();

  const getRAndDFarmDefault = (): RandDFarmDetails[] => [
    {
      type: MultiplicationFarmType.RD_FARM,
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
          subDivision: '',
          isOutsideAp: false,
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
  ];

  const _defaultValues: Partial<StateAmendmentType> = {
    inclusionOfBothNotifiedNonNotifiedVarieties: {
      notifiedKinds:
        notifiedKindsData.length > 0
          ? notifiedKindsData
          : [
              {
                crop: undefined,
                variety: '',
                classOfSeed: '',
                quantity: undefined,
                billNo: '',
                billDate: new Date(),
                universityDetails: '',
                permittedForSaleUpTo: undefined,
              },
            ],
      rdPersonalDetails: {
        ...rdPersonalDetails,
        persons: rdPersonalDetails.persons && rdPersonalDetails.persons.length > 0 ? rdPersonalDetails.persons : [
          {
            personType: '',
            personName: '',
            fatherName: '',
            personAge: undefined,
            personDOJ: undefined,
          }
        ],
        unitAddress: {
          doorNo: rdPersonalDetails.unitAddress?.doorNo || '',
          vtc: rdPersonalDetails.unitAddress?.vtc || '',
          mmc: rdPersonalDetails.unitAddress?.mmc || '',
          subDivision: rdPersonalDetails.unitAddress?.subDivision || '',
          district: rdPersonalDetails.unitAddress?.district || '',
          state: rdPersonalDetails.unitAddress?.state || 'Andhra Pradesh',
          pinCode: rdPersonalDetails.unitAddress?.pinCode || '',
          location: rdPersonalDetails.unitAddress?.location || '',
          isOutsideAp: rdPersonalDetails.unitAddress?.isOutsideAp ?? false,
        },
      } as RandDPersonnalDetails,
      rdPersonalFacilities: {
        breedingStaff: rdPersonalFacilities?.breedingStaff || '',
        seedProductionStaff: rdPersonalFacilities?.seedProductionStaff || '',
        seedProcessingStaff: rdPersonalFacilities?.seedProcessingStaff || '',
        seedAnalystStaff: rdPersonalFacilities?.seedAnalystStaff || '',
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
          : getRAndDFarmDefault(),
      seedTestingLaboratories: typeof seedTestingLaboratories === 'boolean' ? seedTestingLaboratories : false,
      nonNotifiedVarieties:
        nonNotifiedVarieties.length > 0
          ? nonNotifiedVarieties
          : [
              {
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
              },
            ],

      breederDetails: [],
      requiredDocumenetsForBoth: requiredDocumenetsForBoth ?? ({} as RequiredDocsForBothVarieties),
    },
  };

  const RequiredDocForBothAmendements = z.object(
    Object.fromEntries(
      Object.keys(InclusionOfBothVarietiesDocs).map((key) => [
        key,
        key === 'otherDocs'
          ? z.array(DocumentSchemaMobile).optional()
          : z.array(DocumentSchemaMobile).nonempty('At least one document is required'),
      ]),
    ),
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

  // Individual notified kind item schema
  const notifiedKindItemSchema = z.object({
    crop: nameValidation('Crop Name'),
    variety: varietyValidation('Variety'),
    classOfSeed: classOfSeedValidation('Class of Seed'),
    quantity: purchasedQuantityValidation('Purchased Quantity'),
    billNo: billNoValidation('Bill No'),
    billDate: dateValidation('Date'),
    universityDetails: universityDetailsValidation('University Details'),
    permittedForSaleUpTo: dateValidation('Permitted for Sale Up To').optional(),
  });

  const inclusionOfBothSchema = z.object({
    inclusionOfBothNotifiedNonNotifiedVarieties: z.object({
      rdPersonalDetails: RandDPersonalDetailsSchemaWEB,
      rdPersonalFacilities: RandDPersonalFacilitiesSchema,
      rdGermplasmDetails: z.array(GermplasmDetailsSchema),
      rAndDFarm: z.array(rAndDFarmSchema),
      seedTestingLaboratories: z.boolean(),
      nonNotifiedVarieties: z.array(nonNotifiedVarietiesSchema()),
      requiredDocumenetsForBoth: RequiredDocForBothAmendements,
      notifiedKinds: z.array(notifiedKindItemSchema),
    }),
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    reset,
    setValue,
    watch,
    trigger,
  } = useForm({
    resolver: zodResolver(inclusionOfBothSchema),
    mode: 'onChange',
    defaultValues: _defaultValues,
  });

  const [selectedOption, setSelectedOption] = useState(false);
  const [universitySelectOption, setUniversitySelectOption] = useState(false);
  const [isOutsideAp, setIsOutsideAp] = useState(false);
  useEffect(() => {
    if (JSON.stringify(_defaultValues) !== JSON.stringify(control._defaultValues)) {
      reset(_defaultValues);
      setSelectedOption(rdPersonalDetails.isDsirRegister ?? false);
      setUniversitySelectOption(rdPersonalDetails.otherUniversity?.registerOtherUniversity ?? false);
      setIsOutsideAp(rdPersonalDetails.unitAddress?.isOutsideAp ?? false);
    }
  }, [amendmentStateNonNotifiedApplication, control, reset]);


  const fieldNames = Messages.NonNotifiedForm;
  const rdDetails = Messages.NonNotifiedForm.RDDetails;
  const bothKind = Messages.NonNotifiedForm.notifiedKind;

  const designationTypes = Object.entries(DesignationType).map(([key, value]) => ({
    label: value,
    value: key as DesignationType,
  }));

  const [isNotifyKindOpen, setNotifyKindOpen] = useState(true);
  const [isGermplasmOpen, setGermplasmOpen] = useState(false);
  const [isSeedMultiplicationOpen, setIsSeedMultiplicationOpen] = useState(false);
  const [isVarietiesOpen, setisVarietiesOpen] = useState(false);

  const {
    fields: personalDetails,
    append: appendpersonalDetails,
    remove: removepersonalDetails,
  } = useFieldArray({
    control,
    name: 'inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.persons',
  });

  const {
    fields: notifyDetails,
    append: appendNotifyData,
    remove: removeNotifyData,
  } = useFieldArray({
    control,
    name: 'inclusionOfBothNotifiedNonNotifiedVarieties.notifiedKinds',
  });
  const notifyKindDetails = useWatch({
    control,
    name: `inclusionOfBothNotifiedNonNotifiedVarieties.notifiedKinds.${notifyDetails.length - 1}`,
  });

  const {
    fields: germplasmDetails,
    append: appendGermPlasmDetails,
    remove: removeGermPlasmDetails,
  } = useFieldArray({
    control,
    name: 'inclusionOfBothNotifiedNonNotifiedVarieties.rdGermplasmDetails',
  });

  const {
    fields: rAndDFarmDetails,
    append: appendRAndDFarmDetails,
    remove: removeRAndDFarmDetails,
  } = useFieldArray({
    control,
    name: 'inclusionOfBothNotifiedNonNotifiedVarieties.rAndDFarm',
  });

  const {
    fields: nonVarietyDetails,
    append: appendNonVarietyDetails,
    remove: removeNonVarietyDetails,
  } = useFieldArray({
    control,
    name: 'inclusionOfBothNotifiedNonNotifiedVarieties.nonNotifiedVarieties',
  });


  const germDetails = useWatch({
    control,
    name: `inclusionOfBothNotifiedNonNotifiedVarieties.rdGermplasmDetails.${germplasmDetails.length - 1}`,
  });

  const lastRAndDFarmDetails = useWatch({
    control,
    name: `inclusionOfBothNotifiedNonNotifiedVarieties.rAndDFarm.${rAndDFarmDetails.length - 1}`,
  });

  const nonVarietyData = useWatch({
    control,
    name: `inclusionOfBothNotifiedNonNotifiedVarieties.nonNotifiedVarieties.${nonVarietyDetails.length - 1}`,
  });

  const lastPersonDetails = useWatch({
    control,
    name: `inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.persons.${personalDetails.length - 1}`,
  });

  const renderPersonDetails = () => {
    // Updated validation logic to match web implementation exactly
    const isLastPerson = personalDetails.length === 0 || (
      lastPersonDetails?.personType?.trim() &&
      (lastPersonDetails?.personType !== DesignationType.OTHERS || lastPersonDetails?.otherPersonType?.trim()) &&
      lastPersonDetails?.personName?.trim() &&
      lastPersonDetails?.fatherName?.trim() &&
      lastPersonDetails?.personAge &&
      lastPersonDetails?.personDOJ &&
      watch('inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.unitAddress.doorNo')?.trim() &&
      watch('inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.unitAddress.location')?.trim() &&
      watch('inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.unitAddress.district')?.trim() &&
      watch('inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.unitAddress.subDivision')?.trim() &&
      watch('inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.unitAddress.mmc')?.trim() &&
      watch('inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.unitAddress.vtc')?.trim() &&
      watch('inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.unitAddress.pinCode')?.trim() &&
      watch('inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.unitAddress.state')?.trim()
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
          name={`inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.persons.${index}.personType`}
          errorMessage={
            errors?.inclusionOfBothNotifiedNonNotifiedVarieties?.rdPersonalDetails?.persons?.[index]?.personType?.message
          }
        />
        
        {watch(`inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.persons.${index}.personType`) === DesignationType.OTHERS && (
          <OLMSInputField
            control={control}
            label="Other Person Type"
            name={`inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.persons.${index}.otherPersonType`}
            errorMessage={
              errors?.inclusionOfBothNotifiedNonNotifiedVarieties?.rdPersonalDetails?.persons?.[index]?.otherPersonType?.message
            }
          />
        )}

        <PersonDetailsSection
          control={control}
          namePrefix={`inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.persons.${index}`}
          errors={
            errors?.inclusionOfBothNotifiedNonNotifiedVarieties?.rdPersonalDetails?.persons?.[index]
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

  const renderNotifyKind = () => {
    const isLastBreederValid =
      notifyKindDetails?.crop &&
      notifyKindDetails?.variety &&
      notifyKindDetails?.classOfSeed &&
      notifyKindDetails?.quantity &&
      notifyKindDetails?.billNo &&
      notifyKindDetails?.billDate &&
      notifyKindDetails?.universityDetails;

    return notifyDetails.map((field, index) => (
      <View key={field.id} style={{ width: '100%' }}>
        <View style={style.removeContainer}>
          <Text style={style.cardSubHeader}>
            {bothKind.notifiedKind} {index + 1}
          </Text>
          {index > 0 && (
            <View style={style.closeIcon}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={theme.colors.olms_error_red}
                onPress={() => removeNotifyData(index)}
              />
            </View>
          )}
        </View>
        <BothNotifiedKind
          control={control}
          namePrefix={`inclusionOfBothNotifiedNonNotifiedVarieties.notifiedKinds.${index}`}
          errors={errors.inclusionOfBothNotifiedNonNotifiedVarieties?.notifiedKinds?.[index]}
          watch={watch}
          setValue={setValue}
        />

        {index === notifyDetails.length - 1 && (
          <View style={style.addButtonContainer}>
            <OLMSButton
              title="+ Add kind"
              onPress={() =>
                appendNotifyData({
                  crop: undefined,
                  variety: '',
                  classOfSeed: '',
                  quantity: undefined,
                  billNo: '',
                  billDate: new Date(),
                  universityDetails: '',
                  permittedForSaleUpTo: undefined,
                })
              }
              buttonSizeStyle={formStyles.nextButtonSize}
              buttonStyle={formStyles.buttonText}
              disabled={!isLastBreederValid}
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
            {Messages.DisplayMessages.ammendments.nonNotifiedVarieties.title} {index + 1}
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
          control={control}
          namePrefix={`inclusionOfBothNotifiedNonNotifiedVarieties.nonNotifiedVarieties.${index}`}
          errors={errors.inclusionOfBothNotifiedNonNotifiedVarieties?.nonNotifiedVarieties?.[index]}
          setValue={setValue}
          watch={watch}
          application={application}
          trigger={trigger}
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
                  adaptability: false,
                  responseToPest: '',
                  expectedYeild: '',
                  howManyTrails: '',
                  seasonAndYear: '',
                  locationTrails: '',
                  nonNotifiedDoc: {} as NonNotifiedDOC,
                })
              }
              buttonSizeStyle={formStyles.nonNotifiedButtonSize}
              buttonStyle={formStyles.buttonText}
              disabled={!isValid}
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
          namePrefix={`inclusionOfBothNotifiedNonNotifiedVarieties.rdGermplasmDetails.${index}`}
          control={control}
          errors={errors.inclusionOfBothNotifiedNonNotifiedVarieties?.rdGermplasmDetails?.[index]}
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
    // Debug logging to understand the data structure
    
    // Updated validation logic to match web implementation
    const farmDetails = lastRAndDFarmDetails?.farmDetails;
    const farmType = lastRAndDFarmDetails?.type;
    
    // First check if farm type is selected
    const isFarmTypeSelected = !!farmType;
    
    // Then check if farm details are filled
    const isFarmValid =
      farmDetails?.surveyNumber?.trim() &&
      farmDetails?.address?.vtc?.trim() &&
      farmDetails?.address?.mmc?.trim() &&
      farmDetails?.address?.district?.trim() &&
      farmDetails?.address?.subDivision?.trim() &&
      farmDetails?.address?.pinCode?.trim() &&
      farmDetails?.address?.state?.trim() &&
      farmDetails?.address?.location?.trim() &&
      farmDetails?.areaInAcres &&
      farmDetails?.irrigationFacility?.trim() &&
      farmDetails?.mechanizationDetails?.trim() &&
      farmDetails?.typeOfOwnership;
    
    const isOwnershipValid =
      farmDetails?.typeOfOwnership === 'Own'
        ? !!farmDetails?.taxDocument
        : farmDetails?.typeOfOwnership === 'Rented'
        ? !!(
            farmDetails?.lessorDocument &&
            farmDetails?.leaseDocument &&
            farmDetails?.dateOfValidity
          )
        : true; // If no ownership type selected, don't validate documents

    const isValid = isFarmTypeSelected && isFarmValid && isOwnershipValid;

    return rAndDFarmDetails.map((field, index) => (
      <View key={field.id} style={{ width: '100%' }}>
        <View style={style.removeContainer}>
          <Text style={style.cardSubHeader}>R & D farm {index + 1}</Text>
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
          namePrefix={`inclusionOfBothNotifiedNonNotifiedVarieties.rAndDFarm.${index}`}
          control={control}
          errors={errors.inclusionOfBothNotifiedNonNotifiedVarieties?.rAndDFarm?.[index]}
          farmType="MultiplicationFarm"
          setValue={setValue}
          application={application}
          watch={watch}
        />
        {index === rAndDFarmDetails.length - 1 && (
          <View style={style.addButtonContainer}>
            <OLMSButton
              title="+ Add R & D Farm"
              onPress={() =>
                appendRAndDFarmDetails({
                  type: MultiplicationFarmType.RD_FARM,
                  farmDetails: {
                    surveyNumber: '',
                    address: {
                      location: '',
                      state: 'Andhra Pradesh',
                      district: '',
                      mmc: '',
                      vtc: '',
                      pinCode: '',
                      subDivision: '',
                      isOutsideAp: false,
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


  const handleDocumentUpload = async (field: keyof RequiredDocsForBothVarieties, file: Upload) => {
    if (!file || !application?.id) return;

    showLoading();
    try {
      const res = await fileUpload(application.id, file);
      if (res && Array.isArray(res[field])) {
        const newDocs = res[field].map(({ name, id, url ,label}) => ({ name, id, url ,label}));
        const existingDocs =
          watch(`inclusionOfBothNotifiedNonNotifiedVarieties.requiredDocumenetsForBoth.${field}`) ||
          [];
        const updatedDocs = [...existingDocs, ...newDocs].filter(
          (doc, index, self) =>
            index === self.findIndex((d) => d.id === doc.id || d.name === doc.name),
        );

        setValue(
          `inclusionOfBothNotifiedNonNotifiedVarieties.requiredDocumenetsForBoth.${field}`,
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

  const handleRemove = async (field: keyof RequiredDocsForBothVarieties, fileName: string) => {
    try {
      showLoading();
      const docs =
        watch(`inclusionOfBothNotifiedNonNotifiedVarieties.requiredDocumenetsForBoth.${field}`) ||
        [];
      const docToRemove = docs.find((doc) => doc.name === fileName);

      if (docToRemove) await deleteUploadFile(docToRemove.url, application.applicantId);

      setValue(
        `inclusionOfBothNotifiedNonNotifiedVarieties.requiredDocumenetsForBoth.${field}`,
        docs.filter((doc) => doc.name !== fileName),
      );
    } catch (error) {
      console.error('Remove error:', error);
    } finally {
      hideLoading();
    }
  };

  const submitNonNotifiedVarieties = (data: Partial<StateAmendmentType>) => {
    nextStep(data);
  };

  const handlePrevious = () => {
    prevStep();
  };

  const handleValidation = (errors: unknown) => {
    console.log('errors', errors);
  };

  return (
    <View style={style.container}>
      <View style={style.textView}>
        <Text style={style.subHeader}>Details of Both Notified and Non-Notified Varieties to be handled </Text>
        <Text style={style.requiredIcon}>*</Text>
      </View>
      <View>
        <View style={style.addressOutline}>
          <TouchableOpacity onPress={() => setNotifyKindOpen(!isNotifyKindOpen)}>
            <View style={style.addressHeader}>
              <Text style={style.cardHeader}>{bothKind.notifiedKind}</Text>
              <MaterialCommunityIcons
                name={isNotifyKindOpen ? 'chevron-up' : 'chevron-down'}
                size={24}
                color={theme.colors.olms_primary_black}
              />
            </View>
          </TouchableOpacity>

          {isNotifyKindOpen && <View style={style.insideAddress}>{renderNotifyKind()}</View>}
        </View>
      </View>

      {/* Non Notified Varieties */}
      <View style={style.textView}>
        <Text style={style.fieldsheader}>{fieldNames.varieties.varieties}</Text>
        <Text style={style.requiredIcon}>*</Text>
      </View>
      <View style={style.addressOutline}>
        <TouchableOpacity onPress={() => setisVarietiesOpen(!isVarietiesOpen)}>
          <View style={style.addressHeader}>
            <Text style={style.cardHeader}>
              {Messages.DisplayMessages.ammendments.nonNotifiedVarieties.title}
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
      {/* R & D Details */}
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
              setValue('inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.unitAddress.isOutsideAp', false);
              setIsOutsideAp(false);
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
              setValue('inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.unitAddress.isOutsideAp', true);
              setIsOutsideAp(true);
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
        namePrefix="inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.unitAddress"
        errors={errors.inclusionOfBothNotifiedNonNotifiedVarieties?.rdPersonalDetails?.unitAddress}
        isState={true}
      />
      <OLMSDatePicker
        label={rdDetails.dateOfEstablishment}
        name={'inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.dateOfEstablishment'}
        control={control}
        errorMessage={
          errors.inclusionOfBothNotifiedNonNotifiedVarieties?.rdPersonalDetails?.dateOfEstablishment
            ?.message
        }
      />
      <View style={style.radioInside}>
        <View>{renderPersonDetails()}</View>
      </View>

      <View style={style.radioInside}>
        <RadioButtonGroup
          control={control}
          name="inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.isDsirRegister"
          label={rdDetails.isDsirRegister}
          setSelectedOption={setSelectedOption}
          setValue={setValue}
        />

        {/* Conditionally Render the Fields */}
        {selectedOption && (
          <>
            <OLMSInputField
              control={control}
              label={rdDetails.dsirRegisterNo}
              name="inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.dsirRegisterNo"
              errorMessage={
                errors.inclusionOfBothNotifiedNonNotifiedVarieties?.rdPersonalDetails
                  ?.dsirRegisterNo?.message
              }
            />
            <OLMSDatePicker
              label={rdDetails.dsirRegisterDateOfValidity}
              name={
                'inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.dsirRegisterDateOfValidity'
              }
              control={control}
              errorMessage={
                errors.inclusionOfBothNotifiedNonNotifiedVarieties?.rdPersonalDetails
                  ?.dsirRegisterDateOfValidity?.message
              }
            />

            <OlmsPdfuploading
              control={control}
              title="Upload DSIR register document."
              description="Supported formats: .pdf"
              name={
                'inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.dsirCertificateDoc'
              }
              label="dsirRegisterDoc"
              application={application}
            />
          </>
        )}
      </View>
      <View style={style.radioInside}>
        <RadioButtonGroup
          control={control}
          name={
            'inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.otherUniversity.registerOtherUniversity'
          }
          label={rdDetails.registerOtherUniversity}
          setSelectedOption={setUniversitySelectOption}
          setValue={setValue}
        />

        {/* Conditionally Render the Fields */}
        {universitySelectOption && (
          <>
            <OLMSInputField
              control={control}
              label="University register number"
              name="inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.otherUniversity.dsirRegisterUniversityNo"
              errorMessage={
                errors.inclusionOfBothNotifiedNonNotifiedVarieties?.rdPersonalDetails?.otherUniversity
                  ?.dsirRegisterUniversityNo?.message
              }
            />
            <OLMSDatePicker
              control={control}
              label="University register date of validity"
              name={
                'inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.otherUniversity.dsirRegisterUniversityDate'
              }
              errorMessage={
                errors.inclusionOfBothNotifiedNonNotifiedVarieties?.rdPersonalDetails?.otherUniversity
                  ?.dsirRegisterUniversityDate?.message
              }
            />

            <OlmsPdfuploading
              control={control}
              title="Upload university registered document."
              description="Supported formats: .pdf"
              name={
                'inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalDetails.otherUniversity.registerUniversityDoc'
              }
              label="registerUniversityDoc"
              application={application}
            />
          </>
        )}
      </View>
      {/* R&D Personnel facilities */}
      <View style={style.textView}>
        <Text style={style.fieldsheader}>{fieldNames.RDPersonalDetails.personalDetails}</Text>
        <Text style={style.requiredIcon}>*</Text>
      </View>
      <View style={style.boxContainer}>
        <OLMSInputField
          label="Breeding staff"
          control={control}
          name="inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalFacilities.breedingStaff"
          errorMessage={
            errors.inclusionOfBothNotifiedNonNotifiedVarieties?.rdPersonalFacilities?.breedingStaff?.message
          }
          keyboardType="numeric"
        />
        <OLMSInputField
          label="Seed production staff"
          control={control}
          name="inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalFacilities.seedProductionStaff"
          errorMessage={
            errors.inclusionOfBothNotifiedNonNotifiedVarieties?.rdPersonalFacilities?.seedProductionStaff?.message
          }
          keyboardType="numeric"
        />
        <OLMSInputField
          label="Seed processing staff"
          control={control}
          name="inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalFacilities.seedProcessingStaff"
          errorMessage={
            errors.inclusionOfBothNotifiedNonNotifiedVarieties?.rdPersonalFacilities?.seedProcessingStaff?.message
          }
          keyboardType="numeric"
        />
        <OLMSInputField
          label="Seed analyst & testing staff"
          control={control}
          name="inclusionOfBothNotifiedNonNotifiedVarieties.rdPersonalFacilities.seedAnalystStaff"
          errorMessage={
            errors.inclusionOfBothNotifiedNonNotifiedVarieties?.rdPersonalFacilities?.seedAnalystStaff?.message
          }
          keyboardType="numeric"
        />
      </View>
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
      {/* R & D Farm details */}
      <View style={style.textView}>
        <Text style={style.fieldsheader}>R & D farm details</Text>
        <Text style={style.requiredIcon}>*</Text>
      </View>
      <View style={style.addressOutline}>
        <TouchableOpacity onPress={() => setIsSeedMultiplicationOpen(!isSeedMultiplicationOpen)}>
          <View style={style.addressHeader}>
            <Text style={style.cardHeader}>R & D farm</Text>
            <MaterialCommunityIcons
              name={isSeedMultiplicationOpen ? 'chevron-up' : 'chevron-down'}
              size={24}
              color={theme.colors.olms_primary_black}
            />
          </View>
        </TouchableOpacity>

        {isSeedMultiplicationOpen && (
          <View style={style.insideAddress}>{renderRAndDFarm()}</View>
        )}
      </View>
      {/* Seed Testing Laboratories */}
      <View style={style.textView}>
        <Text style={style.fieldsheader}>Seed Testing Laboratories</Text>
        <Text style={style.requiredIcon}>*</Text>
      </View>
      <View style={style.boxContainer}>
        <RadioButtonGroup
          control={control}
          name="inclusionOfBothNotifiedNonNotifiedVarieties.seedTestingLaboratories"
          label="Seed Testing Laboratories"
          setValue={setValue}
          trigger={trigger}
          errorMessage={
            errors.inclusionOfBothNotifiedNonNotifiedVarieties?.seedTestingLaboratories?.message
          }
        />
      </View>
      {/* Documents to be uploaded */}
      <View style={style.headingTextContainer}>
        <Text style={style.headingText}>
          {Messages.DisplayMessages.ammendments.notifiedVarieties.requiredDocuments}
          <Text style={{ color: 'red' }}> *</Text>
        </Text>
      </View>
      <Text style={style.subHeadingText}>
        {Messages.DisplayMessages.ammendments.nonNotifiedVarieties.subTitle}
      </Text>


      <View>
        {Object.entries(InclusionOfBothVarietiesDocs).map(([key, text]) => (
          <View key={key}>
            <OLMSFileUploadItem
              control={control}
              text={text}
              name={`inclusionOfBothNotifiedNonNotifiedVarieties.requiredDocumenetsForBoth.${key as keyof RequiredDocsForBothVarieties}`}
              label={key}
              handleSelectFile={(upload) =>
                handleDocumentUpload(key as keyof RequiredDocsForBothVarieties, upload)
              }
              handleRemoveFile={(name) =>
                handleRemove(key as keyof RequiredDocsForBothVarieties, name)
              }
              errorMessage={
                errors.inclusionOfBothNotifiedNonNotifiedVarieties?.requiredDocumenetsForBoth?.[
                  key as keyof RequiredDocsForBothVarieties
                ]?.message
              }
            />
          </View>
        ))}
      </View>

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
          onPress={handleSubmit(submitNonNotifiedVarieties, handleValidation)}
          rightIcon="chevron-forward"
          disabled={false}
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
  },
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
  subHeader: {
    marginTop: 10,
    fontSize: theme.fontSizes.olms_medium,
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    color: theme.colors.olms_dark_teal,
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

export default BothAmendments;
