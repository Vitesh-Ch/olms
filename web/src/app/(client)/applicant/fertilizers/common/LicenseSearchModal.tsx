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
import { formatDateDDMMYYYY, getDistrictName, getMandalName, getSubDivisionName, toTitleCase } from '@/components/utils/helpers';
import { useSession } from 'next-auth/react';
import { FaSort } from 'react-icons/fa';
import { getAllLegacyLicenseDataForApplicant } from '@/actions/legacy/fertilizers/fertilizersLegacyApplication';
import { SearchLicenseDetails } from '@/actions/legacy/fertilizers/fertilizersLegacyApplicationMapper';

interface LicenseSearchModalProps {
    isOpen: boolean;
    onContinue: () => void;
    onClose: () => void;
    onLicenseSelect: (license: SearchLicenseDetails) => void;
}

const licenseNumberSchema = z.object({
    licenseNumber: z.string().min(3, { message: 'Please enter at least 3 characters.' }),
});

type LicenseNumberFormData = z.infer<typeof licenseNumberSchema>;

const LicenseSearchModal: React.FC<LicenseSearchModalProps> = ({ isOpen, onContinue, onClose, onLicenseSelect }) => {
    const [loading, setLoading] = useState(false);
    const [matches, setMatches] = useState<SearchLicenseDetails[]>([]);
    const [showMatches, setShowMatches] = useState(false);
    const [sortKey, setSortKey] = useState<string | null>(null);
    const [sortAsc, setSortAsc] = useState(true);
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [selectedItem, setSelectedItem] = useState<SearchLicenseDetails | null>(null);
    const [noMatches, setNoMatches] = useState(false); // NEW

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
            form.clearErrors();
            form.reset();
            setMatches([]);
            setShowMatches(false);
            setSortKey(null);
            setSortAsc(true);
        }
    }, [isOpen, form]);

    const checkLicenseNumber = async (number: string): Promise<SearchLicenseDetails[] | undefined> => {
        const response = await getAllLegacyLicenseDataForApplicant(number, accessToken);
        if (response) {
            return response;
        }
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
                case 'licenseNumber':
                    valA = a.licenseNumber || '';
                    valB = b.licenseNumber || '';
                    break;
                case 'firmName':
                    valA = a.firmName || '';
                    valB = b.firmName || '';
                    break;
                case 'mandal':
                    valA = a.mandal || '';
                    valB = b.mandal || '';
                    break;

                case 'district':
                    valA = a.district || '';
                    valB = b.district || '';
                    break;
                case 'subDivision':
                    valA = a.subDivision || '';
                    valB = b.subDivision || '';
                    break;
                case 'category':
                    valA = a.category || '';
                    valB = b.category || '';
                    break;
                case 'subCategory':
                    valA = a.subCategory || '';
                    valB = b.subCategory || '';
                    break;
                case 'licenseIssueDate':
                    valA = a.licenseIssueDate instanceof Date ? a.licenseIssueDate : new Date(a.licenseIssueDate ?? '1970-01-01');
                    valB = b.licenseIssueDate instanceof Date ? b.licenseIssueDate : new Date(b.licenseIssueDate ?? '1970-01-01');
                    return sortAsc ? valB.getTime() - valA.getTime() : valA.getTime() - valB.getTime();
                case 'licenseValidity':
                    valA = a.licenseValidity instanceof Date ? a.licenseValidity : new Date(a.licenseValidity ?? '1970-01-01');
                    valB = b.licenseValidity instanceof Date ? b.licenseValidity : new Date(b.licenseValidity ?? '1970-01-01');
                    return sortAsc ? valB.getTime() - valA.getTime() : valA.getTime() - valB.getTime();
                default:
                    valA = '';
                    valB = '';
            }

            return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
        });
    }, [matches, sortKey, sortAsc]);

    const onSubmit = async (data: LicenseNumberFormData) => {
        if (matches.length == 0) {
            setLoading(true);
            try {
                const results = await checkLicenseNumber(data.licenseNumber);
                if (results && results.length >= 1) {
                    setMatches(results);
                    setShowMatches(true);
                    setNoMatches(false);
                } else {
                    setMatches([]);
                    setShowMatches(false);
                    if (licenseNoWatch.length >= 3) {
                        setNoMatches(true);
                    }
                }
            } catch (err) {
                form.setError('licenseNumber', {
                    type: 'manual',
                    message: 'Error checking license number. Please try again.',
                });
            } finally {
                setLoading(false);
            }
        } else {
            if (selectedItem != null && selectedItem.licenseNumber) {
                onLicenseSelect(selectedItem);
                onClose();
                setMatches([]);
                setShowMatches(false);
                setSelectedIndex(null);
            }
        }
    };

    useEffect(() => {
        if (isOpen && showMatches) {
            setShowMatches(false);
            setMatches([]);
        } else if (licenseNoWatch.length <= 3) {
            setNoMatches(false);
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
                            {noMatches && (
                                <p style={{ color: 'red', marginTop: 8 }}>No matches found. Please contact your concerned MAO</p>
                            )}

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
                                                        sortedMatches.map((item: SearchLicenseDetails, index: number) => (
                                                            <TableRow key={index} className="hover:bg-gray-100">
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    <input
                                                                        type="radio"
                                                                        name="selectedLicense"
                                                                        checked={selectedIndex === index}
                                                                        disabled={item.isExpired === true}
                                                                        onChange={() => {
                                                                            setSelectedIndex(index);
                                                                            setSelectedItem(sortedMatches[index]);
                                                                        }}
                                                                        className={`ms-2 me-2 h-4 w-4 appearance-none rounded-full border border-gray-400 
              
              checked:bg-green-600 checked:border-green-600`}
                                                                    />

                                                                    {item.oldLicenseNumber || ''} {item.isExpired === true && <span className="text-red-500 ms-2">(Expired)</span>}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {item.licenseNumber || ''}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {item.firmName || ''}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {getMandalName(item.district, item.mandal) || ''}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {getSubDivisionName(item.district, item.subDivision) || ''}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {getDistrictName(item.district) || ''}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {item.category || ''}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {item.subCategory || ''}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {formatDateDDMMYYYY(item.licenseIssueDate)}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {formatDateDDMMYYYY(item.licenseValidity)}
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
                                type={'button'}
                                onClick={form.handleSubmit(onSubmit)}
                                disabled={!form.formState.isValid || loading}
                                className="w-[252px] h-[50px] text-white rounded-[5px] shadow-md hover:opacity-90"
                                style={{
                                    background:
                                        'transparent linear-gradient(248deg, #4BBA5C 0%, #008F83 100%) 0% 0% no-repeat padding-box',
                                    opacity: form.formState.isValid ? 1 : 0.5,
                                }}
                            >
                                {loading ? 'Loading...' : showMatches ? 'Add' : 'Search'}
                            </Button>
                        </DialogFooter>
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    );
};

export default LicenseSearchModal;
