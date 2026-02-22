import React, { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { OlmsFormInput } from '@/components/olmsInputField';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Text } from '@/components/ui/typography';
import { useRouter } from 'next/navigation';
import { getLegacyFertilizerByOldLicenseNumber } from '@/actions/legacy/fertilizers/fertilizersLegacyApplication';
import { LegacyFertilizerDetails } from '@/sharedinterfaces/legacy/legacy.interface';
import { formatDateDDMMYYYY, getDistrictName, getMandalName, getSubDivisionName, toTitleCase } from '@/components/utils/helpers';
import { useSession } from 'next-auth/react';
import { Checkbox } from '@/components/ui/checkbox';
import { FaSort } from 'react-icons/fa';
import { RxCross2 } from 'react-icons/rx';

interface LicenseNumberModalProps {
    isOpen: boolean;
    onContinue: () => void;
    onClose: () => void;
}

const licenseNumberSchema = z.object({
    licenseNumber: z.string().min(3, { message: 'Please enter at least 3 characters.' }),
});

type LicenseNumberFormData = z.infer<typeof licenseNumberSchema>;

const LicenseNumberModal: React.FC<LicenseNumberModalProps> = ({ isOpen, onContinue, onClose }) => {
    const [loading, setLoading] = useState(false);
    const [matches, setMatches] = useState<LegacyFertilizerDetails[]>([]);
    const [showMatches, setShowMatches] = useState(false);
    const [sortKey, setSortKey] = useState<string | null>(null);
    const [sortAsc, setSortAsc] = useState(true);
    const [selectedItems, setSelectedItems] = useState<string[]>([]);
    const router = useRouter();
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';

    const form = useForm<LicenseNumberFormData>({
        resolver: zodResolver(licenseNumberSchema),
        mode: 'all',
        defaultValues: {
            licenseNumber: '',
        },
    });

    const { watch } = form;
    const licenseNoWatch = watch('licenseNumber');

    useEffect(() => {
        if (isOpen) {
            form.reset({ licenseNumber: '' });
            setMatches([]);
            setShowMatches(false);
            setSelectedItems([]);
            setSortKey(null);
            setSortAsc(true);
        }
    }, [isOpen, form]);

    const checkLicenseNumber = async (number: string): Promise<LegacyFertilizerDetails[]> => {
        const response = await getLegacyFertilizerByOldLicenseNumber(number, accessToken);
        return response;
    };

    const handleSort = (key: string) => {
        if (sortKey === key) {
            setSortAsc(!sortAsc);
        } else {
            setSortKey(key);
            setSortAsc(true);
        }
    };

    const sortedMatches = useMemo(() => {
        if (!sortKey) return matches;

        return [...matches].sort((a, b) => {
            let valA: any;
            let valB: any;

            switch (sortKey) {
                case 'oldLicenseNumber':
                    valA = a.oldLicenseNumber || '';
                    valB = b.oldLicenseNumber || '';
                    break;
                case 'newLicenseNumber':
                    valA = a.licenseNumber || '';
                    valB = b.licenseNumber || '';
                    break;
                case 'firmName':
                    valA = a.formData?.firmDetails?.firmName || '';
                    valB = b.formData?.firmDetails?.firmName || '';
                    break;
                case 'mandal':
                    valA = a.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.mmc || '';
                    valB = b.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.mmc || '';
                    break;
                case 'subDivision':
                    valA = a.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.subDivision || '';
                    valB = b.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.subDivision || '';
                    break;
                case 'district':
                    valA = a.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.district || '';
                    valB = b.formData?.fertilizersQualificationPremisesInfo?.applicantPremises?.district || '';
                    break;
                case 'licenseCategory':
                    valA = a.category || '';
                    valB = b.category || '';
                    break;
                case 'licenseType':
                    valA = a.subCategory || '';
                    valB = b.subCategory || '';
                    break;
                case 'dateOfLicenseIssue':
                    valA =
                        a.dateOfLicenseIssue instanceof Date
                            ? a.dateOfLicenseIssue
                            : new Date(a.dateOfLicenseIssue ?? '1970-01-01');
                    valB =
                        b.dateOfLicenseIssue instanceof Date
                            ? b.dateOfLicenseIssue
                            : new Date(b.dateOfLicenseIssue ?? '1970-01-01');
                    return sortAsc ? valB.getTime() - valA.getTime() : valA.getTime() - valB.getTime();
                case 'dateOfValidity':
                    valA = a.dateOfValidity instanceof Date ? a.dateOfValidity : new Date(a.dateOfValidity ?? '1970-01-01');
                    valB = b.dateOfValidity instanceof Date ? b.dateOfValidity : new Date(b.dateOfValidity ?? '1970-01-01');
                    return sortAsc ? valB.getTime() - valA.getTime() : valA.getTime() - valB.getTime();
                default:
                    valA = '';
                    valB = '';
            }

            return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
        });
    }, [matches, sortKey, sortAsc]);

    const onSubmit = async (data: LicenseNumberFormData) => {
        setLoading(true);
        try {
            const results = await checkLicenseNumber(data.licenseNumber);
            setMatches(results);

            if (results.length > 0) {
                setShowMatches(true);
            } else {
                router.push(`/legacy-data/legacy-fertilizers?oldLicenseNumber=${licenseNoWatch}`);
            }
        } catch (err) {
            form.setError('licenseNumber', {
                type: 'manual',
                message: 'Error checking license number. Please try again.',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleAddNew = () => {
        router.push(`/legacy-data/legacy-fertilizers?oldLicenseNumber=${licenseNoWatch}`);
    };

    useEffect(() => {
        if (isOpen && showMatches) {
            setShowMatches(false);
            setMatches([]);
            setSelectedItems([]);
        }
    }, [licenseNoWatch, isOpen]);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className={`p-6 sm:p-12 ${showMatches ? 'max-w-7xl' : ''} w-full`}>
                <DialogHeader>
                    <DialogTitle className="h-[33px] mt-4 text-center font-semibold text-[24px] leading-[20px] text-[#0B5F72] opacity-100">
                        Enter license number
                    </DialogTitle>
                </DialogHeader>

                <FormProvider {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <div className={`my-4 ${showMatches ? 'w-[1200px]' : ''}`}>
                            <OlmsFormInput
                                control={form.control}
                                name="licenseNumber"
                                placeholder="Enter License Number"
                                isCaseSensitive={true}
                            />

                            {showMatches && matches.length > 0 && (
                                <div className="mt-4">
                                    <Text className="text-sm text-[#FF0000] font-medium">
                                        {matches.length} {matches.length === 1 ? 'match' : 'matches'} found
                                    </Text>
                                    <div className="mt-4 mb-6 border p-3 rounded bg-[#F7F7F7] overflow-y-auto max-h-96">
                                        <div className="overflow-x-auto">
                                            <Table className="min-w-[300px]">
                                                <TableHeader className="bg-[#008F83] text-white">
                                                    <TableRow>
                                                        <TableHead
                                                            onClick={() => handleSort('oldLicenseNumber')}
                                                            className="cursor-pointer p-4 whitespace-nowrap"
                                                        >
                                                            <div className="flex items-center gap-1">
                                                                Old License Number
                                                                <FaSort size={20} />
                                                            </div>
                                                        </TableHead>
                                                        <TableHead
                                                            onClick={() => handleSort('newLicenseNumber')}
                                                            className="cursor-pointer p-4 whitespace-nowrap"
                                                        >
                                                            <div className="flex items-center gap-1">
                                                                New License Number
                                                                <FaSort size={20} />
                                                            </div>
                                                        </TableHead>
                                                        <TableHead
                                                            onClick={() => handleSort('firmName')}
                                                            className="cursor-pointer p-4 whitespace-nowrap min-w-[200px]"
                                                        >
                                                            <div className="flex items-center gap-1">
                                                                Firm Name
                                                                <FaSort size={20} />
                                                            </div>
                                                        </TableHead>
                                                        <TableHead
                                                            onClick={() => handleSort('mandal')}
                                                            className="cursor-pointer p-4 whitespace-nowrap"
                                                        >
                                                            <div className="flex items-center gap-1">
                                                                Mandal
                                                                <FaSort size={20} />
                                                            </div>
                                                        </TableHead>
                                                        <TableHead
                                                            onClick={() => handleSort('subDivision')}
                                                            className="cursor-pointer p-4 whitespace-nowrap"
                                                        >
                                                            <div className="flex items-center gap-1">
                                                                Sub Division
                                                                <FaSort size={20} />
                                                            </div>
                                                        </TableHead>
                                                        <TableHead
                                                            onClick={() => handleSort('district')}
                                                            className="cursor-pointer p-4 whitespace-nowrap"
                                                        >
                                                            <div className="flex items-center gap-1">
                                                                District
                                                                <FaSort size={20} />
                                                            </div>
                                                        </TableHead>
                                                        <TableHead
                                                            onClick={() => handleSort('licenseCategory')}
                                                            className="cursor-pointer p-4 whitespace-nowrap"
                                                        >
                                                            <div className="flex items-center gap-1">
                                                                License Category
                                                                <FaSort size={20} />
                                                            </div>
                                                        </TableHead>
                                                        <TableHead
                                                            onClick={() => handleSort('licenseType')}
                                                            className="cursor-pointer p-4 whitespace-nowrap"
                                                        >
                                                            <div className="flex items-center gap-1">
                                                                License Type
                                                                <FaSort size={20} />
                                                            </div>
                                                        </TableHead>
                                                        <TableHead
                                                            onClick={() => handleSort('dateOfLicenseIssue')}
                                                            className="cursor-pointer p-4 whitespace-nowrap"
                                                        >
                                                            <div className="flex items-center gap-1">
                                                                License Issued
                                                                <FaSort size={20} />
                                                            </div>
                                                        </TableHead>
                                                        <TableHead
                                                            onClick={() => handleSort('dateOfValidity')}
                                                            className="cursor-pointer p-4 whitespace-nowrap"
                                                        >
                                                            <div className="flex items-center gap-1">
                                                                License Validity
                                                                <FaSort size={20} />
                                                            </div>
                                                        </TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {loading ? (
                                                        <TableRow>
                                                            <TableCell colSpan={11} className="text-center p-4">
                                                                Loading...
                                                            </TableCell>
                                                        </TableRow>
                                                    ) : sortedMatches.length === 0 ? (
                                                        <TableRow>
                                                            <TableCell colSpan={11} className="text-center p-4">
                                                                No matches found.
                                                            </TableCell>
                                                        </TableRow>
                                                    ) : (
                                                        sortedMatches.map((item: LegacyFertilizerDetails, index: number) => (
                                                            <TableRow key={index} className="hover:bg-gray-100">
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {item.oldLicenseNumber || ''}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {item.licenseNumber || ''}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {item.formData?.firmDetails?.firmName || ''}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {getMandalName(
                                                                        item.formData?.fertilizersQualificationPremisesInfo
                                                                            ?.applicantPremises?.district,
                                                                        item.formData?.fertilizersQualificationPremisesInfo
                                                                            ?.applicantPremises?.mmc
                                                                    ) || ''}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {toTitleCase(
                                                                        getSubDivisionName(
                                                                            item.formData?.fertilizersQualificationPremisesInfo
                                                                                ?.applicantPremises?.district,
                                                                            item.formData?.fertilizersQualificationPremisesInfo
                                                                                ?.applicantPremises?.subDivision
                                                                        )
                                                                    ) || ''}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {getDistrictName(
                                                                        item.formData?.fertilizersQualificationPremisesInfo
                                                                            ?.applicantPremises?.district
                                                                    ) || ''}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {item.category || ''}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {item.subCategory || ''}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {formatDateDDMMYYYY(item.dateOfLicenseIssue)}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {formatDateDDMMYYYY(item.dateOfValidity)}
                                                                </TableCell>
                                                            </TableRow>
                                                        ))
                                                    )}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <DialogFooter className="justify-center items-center">
                            <Button
                                type={showMatches ? 'button' : 'submit'}
                                onClick={showMatches ? handleAddNew : undefined}
                                disabled={!form.formState.isValid || loading}
                                className="w-[252px] h-[50px] text-white rounded-[5px] shadow-md hover:opacity-90"
                                style={{
                                    background:
                                        'transparent linear-gradient(248deg, #4BBA5C 0%, #008F83 100%) 0% 0% no-repeat padding-box',
                                    opacity: form.formState.isValid ? 1 : 0.5,
                                }}
                            >
                                {loading ? 'Loading...' : showMatches ? 'Add New' : 'Next'}
                            </Button>
                        </DialogFooter>
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    );
};

export default LicenseNumberModal;
