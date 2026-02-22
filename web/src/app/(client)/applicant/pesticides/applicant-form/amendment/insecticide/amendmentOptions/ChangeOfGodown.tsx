import { useCallback, useEffect, useState, useRef } from 'react';
import AddressComponents from '@/components/addressFields';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { InsecticideFormData } from '@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface';
import { Text } from '@/components/ui/typography';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { SalePointTypes } from '@/components/utils/dropdown-options';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import { DatePickerViews } from '@/components/DatePicker';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { getSubDivisionName, getDistrictName, getMandalName, getVillageName } from '@/components/utils/helpers';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';
import { InsecticideAddress } from '@/sharedinterfaces/pesticides/insecticide/insecticideAddress.interface';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { ChangeOfInsecticideFirmName } from '@/sharedutilities/enum/amendments';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { BioPesticideTypes } from '@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface';
import { PcoAmendmentType } from '@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface';
import { RetailAmendmentType } from '@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType';
import { RequiredDocsChangeOfSalePoint } from '@/sharedinterfaces/pesticides/amendment/retail/retailAllAmendments';
import { ManufacturingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useLoading } from '@/hooks/use-loading';


type RequiredDocsFieldPaths = keyof RequiredDocsChangeOfSalePoint;

const requiredDocsFields: RequiredDocsFieldPaths[] = ['formII', 'affidivateFirm', 'ownershipDoc'];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    formII: ChangeOfInsecticideFirmName.FORM_II,
    affidivateFirm: ChangeOfInsecticideFirmName.AFFIDAVIT_FIRM,
    ownershipDoc: ChangeOfInsecticideFirmName.OWNERSHIP_DOC,
};

export function ChangeOfGodown({
    amendmentApplication,
    form,
}: {
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
    form: UseFormReturn<any>;
}) {
    const { control, watch, trigger,getValues } = useFormContext();
    const { handleFileUpload, handleFileRemove } = useFileHandlers();
    const handleApiError = useApiErrorHandler();
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const authHeader = `Bearer ${accessToken}`;
    const toBeDeletedRef = useRef<Set<number>>(new Set());
    const getInitialDocs = useCallback(
        (
            data?: RetailAmendmentType | ManufacturingAmendmentType | BioPesticideTypes | PcoAmendmentType
        ): RequiredDocsChangeOfSalePoint => ({
            formII: (data as RetailAmendmentType)?.changeOfSalePoint?.requiredDocs?.formII || [],
            affidivateFirm: (data as RetailAmendmentType)?.changeOfSalePoint?.requiredDocs?.affidivateFirm || [],
            ownershipDoc: (data as RetailAmendmentType)?.changeOfSalePoint?.requiredDocs?.ownershipDoc || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsChangeOfSalePoint>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );
    /* ------------------ Existing Godown Data ------------------ */

    const godDownDetails = (amendmentApplication?.formData as InsecticideFormData)?.godownAddress || [];

    const isLegacy = Boolean(amendmentApplication?.formData?.legacyId);

    const dropdownItems = godDownDetails.map((item, index) => {
        const addr = item.address ?? {};

        const district = addr.district ?? '';
        const mmc = addr.mmc ?? '';
        const vtc = addr.vtc ?? '';
        const subDivision = addr.subDivision ?? '';
        const doorNo = addr.doorNo ?? '';
        const location = addr.location ?? '';
        const pinCode = addr.pinCode ?? '';

        const label = isLegacy
            ? `${location}, ${getVillageName(district, mmc, vtc)}, ${getMandalName(
                  district,
                  mmc
              )}, ${getSubDivisionName(district, subDivision)}, ${getDistrictName(district)}, ${pinCode}`
            : `${doorNo}, ${location}, ${getVillageName(
                  district,
                  mmc,
                  vtc
              )}, ${getMandalName(district, mmc)}, ${getSubDivisionName(
                  district,
                  subDivision
              )}, ${getDistrictName(district)}, ${pinCode}`;

        return {
            label,
            value: JSON.stringify(addr),
            index,
        };
    });

    /* ------------------ Proposed Godown Validation ------------------ */

    const godownAddresses = watch('godownAddress') || [];
    const lastIndex = godownAddresses.length - 1;
    const lastEntry = godownAddresses[lastIndex];

    const isLastGodownAddressEntryValid =
        !!lastEntry &&
        Boolean(lastEntry?.isAddressInResidentialArea?.trim()) &&
        Boolean(lastEntry?.goDownType?.trim()) &&
        Boolean(lastEntry?.salePointPhoto?.url) &&
        Boolean(lastEntry?.isFoodArticalsStored?.trim()) &&
        Boolean(lastEntry?.address?.location?.trim()) &&
        Boolean(lastEntry?.address?.district?.trim()) &&
        Boolean(lastEntry?.address?.doorNo?.trim()) &&
        Boolean(lastEntry?.address?.mmc?.trim()) &&
        Boolean(lastEntry?.address?.vtc?.trim()) &&
        lastEntry?.address?.pinCode?.trim()?.length === 6;

    /* ------------------ File Handlers ------------------ */

    const handleFileUploadWrapper = async (files: Upload, fieldName: keyof InsecticideAddress, index: number) => {
        const uploadedDoc = await handleFileUpload(files, fieldName, amendmentApplication?.id ?? '');

        if (uploadedDoc) {
            form.clearErrors(`changeOfGodwn.proposedGodownAddress.${index}.${fieldName}`);
            form.setValue(`changeOfGodwn.proposedGodownAddress.${index}.${fieldName}`, uploadedDoc);
            trigger(`changeOfGodwn.proposedGodownAddress.${index}.${fieldName}`);
        }
    };

    const handleRemoveWrapper = async (docUrl: string, fieldName: keyof InsecticideAddress, index: number) => {
        await handleFileRemove(
            form,
            `changeOfGodwn.proposedGodownAddress.${index}.${fieldName}`,
            docUrl,
            amendmentApplication?.id,
            amendmentApplication
        );

        form.setValue(`changeOfGodwn.proposedGodownAddress.${index}.${fieldName}`, {} as Upload);
        trigger(`changeOfGodwn.proposedGodownAddress.${index}.${fieldName}`);
    };

    /* ------------------ JSX ------------------ */
    useEffect(() => {
        const requiredDocs = (amendmentApplication?.amendmentData as RetailAmendmentType)?.changeOfGodwn?.requiredDocs;
        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData as RetailAmendmentType));
            
            form.reset({
                ...form.getValues(),
                changeOfGodwn: {
                    ...form.getValues('changeOfGodwn'),
                    existingGodownAddress:
                    (amendmentApplication?.amendmentData as RetailAmendmentType)
            ?.changeOfGodwn?.existingGodownAddress?? null,
                    indexToBeDeleted:
                        (amendmentApplication?.amendmentData as RetailAmendmentType)
                            ?.changeOfGodwn?.indexToBeDeleted ?? null,
                    proposedGodownAddress:
                        (amendmentApplication?.amendmentData as RetailAmendmentType)
                            ?.changeOfGodwn?.proposedGodownAddress || [],
                    requiredDocs: requiredDocs || {},
                },
            });            
        }
    }, [amendmentApplication?.amendmentData, form, getInitialDocs]);
    const selectedGodown = watch('changeOfGodwn.existingGodownAddress');

    useEffect(() => {
        if (!selectedGodown) return;
    
        const parsed =
            typeof selectedGodown === 'string'
                ? JSON.parse(selectedGodown)
                : selectedGodown;
    
        const index = godDownDetails.findIndex(
            (g) => JSON.stringify(g.address) === JSON.stringify(parsed)
        );
    
        if (index !== -1) {
            form.setValue(
                'changeOfGodwn.indexToBeDeleted',
                index,
                { shouldDirty: true }
            );
            form.setValue(
                'changeOfGodwn.existingGodownAddress',
                JSON.stringify(parsed),
                { shouldDirty: true }
            );
        }
    }, [selectedGodown, godDownDetails, form]);
    useEffect(() => {
        form.register('changeOfGodwn.indexToBeDeleted');
    }, [form]);
    

    console.log("changeOfGodwn.indexToBeDeleted", getValues("changeOfGodwn.indexToBeDeleted"))

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id: amendmentApplication?.id ?? '',
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'changeOfGodwn.requiredDocs',
    });
    
    return (
        <>
            <div className="mt-2">
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-2 mb-2">
                    Select Existing Godown<span className="text-olms-secondary-red">*</span>
                </Text>
                <OlmsDropdownField
                    name="changeOfGodwn.existingGodownAddress"
                    control={control}
                    label="Select Existing Godown"
                    placeholder="Select Existing Godown"
                    items={dropdownItems}
                />
            </div>
            <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-2">
                Proposed Godown Address<span className="text-olms-secondary-red">*</span>
            </Text>
            <div className="rounded-lg border-olms-primary-argent">
                <DynamicArrayInput
                    name="changeOfGodwn.proposedGodownAddress"
                    form={form}
                    disable={!isLastGodownAddressEntryValid}
                    title="godownAddress"
                    defaultValue={{
                        goDownType: '',
                        address: {
                            doorNo: '',
                            location: '',
                            vtc: '',
                            mmc: '',
                            district: '',
                            state: '',
                            pinCode: '',
                        },
                        salePointPhoto: {} as Upload,
                        isAddressInResidentialArea: '',
                        isFoodArticalsStored: '',
                        goDownleaseDate: undefined,
                    }}
                >
                    {(index: number) => {
                        const godownAddressType = watch(`changeOfGodwn.proposedGodownAddress.${index}.goDownType`);

                        return (
                            <div
                                key={index}
                                className="mt-4 w-full rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke space-y-4"
                            >
                                <Text className="text-olms-primary-dark text-lg font-semibold">
                                    {`Godown Address ${index + 1}`}
                                </Text>

                                <OlmsDropdownField
                                    name={`changeOfGodwn.proposedGodownAddress.${index}.goDownType`}
                                    control={control}
                                    label="GoDown Type"
                                    items={SalePointTypes}
                                    placeholder="Select GoDown Type"
                                />

                                <div className="mb-16 mt-8 w-full">
                                    <AddressComponents
                                        namePrefix={`changeOfGodwn.proposedGodownAddress.${index}.address`}
                                        control={control}
                                        isGeolocation
                                    />
                                </div>

                                {godownAddressType === 'LEASE' && (
                                    <DatePickerViews
                                        control={control}
                                        name={`changeOfGodwn.proposedGodownAddress.${index}.goDownleaseDate`}
                                        label="Rental Agreement Validity Date"
                                        placeHolder="Rental Agreement Validity Date"
                                    />
                                )}

                                <h3 className="font-semibold text-olms-primary-dark">
                                    Whether premises is in residential area
                                    <span className="text-olms-secondary-red">*</span>
                                </h3>

                                <OlmsRadioField
                                    name={`changeOfGodwn.proposedGodownAddress.${index}.isAddressInResidentialArea`}
                                    control={control}
                                    options={[
                                        { label: 'Yes', value: 'yes' },
                                        { label: 'No', value: 'no' },
                                    ]}
                                />

                                <h3 className="font-semibold text-olms-primary-dark">
                                    Whether food articles are stored
                                    <span className="text-olms-secondary-red">*</span>
                                </h3>

                                <OlmsRadioField
                                    name={`changeOfGodwn.proposedGodownAddress.${index}.isFoodArticalsStored`}
                                    control={control}
                                    options={[
                                        { label: 'Yes', value: 'yes' },
                                        { label: 'No', value: 'no' },
                                    ]}
                                />

                                <OlmsDocsUpload
                                    name={`changeOfGodwn.proposedGodownAddress.${index}.salePointPhoto`}
                                    control={control}
                                    isPDFAllowed={false}
                                    label="salePointPhoto"
                                    subLabel="Godown(s) photo"
                                    customText="Upload sale point document"
                                    onFileUpload={(files) => handleFileUploadWrapper(files, 'salePointPhoto', index)}
                                    onRemove={(doc) => handleRemoveWrapper(doc, 'salePointPhoto', index)}
                                />
                            </div>
                        );
                    }}
                </DynamicArrayInput>
            </div>
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                    List of Required Documents <span className="text-olms-secondary-red">*</span>
                </Text>
                <div className="grid gap-x-20 gap-y-6 mt-2">
                    {requiredDocsFields.map((field) => (
                        <OlmsFileUpload
                            key={field}
                            control={control}
                            name={`changeOfGodwn.requiredDocs.${field}`}
                            label={field}
                            text={fieldToEnumMap[field]}
                            selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
                            onFileUpload={(files) => handleFilesUpload(files, field)}
                            onRemove={(doc) =>
                                handleFilesRemove(doc, field, amendmentApplication?.id || '', amendmentApplication)
                            }
                        />
                    ))}
                </div>
            </div>
        </>
    );
}
