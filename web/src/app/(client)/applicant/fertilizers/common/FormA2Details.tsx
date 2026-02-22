import React, { useCallback, useEffect, useRef, useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { DatePickerViews } from '@/components/DatePicker';
import { FertilizerFileUpload } from '@/components/utils/fertilizerFileUpload';
import { IndianStates } from '@/sharedutilities/enum/states';
import { OlmsFormInput } from '@/components/olmsInputField';
import { States } from '@/components/utils/dropdown-options';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import { FertilizerRetailApplication } from '@/sharedinterfaces/fertilizers/retail/fertilizersRetailApplication.interface';
import { FertilizersWholesaleApplication } from '@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleApplication.interface';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { FertilizerManufacturingA2LicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingA2LicenseApplication.interface';
import { Document } from '@/sharedinterfaces/document/document.interface';
import { FormA2Details } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/typography';
import { FertilizersFormOAndA2 } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizersFormInterfaces.interface';
import { findAllOtherStateA2LicensesByLicenseNumber } from '@/actions/fertilizers/admin-changes/fertilizersFormOChanges';

interface DocumentState {
    importCertificate?: Document[];
    formA2?: Document[];
    billOfLading?: Document[];
    certificateOfOrigin?: Document[];
    commercialInvoice?: Document[];
    analyticalReport?: Document[];
}

interface LicenseSearchModalProps {
    isOpen: boolean;
    onClose: () => void;
    onContinue: () => void;
    onLicenseSelect: (license: FertilizersFormOAndA2) => void;
}

const LicenseSearchModal: React.FC<LicenseSearchModalProps> = ({ isOpen, onClose, onContinue, onLicenseSelect }) => {
    const [licenseNumber, setLicenseNumber] = useState('');
    const [licenses, setLicenses] = useState<FertilizersFormOAndA2[]>([]);
    const [selectedLicense, setSelectedLicense] = useState<FertilizersFormOAndA2 | null>(null);
    const [searchClicked, setSearchClicked] = useState<boolean>(false);
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();

    const handleSearch = async () => {
        try {
            showLoading();
            const response = await findAllOtherStateA2LicensesByLicenseNumber(licenseNumber);
            setLicenses(response as FertilizersFormOAndA2[]);
            if (response) {
                setSearchClicked(true);
            }
        } catch (error) {
            handleApiError(error);
            setLicenses([]);
        } finally {
            hideLoading();
        }
    };

    const handleLicenseClick = (license: FertilizersFormOAndA2) => {
        setSelectedLicense(license);
    };

    const handleContinue = () => {
        if (selectedLicense) {
            onLicenseSelect(selectedLicense);
            onContinue();
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Search Form A2 License</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <input
                            type="text"
                            value={licenseNumber}
                            onChange={(e) => setLicenseNumber(e.target.value)}
                            placeholder="Enter License Number"
                            className="col-span-3 p-2 w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                        <Button
                            onClick={handleSearch}
                            className="h-10 bg-olms-linear-gradient text-white py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                            style={{ background: `linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)` }}
                        >
                            Search
                        </Button>
                    </div>
                    {licenses.length > 0 && (
                        <div className="max-h-[300px] overflow-y-auto">
                            {licenses.map((license) => (
                                <div
                                    key={license.licenseId}
                                    className={`p-2 cursor-pointer border-b ${
                                        selectedLicense?.licenseId === license.licenseId ? 'bg-blue-100' : 'hover:bg-gray-100'
                                    }`}
                                    onClick={() => handleLicenseClick(license)}
                                >
                                    <Text>{license.firmName}</Text>
                                    <Text className="text-sm text-gray-500">License: {license.licenseNumber}</Text>
                                    <Text className="text-sm text-gray-500">State: {license.manufacturingUnitAddress.state}</Text>
                                </div>
                            ))}
                        </div>
                    )}
                    {licenses.length === 0 && searchClicked && (
                        <Text className="text-red-500">
                            No License number match or no license found so please contact respective authority.
                        </Text>
                    )}
                </div>
                <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleContinue}
                        disabled={!selectedLicense}
                        className="h-10 bg-olms-linear-gradient text-white py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                        style={{ background: `linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)` }}
                    >
                        Continue
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export function FormA2DetailsForm({
    form,
    namePrefix,
    amendmentApplication,
    isFirmName = false,
}: {
    form: UseFormReturn<any>;
    namePrefix: string;
    amendmentApplication:
        | FertilizerRetailApplication
        | FertilizersWholesaleApplication
        | LegacyFertilizerDetails
        | FertilizerManufacturingA2LicenseApplication;
    isFirmName?: boolean;
}) {
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const { id } = useParams<{ id: string }>();
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();
    const { watch, setValue, getValues } = form;

    const [isLicenseModalOpen, setIsLicenseModalOpen] = useState(false);
    const [isHandleLicenseSelectedCalled, setHandleLicenseSelected] = useState<boolean>(false);
    const isInitialRender = useRef(true);
    const prevDateOfIssuance = useRef<number | undefined>(undefined);
    const isLicenseSelectionInProgress = useRef(false);

    const getInitialDocs = useCallback(
        (): DocumentState => ({
            formA2:
                (amendmentApplication?.formData as any)?.formA2Details?.flatMap(
                    (item: FormA2Details) => item.uploadNotarizedFormA2 || []
                ) || [],
        }),
        [amendmentApplication]
    );

    const [uploadDocuments, setUploadDocuments] = useState<DocumentState>(() => getInitialDocs());

    const createHandlersForIndex = (fieldPrefix: string) => {
        return createDocumentHandlers<any>({
            form,
            setUploadDocuments,
            id: id ?? amendmentApplication?.id ?? '',
            authHeader,
            showLoading,
            hideLoading,
            handleApiError,
            fieldPrefix,
        });
    };

    const { handleFilesUpload, handleFilesRemove } = createHandlersForIndex(`${namePrefix}`);

    const dateOfIssuance = watch(`${namePrefix}.dateOfIssuance`);

    useEffect(() => {
        if (isInitialRender.current) {
            isInitialRender.current = false;
            prevDateOfIssuance.current = dateOfIssuance
                ? dateOfIssuance instanceof Date
                    ? dateOfIssuance.getTime()
                    : typeof dateOfIssuance === 'string' && !isNaN(Date.parse(dateOfIssuance))
                      ? new Date(dateOfIssuance).getTime()
                      : undefined
                : undefined;
            return;
        }

        const currentTimestamp = dateOfIssuance
            ? dateOfIssuance instanceof Date
                ? dateOfIssuance.getTime()
                : typeof dateOfIssuance === 'string' && !isNaN(Date.parse(dateOfIssuance))
                  ? new Date(dateOfIssuance).getTime()
                  : undefined
            : undefined;

        if (
            currentTimestamp !== prevDateOfIssuance.current &&
            currentTimestamp !== undefined &&
            !isLicenseSelectionInProgress.current
        ) {
            setValue(`${namePrefix}.dateOfValidity`, '', { shouldValidate: true });
        }

        prevDateOfIssuance.current = currentTimestamp;
    }, [dateOfIssuance, namePrefix, setValue]);

    const handleLicenseSelected = (license: FertilizersFormOAndA2) => {
        isLicenseSelectionInProgress.current = true;
        setHandleLicenseSelected(true);
        setValue(`${namePrefix}.firmName`, license.firmName, { shouldValidate: true });
        setValue(`${namePrefix}.selectState`, license.manufacturingUnitAddress.state?.replace(/\s+/g, '_').toUpperCase(), {
            shouldValidate: true,
        });
        setValue(`${namePrefix}.formA2License`, license.licenseNumber, { shouldValidate: true });
        const validityDate =
            license.licenseValidity instanceof Date
                ? license.licenseValidity.toISOString().split('T')[0]
                : typeof license.licenseValidity === 'string' && !isNaN(Date.parse(license.licenseValidity))
                  ? new Date(license.licenseValidity).toISOString().split('T')[0]
                  : '';
        setValue(`${namePrefix}.dateOfValidity`, validityDate, { shouldValidate: true });
        const issuanceDate =
            license.licenseIssuanceDate instanceof Date
                ? license.licenseIssuanceDate.toISOString().split('T')[0]
                : typeof license.licenseIssuanceDate === 'string' && !isNaN(Date.parse(license.licenseIssuanceDate))
                  ? new Date(license.licenseIssuanceDate).toISOString().split('T')[0]
                  : '';
        setValue(`${namePrefix}.dateOfIssuance`, issuanceDate, { shouldValidate: true });
        setTimeout(() => {
            isLicenseSelectionInProgress.current = false;
            setHandleLicenseSelected(false);
        }, 0);
    };

    return (
        <>
            <div className="mt-6 grid grid-cols-2 gap-y-8 gap-x-8">
                <OlmsFormInput
                    control={form.control}
                    name={`${namePrefix}.formA2License`}
                    label="Form A2 License Number"
                    placeholder="Form A2 License Number"
                    readOnly={true}
                    onHandleClick={() => setIsLicenseModalOpen(true)}
                />

                {isFirmName && (
                    <OlmsFormInput
                        control={form.control}
                        name={`${namePrefix}.firmName`}
                        label="Firm name"
                        placeholder="Firm name"
                    />
                )}

                <OlmsDropdownField
                    control={form.control}
                    name={`${namePrefix}.selectState`}
                    items={States.filter((x) => x.label !== IndianStates.ANDHRA_PRADESH)}
                    label="Select State"
                    placeholder="Select State"
                />

                <LicenseSearchModal
                    isOpen={isLicenseModalOpen}
                    onClose={() => setIsLicenseModalOpen(false)}
                    onContinue={() => setIsLicenseModalOpen(false)}
                    onLicenseSelect={handleLicenseSelected}
                />

                <DatePickerViews
                    control={form.control}
                    name={`${namePrefix}.dateOfIssuance`}
                    label="Date of Issuance"
                    placeHolder="Date of Issuance"
                    hideFutureDates
                />

                <DatePickerViews
                    control={form.control}
                    name={`${namePrefix}.dateOfValidity`}
                    label="Date of Validity"
                    placeHolder="Date of Validity"
                    startingDate={dateOfIssuance}
                />

                <FertilizerFileUpload
                    control={form.control}
                    name={`${namePrefix}.uploadNotarizedFormA2`}
                    label="uploadNotarizedFormA2"
                    text="Upload Form A2 and Form O"
                    onFileUpload={(files) => handleFilesUpload(files, 'uploadNotarizedFormA2')}
                    onRemove={(doc) =>
                        handleFilesRemove(doc, 'uploadNotarizedFormA2', amendmentApplication?.id || '', amendmentApplication)
                    }
                />
            </div>
        </>
    );
}
