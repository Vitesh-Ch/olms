'use client';
import { Card, CardHeader, CardFooter, CardContent } from '@/components/ui/card';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { DropdownMenuSearch } from '@/components/ui/dropdownmenu-search';
import { useForm, FormProvider } from 'react-hook-form';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { createApplication } from '@/actions/application/application';
import { Department } from '@/sharedutilities/enum/department';
import { Level } from '@/sharedutilities/enum/level';
import { Category } from '@/sharedutilities/enum/category';
import { SubCategory, Type } from '@/sharedutilities/enum/type';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { ManufacturingA2License } from '@/sharedutilities/enum/fertilizers';
import { findAllFertilizersCategories } from '@/actions/fertilizers/products/fertilizersProducts';
import { AllFertilizersCategories, FertilizersSubcategory } from '@/sharedinterfaces/fertilizers/products/fertilizersProducts.interface'
import { getFertilizersDraftLicenses } from '@/actions/license/license';
import { ApplicationFormSearchParams } from '@/sharedinterfaces/additionalInterfaces/ApplicationFormSearchParams.interface';
import { Text } from '@/components/ui/typography';
import {deleteApplicationByID} from "@/actions/application/application";

interface CustomDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

interface FormData {
    typeOfTheApplicant: string;
    manufacturingOption?: string;
    pco?: string;
}

interface FertilizerCategory {
    id: string;
    name: string;
    section: string;
    FertilizersSubcategories: { id: string; name: string; categoryId: string }[];
}

// Define type for FertilizersSubcategories to match backend expectation
interface FertilizerSubcategory {
    id: string;
    name: string;
    categoryId: string;
}

// Mapping function for user-friendly labels
const formatLabel = (name: string): string => {
    const labelMap: Record<string, string> = {
        NPK_GRANULATED_MIXTURE: 'NPK Granulated Mixture Fertilizer',
        AP_MICRO_NUTRIENTS: 'AP Mixtures of Micronutrients',
        OTHER_STATE_FORMULATIONS: 'Other State Mixtures of Micronutrients',
    };
    return labelMap[name] || name.replace(/_/g, ' ');
};

const FertilizerLicenseTypeSelector: React.FC<CustomDialogProps> = ({ isOpen, onClose }) => {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const methods = useForm<FormData>({
        defaultValues: {
            typeOfTheApplicant: '',
            manufacturingOption: '',
            pco: '',
        },
    });
    const router = useRouter();
    const { handleSubmit, setValue, watch, reset } = methods;
    const [loading, setLoading] = useState(false);
    const [draft, setDraft] = useState(false);
    const [draftData, setDraftData] = useState<ApplicationFormSearchParams[]>([]);
    const [dropdownError, setDropdownError] = useState('');
    const [radioError, setRadioError] = useState('');
    const [fertilizerCategories, setFertilizerCategories] = useState<AllFertilizersCategories[]>([]);
    const [currentFertilizerItems, setCurrentFertilizerItems] = useState<{ key: string; label: string }[]>([]);
    const [selectedCheckboxes, setSelectedCheckboxes] = useState<string[]>([]);
    const handleApiError = useApiErrorHandler();
    const selectedType = watch('typeOfTheApplicant');
    const selectedManufacturingOption = watch('manufacturingOption');

    const roles = [
        { value: 'manufacturing', label: 'Manufacturing' },
        { value: 'wholesaleMarketing', label: 'Wholesale Marketing' },
        { value: 'retailMarketing', label: 'Retail Marketing' },
    ];

    // Fetch fertilizer categories when dialog opens
    useEffect(() => {
        const fetchData = async () => {
            try {
                const result = await findAllFertilizersCategories(true);
                setFertilizerCategories(result);
                console.log('Fetched categories:', result);
            } catch (error) {
                console.error('Error fetching categories:', error);
                handleApiError('Failed to fetch fertilizer categories');
            }
        };

        if (isOpen) {
            fetchData();
        }
    }, [isOpen]);

    // Set subcategories for selected manufacturing option
    useEffect(() => {
        if (selectedManufacturingOption) {
            const selectedCategory = fertilizerCategories.find((cat) => cat.name === selectedManufacturingOption);
            if (selectedCategory) {
                const subcategories = selectedCategory.subcategories.map((sub) => ({
                    key: sub.id, // Using id as key for uniqueness
                    label: formatLabel(sub.name), // Format label for display
                }));
                setCurrentFertilizerItems([
                    { key: 'ALL', label: 'All' },
                    ...subcategories,
                ]);
            } else {
                setCurrentFertilizerItems([]);
            }
        } else {
            setCurrentFertilizerItems([]);
        }
    }, [selectedManufacturingOption, fertilizerCategories]);

    // Reset form and state when dialog opens/closes
    useEffect(() => {
        if (isOpen) {
            reset({ typeOfTheApplicant: '', manufacturingOption: '', pco: '' });
            setDropdownError('');
            setRadioError('');
            setSelectedCheckboxes([]);
            setCurrentFertilizerItems([]);
        }
    }, [isOpen, reset]);

    const manufacturingOptions = fertilizerCategories.map((category) => ({
        value: category.name,
        label: category.name === 'ManufacturingFLicense' ? 'Manufacturing ‘F’ license' : 'Manufacturing ‘A2’ license',
    }));

    const handleCheckboxChange = (key: string) => {
        if (key === 'ALL') {
            const isAllSelected = selectedCheckboxes.includes('ALL');
            setSelectedCheckboxes(isAllSelected ? [] : currentFertilizerItems.map((item) => item.key));
        } else {
            let updatedSelections = selectedCheckboxes.includes(key)
                ? selectedCheckboxes.filter((item) => item !== key)
                : [...selectedCheckboxes.filter((item) => item !== 'ALL'), key];

            const allKeys = currentFertilizerItems.filter((item) => item.key !== 'ALL').map((item) => item.key);
            const isNowAll = allKeys.every((k) => updatedSelections.includes(k));

            if (isNowAll) {
                updatedSelections = ['ALL', ...allKeys];
            } else {
                updatedSelections = updatedSelections.filter((k) => k !== 'ALL');
            }

            setSelectedCheckboxes(updatedSelections);
        }
    };

    const STATUS_MAPPING: { [key: string]: string } = {
        ACCEPTED: 'ACCEPTED',
        PENDING: 'PENDING',
        APPROVED: 'APPROVED',
        REJECTED: 'REJECTED',
        SUBMITTED: 'SUBMITTED',
        IN_PROGRESS: 'IN PROGRESS',
        COMPLETED: 'COMPLETED',
        RETURNED: 'RETURNED',
    };

    const getStatusColor = (status?: string): string => {
        switch (status) {
            case 'APPROVED':
                return '#4CAF50'; // Green - Success/positive
            // case 'PENDING':
            //     return '#FFC107'; // Amber - Waiting/caution
            // case 'ACCEPTED':
            //     return '#0B5F72'; // Blue - Confirmed/positive
            case 'REJECTED':
            case 'RETURNED':
                return '#F44336'; // Red - Negative/error
            case 'SUBMITTED':
                return '#000000'; // Purple - In process
            case 'IN_PROGRESS':
                return '#FFC107'; // Orange - Active/ongoing
            // case 'COMPLETED':
            //     return '#009688'; // Teal - Finished/success
            default:
                return '#000000'; // Black - Default
        }
    };

    let draftParams;

    const handleDelete = async (draft: ApplicationFormSearchParams) => {
        console.log('id', draft);
        setLoading(true);
        try {
            const deleteApp = await deleteApplicationByID(draft?.id || '', accessToken);
            if (deleteApp?.isDeleted) {
                switch (draft.category) {
                    case 'MANUFACTURING':
                        switch (draft.subCategory) {
                            case 'MANUFACTURING_F_LICENSE':
                                draftParams = {
                                    department: draft.department,
                                    category: draft.category,
                                    level: draft.level,
                                    type: Type.NEW,
                                    applicantId: draft.applicantId,
                                    subCategory: draft.subCategory,
                                    fLicenseSubCategories: selectedCheckboxes
                                        .filter((x) => x !== 'ALL')
                                        .map((id) => {
                                            const category = fertilizerCategories
                                                .find((cat) => cat.name === 'ManufacturingFLicense');
                                            const subcategory = category?.subcategories.find((sub) => sub.id === id);
                                            return subcategory ? {
                                                id: subcategory.id,
                                                categoryId: category?.id,
                                                name: subcategory.name,
                                            } : undefined;
                                        })
                                        .filter((subcategory): subcategory is FertilizersSubcategory => subcategory !== undefined),
                                };
                                console.log('Search Params:', draftParams);
                                break;
                            case 'MANUFACTURING_A2_LICENSE':
                                draftParams = {
                                    department: draft.department,
                                    category: draft.category,
                                    level: draft.level,
                                    type: Type.NEW,
                                    applicantId: draft.applicantId,
                                    subCategory: draft.subCategory,
                                    a2LicenseSubCategories: selectedCheckboxes
                                .filter((x) => x !== 'ALL')
                                .map((id) => {
                                    const category = fertilizerCategories
                                        .find((cat) => cat.name === 'ManufacturingA2License')
                                    const subcategory = category?.subcategories.find((sub) => sub.id === id);
                                    return subcategory ? {
                                        id: subcategory.id,
                                        categoryId: category?.id,
                                        name: subcategory.name,
                                    } : undefined;
                                })
                                .filter((subcategory): subcategory is FertilizersSubcategory => subcategory !== undefined),
                                };
                                break;
                            default:
                                setRadioError('Invalid manufacturing option selected.');
                                setLoading(false);
                                return;
                        }
                        break;
                    case 'WHOLESALE':
                        draftParams = {
                            department: draft.department,
                            level:draft.level,
                            category: draft.category,
                            type: draft.type,
                            applicantId:draft.applicantId,
                        };
                        break;
                    case 'RETAIL':
                        draftParams = {
                            department: draft.department,
                            level: draft.level,
                            category: draft.category,
                            type: draft.type,
                            applicantId: draft.applicantId,
                        };
                        break;
                    default:
                        setDropdownError('Invalid license type selected.');
                        setLoading(false);
                        return;
                }
                 
                const newApp = await createApplication(draftParams, accessToken);
                console.log(newApp.formData, "newAPP");
                if ('id' in newApp) {
                    if (draft.category === Category.MANUFACTURING) {
                        if (draft.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
                            router.push(`/applicant/fertilizers/applicant-form/manufacturing/F-License/${newApp.id}`);
                        } else {
                            router.push(`/applicant/fertilizers/applicant-form/manufacturing/A2-License/${newApp.id}`);
                        }
                    } else if (draft.category === Category.WHOLESALE) {
                        router.push(`/applicant/fertilizers/applicant-form/wholesaleMarketing/${newApp.id}`);
                    } else if (draft.category === Category.RETAIL) {
                        router.push(`/applicant/fertilizers/applicant-form/retail-marketing/${newApp.id}`);
                    }
                } else {
                    handleApiError('Failed to create application. Please try again.');
                }
            }
        }catch(error: unknown){
            console.log('error', error);
        }finally{
            setLoading(false);
        }
    };

    const handleContinue = (draft: ApplicationFormSearchParams) => {
        if (!draft) return
        if (draft.category === Category.MANUFACTURING) {
            if (draft.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
                router.push(`/applicant/fertilizers/applicant-form/manufacturing/F-License/${draft.id}`);
            } else {
                router.push(`/applicant/fertilizers/applicant-form/manufacturing/A2-License/${draft.id}`);
            }
        } else if (draft.category === Category.WHOLESALE) {
            router.push(`/applicant/fertilizers/applicant-form/wholesaleMarketing/${draft.id}`);
        } else if (draft.category === Category.RETAIL) {
            router.push(`/applicant/fertilizers/applicant-form/retail-marketing/${draft.id}`);
        }
        console.log('draft', draft);
    };

    const onSubmit = async (data: FormData) => {
        setDropdownError('');
        setRadioError('');
        if (!data.typeOfTheApplicant) {
            setDropdownError('Please select a license type.');
            return;
        }
        if (data.typeOfTheApplicant === 'manufacturing' && selectedCheckboxes.length === 0) {
            setRadioError('Please select at least one manufacturing subcategory.');
            return;
        }

        setLoading(true);
        const applicantId = session?.user.id || '';
        const selectedType = data.typeOfTheApplicant;
        let searchParams;

        switch (selectedType) {
            case 'manufacturing':
                switch (data.manufacturingOption) {
                    case 'ManufacturingFLicense':
                        searchParams = {
                            department: Department.FERTILIZERS,
                            category: Category.MANUFACTURING,
                            level: Level.STATE,
                            type: Type.NEW,
                            applicantId: applicantId,
                            subCategory: SubCategory.MANUFACTURING_F_LICENSE,
                            fLicenseSubCategories: selectedCheckboxes
                                .filter((x) => x !== 'ALL')
                                .map((id) => {
                                    const category = fertilizerCategories
                                        .find((cat) => cat.name === 'ManufacturingFLicense');
                                    const subcategory = category?.subcategories.find((sub) => sub.id === id);
                                    return subcategory ? {
                                        id: subcategory.id,
                                        categoryId: category?.id,
                                        name: subcategory.name,
                                    } : undefined;
                                })
                                .filter((subcategory): subcategory is FertilizersSubcategory => subcategory !== undefined),
                        };
                        console.log('Search Params:', searchParams);
                        break;
                    case 'ManufacturingA2License':
                        searchParams = {
                            department: Department.FERTILIZERS,
                            category: Category.MANUFACTURING,
                            level: Level.STATE,
                            type: Type.NEW,
                            applicantId: applicantId,
                            subCategory: SubCategory.MANUFACTURING_A2_LICENSE,
                            a2LicenseSubCategories: selectedCheckboxes
                                .filter((x) => x !== 'ALL')
                                .map((id) => {
                                    const category = fertilizerCategories
                                        .find((cat) => cat.name === 'ManufacturingA2License')
                                    const subcategory = category?.subcategories.find((sub) => sub.id === id);
                                    return subcategory ? {
                                        id: subcategory.id,
                                        categoryId: category?.id,
                                        name: subcategory.name,
                                    } : undefined;
                                })
                                .filter((subcategory): subcategory is FertilizersSubcategory => subcategory !== undefined),
                        };
                        break;
                    default:
                        setRadioError('Invalid manufacturing option selected.');
                        setLoading(false);
                        return;
                }
                break;
            case 'wholesaleMarketing':
                searchParams = {
                    department: Department.FERTILIZERS,
                    level: Level.STATE,
                    category: Category.WHOLESALE,
                    type: Type.NEW,
                    applicantId,
                };
                break;
            case 'retailMarketing':
                searchParams = {
                    department: Department.FERTILIZERS,
                    level: Level.STATE,
                    category: Category.RETAIL,
                    type: Type.NEW,
                    applicantId,
                };
                break;
            default:
                setDropdownError('Invalid license type selected.');
                setLoading(false);
                return;
        }

        try {
            const res = await getFertilizersDraftLicenses(searchParams, accessToken);
            console.log('res', res);
            if (res.length > 0) {
                setDraftData(res);
                setDraft(true);
                setLoading(false);
                return;
            }
            const response = await createApplication(searchParams, accessToken);
            // let response;
            if ('id' in response) {
                if (selectedType === 'manufacturing') {
                    if (data.manufacturingOption === 'ManufacturingFLicense') {
                        router.push(`/applicant/fertilizers/applicant-form/${selectedType}/F-License/${response.id}`);
                    } else {
                        router.push(`/applicant/fertilizers/applicant-form/${selectedType}/A2-License/${response.id}`);
                    }
                } else if (selectedType === 'wholesaleMarketing') {
                    router.push(`/applicant/fertilizers/applicant-form/${selectedType}/${response.id}`);
                } else if (selectedType === 'retailMarketing') {
                    router.push(`/applicant/fertilizers/applicant-form/retail-marketing/${response.id}`);
                }
            } else {
                handleApiError('Failed to create application. Please try again.');
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent className="max-h-[100vh] overflow-y-auto">
                    <DialogHeader>
                        <div className="flex justify-center mb-4">
                            <Image src={`/api/image?name=fertilizerBackground.svg`} alt="none" width={55} height={55} />
                        </div>
                        <DialogTitle className="h-[33px] text-center font-semibold text-[24px] leading-[20px] text-[#0B5F72] opacity-100">
                            Choose the fertilizer licence type
                        </DialogTitle>
                        <DialogDescription className="h-[60px] text-center font-medium text-[14px] text-[#000000] opacity-100">
                            Applying for a fertiliser license to ensure compliance with regulations. Seeking approval for safe
                            handling, application, and environmental responsibility.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="mb-4 px-12">
                        <FormProvider {...methods}>
                            <form onSubmit={handleSubmit(onSubmit)}>
                                <DropdownMenuSearch
                                    name="typeOfTheApplicant"
                                    label="Type of the application"
                                    items={roles}
                                    onChange={(value) => {
                                        setValue('typeOfTheApplicant', value);
                                        setDropdownError('');
                                        setRadioError('');
                                        setSelectedCheckboxes([]);
                                        setCurrentFertilizerItems([]);
                                    }}
                                />

                                {dropdownError && <p className="mt-2 text-sm text-red-500">{dropdownError}</p>}

                                {selectedType === 'manufacturing' && (
                                    <div className="mt-4">
                                        <RadioGroup
                                            name="manufacturingOption"
                                            onValueChange={(value) => {
                                                setValue('manufacturingOption', value);
                                                setRadioError('');
                                                setSelectedCheckboxes([]);
                                            }}
                                            className="mt-2 space-y-4"
                                        >
                                            {manufacturingOptions.map((option) => {
                                                const isSelected = watch('manufacturingOption') === option.value;

                                                return (
                                                    <div
                                                        key={option.value}
                                                        className="w-full rounded-[5px] border border-[#008F83] p-4 transition-all duration-300"
                                                    >
                                                        <label className="flex items-center gap-4 cursor-pointer">
                                                            <RadioGroupItem
                                                                value={option.value}
                                                                id={option.value}
                                                                className="cursor-pointer relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full checked:bg-[#008F83]"
                                                            />
                                                            <Label
                                                                htmlFor={option.value}
                                                                className={`cursor-pointer text-sm ${isSelected ? 'text-[#008F83] font-semibold' : 'text-black'
                                                                    }`}
                                                            >
                                                                {option.label}
                                                            </Label>
                                                        </label>

                                                        {isSelected && currentFertilizerItems.length > 0 && (
                                                            <div className="ml-7 mt-4 grid grid-cols-1 gap-2">
                                                                {currentFertilizerItems.map((item) => {
                                                                    const isChecked = selectedCheckboxes.includes(item.key);

                                                                    return (
                                                                        <label
                                                                            key={item.key}
                                                                            className="flex items-center gap-2 cursor-pointer"
                                                                        >
                                                                            <input
                                                                                type="checkbox"
                                                                                value={item.key}
                                                                                checked={isChecked}
                                                                                onChange={() => handleCheckboxChange(item.key)}
                                                                                className="peer hidden"
                                                                            />
                                                                            <div
                                                                                className={`w-4 h-4 rounded border-2 flex items-center justify-center 
                                      ${isChecked ? 'bg-[#008F83] border-[#008F83]' : 'border-[#008F83]'}`}
                                                                            >
                                                                                {isChecked && (
                                                                                    <svg
                                                                                        className="w-3 h-3 text-white"
                                                                                        fill="none"
                                                                                        viewBox="0 0 24 24"
                                                                                        stroke="currentColor"
                                                                                        strokeWidth={3}
                                                                                    >
                                                                                        <path
                                                                                            strokeLinecap="round"
                                                                                            strokeLinejoin="round"
                                                                                            d="M5 13l4 4L19 7"
                                                                                        />
                                                                                    </svg>
                                                                                )}
                                                                            </div>
                                                                            <span
                                                                                className={`text-sm ${isChecked ? 'text-[#008F83] font-medium' : 'text-black'}`}
                                                                            >
                                                                                {item.label}
                                                                            </span>
                                                                        </label>
                                                                    );
                                                                })}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </RadioGroup>
                                        {radioError && <p className="mt-2 text-sm text-red-500">{radioError}</p>}
                                    </div>
                                )}
                            </form>
                        </FormProvider>
                    </div>

                    <DialogFooter className="items-center justify-center">
                        <Button
                            type="submit"
                            onClick={handleSubmit(onSubmit)}
                            className="w-[252px] h-[50px] text-white rounded-[5px] shadow-md hover:opacity-90"
                            style={{
                                background:
                                    'transparent linear-gradient(248deg, #4BBA5C 0%, #008F83 100%) 0% 0% no-repeat padding-box',
                                opacity: 1,
                            }}
                            disabled={loading}
                            loading={loading}
                        >
                            Apply Now
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <Dialog open={draft} onOpenChange={() => setDraft(false)}>
                <DialogContent className="w-[80vw] max-w-[600px] h-[50vh] max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-center">Existing Draft Applications</DialogTitle>
                        <DialogDescription className="text-center">
                            You have existing drafts for this license type. Please choose to continue or delete them.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6">
                        {draftData.map((draft) => (
                            <Card key={draft.id} className="shadow-sm border border-gray-200">
                                <CardHeader className="pb-2">
                                    <Text className="h-[9px] font-bold text-[9px] leading-[9px] tracking-normal text-[#C1C1C1] mb-2">
                                        Last update:{' '}
                                        {draft.lasteUpdate ? new Date(draft.lasteUpdate).toLocaleDateString() : ''}
                                    </Text>
                                </CardHeader>

                                <CardContent className="pb-4 space-y-2">
                                    <Text className="grid grid-cols-2">
                                        <span className="font-bold text-12px leading-[24px] text-black opacity-100">Company Name:</span>
                                        <span className="text-[#0B5F72] font-medium">{draft.companyName || 'N/A'}</span>
                                    </Text>

                                    <Text className="grid grid-cols-2">
                                        <span className="font-bold text-12px leading-[24px] text-black opacity-100">Category:</span>
                                        <span className="text-gray-700">{draft.category}</span>
                                    </Text>

                                    {draft.subCategory && (
                                        <Text className="grid grid-cols-2">
                                            <span className="font-bold text-12px leading-[24px] text-black opacity-100">SubCategory:</span>
                                            <span className="text-gray-700">{draft.subCategory}</span>
                                        </Text>
                                    )}

                                    <Text className="grid grid-cols-2">
                                        <span className="font-bold text-12px leading-[24px] text-black opacity-100">Status:</span>{' '}
                                        <span style={{ color: getStatusColor(draft.status), fontWeight: '600' }}>
                                            {draft.status
                                                ? STATUS_MAPPING[draft.status] || 'Unknown Category'
                                                : 'N/A'}
                                        </span>
                                    </Text>
                                </CardContent>
                                <CardFooter className="flex justify-between pt-4">
                                    <Button
                                        variant="outline"
                                        className="text-red-500 border-red-500 hover:bg-red-50"
                                        onClick={() => handleDelete(draft)}
                                    >
                                        Delete & Start New
                                    </Button>
                                    <Button
                                        className="bg-green-500 hover:bg-green-600 text-white"
                                        onClick={() => handleContinue(draft)}
                                    >
                                        Okay and Continue
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>

        </>
    );
};

export default FertilizerLicenseTypeSelector;