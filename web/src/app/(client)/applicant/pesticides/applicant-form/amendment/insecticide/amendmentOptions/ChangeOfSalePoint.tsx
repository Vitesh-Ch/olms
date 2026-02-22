import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { ChangeOfInsecticideFirmName } from '@/sharedutilities/enum/amendments';
import { useCallback, useEffect, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { Text } from '@/components/ui/typography';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';
import { ManufacturingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { getDistrictName, getMandalName, getVillageName } from '@/components/utils/helpers';
import AddressComponents from '@/components/addressFields';
import { BioPesticideTypes } from '@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface';
import { PcoAmendmentType } from '@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface';
import { RetailAmendmentType } from '@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType';
import { RequiredDocsChangeOfSalePoint } from '@/sharedinterfaces/pesticides/amendment/retail/retailAllAmendments';
import { InsecticideFormData } from '@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface';
import { OlmsYesOrNoField } from '@/components/olmsYesOrNoField';
import { SalePointTypes } from '@/components/utils/dropdown-options';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { DatePickerViews } from "@/components/DatePicker";
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { useFileHandlers } from '@/components/utils/file-handlers';
import {Upload} from "@/sharedinterfaces/document/document.interface";

interface ExtendedAddress {
    coordinates?: string;
    doorNo?: string;
    location?: string;
    vtc?: string;
    mmc?: string;
    district?: string;
    pinCode?: string;
}

type RequiredDocsFieldPaths = keyof RequiredDocsChangeOfSalePoint;

const requiredDocsFields: RequiredDocsFieldPaths[] = ['formII', 'affidivateFirm', 'ownershipDoc'];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    formII: ChangeOfInsecticideFirmName.FORM_II,
    affidivateFirm: ChangeOfInsecticideFirmName.AFFIDAVIT_FIRM,
    ownershipDoc: ChangeOfInsecticideFirmName.OWNERSHIP_DOC,
};

const addressFields: { key: keyof ExtendedAddress; label: string }[] = [
    { key: 'coordinates', label: 'Coordinates' },
    { key: 'doorNo', label: 'Door No' },
    { key: 'location', label: 'Street/Area/Location' },
    { key: 'vtc', label: 'Village/Town/City' },
    { key: 'mmc', label: 'Mandal' },
    { key: 'district', label: 'District' },
    { key: 'pinCode', label: 'Pincode' },
];

export function ChangeOfSalePointInsecticide({
    amendmentApplication,
    form,
}: {
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
    form: UseFormReturn<any>;
}) {
    const { control, formState, watch, trigger, setValue } = useFormContext();
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();
    const id = searchParams.get("applicationId") ?? "";
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();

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

    useEffect(() => {
        const requiredDocs = (amendmentApplication?.amendmentData as RetailAmendmentType)?.changeOfSalePoint?.requiredDocs;
        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData as RetailAmendmentType));
            form.reset({
                ...form.getValues(),
                changeOfSalePoint: {
                    ...form.getValues('changeOfSalePoint'),
                    proposedManufacturingAddress:
                        (amendmentApplication?.amendmentData as RetailAmendmentType)?.changeOfSalePoint?.proposedSalePointAddress
                            ?.address || {},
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
        fieldPrefix: 'changeOfSalePoint.requiredDocs',
    });

    const saleAddress = (amendmentApplication?.formData as InsecticideFormData)?.salePointAddress?.address as ExtendedAddress;
    const salePointType = watch('changeOfSalePoint.proposedSalePointAddress.salePointType');
    console.log(salePointType, 'salePointType');
    const { handleFileUpload, handleFileRemove } = useFileHandlers();
    const handlePhotoOfShopUploadWrapper = async (files: Upload) => {
        const uploadedDoc = await handleFileUpload(files, 'changeOfSalePoint.proposedSalePointAddress.photo', id);
        if (uploadedDoc) {
            form.clearErrors('changeOfSalePoint.proposedSalePointAddress.photo');
            form.setValue('changeOfSalePoint.proposedSalePointAddress.photo', uploadedDoc);
            trigger('changeOfSalePoint.proposedSalePointAddress.photo'); // Trigger validation
        }
    };

    const handlePhotoOfShopRemoveWrapper = async (docUrl: string) => {
        await handleFileRemove(form, 'changeOfSalePoint.proposedSalePointAddress.photo', docUrl, id, amendmentApplication);
        form.setValue('changeOfSalePoint.proposedSalePointAddress.photo', null);
        trigger('changeOfSalePoint.proposedSalePointAddress.photo'); // Trigger validation
    };
    return (
        <div className="mb-4 mt-4">
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Existing Sale Point Address Details <span className="text-olms-secondary-red">*</span>
                </Text>
                <div className="rounded-lg p-6 w-full bg-[#F4F4F4]">
                    <Text className="font-semibold text-md text-black text-left mb-4">Address of the firm:</Text>
                    {saleAddress && typeof saleAddress === 'object' ? (
                        <div>
                            {addressFields.map(({ key, label }) => {
                                const value = saleAddress[key];
                                if (!value) return null;

                                let displayValue = String(value);

                                if (key === 'district') {
                                    displayValue = getDistrictName(value ?? '') || displayValue;
                                } else if (key === 'mmc') {
                                    displayValue = getMandalName(saleAddress.district ?? '', value ?? '') || displayValue;
                                } else if (key === 'vtc') {
                                    displayValue =
                                        getVillageName(saleAddress.district ?? '', saleAddress.mmc ?? '', value ?? '') ||
                                        displayValue;
                                }
                                return (
                                    <div key={key}>
                                        <strong>{label}:</strong> {displayValue}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p>No Address Data Available</p>
                    )}
                </div>
            </div>

            <div className="mt-4">
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4 mb-3">
                    Proposed Stored/stocked address <span className="text-olms-secondary-red">*</span>
                </Text>
                <div className="mt-4">
                    <div className="my-4">
                        <OlmsDropdownField
                            name="changeOfSalePoint.proposedSalePointAddress.salePointType"
                            control={control}
                            label="Sale Point Type"
                            items={SalePointTypes}
                            placeholder="Select Sale Point Type"
                        />
                    </div>
                    <AddressComponents
                        control={control}
                        namePrefix="changeOfSalePoint.proposedSalePointAddress.address"
                        isGeolocation={true}
                    />
                    {salePointType === 'LEASE' &&
                        <div className="my-4">
                            <DatePickerViews
                                control={control}
                                name='changeOfSalePoint.proposedSalePointAddress.leaseDate'
                                label="Rental Agreement Validity Date"
                                placeHolder={"Rental Agreement Validity Date"}
                            />
                        </div>
                    }
                    <div className="w-full mb-16 mt-8">
                        <OlmsDocsUpload
                            name={`changeOfSalePoint.proposedSalePointAddress.photo`}
                            control={control}
                            label="changeOfSalePoint.proposedSalePointAddress.photo"
                            subLabel="Upload sale point photo"
                            onFileUpload={handlePhotoOfShopUploadWrapper}
                            onRemove={handlePhotoOfShopRemoveWrapper} 
                            isPDFAllowed={false}                        />
                    </div>
                </div>
                <div className="mt-4">
                    <Text className="text-md font-semibold text-olms-primary-black mt-4 mb-4">
                        Whether any of above premises is situated in residential area{' '}
                        <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <OlmsYesOrNoField control={control} name="changeOfSalePoint.proposedSalePointAddress.residentailAdress" />
                </div>
                <div className="mt-4">
                    <Text className="text-md font-semibold text-olms-primary-black mt-4 mb-4">
                        Whether food articles are also stored in any of the above premises *{' '}
                        <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <OlmsYesOrNoField control={control} name="changeOfSalePoint.proposedSalePointAddress.foodArticle" />
                </div>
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
                            name={`changeOfSalePoint.requiredDocs.${field}`}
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
        </div>
    );
}
