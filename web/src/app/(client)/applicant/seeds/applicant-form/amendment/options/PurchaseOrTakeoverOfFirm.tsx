'use client';

import { useState, useEffect, useCallback } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Search, X, AlertCircle, Trash2 } from 'lucide-react';
import { SeedsStateApplicationType } from '@/sharedinterfaces/seeds/seedsTypes';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { formatAddressWithName, toTitle } from '@/components/utils/helpers';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { searchSeedsLicensesByLicenseNumberOrFirmName } from '@/actions/license/license';
import { SeedsDistrictApplication } from '@/sharedinterfaces/seeds/district/seedsDistrictApplication.interface';
import { SelectedCropAndVariety } from '@/sharedinterfaces/seeds/amendment/amendment.interface';
import OlmsFormBPreviewModal from '@/components/olmsFormBPreview';
import { Department } from '@/sharedutilities/enum/department';
import { Level } from '@/sharedutilities/enum/level';
import { Type } from '@/sharedutilities/enum/type';
import { PreviewModal } from '@/components/shared/models/PreviewModal';

const REQUIRED_DOCS = {
    requestLetterOfTheFirm: 'Request Letter of the firm',
    originalCSLs: "Copy Original CSL's of Purchaser and Seller",
    registeredDocumentOfMerger: 'Registered document of Merger...',
    certificateIssuedByRegistrar: 'Certificate issued by the Registrar...',
    transferAgreement: 'Transfer agreement between purchaser and seller...',
    letterOfBindingOver: 'Letter of Binding over to the legal tangles...',
    selfCertifiedNonConvictionCertificate: 'Self-certified latest Non-Conviction Certificate...',
    latestFormD: 'Latest Form-D',
    otherRelevantDocuments: 'Other documents if any relevant... (Optional)',
} as const;

type DocKey = keyof typeof REQUIRED_DOCS;

interface License {
    id: string;
    licenseNumber: string;
    firmName: string;
    saleAddress?: string | Address;
    source: 'active' | 'legacy';
    crops: Array<{ name: string; varieties: string[] }>;
    type: Type;
    level: Level;
    subCategory?: string;
    category?: string;
}

interface Selection extends SelectedCropAndVariety {
    licenseId: string;
    licenseNumber: string;
}

export function PurchaseOrTakeoverOfFirms({
    form,
    amendmentApplication,
}: {
    form: UseFormReturn<any>;
    amendmentApplication: SeedsStateApplicationType | SeedsDistrictApplication;
}) {
    const {
        control,
        setValue,
        trigger,
        formState: { errors },
        resetField,
    } = form;
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const token = session?.accessToken ?? '';

    // ---------- UI state ----------
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<License[]>([]);
    const [selectedLicense, setSelectedLicense] = useState<License | null>(null);
    const [selections, setSelections] = useState<Selection[]>([]);
    const [searching, setSearching] = useState(false);
    const [docs, setDocs] = useState<Record<DocKey, any[]>>({} as any);
    const [isEditMode, setIsEditMode] = useState(false);

    // ---------- NEW: preview modal ----------
    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewLicenseId, setPreviewLicenseId] = useState<string | null>(null);

    // ---------- Document handlers ----------
    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers({
        form,
        setUploadDocuments: setDocs,
        id: amendmentApplication?.id || '',
        authHeader: `Bearer ${token}`,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'purchaseOfTheFirm.requiredDocs',
    });

    // initialise empty doc containers
    useEffect(() => {
        setDocs(Object.keys(REQUIRED_DOCS).reduce((acc, k) => ({ ...acc, [k]: [] }), {} as any));
    }, []);

    // ---------- Search ----------
    const [isLicenseFound, setLicenseFound] = useState<boolean>(false);
    const search = useCallback(async () => {
        const q = query.trim();
        if (!q) {
            setResults([]);
            return;
        }
        setSearching(true);
        showLoading();
        try {
            const res = await searchSeedsLicensesByLicenseNumberOrFirmName(q, token);
            setResults(res as License[]);
            if (!res.length) {
                setLicenseFound(true);
            } else {
                setLicenseFound(false);
            }
        } catch (e) {
            handleApiError(e);
            setResults([]);
        } finally {
            setSearching(false);
            hideLoading();
        }
    }, [query, token]);

    // ---------- License actions ----------
    const selectLicense = useCallback(
        (lic: License) => {
            setSelectedLicense(lic);
            setValue('purchaseOfTheFirm.selectedLicense', lic.licenseNumber);
            setResults([]);
            setQuery('');
            setIsEditMode(true);
        },
        [setValue]
    );

    const removeLicense = useCallback(() => {
        setSelectedLicense(null);
        setSelections([]);
        resetField('purchaseOfTheFirm.selectedLicense');
        resetField('purchaseOfTheFirm.selectedCropsAndVarieties');
        resetField('purchaseOfTheFirm.selectedLicenses');
        setIsEditMode(false);
    }, [resetField]);

    const toggle = useCallback(
        (crop: string, variety: string) => {
            if (!selectedLicense) return;

            setSelections((prev) => {
                const exists = prev.some((s) => s.crop === crop && s.variety === variety);

                let newSelections: Selection[];
                if (exists) {
                    newSelections = prev.filter((s) => !(s.crop === crop && s.variety === variety));
                } else {
                    newSelections = [
                        ...prev,
                        {
                            crop,
                            variety,
                            licenseId: selectedLicense.id,
                            licenseNumber: selectedLicense.licenseNumber,
                        },
                    ];
                }

                setValue(
                    'purchaseOfTheFirm.selectedCropsAndVarieties',
                    newSelections.map(({ licenseId, licenseNumber, ...rest }) => rest)
                );
                trigger('purchaseOfTheFirm.selectedCropsAndVarieties');
                return newSelections;
            });
        },
        [selectedLicense, setValue]
    );

    // ---------- Load from amendmentApplication (EDIT) ----------
    useEffect(() => {
        const data = amendmentApplication.amendmentData?.purchaseOfTheFirm;
        if (!data?.selectedLicense) return;

        (async () => {
            showLoading();
            const all = await searchSeedsLicensesByLicenseNumberOrFirmName(data.selectedLicense, token);
            const lic = all.find((l: any) => l.licenseNumber === data.selectedLicense) as License | undefined;
            if (lic) {
                setSelectedLicense(lic);
                setIsEditMode(true);
                setValue('purchaseOfTheFirm.selectedLicense', lic.licenseNumber);

                if (data.selectedCropsAndVarieties?.length) {
                    const saved = data.selectedCropsAndVarieties.map((v: any) => ({
                        ...v,
                        licenseId: lic.id,
                        licenseNumber: lic.licenseNumber,
                    }));
                    setSelections(saved);
                }
            }
            hideLoading();
        })();
    }, [amendmentApplication, token, setValue]);

    // ---------- Keep form fields in sync ----------
    useEffect(() => {
        setValue(
            'purchaseOfTheFirm.selectedCropsAndVarieties',
            selections.map(({ licenseId, licenseNumber, ...rest }) => rest)
        );
        if (selectedLicense) {
            setValue('purchaseOfTheFirm.selectedLicenses', [
                { id: selectedLicense.id, licenseNumber: selectedLicense.licenseNumber },
            ]);
        }
    }, [selections, selectedLicense, setValue]);

    // ---------- Validation helper ----------
    const docsOk = Object.keys(REQUIRED_DOCS)
        .filter((k) => k !== 'otherRelevantDocuments')
        .every((k) => docs[k as DocKey]?.length > 0);

    // --------------------------------------------------------------------
    return (
        <div className="space-y-8">
            {/* ---------- Search ---------- */}
            {!isEditMode && (
                <Card className="p-6 mt-6">
                    <Text className="text-xl font-semibold mb-4">Search Firm / License</Text>
                    <div className="flex gap-3 max-w-md">
                        <Input
                            placeholder="Firm Name or License Number"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && search()}
                            disabled={searching || isEditMode}
                        />
                        <Button
                            onClick={search}
                            disabled={searching || !query.trim()}
                            className="bg-gradient-to-r from-[#4BBA5C] to-[#008F83] text-white"
                        >
                            <Search className="w-4 h-4 mr-2" />
                            {searching ? 'Searching...' : 'Search'}
                        </Button>
                    </div>
                    {isLicenseFound && (
                        <Card className="p-6 bg-blue-50 border-blue-200 mt-6">
                            <div className="flex justify-between items-center mb-2">
                                <Text className="text-lg font-bold text-red-400">No License Found</Text>
                            </div>
                        </Card>
                    )}
                    {results.length > 0 && (
                        <div className="mt-4 border rounded-md bg-white max-h-64 overflow-y-auto shadow-sm">
                            {results.map((lic) => (
                                <div
                                    key={lic.id}
                                    className="p-3 border-b hover:bg-gray-50 cursor-pointer flex justify-between last:border-b-0"
                                    onClick={() => selectLicense(lic)}
                                >
                                    <div>
                                        <Text className="font-medium">{lic.licenseNumber}</Text>
                                        <Text className="text-sm text-gray-600">{lic.firmName}</Text>
                                        {lic.saleAddress && (
                                            <Text className="text-xs text-gray-500">
                                                {typeof lic.saleAddress === 'string'
                                                    ? lic.saleAddress
                                                    : formatAddressWithName(lic.saleAddress)}
                                            </Text>
                                        )}
                                    </div>
                                    <Badge variant="outline" className="text-xs">
                                        {lic.source === 'legacy' ? 'Legacy' : 'Active'}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>
            )}

            {/* ---------- Selected License ---------- */}
            {selectedLicense && (
                <Card className="p-6 bg-blue-50 border-blue-200 mt-6">
                    <div className="flex justify-between items-center mb-2">
                        <Text className="text-lg font-bold text-olms-primary-dark-blue">Selected License</Text>
                        <div className="flex gap-2">
                            <Button variant="ghost" size="sm" onClick={removeLicense} className="text-red-600">
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                    <div className="p-3 bg-white rounded-lg border">
                        <Text className="font-medium">{selectedLicense.licenseNumber}</Text>
                        <Text className="text-sm text-gray-600">{selectedLicense.firmName}</Text>
                    </div>
                    <PreviewModal
                        key={selectedLicense.id}
                        label={'License Preview'}
                        onPreview={() => {
                            setPreviewLicenseId(selectedLicense.id);
                            setPreviewOpen(true);
                        }}
                    />
                </Card>
            )}

            {/* ---- NEW: preview modal ---- */}
            {previewOpen && previewLicenseId && selectedLicense && (
                <OlmsFormBPreviewModal
                    id={previewLicenseId}
                    token={token}
                    isOpen={previewOpen}
                    department={Department.SEEDS}
                    type={selectedLicense.type}
                    level={selectedLicense.level}
                    subCategory={selectedLicense.subCategory ?? ''}
                    category={selectedLicense.category ?? ''}
                    status="APPROVED"
                    isFormC={false}
                    onClose={() => setPreviewOpen(false)}
                />
            )}

            {/* ---------- Crops & Varieties ---------- */}
            <Card className="p-6">
                <Text className="text-lg font-semibold mb-6">
                    Select Crops & Varieties <span className="text-olms-secondary-red">*</span>
                </Text>

                {!selectedLicense ? (
                    <div className="text-center py-10 text-gray-500">
                        <AlertCircle className="w-10 h-10 mx-auto mb-3 text-gray-400" />
                        <Text>Please select a license first.</Text>
                    </div>
                ) : selectedLicense?.crops?.length === 0 ? (
                    <div className="text-center py-10 text-gray-500">
                        <Text>No crops available for this license.</Text>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {selectedLicense?.crops?.map((crop, index) => (
                            <div key={`${crop.name}-${index}`}>
                                <Text className="font-medium text-gray-700 mb-2">{toTitle(crop.name)}</Text>
                                <div className="flex flex-wrap gap-2">
                                    {crop.varieties.map((variety) => {
                                        const isSelected = selections.some((s) => s.crop === crop.name && s.variety === variety);

                                        return (
                                            <Badge
                                                key={variety}
                                                variant={isSelected ? 'default' : 'outline'}
                                                className={`rounded-[10px] cursor-pointer text-sm px-3 py-1.5 transition-all ${
                                                    isSelected
                                                        ? 'bg-gradient-to-r from-[#4BBA5C] to-[#008F83] text-white'
                                                        : 'bg-white text-black border hover:bg-gray-50'
                                                }`}
                                                onClick={() => toggle(crop.name, variety)}
                                            >
                                                {variety}
                                                {isSelected && (
                                                    <X
                                                        className="w-4 h-4 ml-1"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            toggle(crop.name, variety);
                                                        }}
                                                    />
                                                )}
                                            </Badge>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {(errors.purchaseOfTheFirm as any)?.selectedCropsAndVarieties && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-red-600" />
                        <Text className="text-red-600 text-sm">Select at least one crop and variety.</Text>
                    </div>
                )}
            </Card>

            {/* ------- Selected Crops and Varieties ----------- */}
            {selectedLicense && selectedLicense?.crops.length > 0 && (
                <Card className="p-6 mt-6">
                    <Text className="text-lg font-semibold mb-6">
                        Selected Crops & Varieties <span className="text-olms-secondary-red">*</span>
                    </Text>

                    {selections.length === 0 ? (
                        <Text className="text-gray-500">No crops or varieties selected yet.</Text>
                    ) : (
                        <div className="space-y-4">
                            {selections.map((selection, index) => (
                                <div
                                    key={`${selection.crop}-${selection.variety}-${index}`}
                                    className="border rounded-lg p-3 bg-gray-50"
                                >
                                    <Text className="font-medium text-gray-700">
                                        Crop: <span className="text-gray-900">{toTitle(selection.crop)}</span>
                                    </Text>
                                    <Text className="text-gray-700">
                                        Variety: <span className="text-gray-900">{selection.variety}</span>
                                    </Text>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>
            )}
            {/* ---------- Documents (kept intact) ---------- */}
            <Card className="p-6">
                <Text className="text-xl font-semibold mb-6">
                    Required Documents <span className="text-olms-secondary-red">*</span>
                </Text>
                <div className="space-y-5">
                    {Object.entries(REQUIRED_DOCS).map(([k, label]) => {
                        const key = k as DocKey;
                        return (
                            <div key={key}>
                                <OlmsFileUpload
                                    control={control}
                                    name={`purchaseOfTheFirm.requiredDocs.${key}`}
                                    label={key}
                                    text={label}
                                    selectedFiles={docs[key]?.map((d) => d.name) || []}
                                    onFileUpload={(files) => handleFilesUpload(files, key)}
                                    onRemove={(doc) =>
                                        handleFilesRemove(doc, key, amendmentApplication.id ?? '', amendmentApplication)
                                    }
                                />
                            </div>
                        );
                    })}
                </div>
            </Card>
        </div>
    );
}