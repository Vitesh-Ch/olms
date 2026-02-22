import React, { useEffect, useMemo, useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/typography';
import { OlmsFormInput } from '@/components/olmsInputField';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { Category } from '@/sharedutilities/enum/category';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { SubCategory } from '@/sharedutilities/enum/type';
import LegacyAddressComponent from '../../LegacyAddressComponent';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { Document, Upload } from '@/sharedinterfaces/document/document.interface';
import { LegacyFertilizerSchema } from '@/sharedvalidation/admin-staff-legacy-schemas';
import { v4 as uuidv4 } from 'uuid';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import {
    DropdownItem,
    fertilizersCategories,
    fertilizersManufacturing,
    fertilizersRetail,
    fertilizersWholesale,
} from '@/components/utils/dropdown-options';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { ArrowLeft } from 'lucide-react';
import { LegacyDocUpload } from '../legacyDocUpload';
import { DatePickerViews } from '@/components/DatePicker';
import { getStaffJurisdictionsByStaffId } from '@/actions/staff/staffDesignation';
import { Role } from '@/sharedinterfaces/auth/role.interface';
import { useApiErrorHandler } from '@/components/utils/error-handles';

interface LegacyFertilizerType {
    licenseCategory?: Category;
    licenseType?: SubCategory;
    oldLicenseNumber: string;
    firmName: string;
    dateOfLicenseIssue?: Date;
    dateOfValidity?: Date;
    applicantPremises: Address;
    documentUpload?: Document;
}

export function LegacyFertilizersForm({
    onNext,
    applicationData,
    oldLicenseNumber,
}: {
    onNext: (data: LegacyFertilizerType) => void;
    applicationData: LegacyFertilizerDetails;
    oldLicenseNumber: string;
}) {
    const router = useRouter();
    const { data: session } = useSession();
    const [jurisdiction, setJurisdiction] = useState<any>(null);
    const [fileName, setFileName] = useState('');
    const handleApiError = useApiErrorHandler();
    useEffect(() => {
        if (session?.user?.id) {
            const fetchJurisdiction = async () => {
                try {
                    const data = await getStaffJurisdictionsByStaffId(session.user.id);
                    setJurisdiction(data);
                } catch (error) {
                    handleApiError(error);
                }
            };
            fetchJurisdiction();
        }
    }, [session?.user?.id]);

    const form = useForm<LegacyFertilizerType>({
        resolver: zodResolver(LegacyFertilizerSchema),
        mode: 'all',
        defaultValues: {
            licenseCategory: undefined,
            licenseType: undefined,
            oldLicenseNumber: oldLicenseNumber,
            firmName: '',
            dateOfLicenseIssue: undefined,
            dateOfValidity: undefined,
            applicantPremises: {
                doorNo: '',
                location: '',
                district: '',
                mmc: '',
                subDivision: '',
                vtc: '',
                pinCode: '',
                state: '',
                isOutsideAp: false,
            },
            documentUpload: {} as Document,
        },
    });
    const { control, reset, setValue, formState } = form;
    // useEffect(() => {
    //   if (jurisdiction) {
    //     form.setValue("applicantPremises.district", jurisdiction.districtCode);
    //     form.setValue("applicantPremises.mmc", jurisdiction.mandalCode);
    //     form.setValue("applicantPremises.subDivision", jurisdiction.divisionCode);
    //   }
    // }, [jurisdiction, form]);
    const licenseCategory = useWatch({ control, name: 'licenseCategory' });
    const licenseType = useWatch({ control, name: 'licenseType' });
    const dateOfLicenseIssue = useWatch({ control, name: 'dateOfLicenseIssue' });
    const documentUpload = useWatch({ control, name: 'documentUpload' });

    const getSubCategories = (category?: Category): DropdownItem[] => {
        if (category === Category.MANUFACTURING) {
            return fertilizersManufacturing;
        } else if (category === Category.RETAIL) {
            return fertilizersRetail;
        } else if (category === Category.WHOLESALE) {
            return fertilizersWholesale;
        }
        return [];
    };

    const subCategoryItems = useMemo(() => getSubCategories(licenseCategory), [licenseCategory]);

    useEffect(() => {
        const currentLicenseType = licenseType;
        const validItems = getSubCategories(licenseCategory);

        const isStillValid = currentLicenseType ? validItems.some((item) => item.value === currentLicenseType) : true;

        if (!isStillValid) {
            setValue('licenseType', undefined, {
                shouldValidate: true,
                shouldDirty: true,
            });
        }
    }, [licenseCategory, setValue]);

    useEffect(() => {
        if (applicationData && applicationData.formData) {
            const category = applicationData.category;
            const subCategory = applicationData.subCategory;

            const validSubCategories = getSubCategories(category);
            const isValidSubCategory = subCategory ? validSubCategories.some((item) => item.value === subCategory) : true;

            reset({
                licenseCategory: category,
                licenseType: isValidSubCategory ? subCategory : undefined,
                oldLicenseNumber: applicationData.oldLicenseNumber || '',
                firmName: (applicationData?.formData as any)?.firmDetails?.firmName || '',
                dateOfLicenseIssue: applicationData.dateOfLicenseIssue || undefined,
                dateOfValidity: applicationData.dateOfValidity || undefined,
                applicantPremises:
                    applicationData.formData?.fertilizersQualificationPremisesInfo?.applicantPremises || ({} as Address),
                documentUpload: applicationData.documentUpload || ({} as Document),
            });
        }
    }, [applicationData, reset]);

    useEffect(() => {
        setFileName(documentUpload?.url ?? '');
    }, [documentUpload]);

    function formatFirmName(name: string): string {
        return name
            .trim()
            .replace(/\s+/g, ' ')
            .replace(/\s*,\s*/g, ', ')
            .replace(/, (?=,)/g, ',')
            .split(' ')
            .map((word) => {
                if (word.toLowerCase() === 'and') return 'and';
                if (word.endsWith(',')) {
                    const cleanWord = word.slice(0, -1);
                    return cleanWord.charAt(0).toUpperCase() + cleanWord.slice(1).toLowerCase() + ',';
                }
                return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
            })
            .join(' ');
    }

    const onSubmit = async (data: LegacyFertilizerType) => {
        const formattedFirmName = formatFirmName(data.firmName);
        data.firmName = formattedFirmName;
        onNext(data);
    };

    const handleBack = () => {
        router.push(`/legacy-data`);
    };
    const { handleLegacyFileUpload, handleStaffFileRemove } = useFileHandlers();
    const handleFileUploadWrapper = async (files: Upload) => {
        const uploadedDoc = await handleLegacyFileUpload(files, 'documentUpload', uuidv4());
        if (uploadedDoc) {
            form.clearErrors('documentUpload');
            form.setValue('documentUpload', uploadedDoc);
            form.trigger('documentUpload');
        }
    };

    const handleRemoveWrapper = async (docUrl: string) => {
        await handleStaffFileRemove(form, 'documentUpload', docUrl);
        form.setValue('documentUpload', {} as Document);
        form.trigger('documentUpload');
    };

    const isManufacturingF = licenseCategory === Category.MANUFACTURING && licenseType === SubCategory.MANUFACTURING_F_LICENSE;
    const isA2 =
        licenseCategory === Category.RETAIL ||
        licenseCategory === Category.WHOLESALE ||
        licenseType === SubCategory.MANUFACTURING_A2_LICENSE;
        
    const startingDateForValidity = useMemo(() => {
        if (!dateOfLicenseIssue || !licenseCategory) return undefined;

        const issueDate = new Date(dateOfLicenseIssue);
        if (licenseCategory === Category.MANUFACTURING && licenseType === SubCategory.MANUFACTURING_F_LICENSE) {
            issueDate.setFullYear(issueDate.getFullYear() + 3);
        } else {
            issueDate.setFullYear(issueDate.getFullYear() + 5);
        }
        return issueDate;
    }, [dateOfLicenseIssue, licenseCategory, licenseType]);

    return (
        <div>
            <div className="flex items-center space-x-2">
                <ArrowLeft className="w-6 h-6 cursor-pointer text-[#0B5F72] hover:text-[#008F83]" onClick={() => handleBack()} />
                <Text className="text-left font-semibold text-sm leading-[48px] tracking-[0px] text-[#0B5F72] opacity-100">
                    Back
                </Text>
            </div>
            <div className="flex flex-row content-center items-center justify-between mb-4">
                <Text className="text-xl font-semibold text-olms-primary-dark-blue">Fertilizers legacy data entry form</Text>
            </div>
            <div className="bg-white p-4 shadow rounded-[8px]">
                <FormProvider {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <Text className="text-xl font-semibold text-olms-primary-dark-blue">
                            License Details <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <div className="mb-16 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
                            <OlmsFormInput
                                control={control}
                                name="oldLicenseNumber"
                                label="License Number"
                                placeholder="License Number"
                                disable={session?.user.role === Role.ADMIN ? false : true}
                                className={'font-bold'}
                            />
                            <OlmsDropdownField
                                control={control}
                                name="licenseCategory"
                                label="License Category"
                                placeholder="License Category"
                                items={fertilizersCategories}
                            />
                            <OlmsDropdownField
                                control={control}
                                name="licenseType"
                                label="License Type"
                                placeholder="License Type"
                                items={subCategoryItems}
                            />
                            <OlmsFormInput control={control} name="firmName" label="Firm Name" placeholder="Firm Name" />
                            <DatePickerViews
                                control={control}
                                name="dateOfLicenseIssue"
                                label="License First Issued Date"
                                placeHolder="License First Issued Date"
                                hideFutureDates={true}
                                views={['year', 'month', 'day']}
                            />
                            <DatePickerViews
                                control={control}
                                name="dateOfValidity"
                                label="License Validity"
                                placeHolder="License Validity"
                                hidePastDates={true}
                                startingDate={startingDateForValidity}
                                views={['year', 'month', 'day']}
                            />
                        </div>

                        <Text className="text-xl font-semibold text-olms-primary-dark-blue mb-4">
                            Full address of{' '}
                            {licenseCategory === Category.MANUFACTURING
                                ? 'manufacturing unit premises'
                                : licenseCategory === Category.RETAIL || licenseCategory === Category.WHOLESALE
                                  ? 'sale unit premises'
                                  : 'manufacturing / sale unit premises'}{' '}
                            <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <div>
                            <LegacyAddressComponent
                                control={control}
                                isState={false}
                                jurisdictionData={jurisdiction}
                                namePrefix={'applicantPremises'}
                                isTextFields={false}
                                // disableJurisdictionFields={
                                //   session?.user?.role === Role.STAFF ? true : false
                                // }
                            />
                        </div>

                        <div className="mt-6 grid grid-cols-3 justify-center items-center">
                            <div></div>
                            <LegacyDocUpload
                                isFertilizers={true}
                                isPDFAllowed={true}
                                control={control}
                                name="documentUpload"
                                label="documentUpload"
                                onFileUpload={(files: Upload) => {
                                    handleFileUploadWrapper(files);
                                }}
                                onRemove={(doc: string) => handleRemoveWrapper(doc)}
                                subLabel={
                                    isManufacturingF
                                        ? 'Upload license copy (Form F).'
                                        : isA2
                                          ? 'Upload license copy (Form A2)'
                                          : 'Upload license copy.'
                                }
                                noteTitle="Please upload complete license including amendments"
                                viewURL={fileName}
                                isView={true}
                            />
                            <div></div>
                        </div>

                        <div className="grid grid-cols-3 items-center justify-center w-full">
                            <div></div>
                            <div className="flex items-center justify-center">
                                <Button
                                    type="submit"
                                    className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                                    style={{
                                        background: formState.isValid
                                            ? `linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)`
                                            : '#DB2D50 linear-gradient(207deg, #DB2D50 0%, #DB2D50 100%)',
                                    }}
                                >
                                    {applicationData.id ? 'Update' : 'Submit'}
                                </Button>
                            </div>
                            <div></div>
                        </div>
                    </form>
                </FormProvider>
            </div>
        </div>
    );
}
