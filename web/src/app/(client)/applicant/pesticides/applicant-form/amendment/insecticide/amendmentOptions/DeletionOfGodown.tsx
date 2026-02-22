import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { Text } from '@/components/ui/typography';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { BioPesticideTypes } from '@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface';
import { ManufacturingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { PcoAmendmentType } from '@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface';
import { RequiredDocsForAdditionGodown } from '@/sharedinterfaces/pesticides/amendment/retail/retailAllAmendments';
import { RetailAmendmentType } from '@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType';
import { InsecticideFormData } from '@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';
import { ChangeOfInsecticideFirmName } from '@/sharedutilities/enum/amendments';
import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { getSubDivisionName, getVillageName, getMandalName, getDistrictName } from '@/components/utils/helpers';

type RequiredDocsFieldPaths = keyof RequiredDocsForAdditionGodown;

const requiredDocsFields: RequiredDocsFieldPaths[] = ['formII', 'affidivateFirm', 'ownershipDoc'];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    formII: ChangeOfInsecticideFirmName.FORM_II,
    affidivateFirm: ChangeOfInsecticideFirmName.AFFIDAVIT_FIRM,
    ownershipDoc: ChangeOfInsecticideFirmName.OWNERSHIP_DOC,
};

export function InsecticideDeletionOfGodown({
    amendmentApplication,
    form,
}: {
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
    form: UseFormReturn<any>;
}) {
    const { control, formState, watch } = useFormContext();
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();

    const id = searchParams.get("applicationId") ?? "";
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();

    const toBeDeletedRef = useRef<Set<number>>(new Set());

    const toggleIndexTobeDeleted = (index: number) => {
        const currentSet = toBeDeletedRef.current;

        if (currentSet.has(index)) {
            currentSet.delete(index);
        } else {
            currentSet.add(index);
        }
    };

    const getInitialDocs = useCallback(
        (
            data?: RetailAmendmentType | ManufacturingAmendmentType | BioPesticideTypes | PcoAmendmentType
        ): RequiredDocsForAdditionGodown => ({
            formII: (data as RetailAmendmentType)?.deletionOfGodown?.requiredDocs?.formII || [],
            affidivateFirm: (data as RetailAmendmentType)?.deletionOfGodown?.requiredDocs?.affidivateFirm || [],
            ownershipDoc: (data as RetailAmendmentType)?.deletionOfGodown?.requiredDocs?.ownershipDoc || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForAdditionGodown>(() =>
        getInitialDocs(amendmentApplication?.amendmentData as RetailAmendmentType)
    );

    const godDownDetails = (amendmentApplication?.formData as InsecticideFormData)?.godownAddress || [];
    const dropdownItems = godDownDetails.map((item, index) => ({
        label: `${item.address.doorNo}, ${item.address.location}, ${getVillageName(item.address.district || '', item.address.mmc || '', item.address.vtc || '')}, ${getMandalName(item.address.district || '', item.address.mmc || '')}, ${getSubDivisionName(item.address?.district || '', item.address?.subDivision)}, ${getDistrictName(item.address.district || '')}, ${item.address.pinCode}`,
        value: JSON.stringify(item),
        index,
    }));

    const godDown = watch('deletionOfGodown.existingGodownAdress');

    useEffect(() => {
        let isMounted = true;
        const fetch = () => {
            if (isMounted) {
                const currentValue = form.getValues('deletionOfGodown.existingGodownAdress');
                if (currentValue !== godDown) {
                    try {
                        const parsedValue = typeof godDown === 'string' ? JSON.parse(godDown) : godDown;
                        form.setValue('deletionOfGodown.existingGodownAdress', parsedValue);
                    } catch (error) {
                        console.error('Failed to parse godDown:', error);
                    }
                }
            }
        };
        fetch();

        return () => {
            isMounted = false;
        };
    }, [godDown, amendmentApplication, form]);

    useEffect(() => {
        const requiredDocs = (amendmentApplication?.amendmentData as RetailAmendmentType)?.deletionOfGodown?.requiredDocs;
        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData as RetailAmendmentType));
            form.reset({
                ...form.getValues(),
                deletionOfGodown: {
                    ...form.getValues('deletionOfGodown'),
                    indexesOfGodownToBeDeleted: Array.from(toBeDeletedRef.current),
                    existingGodownAdress:
                        (amendmentApplication?.amendmentData as RetailAmendmentType)?.deletionOfGodown?.existingGodownAdress ||
                        [],
                    requiredDocs: requiredDocs || {},
                },
            });
        }
    }, [amendmentApplication?.amendmentData, form, getInitialDocs]);

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'deletionOfGodown.requiredDocs',
    });
    const selectedGodowns =
        watch('deletionOfGodown.existingGodownAdress') || [];

    useEffect(() => {
        if (!Array.isArray(selectedGodowns)) return;

        const indexes = selectedGodowns
            .map((selectedItem: any) => {
                const parsed =
                    typeof selectedItem === 'string'
                        ? JSON.parse(selectedItem)
                        : selectedItem;

                return godDownDetails.findIndex(
                    (g) => JSON.stringify(g) === JSON.stringify(parsed)
                );
            })
            .filter((i) => i !== -1);

        form.setValue(
            'deletionOfGodown.indexesOfGodownToBeDeleted',
            indexes,
            { shouldDirty: true }
        );
    }, [selectedGodowns, godDownDetails, form]);


    return (
        <div className="mb-4 mt-4">
            <h3 className="mb-7 text-2xl font-semibold text-olms-primary-dark-blue">Existing Godown details</h3>
            <OLMSMultiSelectDropdown
                control={control}
                name={'deletionOfGodown.existingGodownAdress'}
                label="GoDownType"
                placeholder="Choose Godown"
                items={dropdownItems}
            />
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                    List of Required Documents <span className="text-olms-secondary-red">*</span>
                </Text>
                <div className="grid gap-x-20 gap-y-6 mt-2">
                    {requiredDocsFields.map((field) => (
                        <OlmsFileUpload
                            key={field}
                            control={control}
                            name={`deletionOfGodown.requiredDocs.${field}`}
                            label={field}
                            text={fieldToEnumMap[field]}
                            selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
                            onFileUpload={(files) => handleFilesUpload(files, field)}
                            onRemove={(doc) => handleFilesRemove(doc, field, id, amendmentApplication)}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
