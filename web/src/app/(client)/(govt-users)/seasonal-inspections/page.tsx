'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { Heading } from '@/components/ui/typography';
import ExportModal from './ExportModal';
import { SearchBar } from '@/components/ui/searchbar';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Department } from '@prisma/client';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { fetchCompletedInspections, SeasonsInspectionReport } from '@/actions/seasonal/seasonalInspections';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Text } from '@/components/ui/typography';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { useSession } from 'next-auth/react';
import { getDistrictName, getMandalName, getSubDivisionName, getVillageName } from '@/components/utils/helpers';

const cardHeaderClass = 'flex justify-between w-full relative bg-[#E8F6FF] p-4 rounded-t-lg';
const cardTextClass = 'font-bold text-sm text-[#0B5F72]';
const cardContentTextClass = 'grid grid-cols-[100px_1fr] sm:grid-cols-[120px_1fr] gap-y-2 text-xs sm:text-sm text-[#0B5F72]';
const cardFooterButtonClass = 'flex items-center gap-2 font-medium text-xs sm:text-sm';
const buttonOutlineClass =
    'border border-[#0B5F72] text-[#0B5F72] rounded-[5px] px-3 py-1 sm:px-4 sm:py-2 hover:bg-[#0B5F72] hover:text-white transition-colors';
const buttonGradientClass =
    'bg-gradient-to-br from-[#4BBA5C] to-[#008F83] text-white rounded-[5px] px-4 py-2 hover:from-[#3AA84B] hover:to-[#007A6F] transition-colors';

export default function MySeasonalInspections() {
    const { data: session } = useSession();
    const handleApiError = useApiErrorHandler();
    const { showLoading, hideLoading } = useLoading();

    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<string>('ALL');
    const [seasonalInspectionData, setSeasonalInspectionData] = useState<SeasonsInspectionReport[]>([]);
    const [openAccordion, setOpenAccordion] = useState<string>(''); // State to track open accordion

    useEffect(() => {
        const getApplications = async () => {
            try {
                showLoading();
                const forms = await fetchCompletedInspections(undefined, session?.user.id, activeTab === 'ALL' ? undefined : activeTab as Department);
                console.log('forms hjfgjksdgfjks', forms)
                setSeasonalInspectionData(forms);
            } catch (error) {
                handleApiError(error);
            } finally {
                hideLoading();
            }
        };
        getApplications();
    }, [activeTab, session?.user.id]);

    const filteredInspections = useMemo(() => {
        if (searchQuery.length < 3) {
            return seasonalInspectionData;
        }
    
        const query = searchQuery.toLowerCase();
    
        return seasonalInspectionData.filter((item) =>
            item.seasonalDetails.some((seasonalDetail) =>
                seasonalDetail.licenseNumber.includes(searchQuery) ||
                seasonalDetail.firmName.includes(searchQuery) ||
                seasonalDetail.category.replaceAll('_', ' ').toLowerCase().includes(query) ||
                seasonalDetail.subCategory.replaceAll('_', ' ').toLowerCase().includes(query)
            )
        );
    }, [searchQuery, seasonalInspectionData]);

    return (
        <div className="max-w-full">
            <div className="min-h-screen py-24 sm:py-24 px-4 sm:px-6 lg:px-8">
                <div className="flex flex-row justify-between">
                    <Heading className="text-[#0B5F72] font-bold mb-4 text-lg sm:text-xl mt-2">Seasonal Inspections</Heading>
                    <ExportModal />
                </div>

                <div className="mt-5 w-full">
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mb-6 max-w-[600px]">
                        <TabsList className="grid grid-cols-4 h-auto sm:h-10 rounded-[10px] bg-gray-200 w-full">
                            <TabsTrigger
                                value="ALL"
                                className="rounded-[10px] data-[state=active]:bg-[#008F83] data-[state=active]:text-white px-4 py-1 text-sm sm:text-base"
                            >
                                All
                            </TabsTrigger>
                            <TabsTrigger
                                value={Department.SEEDS}
                                className="rounded-[10px] data-[state=active]:bg-[#008F83] data-[state=active]:text-white px-4 py-1 text-sm sm:text-base"
                            >
                                Seeds
                            </TabsTrigger>
                            <TabsTrigger
                                value={Department.FERTILIZERS}
                                className="rounded-[10px] data-[state=active]:bg-[#008F83] data-[state=active]:text-white px-4 py-1 text-sm sm:text-base"
                            >
                                Fertilizers
                            </TabsTrigger>
                            <TabsTrigger
                                value={Department.PESTICIDES}
                                className="rounded-[10px] data-[state=active]:bg-[#008F83] data-[state=active]:text-white px-4 py-1 text-sm sm:text-base"
                            >
                                Pesticides
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>

                    <div className="flex flex-col sm:flex-row gap-4 mb-6 items-start sm:items-center justify-between">
                        <div className="w-full sm:w-96">
                            <SearchBar
                                placeholder="Search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                iconPosition="right"
                                className="w-full"
                                iconClassName="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-3 sm:w-5 sm:h-4"
                            />
                        </div>
                    </div>

                    {filteredInspections.length === 0 ? (
                        <div>No inspection reports found</div>
                    ) : (
                        filteredInspections.map((item, index) => {
                            return (
                                <div key={index} className='mt-8 shadow-md bg-white pl-3 pr-3 opacity-100 border-b border-gray-200 last:border-b-0'>
                                    <Accordion
                                        type="single"
                                        collapsible
                                        className="w-full p-3"
                                        value={openAccordion}
                                        onValueChange={setOpenAccordion}
                                    >
                                        <AccordionItem value={`${index}`}>
                                            <AccordionTrigger className="py-2">
                                                <div className="flex w-full items-center justify-between">
                                                    <Text className="text-sm flex-1 pr-4">{item.sesaonName}</Text>
                                                    <Text className="text-sm pr-4">{item.completedCount}/{item.totalCount}</Text>
                                                </div>
                                            </AccordionTrigger>
                                            <AccordionContent>
                                                <div className="w-full mt-4">
                                                    {item.seasonalDetails.length > 0 ? (
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                                                            {item.seasonalDetails.map((seasonalDetail, seasonalDetailIndex) => {
                                                                const parts = [
                                                                    seasonalDetail.address.doorNo,
                                                                    seasonalDetail.address.location,
                                                                    getVillageName(seasonalDetail.address.district || '', seasonalDetail.address.mmc || '', seasonalDetail.address.vtc || ''),
                                                                    getSubDivisionName(seasonalDetail.address.district || '', seasonalDetail.address.subDivision || ''),
                                                                    getMandalName(seasonalDetail.address.district || '', seasonalDetail.address.mmc || ''),
                                                                    getDistrictName(seasonalDetail.address.district),
                                                                    seasonalDetail.address.pinCode || seasonalDetail.address.pinCode
                                                                ];
                                                                const addressString = seasonalDetail.address
                                                                    ? parts.filter(p => p && p.trim() !== '').join(', ')
                                                                    : 'N/A';

                                                                return (
                                                                    <Card
                                                                        key={seasonalDetailIndex}
                                                                        className="border bg-white shadow-md rounded-lg overflow-hidden h-full"
                                                                    >
                                                                        <CardHeader className={cardHeaderClass}>
                                                                            <div className="flex w-full items-center justify-between">
                                                                                <Text className="text-xs sm:text-sm font-bold text-[#0B5F72]">
                                                                                    License Number:{' '}
                                                                                    <span className="font-bold text-[#4BBA5C]">
                                                                                        {seasonalDetail.licenseNumber}
                                                                                    </span>
                                                                                </Text>
                                                                            </div>
                                                                        </CardHeader>
                                                                        <CardContent className="p-4">
                                                                            <div className={cardContentTextClass}>
                                                                                <span className={cardTextClass}>Firm Name:</span>{' '}
                                                                                {seasonalDetail.firmName || 'N/A'}
                                                                            </div>
                                                                            <div className={cardContentTextClass}>
                                                                                <span className={cardTextClass}>Category:</span>{' '}
                                                                                {seasonalDetail.department === Department.FERTILIZERS ? seasonalDetail.subCategory?.replace(/_/g, ' ') || 'N/A' : seasonalDetail.category?.replace(/_/g, ' ') || 'N/A'}
                                                                            </div>
                                                                            <div className={cardContentTextClass}>
                                                                                <span className={cardTextClass}>Address:</span>{' '}
                                                                                <span>{addressString}</span>
                                                                            </div>
                                                                            <div className={cardContentTextClass}>
                                                                                <span className={cardTextClass}>Status:</span>{' '}
                                                                                {seasonalDetail.status?.replace(/_/g, ' ') || 'N/A'}
                                                                            </div>
                                                                        </CardContent>
                                                                    </Card>
                                                                );
                                                            })}
                                                        </div>
                                                    ) : (
                                                        <Text className="w-full text-center text-gray-500 text-sm sm:text-base">
                                                            No matching inspections found.
                                                        </Text>
                                                    )}
                                                </div>
                                            </AccordionContent>
                                        </AccordionItem>
                                    </Accordion>
                                </div>
                            )
                        })
                    )}
                </div>
            </div>
        </div>
    );
}