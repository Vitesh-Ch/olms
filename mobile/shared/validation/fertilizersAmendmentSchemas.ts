import { FertilizersSubcategory } from '../interfaces/fertilizers/products/fertilizersProducts.interface';
import { Category } from '../utilities/enum/category';
import { FertilizerA2Type } from '../utilities/enum/fertilizers';
import { SubCategory } from '../utilities/enum/type';
import {
  A2ProductDetailsSchema,
  FormA2DetailsSchema,
  FormFDetailsSchema,
  FormODetailsSchema,
  ImportedProductsSchema,
} from './fertilizers-license-schemas';
import {
  addressValidation,
  ageValidation,
  detailsOfChemistSchema,
  fileValidation,
  fullnameValidation,
  mobileNumberValidation,
  multiSelectValidation,
  nameValidation,
} from './validation-schema';
import { z } from 'zod';

export const ChangeInAddressOfManufacturingDetailsSchema = z.object({
  changeInAddressOfManufacturingDetails: z.object({
    proposedManufaturingAddress: addressValidation(false, true, false, true, false, true),
  }),
});

export const ChangeInNameOfManufacturingDetailsSchema = z.object({
  changeInNameOfManufacturingUnit: z.object({
    existingManufacturingUnit: z.string().optional(),
    existingManufacturingUnitAddress: z.any().optional(),
    proposedName: nameValidation('Proposed Name'),
  }),
});

export const AdditionOfStorageUnitSchema = z.object({
  additionOfStorageUnit: z.object({
    storageAddress: z.array(addressValidation(true, true, false, true, false, true)),
  }),
});

export const CancellationOfLicenseSchema = (isFLicense: boolean) =>
  z.object({
    cancellationOfLicense: z.object({
      requiredDocs: z.object({
        requestLetter: fileValidation(),
        existingFormF: fileValidation(isFLicense === true ? false : true),
        existingFormA2: fileValidation(isFLicense === true ? true : false),
      }),
    }),
  });

export const ChangeInChemistSchema = z.object({
  changeInChemistDetails: z.object({
    newChemist: z.array(detailsOfChemistSchema),
  }),
});

export const ChangeInAddressOfA2ManufacturingDetailsSchema = z.object({
  changeInAddressOfManufacturingDetails: z.object({
    proposedManufaturingAddress: addressValidation(true, true, false, true, false, true),
  }),
});

export const ChangeInNameOfA2ManufacturingDetailsSchema = z.object({
  changeInNameOfManufacturingUnit: z.object({
    proposedName: nameValidation('Proposed Name'),
    requiredDocsForName: z.object({
      requestLetter: fileValidation(),
      existingFormFOrA2: fileValidation(),
      registerOfCompanies: fileValidation(),
      selfAffidiviat: fileValidation(),
      copyOfSSI: fileValidation(),
      oldGST: fileValidation(),
    }),
  }),
});

const chemistQualificationSchema = z.object({
  name: fullnameValidation(),

  fatherName: nameValidation("Father's name"),

  age: ageValidation(),

  mobileNumber: mobileNumberValidation().optional(),

  designation: nameValidation('Designation'),

  qualification: nameValidation('Qualification'),

  experience: z
    .string()
    .regex(/^[^/=+.\-@*]*$/, { message: `cannot contain /, =, +, -, @, or * .` })
    .min(1, 'Experience is required')
    .optional(),

  isQualified: z.boolean().optional(),

  email: z.string().email().optional(),
});
const addressSchema = addressValidation(true, true, true, true, false, true);

const personResponsibleDetailsSchema = z.object({
  personResponsibleDetails: chemistQualificationSchema,
  presentAddressOfResponsiblePerson: addressSchema,
  permanentAddressOfresponsiblePersons: addressValidation(true, true, true, true, false, true),
}).extend({
  toApplyCertificate: z.any().optional(),
});

export const ChangeInResponsiblePersonSchema = (isRetail: boolean) =>
  z.object({
    changeInResponsiblePerson: z.object({
      newPerson: isRetail === true ? z.array(personResponsibleDetailsSchema.refine((data) => data.toApplyCertificate === true, {
        message: "Can't apply without the certificate",
        path: ['toApplyCertificate'],
      })) : z.array(personResponsibleDetailsSchema),
    }),
  });

export const ChangeInNameForRetialAndWholeSaleSchema = z.object({
  changeInNameOfManufacturingUnit: z.object({
    proposedName: nameValidation('Proposed Name'),
  }),
});

export const deletionOfStorageSchema = (length?: number) =>
  z.object({
    deletionOfStorageUnit:
      length === 1
        ? z.any().optional()
        : z.object({
          choosedStorageAddress: multiSelectValidation('Storage Address'),
          indexesToDelete: z.array(z.number()),
        }),
  });

const createProductDetailsSchema = (subcategory: string) => {
  let schema: z.ZodType<{
    category?: string | undefined;
    gradeAndComposition?: string[] | undefined;
  }> = z.object({
    category: z.string().optional(),
    gradeAndComposition: z.array(z.string()).optional(),
  });

  if (
    subcategory === 'NPK granulated mixture fertiliser' ||
    subcategory === 'AP mixtures of micronutrients' ||
    subcategory === 'Other State mixtures of micronutrients'
  ) {
    schema = schema
      .refine((data) => !!data.category, {
        message: 'Please select a category',
        path: ['category'],
      })
      .refine(
        (data) => Array.isArray(data.gradeAndComposition) && data.gradeAndComposition.length > 0,
        {
          message: 'Please select at least one grade and composition',
          path: ['gradeAndComposition'],
        },
      );
  }

  return schema;
};

const fertilizersSubcategorySchema = z.object({
  id: z.string().min(1, 'Id is required'),
  categoryId: z.string().min(1, 'CategoryId is required'),
  name: z.string().min(1, 'Name is required'),
});

// Main schema for AdditionOfFertilizers
export const AdditionOfFertilizerSchema = (categories: FertilizersSubcategory[]) => {
  const hasNPKGranulated = categories.find(
    (subCategory) => subCategory.name === 'NPK granulated mixture fertiliser',
  );
  const hasAPMicroNutrients = categories.find(
    (subCategory) => subCategory.name === 'AP mixtures of micronutrients',
  );
  const hasOtherStateFormulations = categories.find(
    (subCategory) => subCategory.name === 'Other State mixtures of micronutrients',
  );

  const npkSchema = createProductDetailsSchema('NPK granulated mixture fertiliser');
  const otherSchema = createProductDetailsSchema('Other State mixtures of micronutrients');

  const productWithInAPStore = z.array(npkSchema);

  // Apply additional validation when both NPK and AP Micro Nutrients are selected
  const validatedInAPStore =
    hasNPKGranulated && hasAPMicroNutrients
      ? productWithInAPStore.refine(
        (items) => {
          const filled = items.filter(
            (item) =>
              !!item.category &&
              Array.isArray(item.gradeAndComposition) &&
              item.gradeAndComposition.length > 0,
          );
          return filled.length >= 2;
        },
        {
          message:
            'Please fill at least two valid products when both NPK Granulated Mixture and AP Micro Nutrients are selected.',
          path: ['productWithInAPStore'],
        },
      )
      : productWithInAPStore;

  const schemas = {
    stepTwoAPSchema: z.object({
      additionOfFertilizers: z.object({
        fertilizersType: z
          .array(fertilizersSubcategorySchema)
          .min(1, 'Select at least one fertilizer category'),
        productWithInAPStore: validatedInAPStore,
      }),
    }),
    otherAPSchema: z.object({
      additionOfFertilizers: z.object({
        fertilizersType: z
          .array(fertilizersSubcategorySchema)
          .min(1, 'Select at least one fertilizer category'),
        productWithOtherThanAP: z.array(otherSchema),
      }),
    }),
    fullSchema: z.object({
      additionOfFertilizers: z.object({
        fertilizersType: z
          .array(fertilizersSubcategorySchema)
          .min(1, 'Select at least one fertilizer category'),
        productWithInAPStore: validatedInAPStore,
        productWithOtherThanAP: z.array(otherSchema),
      }),
    }),
  };

  // Return appropriate schema based on selected categories
  if (hasNPKGranulated && hasAPMicroNutrients && hasOtherStateFormulations) {
    return schemas.fullSchema;
  } else if ((hasNPKGranulated || hasAPMicroNutrients) && hasOtherStateFormulations) {
    return schemas.fullSchema;
  } else if (hasNPKGranulated || hasAPMicroNutrients) {
    return schemas.stepTwoAPSchema;
  } else if (hasOtherStateFormulations) {
    return schemas.otherAPSchema;
  }

  // Default schema when no specific categories are selected
  return z.object({
    additionOfFertilizers: z.object({
      fertilizersType: z
        .array(fertilizersSubcategorySchema)
        .min(1, 'Select at least one fertilizer category'),
    }),
  });
};

export const additionOfFertilizersBasedOnFormA2Schema = (types: FertilizerA2Type[]) =>
  z.object({
    additionOfFertilizersBasedOnForms: z.object({
      fertilizerType: z
        .array(z.nativeEnum(FertilizerA2Type))
        .min(1, 'At least one fertilizer type must be selected'),
      formODetails: types.includes(FertilizerA2Type.WITHIN_AP_FORM_O)
        ? z.array(FormODetailsSchema).min(1, 'At least one Form O detail is required')
        : z.array(z.any()).optional(),
      formFDetails: types.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F)
        ? z.array(FormFDetailsSchema).min(1, 'At least one Form F detail is required')
        : z.array(z.any()).optional(),
      importedProducts: types.includes(FertilizerA2Type.IMPORTED_PRODUCTS)
        ? z.array(ImportedProductsSchema)
        : z.any().optional(),
      formA2Details: types.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2)
        ? z.array(FormA2DetailsSchema).min(1, 'At least one Form A2 detail is required')
        : z.array(z.any()).optional(),
    }),
  });

export const additionOfA2ProductsSchema = z.object({
  additionOfA2Products: z.object({
    productDetails: z.array(A2ProductDetailsSchema),
  }),
});

export const requiredAmendmentsDocsSchema = (
  firmType: string[],
  isWaterSoluble = false,
  category: Category,
  subCategory: SubCategory,
  selectedFertilizerType: FertilizerA2Type[],
  storageAddressLength: number,
  formDataStorage: number,
) =>
  z.object({
    requiredAmendmentDocs: z.object({
      requestLetter: fileValidation(),
      existingFormF:
        subCategory === SubCategory.MANUFACTURING_F_LICENSE
          ? fileValidation()
          : fileValidation(true),
      existingFormA2:
        subCategory !== SubCategory.MANUFACTURING_F_LICENSE
          ? fileValidation()
          : fileValidation(true),
      person: firmType.includes('Change in Responsible Person')
        ? fileValidation()
        : fileValidation(true),
      chemistDetails:
        firmType.includes('Change in Chemist Details') ||
          firmType.includes('Addition of Fertilizers (Products)')
          ? fileValidation()
          : fileValidation(true),
      chemistsAppointment:
        firmType.includes('Change in Chemist Details') ||
          firmType.includes('Addition of Fertilizers (Products)')
          ? fileValidation()
          : fileValidation(true),
      proofOfLeaseDeed: firmType.includes('Change in Address of Manufacturing Details') || firmType.includes('Change in Address of Sale Unit Details')
        ? fileValidation()
        : fileValidation(true),
      proofOfLeaseDeedGodown:
        firmType.includes('Addition of Storage Unit') && storageAddressLength
          ? fileValidation(true).refine(
            (files) => files.length >= storageAddressLength,
            `${storageAddressLength} proof of lease deed or rental deed document${storageAddressLength > 1 ? 's' : ''} ${storageAddressLength > 1 ? 'are' : 'is'} required`,
          )
          : fileValidation(true),
      registerOfCompanies: firmType.includes('Change in Name of Manufacturing Unit')
        ? fileValidation()
        : fileValidation(true),
      selfAffidiviat: firmType.includes('Change in Name of Manufacturing Unit') || firmType.includes('Change of Sale Unit Name')
        ? fileValidation()
        : fileValidation(true),
      copyOfMSME: firmType.includes('Change in Name of Manufacturing Unit')
        ? fileValidation()
        : fileValidation(true),
      listofLabEquipment: firmType.includes('Addition of Fertilizers') && category === Category.MANUFACTURING
        ? fileValidation()
        : fileValidation(true),
      listOfProductsToBeManufactured: firmType.includes('Addition of Fertilizers') && category === Category.MANUFACTURING
        ? fileValidation()
        : fileValidation(true),
      sourceOfRawMaterial:
        (firmType.includes('Addition of Fertilizers') && category === Category.MANUFACTURING) ||
          firmType.includes('Addition of Fertilizers (Products)')
          ? fileValidation()
          : fileValidation(true),
      listOfProducts: firmType.includes('Addition of Fertilizers (Products)')
        ? fileValidation()
        : fileValidation(true),
      listOfLabEquipment: firmType.includes('Addition of Fertilizers (Products)')
        ? fileValidation()
        : fileValidation(true),
      copyOfSSI: firmType.includes('Addition of Fertilizers (Products)')
        ? fileValidation()
        : fileValidation(true),
      formF:
        (firmType.includes('Addition of Fertilizers Based on Forms') || (category !== Category.MANUFACTURING && firmType.includes('Addition of Fertilizers'))) &&
          selectedFertilizerType.includes(FertilizerA2Type.ADDITION_BASED_ON_FORM_F)
          ? fileValidation()
          : fileValidation(true),
      formOLicenseCopy:
        (firmType.includes('Addition of Fertilizers Based on Forms') || (category !== Category.MANUFACTURING && firmType.includes('Addition of Fertilizers'))) &&
          selectedFertilizerType.includes(FertilizerA2Type.WITHIN_AP_FORM_O)
          ? fileValidation()
          : fileValidation(true),
      formOFirmOfAp:
        (firmType.includes('Addition of Fertilizers Based on Forms') || (category !== Category.MANUFACTURING && firmType.includes('Addition of Fertilizers'))) &&
          selectedFertilizerType.includes(FertilizerA2Type.WITHIN_AP_FORM_O)
          ? fileValidation()
          : fileValidation(true),
      copyOfFirmOfFormA2:
        (firmType.includes('Addition of Fertilizers Based on Forms') || (category !== Category.MANUFACTURING && firmType.includes('Addition of Fertilizers'))) &&
          selectedFertilizerType.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2)
          ? fileValidation()
          : fileValidation(true),
      formOFirmOfOtherAp:
        (firmType.includes('Addition of Fertilizers Based on Forms') || (category !== Category.MANUFACTURING && firmType.includes('Addition of Fertilizers'))) &&
          selectedFertilizerType.includes(FertilizerA2Type.OUTSIDE_AP_FORM_A2)
          ? fileValidation()
          : fileValidation(true),
      deletionOfGodown: firmType.includes('Deletion of Storage Unit') && formDataStorage > 1 ? fileValidation() : fileValidation(true),
      intimationLetterToAllDAO: isWaterSoluble ? fileValidation() : fileValidation(true),
      intimationLetterToSecretary: isWaterSoluble ? fileValidation() : fileValidation(true),
      intimationLetterToDirector: isWaterSoluble ? fileValidation() : fileValidation(true),
      intimationLetterToSecretaryIntegratedNutrient: isWaterSoluble
        ? fileValidation()
        : fileValidation(true),
      intimationLetterToDepartmentOfFertilizers: isWaterSoluble
        ? fileValidation()
        : fileValidation(true),
      intimationLetterToCentralfertilizerQualityControl: isWaterSoluble
        ? fileValidation()
        : fileValidation(true),
      advertisementInTwoLocal: isWaterSoluble ? fileValidation() : fileValidation(true),
      // formA1Signed: firmType.includes('Addition of Fertilizers (Products)') ? fileValidation() : fileValidation(true),
      additionalDocs: fileValidation(true),
    }),
  });
