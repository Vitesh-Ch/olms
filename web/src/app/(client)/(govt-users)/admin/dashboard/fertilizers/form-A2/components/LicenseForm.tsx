import { Button } from '@/components/ui/button';
import AddressComponents from '@/components/addressFields';
import ResponsibleFertilizerForm from '@/app/(client)/applicant/fertilizers/ResponsibleFertilizerForm';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { Text } from '@/components/ui/typography';
import LicenseDetailsSection from './LicenseDetailsSection';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';

interface LicenseFormProps {
    isCreatingNew: boolean;
    selectedLicense: any | undefined;
    control: any;
    form: any;
    accessToken: string;
    fertilizerDropdownOptions: { label: string; value: string }[];
    getUsageGradeOptions: (index: number) => { label: string; value: string }[];
    isSubmitting: boolean;
}

interface FirmAddressSectionProps {
    control: any;
}

interface ImportedProductsSectionProps {
    form: any;
    control: any;
    fertilizerDropdownOptions: { label: string; value: string }[];
    getUsageGradeOptions: (index: number) => { label: string; value: string }[];
}

interface OwnerDetailsSectionProps {
    isCreatingNew: boolean;
    selectedLicense: any | undefined;
    control: any;
}

const FirmAddressSection: React.FC<FirmAddressSectionProps> = ({ control }) => (
    <div className="space-y-4">
        <h3 className="text-lg font-semibold">Firm Address</h3>
        <AddressComponents
            control={control}
            namePrefix="manufacturingUnitAddress"
            isGeolocation
            isTextFields={true}
            isState={true}
            otherStates={true}
        />
    </div>
);

const OwnerDetailsSection: React.FC<OwnerDetailsSectionProps> = ({ isCreatingNew, selectedLicense, control }) => (
    <div className="space-y-4">
        <h3 className="text-lg font-semibold">Owner Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <OlmsFormInput
                control={control}
                name="applicantFullName"
                label="Owner Name"
                placeholder="Enter owner name"
                disable={!isCreatingNew && !selectedLicense}
            />
            <OlmsFormInput
                control={control}
                name="applicantMobileNumber"
                label="Owner's Registered Mobile Number"
                placeholder="Enter registered mobile number"
                disable={!isCreatingNew && !selectedLicense}
                maxLength={10}
            />
        </div>
    </div>
);

const ImportedProductsSection: React.FC<ImportedProductsSectionProps> = ({
    form,
    control,
    fertilizerDropdownOptions,
    getUsageGradeOptions,
}) => {
    const { setValue } = useFormContext();

    const handleDropDownChange = (index: number) => {
        setValue(`importedProducts.${index}.gradeAndComposition`, [], { shouldValidate: true });
    };

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Imported Products</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke">
                    <DynamicArrayInput
                        form={form}
                        name="importedProducts"
                        defaultValue={{ chooseFertilizerCategory: '', gradeAndComposition: [] }}
                        addButton={<span className="text-white">+ Add Fertilizer</span>}
                        title="Imported Products"
                    >
                        {(index: number) => (
                            <div>
                                <Text className="text-[#000000] text-lg font-semibold mb-4">Fertilizer {index + 1}</Text>
                                <div className="grid grid-cols-2 gap-x-12 gap-y-7">
                                    <OlmsDropdownField
                                        control={control}
                                        label="Choose Fertilizer Category"
                                        items={fertilizerDropdownOptions}
                                        name={`importedProducts.${index}.chooseFertilizerCategory`}
                                        placeholder="Select Fertiliser Category"
                                        onChange={() => handleDropDownChange(index)}
                                    />
                                    <OLMSMultiSelectDropdown
                                        control={control}
                                        label="Grades and Composition"
                                        name={`importedProducts.${index}.gradeAndComposition`}
                                        items={getUsageGradeOptions(index)}
                                        placeholder="Select grades"
                                    />
                                </div>
                            </div>
                        )}
                    </DynamicArrayInput>
                </div>
            </CardContent>
        </Card>
    );
};

const LicenseForm: React.FC<LicenseFormProps> = ({
    isCreatingNew,
    selectedLicense,
    control,
    form,
    accessToken,
    fertilizerDropdownOptions,
    getUsageGradeOptions,
    isSubmitting,
}) => (
    <>
        <LicenseDetailsSection isCreatingNew={isCreatingNew} control={control} />
        <FirmAddressSection control={control} />
        <OwnerDetailsSection isCreatingNew={isCreatingNew} selectedLicense={selectedLicense} control={control} />
        <ImportedProductsSection
            form={form}
            control={control}
            fertilizerDropdownOptions={fertilizerDropdownOptions}
            getUsageGradeOptions={getUsageGradeOptions}
        />
        <div className="grid grid-cols-3 items-center justify-center w-full">
            <div></div>
            <div className="flex items-center justify-center grid grid-cols-2">
                <Button
                    type="submit"
                    className="h-10 bg-olms-linear-gradient text-white py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                    style={{ background: `linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)` }}
                    disabled={isSubmitting}
                >
                    {isSubmitting
                        ? isCreatingNew
                            ? 'Creating...'
                            : 'Updating...'
                        : isCreatingNew
                          ? 'Create License'
                          : 'Update License'}
                </Button>
            </div>
            <div></div>
        </div>
    </>
);

export default LicenseForm;
