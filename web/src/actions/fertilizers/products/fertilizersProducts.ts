'use server';

import { setSessionVariablesForSystem } from '@/actions/utils/rls/setSessionVariables';
import { Department, FertilizersGrades, FertilizersSubcategories } from '@prisma/client';
import { prisma } from '../../../../lib/prisma';
import { sub } from 'date-fns';
import {
    AllFertilizersCategories,
    AllFertilizersSubcategory,
    FertilizersGrade,
    FertilizersGradeType,
    FertilizersSubcategory,
} from '@/sharedinterfaces/fertilizers/products/fertilizersProducts.interface';
import { FertilizersGradeType as PrismaFertilizersGrade } from '@prisma/client';
import { SubCategory, Type } from '@/sharedutilities/enum/type';
import { AmendmentType } from '@/sharedinterfaces/seeds/seedsTypes';
import { FertilizersManufacturingLicenseAmendments } from '@/sharedinterfaces/fertilizers/amendment/manufacturing/fertilizersLicenseAmendments';
import { FertilizersManufacturingFLicenseFormData, ProductDetails } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { A2ProductDetails, FertilizersManufacturingA2LicenseFormData, FormFDetails, ImportCategory, ImportedProducts } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { FertilizerManufacturingFLicenseRenewalApplication } from '@/sharedinterfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';
import { ManufacturingA2LicenseRenewalApplication } from '@/sharedinterfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';
import { LicenseData } from '@/actions/pdf-forms/fertilisers/license/A2-License';
import { Application } from '@/sharedinterfaces/application/Application.interface';
import { FertilizersFormOAndA2 } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizersFormInterfaces.interface';
import { FertilizersWholesaleRenewalApplication } from '@/sharedinterfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface';
import { FertilizersRetailRenewalApplication } from '@/sharedinterfaces/fertilizers/renewal/fertilizersRetailRenewal.interface';

export const createFertilizersCategory = async (data: { section: Department; name: string }) => {
    await setSessionVariablesForSystem();
    return await prisma.fertilizersCategories.create({
        data: {
            section: data.section,
            name: data.name,
        },
    });
};

export const findFertilizersCategoryById = async (id: string) => {
    await setSessionVariablesForSystem();
    return await prisma.fertilizersCategories.findUnique({
        where: { id, isDeleted: false },
        include: { FertilizersSubcategories: true },
    });
};

export const findAllFertilizersCategories = async (excludeImported = false) => {
    await setSessionVariablesForSystem();

    const categories = await prisma.fertilizersCategories.findMany({
        where: excludeImported
            ? { name: { not: 'ImportedProducts' }, isDeleted: false }
            : { isDeleted: false },
        include: {
            FertilizersSubcategories: {
                where: { isDeleted: false },
            },
        },
    });

    if (!categories) {
        return [];
    }

    let result: { id: string; name: string; subcategories: any[] }[] = [];

    for (const cat of categories) {
        result.push({
            id: cat.id,
            name: cat.name,
            subcategories: await mapFertilizersSubCategory(cat.FertilizersSubcategories),
        });
    }

    console.log(result, 'resultresultresult');
    return result;
};


export const updateFertilizersCategory = async (id: string, data: Partial<{ section: Department; name: string }>) => {
    await setSessionVariablesForSystem();
    return await prisma.fertilizersCategories.update({
        where: { id },
        data,
    });
};

export const deleteFertilizersCategory = async (id: string) => {
    await setSessionVariablesForSystem();
    return await prisma.fertilizersCategories.delete({
        where: { id },
    });
};

export const createFertilizersSubcategory = async (data: { categoryId: string; name: string }) => {
    await setSessionVariablesForSystem();
    return await prisma.fertilizersSubcategories.create({
        data: {
            categoryId: data.categoryId,
            name: data.name,
        },
    });
};

export const findFertilizersSubcategoryById = async (id: string) => {
    await setSessionVariablesForSystem();
    return await prisma.fertilizersSubcategories.findUnique({
        where: { id, isDeleted: false },
        include: { grades: true, category: true },
    });
};

// export const findAllFertilizersSubcategories = async () => {
//     await setSessionVariablesForSystem();
//     const subcategories = await prisma.fertilizersSubcategories.findMany({
//         where: { isDeleted: false },
//         include: { grades: true, category: true },
//     });
//     if (!subcategories) return [];
//     let res: FertilizersSubcategory[] = [];
//     for (const f of subcategories) {
//         const displayName = f.stateName ?? f.name;
//         res.push({
//             id: f.id,
//             name: displayName,
//             categoryId: f.categoryId,
//             grades: await mapFertilizersGrades(f.grades),
//         });
//     }
//     return res;
// };

export const findAllFertilizersSubcategories = async () => {
    await setSessionVariablesForSystem();

    const subcategories = await prisma.fertilizersSubcategories.findMany({
        where: { isDeleted: false },
        include: {
            grades: {
                where: { isDeleted: false }, // ← ONLY non-deleted grades
            },
            category: true,
        },
    });

    if (!subcategories) return [];

    let res: FertilizersSubcategory[] = [];

    for (const f of subcategories) {
        const displayName = f.stateName ?? f.name;

        res.push({
            id: f.id,
            name: displayName,
            categoryId: f.categoryId,
            grades: await mapFertilizersGrades(f.grades),
        });
    }

    return res;
};

export const findAllOtherSubcategories = async () => {
    await setSessionVariablesForSystem();
    const subcategories = await prisma.fertilizersSubcategories.findMany({
        where: { isDeleted: false },
        include: { grades: true, category: true },
    });
    if (!subcategories) return [];
    let res: FertilizersSubcategory[] = [];
    for (const f of subcategories) {
        const displayName = f.stateName;
        if (displayName && displayName !== '') {
            res.push({
                id: f.id,
                name: displayName,
                categoryId: f.categoryId,
                grades: await mapFertilizersGrades(f.grades),
            });
        }
    }
    return res;
};

// Helper function to fetch and map subcategories
async function fetchAndMapSubcategories(categoryNames: Set<string>, gradeIds: Set<string>): Promise<FertilizersSubcategory[]> {
    const subcategories = await prisma.fertilizersSubcategories.findMany({
        where: {
            OR: [
                { name: { in: Array.from(categoryNames) } },
                { stateName: { in: Array.from(categoryNames) } },
            ],
        },
        include: {
            grades: {
                where: {
                    id: { in: Array.from(gradeIds) },
                },
            },
        },
    });

    const res: FertilizersSubcategory[] = [];
    for (const subcategory of subcategories) {
        const displayName = subcategory.stateName ?? subcategory.name;
        res.push({
            id: subcategory.id,
            name: displayName,
            categoryId: subcategory.categoryId,
            grades: await mapFertilizersGrades(subcategory.grades),
        });
    }
    if (!res || res.length === 0) {
        throw new Error('No Products found. Please contact Admin');
    }
    return res;
}

export const findSubcatogoriesAndGradesbyApplicationId = async (applicationId: string): Promise<FertilizersSubcategory[]> => {
    try {
        await setSessionVariablesForSystem();

        const application = await prisma.application.findUnique({
            where: { id: applicationId },
            include: { applicationForm: true },
        });
        if (!application) return [];

        const { type, subCategory } = application.applicationForm;

        if (type === Type.AMMENDMENT) {
            const data: FertilizersManufacturingLicenseAmendments = JSON.parse(JSON.stringify(application.amendmentData));

            if (subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
                let products = [
                    ...(data?.additionOfFertilizers.productWithInAPStore || []),
                    ...(data.additionOfFertilizers.productWithOtherThanAP || []),
                ];
                let firmTypes = data.firmType
                if (firmTypes && firmTypes.length > 0) {
                    if (firmTypes.includes('Change in Address of Manufacturing Details') || firmTypes.includes('Addition of Storage Unit')) {
                        let formData: FertilizersManufacturingFLicenseFormData = JSON.parse(JSON.stringify(application.formData))
                        products = [
                            ...(formData?.productWithInAPStore || []),
                            ...(formData?.productWithOtherThanAP || []),
                        ];
                    }
                }
                const categoryNames = new Set(products.map((p: ProductDetails) => p.category));
                const gradeIds = new Set(products.map((p: ProductDetails) => p.gradeAndComposition).flat());
                return await fetchAndMapSubcategories(categoryNames, gradeIds);
            } else {

                // Initialize A2Products with correct type
                let A2Products: A2ProductDetails[] = [...(data?.additionOfA2Products?.productDetails || [])];

                const formFDetails = data?.additionOfFertilizersBasedOnForms?.formFDetails || [];
                const productDetails = formFDetails.flatMap((p: FormFDetails) => p.productDetails);
                const importProductDetails = data.additionOfFertilizersBasedOnForms?.importedProducts || [];
                const importCategoryDetails = importProductDetails.flatMap((p: ImportedProducts) => p.importCategory.chooseFertilizerCategory);

                let firmTypes = data.firmType;

                // Update A2Products based on firmTypes
                if (firmTypes && firmTypes.length > 0) {
                    if (
                        firmTypes.includes('Change in Address of Manufacturing Details') ||
                        firmTypes.includes('Addition of Storage Unit') ||
                        firmTypes.includes('Addition of Fertilizers Based on Forms')
                    ) {
                        let formData: FertilizersManufacturingA2LicenseFormData = JSON.parse(JSON.stringify(application.formData));
                        let importedProducts = formData.importedProducts ?? [];
                        let formFDetails = formData.formFDetails ?? [];

                        // Initialize new A2Products array
                        const newA2Products: A2ProductDetails[] = [];

                        // Transform importedProducts
                        for (const f of importedProducts) {
                            if (f.importCategory) {
                                newA2Products.push({
                                    nameOfProduct: f.importCategory.chooseFertilizerCategory,
                                    chooseGrades: f.importCategory.gradeTypes || [],
                                });
                            }
                        }

                        // Transform formFDetails.productDetails
                        for (const f of formFDetails) {
                            for (const p of f.productDetails) {
                                newA2Products.push({
                                    nameOfProduct: p.category,
                                    chooseGrades: p.gradeAndComposition,
                                });
                            }
                        }

                        // Transform formData.productDetails
                        if (formData.productDetails) {
                            for (const p of formData.productDetails) {
                                newA2Products.push({
                                    nameOfProduct: p.nameOfProduct,
                                    chooseGrades: p.chooseGrades,
                                });
                            }
                        }

                        // Combine with existing A2Products
                        A2Products = [...newA2Products, ...A2Products];
                    }
                }

                // Collect unique category names
                const categoryNames = new Set<string>([
                    ...A2Products.map((p: A2ProductDetails) => p.nameOfProduct),
                    ...productDetails.map((p: ProductDetails) => p.category),
                    ...importCategoryDetails,
                ]);

                // Collect unique grade IDs
                const gradeIds = new Set<string>(A2Products.flatMap((p: A2ProductDetails) => p.chooseGrades));
                return await fetchAndMapSubcategories(categoryNames, gradeIds);
            }
        } else if (type === Type.RENEWAL) {
            if (subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
                const renewalData: FertilizerManufacturingFLicenseRenewalApplication = JSON.parse(JSON.stringify(application.renewalData));
                const renewalFormData = renewalData?.renewalFormData.praposedData;
                const products = [
                    ...(renewalFormData?.productWithInAPStore || []),
                    ...(renewalFormData?.productWithOtherThanAP || []),
                ];
                const categoryNames = new Set(products.map((p: ProductDetails) => p.category));
                const gradeIds = new Set(products.map((p: ProductDetails) => p.gradeAndComposition).flat());
                return await fetchAndMapSubcategories(categoryNames, gradeIds);
            } else {
                const renewalData: ManufacturingA2LicenseRenewalApplication | FertilizersRetailRenewalApplication | FertilizersWholesaleRenewalApplication = JSON.parse(JSON.stringify(application.renewalData));
                const renewalFormData = renewalData?.renewalFormData.praposedData;
                const importProductDetails = renewalFormData?.importedProducts || [];
                const importCategoryDetails = importProductDetails.map((p: ImportedProducts) => p.importCategory.chooseFertilizerCategory).flat();
                const importGrades = importProductDetails.map((p: ImportedProducts) => p.importCategory.gradeTypes).flat();

                const A2Products = renewalFormData?.productDetails || [];

                const categoryNames = new Set([
                    ...importCategoryDetails,
                    ...A2Products.map(p => p.category),
                ]);
                const gradeIds = new Set([
                    ...A2Products.map(p => p.gradeAndComposition).flat(),
                    ...importGrades,
                ]);

                return await fetchAndMapSubcategories(categoryNames, gradeIds);
            }
        } else {
            throw new Error('Invalid type');
        }
    } catch (error) {
        console.error('Error fetching subcategories:', error);
        return [];
    }
};

export const mapFertilizersGrades = async (grades: FertilizersGrades[]): Promise<FertilizersGrade[]> => {
    if (!grades) return [];
    let res: FertilizersGrade[] = [];
    for (const f of grades) {
        res.push({
            id: f.id,
            name: f.name,
            type: f.type as FertilizersGradeType,
            subcategoryId: f.subCategoryId,
        });
    }
    return res;
};

export const getSubCategoriesByCategoryId = async (id: string) => {
    await setSessionVariablesForSystem();
    try {
        const subcategories = await prisma.fertilizersSubcategories.findMany({
            where: { categoryId: id, isDeleted: false },
            include: { grades: true, category: true },
        });

        return mapFertilizersSubCategory(subcategories);
    } catch (error) {
        console.error('Error fetching subcategories:', error);
        throw new Error('Failed to fetch fertilizer subcategories');
    }
};
export const getSubCategoriesByCategoryIdForMasterAdmin = async (id: string): Promise<FertilizersSubcategory[]> => {
    await setSessionVariablesForSystem();
    try {
        const subcategories = await prisma.fertilizersSubcategories.findMany({
            where: { categoryId: id, isDeleted: false },
            include: { grades: true, category: true },
        });

        return mapFertilizersSubCategoryWithStates(subcategories);
    } catch (error) {
        console.error('Error fetching subcategories:', error);
        throw new Error('Failed to fetch fertilizer subcategories');
    }
};

export const mapFertilizersSubCategory = async (subcategories: FertilizersSubcategories[]) => {
    if (!subcategories || !subcategories.length) return [];
    const uniqueNames = new Set<string>();
    const result: FertilizersSubcategory[] = [];

    for (const s of subcategories) {
        if (!uniqueNames.has(s.name)) {
            uniqueNames.add(s.name);
            result.push({
                id: s.id,
                name: s.name,
                categoryId: s.categoryId,
                grades: [],
            });
        }
    }

    return result;
};
export const mapFertilizersSubCategoryWithStates = async (subcategories: FertilizersSubcategories[]) => {
    if (!subcategories || !subcategories.length) return [];
    const result: FertilizersSubcategory[] = [];

    for (const s of subcategories) {
        const displayName = s.stateName ?? s.name;
        result.push({
            id: s.id,
            name: displayName,
            categoryId: s.categoryId,
            grades: [],
        });
    }

    return result;
};

export const getGradesBySubCategoryId = async (id: string) => {
    await setSessionVariablesForSystem();
    try {
        const fertilizersGrades = await prisma.fertilizersGrades.findMany({
            where: { subCategoryId: id, isDeleted: false },
        });
        console.log('fertilizersGrades', fertilizersGrades);
        return fertilizersGrades.map((s) => ({
            key: s.id,
            label: s.name,
            type: s.type,
        }));
    } catch (error) {
        console.error('Error fetching subcategories:', error);
        throw new Error('Failed to fetch fertilizer subcategories');
    }
};

export const updateFertilizersSubcategory = async (id: string, data: Partial<{ categoryId: string; name: string }>) => {
    await setSessionVariablesForSystem();
    return await prisma.fertilizersSubcategories.update({
        where: { id },
        data,
    });
};

export const deleteFertilizersSubcategory = async (id: string) => {
    await setSessionVariablesForSystem();
    let res = await prisma.fertilizersSubcategories.findUnique({ where: { id } });
    console.log('application of sub category', JSON.stringify(res, null, 2));

    if (res) {
        let applications: any[] = await findApplicationsBySubcategoryNameExplicit(res.name);
        console.log('application number in of sub category', applications?.length);

        console.log('application of sub category', JSON.stringify(applications, null, 2));
        if (applications.length > 0) {
            let updatedApplicationsList = []
            for (let application of applications) {

                let response = await removeCategoryInFormData(application.form_data, res.name);
                console.log('response of removeCategoryInFormData', JSON.stringify(response, null, 2));
                if (response) {
                    application.form_data = JSON.parse(JSON.stringify(response));
                    updatedApplicationsList.push(application)
                }

            }
            if (updatedApplicationsList.length > 0) {
                try {
                    await prisma.$transaction(
                        updatedApplicationsList.map((application) =>
                            prisma.application.update({
                                where: { id: application.id },
                                data: { formData: application.form_data },
                            }),
                        ),
                    )

                } catch (e) {
                    console.log(e)
                    console.log('error in updating applications')
                }
            }
        }
        let licenses = await findLicensesBySubcategoryNameExplicit(res.name);
        console.log('licenses number in of sub category', licenses?.length);

        // console.log('licenses of sub category', JSON.stringify(licenses, null, 2));
        if (licenses.length > 0) {
            let updatedLicensesList = []
            for (let license of licenses) {
                let response = await removeCategoryInFormData(license.license_data, res.name);
                console.log('response from removeCategoryInFormData', JSON.stringify(response, null, 2));
                if (response) {
                    // console.log('response from removeCategoryInFormData', JSON.stringify(response, null, 2));
                    license.license_data = JSON.parse(JSON.stringify(response));
                    updatedLicensesList.push(license)
                }
            }
            if (updatedLicensesList) {
                try {
                    await prisma.$transaction(
                        updatedLicensesList.map((license) =>
                            prisma.license.update({
                                where: { id: license.id },
                                data: { licenseData: license.license_data },
                            }),
                        ),
                    )

                } catch (e) {
                    console.log(e)
                }
            }
        }
        let legacyLicenses = await findLegacyDataBySubcategoryNameExplicit(res.name);
        console.log('legacyLicenses number in of sub category', legacyLicenses?.length);

        //  console.log('licenses of sub category', JSON.stringify(legacyLicenses, null, 2));
        if (legacyLicenses.length > 0) {
            let updatedLegacyLicensesList = []
            for (let license of legacyLicenses) {
                let response = await removeCategoryInFormData(license.license_data, res.name);
                console.log('response from removeCategoryInFormData', JSON.stringify(response, null, 2));
                if (response) {
                    console.log('response from removeCategoryInFormData', JSON.stringify(response, null, 2));
                    license.license_data = JSON.parse(JSON.stringify(response));
                    updatedLegacyLicensesList.push(license)
                }
            }
            if (updatedLegacyLicensesList) {
                try {
                    await prisma.$transaction(
                        updatedLegacyLicensesList.map((license) =>
                            prisma.legacyData.update({
                                where: { id: license.id },
                                data: { licenseData: license.license_data },
                            }),
                        ),
                    )

                } catch (e) {
                    console.log(e)
                }
            }
        }

        let otherStateLicense = await findImportedLicensesBySubcategoryNameExplicit(res.name);
        console.log('otherStateLicense number in of sub category', otherStateLicense?.length);
        console.log('otherStateLicense number in of sub category', JSON.stringify(otherStateLicense, null, 2));
        if (otherStateLicense.length > 0) {
            let updatedOtherStateLicenseList = []
            for (let license of otherStateLicense) {
                let response = await removeCategoryInImportedLicenses(license.license_data, res.name);
                console.log('response from removeCategoryInImportedLicenses', JSON.stringify(response, null, 2));
                if (response) {
                    // console.log('response from removeCategoryInImportedLicenses', JSON.stringify(response, null, 2));
                    license.license_data = JSON.parse(JSON.stringify(response));
                    updatedOtherStateLicenseList.push(license)
                }
            }
            if (updatedOtherStateLicenseList) {
                try {
                    await prisma.$transaction(
                        updatedOtherStateLicenseList.map((license) =>
                            prisma.importedLicenses.update({
                                where: { id: license.id },
                                data: { licenseData: license.license_data },
                            }),
                        ),
                    )

                } catch (e) {
                    console.log(e)
                }
            }

        }
    }
    return await prisma.fertilizersSubcategories.update({
        where: { id },
        data: { isDeleted: true },
    });
};

function escapeForJsonPathRegex(s: string) {
    return s
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&') // escape regex characters
        .replace(/\\/g, '\\\\')                // escape backslashes
        .replace(/"/g, '\\"');                 // escape quotes
}

/**
 * Find applications that have a subcategory name (exact, case-insensitive)
 * in a few explicit JSON paths. Uses jsonb_path_exists with JSONPath cast.
 */
export const findApplicationsBySubcategoryNameExplicit = async (name: string) => {
    const e = escapeForJsonPathRegex(name);

    // Use like_regex "<pattern>" flag "i" (Postgres JSONPath syntax)
    const p1 = `$.productDetails[*] ? (@.nameOfProduct like_regex "^${e}$" flag "i")`;
    const p2 = `$.importedProducts[*].importCategory ? (@.chooseFertilizerCategory like_regex "^${e}$" flag "i")`;
    const p3 = `$.productWithInAPStore[*] ? (@.category like_regex "^${e}$" flag "i")`;
    const p4 = `$.productWithOtherThanAP[*] ? (@.category like_regex "^${e}$" flag "i")`;

    // IMPORTANT: cast each parameter to jsonpath so Postgres uses the right overload
    // Prisma will parameterize ${p1} etc; adding ::jsonpath performs the cast safely.
    const apps = await prisma.$queryRaw`
    SELECT a.*
    FROM "application" a
    JOIN "application_form" af ON af.id = a.application_form_id
    WHERE (
      jsonb_path_exists(a.form_data, ${p1}::jsonpath) OR
      jsonb_path_exists(a.form_data, ${p2}::jsonpath) OR
      jsonb_path_exists(a.form_data, ${p3}::jsonpath) OR
      jsonb_path_exists(a.form_data, ${p4}::jsonpath)
    )
    AND a."is_deleted" = false
    AND a.status IN ('IN_PROGRESS', 'SUBMITTED')
    AND af.department = 'FERTILIZERS'
  `;

    return apps as Application[];
};

export const findLicensesBySubcategoryNameExplicit = async (name: string) => {
    const e = escapeForJsonPathRegex(name);
    // Case-insensitive JSONPath regex checks for EXACT match
    const p1 = `$.productDetails[*] ? (@.nameOfProduct like_regex "(?i)^${e}$")`;
    const p2 = `$.importedProducts[*].importCategory ? (@.chooseFertilizerCategory like_regex "(?i)^${e}$")`;
    const p3 = `$.productWithInAPStore[*] ? (@.category like_regex "(?i)^${e}$")`;
    const p4 = `$.productWithOtherThanAP[*] ? (@.category like_regex "(?i)^${e}$")`;
    const apps = await prisma.$queryRaw`
    SELECT *
    FROM "license"
    WHERE (
      jsonb_path_exists(license_data, ${p1}::jsonpath) OR
      jsonb_path_exists(license_data, ${p2}::jsonpath) OR
      jsonb_path_exists(license_data, ${p3}::jsonpath) OR
      jsonb_path_exists(license_data, ${p4}::jsonpath)
    )
    AND "is_deleted" = false
    AND status = 'APPROVED'
  `;
    return apps as any[];
};

export const findLegacyDataBySubcategoryNameExplicit = async (name: string) => {
    const e = escapeForJsonPathRegex(name);
    // Case-insensitive JSONPath regex checks for EXACT match
    const p1 = `$.productDetails[*] ? (@.nameOfProduct like_regex "(?i)^${e}$")`;
    const p2 = `$.importedProducts[*].importCategory ? (@.chooseFertilizerCategory like_regex "(?i)^${e}$")`;
    const p3 = `$.productWithInAPStore[*] ? (@.category like_regex "(?i)^${e}$")`;
    const p4 = `$.productWithOtherThanAP[*] ? (@.category like_regex "(?i)^${e}$")`;
    const legacyData = await prisma.$queryRaw`
    SELECT *
    FROM "legacy_data"
    WHERE (
      jsonb_path_exists(license_data, ${p1}::jsonpath) OR
      jsonb_path_exists(license_data, ${p2}::jsonpath) OR
      jsonb_path_exists(license_data, ${p3}::jsonpath) OR
      jsonb_path_exists(license_data, ${p4}::jsonpath)
    )
    AND "is_deleted" = false
    AND department = 'FERTILIZERS'
  `;
    return legacyData as any[];
};

export const findImportedLicensesBySubcategoryNameExplicit = async (name: string) => {
    const e = escapeForJsonPathRegex(name);
    // Case-insensitive JSONPath regex checks for EXACT match
    const p1 = `$.importedProducts[*] ? (@.chooseFertilizerCategory like_regex "(?i)^${e}$")`;
    const p2 = `$.ownProducts[*] ? (@.nameOfProduct like_regex "(?i)^${e}$")`;
    const licenses = await prisma.$queryRaw`
    SELECT *
    FROM "imported_licenses"
    WHERE (
      jsonb_path_exists(license_data, ${p1}::jsonpath) OR
      jsonb_path_exists(license_data, ${p2}::jsonpath)
    )
    AND "is_deleted" = false
    AND department = 'FERTILIZERS'
  `;
    return licenses as any[];
};
export async function removeCategoryInFormData(formData: LicenseData, category: string) {
    if (!formData) return formData;
    let updatedFormData = JSON.parse(JSON.stringify(formData));
    //   const { productWithInAPStore, productWithOtherThanAP } = formData;
    if ('productWithInAPStore' in formData) {
        let productWithInAPStore = formData.productWithInAPStore
        const updatedProductWithInAPStore = productWithInAPStore?.filter((product) => product?.category?.toLocaleLowerCase() !== category.toLocaleLowerCase());
        updatedFormData = { ...updatedFormData, productWithInAPStore: updatedProductWithInAPStore };
    }
    if ('productWithOtherThanAP' in formData) {
        let productWithOtherThanAP = formData.productWithOtherThanAP
        const updatedProductWithOtherThanAP = productWithOtherThanAP?.filter((product) => product.category?.toLocaleLowerCase() !== category?.toLocaleLowerCase());
        updatedFormData = { ...updatedFormData, productWithOtherThanAP: updatedProductWithOtherThanAP };
    }
    if ('importedProducts' in formData) {
        let importedProducts: any = JSON.parse(JSON.stringify(formData.importedProducts))
        let updatedImportedProducts = importedProducts?.filter((product: any) => product.importCategory.chooseFertilizerCategory?.toLocaleLowerCase() !== category?.toLocaleLowerCase());
        updatedFormData = { ...updatedFormData, importedProducts: updatedImportedProducts };
    }
    if ('productDetails' in formData) {
        let productDetails = formData.productDetails
        let updatedProductDetails = productDetails?.filter((product: any) => product.nameOfProduct?.toLocaleLowerCase() !== category?.toLocaleLowerCase());
        updatedFormData = { ...updatedFormData, productDetails: updatedProductDetails };
    }
    return updatedFormData
}

export async function removeCategoryInImportedLicenses(formData: FertilizersFormOAndA2, category: string) {
    if (!formData) return formData;
    let updatedFormData = JSON.parse(JSON.stringify(formData));
    if ('importedProducts' in formData) {
        let importedProducts: ImportCategory[] = JSON.parse(JSON.stringify(formData.importedProducts))
        let updatedImportedProducts = importedProducts?.filter((product: ImportCategory) => product.chooseFertilizerCategory?.toLocaleLowerCase() !== category?.toLocaleLowerCase());
        updatedFormData = { ...updatedFormData, importedProducts: updatedImportedProducts };
    }
    if ('ownProducts' in formData) {
        let ownProducts: A2ProductDetails[] = JSON.parse(JSON.stringify(formData.ownProducts))
        let updatedProductDetails = ownProducts?.filter((product: A2ProductDetails) => product.nameOfProduct?.toLocaleLowerCase() !== category?.toLocaleLowerCase());
        updatedFormData = { ...updatedFormData, productDetails: updatedProductDetails };
    }
    return updatedFormData
}
// export const createFertilizersGrade = async (data: { subcategoryId: string; name: string; type: PrismaFertilizersGrade }) => {
//     await setSessionVariablesForSystem();
//     return await prisma.fertilizersGrades.create({
//         data: {
//             subCategoryId: data.subcategoryId,
//             name: data.name,
//             type: data.type,
//         },
//     });
// };

export const createFertilizersGrade = async (data: {
    subcategoryId: string;
    name: string;
    type: PrismaFertilizersGrade;
}) => {
    await setSessionVariablesForSystem();

    // 1️⃣ Find all grades with same name + subcategory
    const existingGrades = await prisma.fertilizersGrades.findMany({
        where: {
            subCategoryId: data.subcategoryId,
            name: data.name,
        },
    });

    // 2️⃣ If ANY active grade exists, block creation
    const activeExists = existingGrades.some(g => !g.isDeleted);

    if (activeExists) {
        throw new Error("Grade name already exists for this subcategory.");
    }

    // 3️⃣ Deleted ones exist? → still allow creating a new one.
    return await prisma.fertilizersGrades.create({
        data: {
            subCategoryId: data.subcategoryId,
            name: data.name,
            type: data.type,
        },
    });
};


export const findFertilizersGradeById = async (id: string) => {
    await setSessionVariablesForSystem();
    return await prisma.fertilizersGrades.findUnique({
        where: { id, isDeleted: false },
        include: { subCategory: true },
    });
};

export const findAllFertilizersGrades = async (fetchDeleted?: boolean) => {
    await setSessionVariablesForSystem();
    return await prisma.fertilizersGrades.findMany({
        where: fetchDeleted ? undefined : { isDeleted: false },
        include: { subCategory: true },
    });
};

export const updateFertilizersGrade = async (
    id: string,
    data: Partial<{ subcategoryId: string; name: string; type: PrismaFertilizersGrade }>
) => {
    await setSessionVariablesForSystem();
    return await prisma.fertilizersGrades.update({
        where: { id },
        data,
    });
};

// export const deleteFertilizersGrade = async (id: string) => {
//     await setSessionVariablesForSystem();
//     return await prisma.fertilizersGrades.update({
//         where: { id },
//         data: { isDeleted: true },
//     });
// };

export const deleteFertilizersGrade = async (id: string) => {
    await setSessionVariablesForSystem();

    const grade = await prisma.fertilizersGrades.findUnique({
        where: { id }
    });

    if (!grade) throw new Error("Grade not found");

    // Append timestamp or unique suffix
    const newName = `${grade.name}_deleted_${Date.now()}`;

    return await prisma.fertilizersGrades.update({
        where: { id },
        data: {
            isDeleted: true,
            name: newName,   // <-- prevents unique constraint collisions
        },
    });
};

export const getCategoryHierarchyWithCounts = async () => {
    await setSessionVariablesForSystem();

    try {
        const categories = await prisma.fertilizersCategories.findMany({
            where: { isDeleted: false },
            include: {
                FertilizersSubcategories: {
                    where: { isDeleted: false },
                    include: {
                        grades: {
                            where: { isDeleted: false },
                        },
                    },
                },
            },
        });

        if (!categories) return [];

        return categories.map((cat) => {
            // use your mapper here
            const mappedSubs = cat.FertilizersSubcategories.map((sub) => {
                const displayName = sub.stateName ?? sub.name;

                const grades = sub.grades.map((g) => ({
                    id: g.id,
                    name: g.name,
                    type: g.type,
                }));

                return {
                    id: sub.id,
                    name: displayName,
                    categoryId: sub.categoryId,
                    grades,
                    gradeCount: grades.length,
                };
            });

            return {
                id: cat.id,
                name: cat.name,
                subcategories: mappedSubs,
                subcategoryCount: mappedSubs.length,
                totalGradesCount: mappedSubs.reduce((acc, s) => acc + s.gradeCount, 0),
            };
        });
    } catch (error) {
        console.error('Error fetching category hierarchy with counts:', error);
        throw new Error('Failed to fetch category hierarchy with counts');
    }
};
