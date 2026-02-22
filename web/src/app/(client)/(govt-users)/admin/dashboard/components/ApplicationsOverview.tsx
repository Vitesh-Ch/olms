'use client';

import { useRouter } from 'next/navigation';
import { ApplicationOverview, Department } from '../../../../../../actions/dashboard/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { HiOutlineArrowDown, HiOutlineArrowUp } from 'react-icons/hi';
import { useState } from 'react';
import { Text } from '@/components/ui/typography';

interface ApplicationsOverviewProps {
    data: ApplicationOverview[];
    selectedDepartment: Department;
}

const SeedsCOLORS = {
    approved: '#2F4859',
    inProgress: '#00A674',
    onHold: '#007782',
    returned: '#4BBA5C',
    rejected: '#ff0000ff',
    total: '#6B7280',
};

const FertilizersCOLORS = {
    approved: '#CE8A02',
    inProgress: '#FFB300',
    onHold: '#9E6300',
    returned: '#4E1A00',
    rejected: '#ff0000ff',
    total: '#6B7280',
};

const PesticidesCOLORS = {
    approved: '#8C1B0D',
    inProgress: '#D45038',
    onHold: '#E4A08F',
    returned: '#C34164',
    rejected: '#ff0000ab',
    total: '#6B7280',
};

const getDepartmentTitle = (dept: Department) => {
    switch (dept) {
        case Department.SEEDS:
            return 'Seeds';
        case Department.FERTILIZERS:
            return 'Fertiliser';
        case Department.PESTICIDES:
            return 'Pesticides';
        default:
            return 'All';
    }
};

const getDepartmentColors = (dept: Department) => {
    switch (dept) {
        case Department.SEEDS:
            return SeedsCOLORS;
        case Department.FERTILIZERS:
            return FertilizersCOLORS;
        case Department.PESTICIDES:
            return PesticidesCOLORS;
        default:
            return SeedsCOLORS;
    }
};

const getPieData = (overview: ApplicationOverview, colors: any) => {
    const total = overview.totalApplications || 1; // Fallback to avoid division by zero
    return [
        {
            name: 'In Progress',
            value: overview.inProgress || 0,
            percentage: ((overview.inProgress / total) * 100).toFixed(1),
            color: colors.inProgress,
        },
        {
            name: 'Approved',
            value: overview.approved || 0,
            percentage: ((overview.approved / total) * 100).toFixed(1),
            color: colors.approved,
        },
        {
            name: 'On Hold',
            value: overview.onHold || 0,
            percentage: ((overview.onHold / total) * 100).toFixed(1),
            color: colors.onHold,
        },
        {
            name: 'Rejected',
            value: overview.rejected || 0,
            percentage: ((overview.rejected / total) * 100).toFixed(1),
            color: colors.rejected,
        },
        {
            name: 'Returned',
            value: overview.returned || 0,
            percentage: ((overview.returned / total) * 100).toFixed(1),
            color: colors.returned,
        },
    ];
};

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="bg-white border border-gray-200 rounded-lg p-3 shadow-md z-20 mb-60">
                <p className="font-medium text-gray-800">{data.name}</p>
                <p className="text-sm text-gray-600">
                    Applications: <span className="font-medium text-gray-800">{data.value.toLocaleString()}</span>
                </p>
            </div>
        );
    }
    return null;
};

function ApplicationCard({
    overview,
    onCardClick,
    selectedDepartment,
}: {
    overview: ApplicationOverview;
    onCardClick: () => void;
    selectedDepartment: Department;
}) {
    const COLORS = getDepartmentColors(overview.department);
    const pieData = getPieData(overview, COLORS);
    const [activeIndex, setActiveIndex] = useState<number | null>(null);

    const onPieEnter = (_: any, index: number) => {
        setActiveIndex(index);
    };

    const onPieLeave = () => {
        setActiveIndex(null);
    };

    return (
        <Card
            className="cursor-pointer hover:shadow-lg transition-shadow p-[-4px]"
            onClick={onCardClick}
            style={{ backgroundColor: 'white' }}
        >
            <CardHeader className="flex items-start">
                <div className="flex items-center gap-2">
                    <div
                        className={
                            overview.department === Department.SEEDS
                                ? `bg-gradient-to-tr from-[#008F83] to-[#4BBA5C] p-3 rounded-[10px]`
                                : overview.department === Department.FERTILIZERS
                                  ? `bg-gradient-to-tr from-[#CE8A02] to-[#FFB300] p-3 rounded-[10px]`
                                  : `bg-gradient-to-tr from-[#8C1B0D] to-[#D45038] p-3 rounded-[10px]`
                        }
                    >
                        {overview.department === Department.SEEDS && (
                            <img src="/assets/SeedsIcon.png" alt="Seeds Icon" className="w-5 h-5" />
                        )}
                        {overview.department === Department.PESTICIDES && (
                            <img src="/assets/PesticidesIcon.png" alt="Pesticides Icon" className="w-5 h-5" />
                        )}
                        {overview.department === Department.FERTILIZERS && (
                            <img src="/assets/fertilizerIcon.png" alt="Fertilizer Icon" className="w-5 h-5" />
                        )}
                    </div>
                    <div className="flex flex-col">
                        <CardTitle className="text-[16px] font-bold text-[#2F4859] ml-2">
                            {getDepartmentTitle(overview.department)}
                        </CardTitle>
                        <div className="text-sm text-gray-500 mb-2 font-bold ml-2">Application Overview</div>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <Text
                    className={`text-[#2F4859] font-bold ${selectedDepartment !== Department.ALL ? 'text-sm' : 'text-xs'} w-full text-wrap`}
                >
                    Total applications submitted - {overview.totalApplications.toLocaleString()}
                </Text>
                <div className="flex grid grid-cols-2 gap-4">
                    <div className="mt-8">
                        <ul
                            className={`text-gray-700 space-y-1 ${selectedDepartment !== Department.ALL ? 'text-sm' : 'text-xs'} font-semibold`}
                        >
                            <li>
                                <span className="w-3 h-3 inline-block mr-2" style={{ backgroundColor: COLORS.inProgress }}></span>
                                In Progress - {overview.inProgress.toLocaleString()}
                            </li>
                            <li>
                                <span className="w-3 h-3 inline-block mr-2" style={{ backgroundColor: COLORS.approved }}></span>
                                Approved - {overview.approved.toLocaleString()}
                            </li>
                            {/* <li>
                                <span className="w-3 h-3 inline-block mr-2" style={{ backgroundColor: COLORS.onHold }}></span>
                                On Hold - {overview.onHold.toLocaleString()}
                            </li> */}
                            <li>
                                <span className="w-3 h-3 inline-block mr-2" style={{ backgroundColor: COLORS.rejected }}></span>
                                Rejected - {overview.rejected.toLocaleString()}
                            </li>
                            <li>
                                <span className="w-3 h-3 inline-block mr-2" style={{ backgroundColor: COLORS.returned }}></span>
                                Returned - {overview.returned.toLocaleString()}
                            </li>
                        </ul>
                    </div>
                    <div className="flex w-full h-full">
                        <ResponsiveContainer width="100%" height={200}>
                            <div className="relative flex justify-center items-center">
                                <PieChart width={200} height={200} className="z-10">
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={80}
                                        dataKey="value"
                                        onMouseEnter={onPieEnter}
                                        onMouseLeave={onPieLeave}
                                        className="cursor-pointer"
                                        paddingAngle={4}
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={entry.color}
                                                stroke={activeIndex === index ? '#ffffff' : 'none'}
                                                strokeWidth={activeIndex === index ? 2 : 0}
                                                style={{
                                                    filter: activeIndex === index ? 'brightness(1.1)' : 'none',
                                                    transform: activeIndex === index ? 'scale(1.02)' : 'scale(1)',
                                                    transformOrigin: 'center',
                                                }}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                </PieChart>
                                <div className="absolute bg-white rounded-full px-2 py-1 shadow-md text-black font-bold text-sm z-20 pointer-events-none">
                                    {overview.totalApplications.toLocaleString()}
                                </div>
                            </div>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div className="flex justify-between grid grid-cols-2 gap-4">
                    {/* Application issue avg. time */}
                    <div className={`p-2 rounded-lg ${overview.avgIssuanceTime >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
                        <p className={`text-[8px] text-wrap mb-1 ${overview.avgIssuanceTime >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            Application issue avg. time
                        </p>
                        <div className="flex items-center justify-start gap-1">
                            <p
                                className={`text-[12px] font-bold ${
                                    overview.avgIssuanceTime >= 0 ? 'text-green-700' : 'text-red-700'
                                }`}
                            >
                                {overview.avgIssuanceTime} Days
                            </p>
                            {overview.avgIssuanceTime >= 0 ? (
                                <HiOutlineArrowUp className="text-green-500 text-sm" />
                            ) : (
                                <HiOutlineArrowDown className="text-red-500 text-sm" />
                            )}
                        </div>
                    </div>

                    {/* Longest pending time */}
                    <div className={`p-2 rounded-lg ${overview.longestPendingTime >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
                        <p className={`text-[8px] mb-1 ${overview.longestPendingTime >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            Longest pending time
                        </p>
                        <div className="flex items-center justify-start gap-1">
                            <p
                                className={`text-[12px] font-bold ${
                                    overview.longestPendingTime >= 0 ? 'text-green-700' : 'text-red-700'
                                }`}
                            >
                                {overview.longestPendingTime} Days
                            </p>
                            {overview.longestPendingTime >= 0 ? (
                                <HiOutlineArrowUp className="text-green-500 text-sm" />
                            ) : (
                                <HiOutlineArrowDown className="text-red-500 text-sm" />
                            )}
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export function ApplicationsOverview({ data, selectedDepartment }: ApplicationsOverviewProps) {
    const router = useRouter();

    const handleCardClick = (department: Department) => {
        const deptParam = department.toLowerCase();
        router.push(`/admin/dashboard/applications/${deptParam}`);
    };

    if (selectedDepartment === Department.ALL) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {data.map((overview) => (
                    <ApplicationCard
                        key={overview.department}
                        overview={overview}
                        onCardClick={() => handleCardClick(overview.department)}
                        selectedDepartment={Department.ALL}
                    />
                ))}
            </div>
        );
    }

    // Single department view
    const overview = data[0];
    if (!overview) return null;

    // Use ApplicationCard for single department view
    return (
        <div className="mb-8">
            <ApplicationCard
                overview={overview}
                onCardClick={() => handleCardClick(overview.department)}
                selectedDepartment={selectedDepartment}
            />
        </div>
    );
}
