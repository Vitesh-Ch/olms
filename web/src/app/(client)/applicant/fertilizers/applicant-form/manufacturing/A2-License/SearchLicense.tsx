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
import { getAllLegacyLicenseDataForApplicant } from '@/actions/legacy/fertilizers/fertilizersLegacyApplication';
import { formatDateDDMMYYYY } from '@/components/utils/helpers';
import { useSession } from 'next-auth/react';
import { FaSort } from 'react-icons/fa';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { LicenseData } from '@/actions/legacy/fertilizers/fertilizersLegacyApplicationMapper';

interface LicenseNumberModalProps {
    isOpen: boolean;
    onContinue: () => void;
    onClose: () => void;
}

const licenseNumberSchema = z.object({
    licenseNumber: z.string().min(3, { message: 'Please enter at least 3 characters.' }),
});

type LicenseNumberFormData = z.infer<typeof licenseNumberSchema>;

const A2LicenseSearchModal: React.FC<LicenseNumberModalProps> = ({ isOpen, onContinue, onClose }) => {
    const [loading, setLoading] = useState(false);
    const [matches, setMatches] = useState<LicenseData[]>([]);
    const [showMatches, setShowMatches] = useState(false);
    const [sortKey, setSortKey] = useState<string | null>(null);
    const [sortAsc, setSortAsc] = useState(true);
    const [selectedItems, setSelectedItems] = useState<string[]>([]);
    const router = useRouter();
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [selectedItem, setSelectedItem] = useState<LicenseData | null>(null);
    const [noMatches, setNoMatches] = useState(false); // NEW

    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();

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
            setSelectedItems([]);
            setSortKey(null);
            setSortAsc(true);
        }
    }, [isOpen, form]);

    const checkLicenseNumber = async (number: string): Promise<LicenseData[]> => {
        const response = await getAllLegacyLicenseDataForApplicant(number, accessToken);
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

    const handleAddNew = () => {};

    const sortedMatches = useMemo(() => {
        if (!sortKey) return matches;

        return [...matches].sort((a, b) => {
            let valA: any;
            let valB: any;

            switch (sortKey) {
                case 'oldLicenseNumber':
                    valA = a.licenseNumber || '';
                    valB = b.licenseNumber || '';
                    break;

                case 'dateOfLicenseIssue':
                    valA = a.dateOfIssue instanceof Date ? a.dateOfIssue : new Date(a.dateOfIssue ?? '1970-01-01');
                    valB = b.dateOfIssue instanceof Date ? b.dateOfIssue : new Date(b.dateOfIssue ?? '1970-01-01');
                    return sortAsc ? valB.getTime() - valA.getTime() : valA.getTime() - valB.getTime();
                case 'dateOfValidity':
                    valA = a.validity instanceof Date ? a.validity : new Date(a.validity ?? '1970-01-01');
                    valB = b.validity instanceof Date ? b.validity : new Date(b.validity ?? '1970-01-01');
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
            console.log('LegacyMatchedRepose', results);
            if (results.length >= 1) {
                setMatches(results);
                setShowMatches(true);
                setNoMatches(false);
            } else {
                setMatches([]);
                setShowMatches(false);
                setNoMatches(true);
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
                            {noMatches && <p style={{ color: 'red', marginTop: 8 }}>No matches found.</p>}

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
                                                                License Number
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
                                                        sortedMatches.map((item: LicenseData, index: number) => (
                                                            <TableRow key={index} className="hover:bg-gray-100">
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    <input
                                                                        type="radio"
                                                                        name="selectedLicense"
                                                                        checked={selectedIndex === index}
                                                                        onChange={() => {
                                                                            setSelectedIndex(index);
                                                                            setSelectedItem(sortedMatches[index]);
                                                                        }}
                                                                        className={`ms-2 me-2 h-4 w-4 appearance-none rounded-full border border-gray-400 
              
              checked:bg-green-600 checked:border-green-600`}
                                                                    />

                                                                    {item.licenseNumber || ''}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {item.licenseNumber || ''}
                                                                </TableCell>

                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {formatDateDDMMYYYY(item.dateOfIssue)}
                                                                </TableCell>
                                                                <TableCell className="p-4 whitespace-nowrap">
                                                                    {formatDateDDMMYYYY(item.validity)}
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
                                {loading ? 'Loading...' : showMatches ? 'Link' : 'Next'}
                            </Button>
                        </DialogFooter>
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    );
};

export default A2LicenseSearchModal;
