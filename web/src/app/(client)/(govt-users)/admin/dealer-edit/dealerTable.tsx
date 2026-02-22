'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { FaSort, FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { Search, MoreVertical } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { getAllApplicants } from '@/actions/applicant/applicant';
import { Applicant } from '@/sharedinterfaces/applicant/Applicant.interface';
import { decryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';

const ActionMenu: React.FC<{ dealer: Applicant }> = ({ dealer }) => {
    const router = useRouter();

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-gray-100 rounded-full">
                    <MoreVertical className="h-4 w-4 text-gray-600" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-40 p-1" align="end">
                <div className="space-y-1">
                    <Button
                        variant="ghost"
                        className="w-full justify-start text-left text-sm font-medium hover:bg-gray-100"
                        onClick={() => router.push(`/admin/dealer-edit/dealer/${dealer.id}`)}
                    >
                        Update
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    );
};

const columns = [
    { key: 'fullName', label: 'Dealer/Owner Name', isSortable: true },
    { key: 'newPhone', label: 'Phone Number', isSortable: true },
    { key: 'aadharNumber', label: 'Aadhaar Number', isSortable: true },
    { key: 'action', label: 'Action', isSortable: false },
];

export default function DealerTable() {
    const [dealers, setDealers] = useState<Applicant[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortKey, setSortKey] = useState<string | null>(null);
    const [sortAsc, setSortAsc] = useState(true);
    const [page, setPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [isLoading, setIsLoading] = useState(true);
    const handleApiError = useApiErrorHandler();
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';

    useEffect(() => {
        const fetchDealers = async () => {
            if (!accessToken) return;
            try {
                setIsLoading(true);
                const data = await getAllApplicants(accessToken);
                console.log("data", data)
                setDealers(data);
            } catch (error) {
                handleApiError(error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDealers();
    }, []);

    const handleSort = (key: string) => {
        if (sortKey === key) setSortAsc(!sortAsc);
        else {
            setSortKey(key);
            setSortAsc(true);
        }
    };

    const filteredAndSortedData = useMemo(() => {
        let result = [...dealers];

        if (searchTerm.trim()) {
            const term = searchTerm.toLowerCase();
            result = result.filter((d) =>
                [d.fullName, d.mobileNumber, d.aadharNumber].some((field) => field?.toLowerCase().includes(term))
            );
        }

        if (sortKey) {
            result.sort((a, b) => {
                let valA = '';
                let valB = '';

                switch (sortKey) {
                    case 'fullName':
                        valA = a.fullName || '';
                        valB = b.fullName || '';
                        break;
                    case 'newPhone':
                        valA = a.mobileNumber || '';
                        valB = b.mobileNumber || '';
                        break;
                    case 'aadharNumber':
                        valA = a.aadharNumber || '';
                        valB = b.aadharNumber || '';
                        break;
                }
                return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
            });
        }

        return result;
    }, [dealers, searchTerm, sortKey, sortAsc]);

    const totalItems = filteredAndSortedData.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const paginatedData = filteredAndSortedData.slice((page - 1) * itemsPerPage, page * itemsPerPage);

    const renderPageNumbers = () => {
        const maxVisible = 5;
        let start = Math.max(1, page - Math.floor(maxVisible / 2));
        let end = Math.min(totalPages, start + maxVisible - 1);
        if (end - start + 1 < maxVisible) start = Math.max(1, end - maxVisible + 1);

        return Array.from({ length: end - start + 1 }, (_, i) => start + i).map((num) => (
            <Button
                key={num}
                onClick={() => setPage(num)}
                className={`mx-1 px-3 py-1.5 rounded text-sm ${page === num ? 'bg-[#008F83] text-white' : 'bg-white text-black border'}`}
            >
                {num}
            </Button>
        ));
    };

    return (
        <div className="space-y-6">
            {/* Search */}
            <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                    <Search className="w-4 h-4 text-gray-500" size={20} />
                    <Input
                        placeholder="Search by name, firm, mobile or Aadhaar"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setPage(1);
                        }}
                        className="w-80 h-10"
                    />
                </div>
                <div className="text-sm text-gray-600">
                    Total: <strong>{totalItems}</strong> dealers
                </div>
            </div>

            {/* Table */}
            <div className="border border-[#EAEAEA] rounded-xl overflow-hidden bg-white shadow-sm">
                <Table className="min-w-full">
                    <TableHeader className="bg-[#008F83] text-white">
                        <TableRow>
                            {columns.map((col) => (
                                <TableHead
                                    key={col.key}
                                    onClick={() => col.isSortable && handleSort(col.key)}
                                    className={`cursor-${col.isSortable ? 'pointer' : 'default'} select-none p-4 text-left font-medium`}
                                >
                                    <div className="flex items-center gap-2">
                                        {col.label}
                                        {col.isSortable && <FaSort size={16} />}
                                    </div>
                                </TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-12 text-gray-500">
                                    Loading dealers...
                                </TableCell>
                            </TableRow>
                        ) : paginatedData.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-12 text-gray-500">
                                    No dealers found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            paginatedData.map((dealer) => (
                                <TableRow key={dealer.id} className="hover:bg-gray-50 transition-colors">
                                    <TableCell className="p-4">{dealer.fullName}</TableCell>
                                    <TableCell className="p-4 font-medium text-green-700">
                                        {dealer.mobileNumber}
                                    </TableCell>
                                    <TableCell className="p-4 font-mono text-sm">
                                        {decryptAadhaar(dealer.aadharNumber) || '—'}
                                    </TableCell>
                                    <TableCell className="p-4">
                                        <ActionMenu dealer={dealer} />
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>

                {totalItems > 0 && (
                    <div className="flex flex-col sm:flex-row justify-between items-center p-4 border-t bg-gray-50">
                        <div className="text-sm text-gray-700 mb-3 sm:mb-0">
                            Showing {(page - 1) * itemsPerPage + 1} to {Math.min(page * itemsPerPage, totalItems)} of {totalItems}{' '}
                            entries
                            <select
                                value={itemsPerPage}
                                onChange={(e) => {
                                    setItemsPerPage(Number(e.target.value));
                                    setPage(1);
                                }}
                                className="ml-3 px-2 py-1 border rounded text-sm"
                            >
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={30}>30</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-2">
                            <Button
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="p-2 bg-white border hover:bg-gray-100 disabled:opacity-50"
                            >
                                <FaArrowLeft />
                            </Button>
                            {renderPageNumbers()}
                            <Button
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="p-2 bg-white border hover:bg-gray-100 disabled:opacity-50"
                            >
                                <FaArrowRight />
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
