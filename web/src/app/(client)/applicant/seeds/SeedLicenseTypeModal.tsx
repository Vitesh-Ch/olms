'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Text } from '@/components/ui/typography';
import { Button } from '@/components/ui/button';
import { DropdownMenuSearch } from '@/components/ui/dropdownmenu-search';
import { useForm, FormProvider } from 'react-hook-form';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { createApplication, deleteApplicationByID } from '@/actions/application/application';
import { Department } from '@/sharedutilities/enum/department';
import { Level } from '@/sharedutilities/enum/level';
import { Category } from '@/sharedutilities/enum/category';
import { SubCategory, Type } from '@/sharedutilities/enum/type';
import { ApplicationFormSearchParams } from '@/sharedinterfaces/additionalInterfaces/ApplicationFormSearchParams.interface';
import { getFertilizersDraftLicenses } from '@/actions/license/license';
import { useApiErrorHandler, useApiSuccessHandler } from '@/components/utils/error-handles';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';

interface CustomDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

const SeedLicenseTypeSelector: React.FC<CustomDialogProps> = ({ isOpen, onClose }) => {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const router = useRouter();
    const handleApiError = useApiErrorHandler();
    const successToast = useApiSuccessHandler();

    const methods = useForm<{ level: string; subCategory?: string }>({
        defaultValues: { level: 'district', subCategory: '' },
    });
    const { watch, setValue, reset } = methods;

    const level = watch('level');
    const subCategory = watch('subCategory');

    const [loading, setLoading] = useState(false);
    const [isDraftOpen, setDraftOpen] = useState(false);
    const [draftData, setDraftData] = useState<ApplicationFormSearchParams[]>([]);
    const [errorMessage, setErrorMessage] = useState('');

    const roles = [
        { value: 'notified', label: 'Notified' },
        { value: 'nonNotofied', label: 'Non-notified' },
        { value: 'both', label: 'Both' },
    ];

    useEffect(() => {
        if (isOpen) {
            reset({ level: 'district', subCategory: '' });
            setErrorMessage('');
            setDraftOpen(false);
            setDraftData([]);
        }
    }, [isOpen, reset]);

    const buildSearchParams = (): ApplicationFormSearchParams => {
        const applicantId = session?.user.id ?? '';
        const base = {
            department: Department.SEEDS,
            category: Category.MARKETING,
            type: Type.NEW,
            applicantId,
        };

        if (level === 'district') {
            return { ...base, level: Level.DISTRICT };
        }

        let subCat: SubCategory | undefined;
        if (subCategory === 'notified') subCat = SubCategory.NOTIFIED;
        else if (subCategory === 'nonNotofied') subCat = SubCategory.NON_NOTIFIED;
        else if (subCategory === 'both') subCat = SubCategory.BOTH;

        return { ...base, level: Level.STATE, subCategory: subCat };
    };

    const checkDrafts = async (): Promise<boolean> => {
        const params = buildSearchParams();
        try {
            const res = await getFertilizersDraftLicenses(params, accessToken);
            const filtered = res.filter(
                (draft) => draft.level === params.level && (!params.subCategory || draft.subCategory === params.subCategory)
            );
            if (filtered.length > 0) {
                setDraftData(filtered);
                setDraftOpen(true);
                return true;
            }
            return false;
        } catch (error) {
            handleApiError('Failed to fetch draft data');
            return false;
        }
    };

    const createAndNavigate = async (params: ApplicationFormSearchParams) => {
        const response = await createApplication(params, accessToken);
        if ('id' in response) {
            if (params.level === Level.DISTRICT) {
                router.push(`/applicant/seeds/applicant-form/district/${response.id}`);
            } else {
                const path =
                    params.subCategory === SubCategory.NOTIFIED
                        ? 'notified'
                        : params.subCategory === SubCategory.NON_NOTIFIED
                          ? 'non-notified'
                          : 'both';
                router.push(`/applicant/seeds/applicant-form/state/${path}/${response.id}`);
            }
        } else {
            handleApiError('Failed to create application');
        }
    };

    const handleSubmit = async () => {
        setErrorMessage('');
        if (level === 'state' && !subCategory) {
            setErrorMessage('Please select a seed type.');
            return;
        }

        setLoading(true);
        const hasDraft = await checkDrafts();
        if (!hasDraft) {
            await createAndNavigate(buildSearchParams());
        }
        setLoading(false);
    };

    const handleContinue = (draft: ApplicationFormSearchParams) => {
        if (!draft?.id) return;
        if (draft.level === Level.DISTRICT) {
            router.push(`/applicant/seeds/applicant-form/district/${draft.id}`);
        } else {
            const path =
                draft.subCategory === SubCategory.NOTIFIED
                    ? 'notified'
                    : draft.subCategory === SubCategory.NON_NOTIFIED
                      ? 'non-notified'
                      : 'both';
            router.push(`/applicant/seeds/applicant-form/state/${path}/${draft.id}`);
        }
        setDraftOpen(false);
    };
    const [isDeleted, setIsDeleted] = useState<boolean>(false);
    const handleDelete = async (draftToDelete: ApplicationFormSearchParams) => {
        setLoading(true);
        try {
            const delRes = await deleteApplicationByID(draftToDelete.id ?? '', accessToken);
            if (delRes?.isDeleted) {
                setDraftData((prev) => prev.filter((d) => d.id !== draftToDelete.id));
                successToast('Draft deleted successfully');
                setIsDeleted(true);
            } else {
                handleApiError('Failed to delete draft');
            }
        } catch (error) {
            handleApiError('Failed to delete draft');
        } finally {
            setLoading(false);
        }
    };

    const handleNew = async () => {
        setLoading(true);
        try {
            const newParams = buildSearchParams();
            await createAndNavigate(newParams);
        } catch (error) {
            handleApiError('Failed to create new application');
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status?: string): string => {
        switch (status) {
            case 'APPROVED':
                return '#4CAF50'; // Green - Success/positive
            case 'REJECTED':
                return '#F44336';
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

    const handleBack = () => {
        setDraftOpen(false);
    };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent className="max-h-[100vh] overflow-y-auto">
                    <DialogHeader>
                        <div className="flex justify-center">
                            <Image src={`/api/image?name=seedsLogo.png`} alt={'none'} width={75} height={75} />
                        </div>
                        <DialogTitle className="h-[33px] my-4 text-center font-semibold text-[24px] leading-[20px] text-[#0B5F72] opacity-100">
                            Choose the Seed License Type
                        </DialogTitle>
                        <DialogDescription className="h-[60px] text-center font-medium text-[14px] text-[#000000] opacity-100">
                            Apply for your Seed License in Andhra Pradesh seamlessly. Ensure compliance, promote quality seeds and
                            support sustainable agriculture growth.
                        </DialogDescription>
                    </DialogHeader>

                    <FormProvider {...methods}>
                        <RadioGroup
                            value={level}
                            onValueChange={(v) => {
                                setValue('level', v);
                                setValue('subCategory', '');
                                setErrorMessage('');
                            }}
                            className="flex justify-center gap-10 mb-4"
                        >
                            {['district', 'state'].map((opt) => (
                                <div
                                    key={opt}
                                    className="flex h-[50px] w-40 cursor-pointer items-center justify-center gap-6 rounded-[5px] border border-[#008F83] hover:bg-green-100"
                                    onClick={() => {
                                        setValue('level', opt);
                                        setValue('subCategory', '');
                                        setErrorMessage('');
                                    }}
                                >
                                    <RadioGroupItem
                                        value={opt}
                                        id={opt}
                                        className="cursor-pointer relative appearance-none w-5 h-5 border-2 border-[#008F83] rounded-full"
                                    />
                                    <Text className="text-[20px] font-bold leading-[20px] text-[#0B5F72]">
                                        {opt.charAt(0).toUpperCase() + opt.slice(1)}
                                    </Text>
                                </div>
                            ))}
                        </RadioGroup>

                        {level === 'state' && (
                            <div className="mb-4 px-12">
                                <DropdownMenuSearch
                                    name="subCategory"
                                    label="Type of the application"
                                    items={roles}
                                    onChange={(val) => {
                                        setValue('subCategory', val);
                                        setErrorMessage('');
                                    }}
                                />
                                {errorMessage && <p className="mt-2 text-sm text-red-500">{errorMessage}</p>}
                            </div>
                        )}
                    </FormProvider>

                    <DialogFooter className="flex justify-center">
                        <Button
                            onClick={handleSubmit}
                            disabled={loading}
                            loading={loading}
                            className="w-[252px] h-[50px] text-white rounded-[5px] shadow-md hover:opacity-90"
                            style={{
                                background:
                                    'transparent linear-gradient(248deg, #4BBA5C 0%, #008F83 100%) 0% 0% no-repeat padding-box',
                                opacity: 1,
                            }}
                        >
                            Apply now
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isDraftOpen} onOpenChange={setDraftOpen}>
                <DialogContent className="w-[80vw] max-w-[600px] h-[50vh] max-h-[90vh] overflow-y-auto">
                    <DialogHeader className="items-center justify-center">
                        <DialogTitle className="text-center mb-4">Existing Draft Applications</DialogTitle>
                        <DialogDescription className="text-center text-md">
                            {isDeleted && draftData.length === 0
                                ? "You don't have an existing drafts for this license type. Please click on go back!!"
                                : 'You have existing drafts for this license type. Please choose to continue or delete them.'}
                        </DialogDescription>
                        {isDeleted && draftData.length === 0 && (
                            <Button
                                variant="outline"
                                className="text-green-600 border-green-600 hover:bg-red-50 mt-6 w-40 "
                                onClick={handleBack}
                            >
                                Go Back
                            </Button>
                        )}
                    </DialogHeader>

                    <div className="space-y-6">
                        {draftData.map((draft) => (
                            <Card key={draft.id} className="shadow-sm border border-gray-200">
                                <CardHeader className="pb-2">
                                    <Text className="grid grid-cols-2">
                                        <span className="font-bold text-md leading-[24px] text-black">Application Id:</span>
                                        <span className="text-[#0B5F72] font-medium">{draft.referenceNo || 'N/A'}</span>
                                    </Text>
                                    <Text className="h-[9px] font-bold text-[9px] leading-[9px] tracking-normal text-[#C1C1C1] mb-2">
                                        Last update:{' '}
                                        {draft.lasteUpdate ? new Date(draft.lasteUpdate).toLocaleDateString() : 'N/A'}
                                    </Text>
                                </CardHeader>

                                <CardContent className="pb-4 space-y-1 text-sm pt-4">
                                    <Text className="grid grid-cols-2">
                                        <span className="font-bold text-md leading-[24px] text-black">Company Name:</span>
                                        <span className="text-[#0B5F72]">{draft.companyName || 'N/A'}</span>
                                    </Text>
                                    <Text className="grid grid-cols-2">
                                        <span className="font-bold text-md leading-[24px] text-black">Category:</span>
                                        <span className="text-gray-700">SEEDS({draft.level})</span>
                                    </Text>
                                    {draft.subCategory && (
                                        <Text className="grid grid-cols-2">
                                            <span className="font-bold text-md leading-[24px] text-black">SubCategory:</span>
                                            <span className="text-gray-700">{draft.subCategory}</span>
                                        </Text>
                                    )}
                                    <Text className="grid grid-cols-2">
                                        <span className="font-bold text-md leading-[24px] text-black">Status:</span>
                                        <span style={{ color: getStatusColor(draft.status), fontWeight: '600' }}>
                                            {draft.status?.replaceAll('_', ' ') || 'Unknown'}
                                        </span>
                                    </Text>
                                </CardContent>

                                <CardFooter className="flex justify-between gap-2 pt-4">
                                    {/* DELETE: removes draft */}
                                    <Button
                                        variant="outline"
                                        className="text-red-600 border-red-600 hover:bg-red-50"
                                        onClick={() => handleDelete(draft)}
                                        disabled={loading}
                                    >
                                        Delete
                                    </Button>

                                    <Button
                                        className="bg-green-500 hover:bg-green-600 text-white"
                                        onClick={handleNew}
                                        disabled={loading}
                                    >
                                        Start New
                                    </Button>

                                    <Button
                                        className="bg-green-500 hover:bg-green-600 text-white"
                                        onClick={() => handleContinue(draft)}
                                    >
                                        Continue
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

export default SeedLicenseTypeSelector;
