'use client';

import { useState } from 'react';
import { InspectionData } from '../../../../../../actions/dashboard/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRouter } from 'next/navigation';

 interface ChartContainerProps {
    config: { [key: string]: { label: string; color: string } };
    className?: string;
    children: React.ReactNode;
}

interface ChartTooltipProps {
    content: React.ComponentType;
}

const ChartContainer: React.FC<ChartContainerProps> = ({ children, config, className }) => (
    <div className={className}>{children}</div>
);

const ChartTooltip: React.FC<ChartTooltipProps> = ({ content: Content }) => <Content />;
const ChartTooltipContent: React.FC = () => null;

interface InspectionCoverageProps {
    data: InspectionData[];
}

export function InspectionCoverage({ data }: InspectionCoverageProps) {
    const [selectedDistrict, setSelectedDistrict] = useState(data[0]?.district || '');
    const router = useRouter();

    const selectedData = data.find((item) => item.district === selectedDistrict) || data[0];

    const companyRegularData = [
        { name: 'Complete', value: selectedData?.companyAnalysis.regularInspections.complete || 0, color: '#10B981' },
        { name: 'Pending', value: selectedData?.companyAnalysis.regularInspections.pending || 0, color: '#EF4444' },
    ];

    const companySeasonalData = [
        { name: 'Complete', value: selectedData?.companyAnalysis.seasonalInspections.complete || 0, color: '#10B981' },
        { name: 'Pending', value: selectedData?.companyAnalysis.seasonalInspections.pending || 0, color: '#EF4444' },
    ];

    const dealerRegularData = [
        { name: 'Complete', value: selectedData?.dealerAnalysis.regularInspections.complete || 0, color: '#06B6D4' },
        { name: 'Pending', value: selectedData?.dealerAnalysis.regularInspections.pending || 0, color: '#EF4444' },
    ];

    const dealerSeasonalData = [
        { name: 'Complete', value: selectedData?.dealerAnalysis.seasonalInspections.complete || 0, color: '#06B6D4' },
        { name: 'Pending', value: selectedData?.dealerAnalysis.seasonalInspections.pending || 0, color: '#EF4444' },
    ];

    const handleAnalysisClick = (analysisType: 'company' | 'dealer') => {
        router.push(`/admin/dashboard/inspection-coverage?district=${selectedData?.district}&type=${analysisType}`);
    };

    return (
        <Card className="mb-8 bg-white">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle>Inspection Coverage Analysis</CardTitle>
                    <Select value={selectedDistrict} onValueChange={setSelectedDistrict}>
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder="Select District" />
                        </SelectTrigger>
                        <SelectContent>
                            {data.map((item) => (
                                <SelectItem key={item.district} value={item.district}>
                                    {item.district}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>
            <CardContent className="space-y-8">
                <div className="bg-gray-50 p-6 rounded-lg">
                    <h3
                        className="text-lg font-semibold text-gray-800 mb-6 cursor-pointer hover:text-blue-600 transition-colors"
                        onClick={() => handleAnalysisClick('company')}
                    >
                        Company Analysis
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-green-500 rounded flex items-center justify-center">
                                <span className="text-white text-sm font-bold">✓</span>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Overall covered in inspection</p>
                                <p className="text-xl font-bold text-gray-800">
                                    {selectedData?.companyAnalysis.overallCovered} Companies
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-red-500 rounded flex items-center justify-center">
                                <span className="text-white text-sm font-bold">✗</span>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Overall missed in inspection</p>
                                <p className="text-xl font-bold text-gray-800">
                                    {selectedData?.companyAnalysis.overallMissed} Companies
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div
                            className="text-center cursor-pointer hover:bg-gray-100 transition-colors rounded-lg p-2"
                            onClick={() => handleAnalysisClick('company')}
                        >
                            <div className="relative h-64 w-full flex items-center justify-center">
                                <ChartContainer
                                    config={{
                                        complete: { label: 'Complete', color: '#10B981' },
                                        pending: { label: 'Pending', color: '#EF4444' },
                                    }}
                                    className="h-full w-full"
                                >
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={companyRegularData}
                                                cx="50%"
                                                cy="50%"
                                                startAngle={360}
                                                endAngle={0}
                                                innerRadius={60}
                                                outerRadius={100}
                                                paddingAngle={2}
                                                dataKey="value"
                                            >
                                                {companyRegularData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <ChartTooltip content={ChartTooltipContent} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </ChartContainer>
                                <div className="absolute flex flex-col items-center justify-center">
                                    <p className="text-xs text-gray-600">Total</p>
                                    <p className="text-2xl font-bold text-gray-800">
                                        {selectedData?.companyAnalysis.regularInspections.total}
                                    </p>
                                </div>
                            </div>
                            <div className="flex justify-center space-x-6 mt-4">
                                <div className="flex items-center space-x-2">
                                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                    <span className="text-sm text-gray-600">
                                        Complete {selectedData?.companyAnalysis.regularInspections.complete}
                                    </span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                    <span className="text-sm text-gray-600">
                                        Pending {selectedData?.companyAnalysis.regularInspections.pending}
                                    </span>
                                </div>
                            </div>
                            <div className="text-sm text-gray-600 mt-2">
                                Total regular inspections:{' '}
                                <span className="font-bold">{selectedData?.companyAnalysis.regularInspections.total}</span>
                            </div>
                        </div>
                        <div
                            className="text-center cursor-pointer hover:bg-gray-100 transition-colors rounded-lg p-2"
                            onClick={() => handleAnalysisClick('company')}
                        >
                            <div className="relative h-64 w-full flex items-center justify-center">
                                <ChartContainer
                                    config={{
                                        complete: { label: 'Complete', color: '#10B981' },
                                        pending: { label: 'Pending', color: '#EF4444' },
                                    }}
                                    className="h-full w-full"
                                >
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={companySeasonalData}
                                                cx="50%"
                                                cy="50%"
                                                startAngle={360}
                                                endAngle={0}
                                                innerRadius={60}
                                                outerRadius={100}
                                                paddingAngle={2}
                                                dataKey="value"
                                            >
                                                {companySeasonalData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <ChartTooltip content={ChartTooltipContent} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </ChartContainer>
                                <div className="absolute flex flex-col items-center justify-center">
                                    <p className="text-xs text-gray-600">Total</p>
                                    <p className="text-2xl font-bold text-gray-800">
                                        {selectedData?.companyAnalysis.seasonalInspections.total}
                                    </p>
                                </div>
                            </div>
                            <div className="flex justify-center space-x-6 mt-4">
                                <div className="flex items-center space-x-2">
                                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                    <span className="text-sm text-gray-600">
                                        Complete {selectedData?.companyAnalysis.seasonalInspections.complete}
                                    </span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                    <span className="text-sm text-gray-600">
                                        Pending {selectedData?.companyAnalysis.seasonalInspections.pending}
                                    </span>
                                </div>
                            </div>
                            <div className="text-sm text-gray-600 mt-2">
                                Total seasonal inspections:{' '}
                                <span className="font-bold">{selectedData?.companyAnalysis.seasonalInspections.total}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="bg-blue-50 p-6 rounded-lg">
                    <h3
                        className="text-lg font-semibold text-gray-800 mb-6 cursor-pointer hover:text-blue-600 transition-colors"
                        onClick={() => handleAnalysisClick('dealer')}
                    >
                        Dealer Analysis
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-cyan-500 rounded flex items-center justify-center">
                                <span className="text-white text-sm font-bold">✓</span>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Overall covered in inspection</p>
                                <p className="text-xl font-bold text-gray-800">
                                    {selectedData?.dealerAnalysis.overallCovered} Dealers
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-red-500 rounded flex items-center justify-center">
                                <span className="text-white text-sm font-bold">✗</span>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Overall missed in inspection</p>
                                <p className="text-xl font-bold text-gray-800">
                                    {selectedData?.dealerAnalysis.overallMissed} Dealers
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div
                            className="text-center cursor-pointer hover:bg-gray-100 transition-colors rounded-lg p-2"
                            onClick={() => handleAnalysisClick('dealer')}
                        >
                            <div className="relative h-64 w-full flex items-center justify-center">
                                <ChartContainer
                                    config={{
                                        complete: { label: 'Complete', color: '#06B6D4' },
                                        pending: { label: 'Pending', color: '#EF4444' },
                                    }}
                                    className="h-full w-full"
                                >
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={dealerRegularData}
                                                cx="50%"
                                                cy="50%"
                                                startAngle={360}
                                                endAngle={0}
                                                innerRadius={60}
                                                outerRadius={100}
                                                paddingAngle={2}
                                                dataKey="value"
                                            >
                                                {dealerRegularData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <ChartTooltip content={ChartTooltipContent} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </ChartContainer>
                                <div className="absolute flex flex-col items-center justify-center">
                                    <p className="text-xs text-gray-600">Total</p>
                                    <p className="text-2xl font-bold text-gray-800">
                                        {selectedData?.dealerAnalysis.regularInspections.total}
                                    </p>
                                </div>
                            </div>
                            <div className="flex justify-center space-x-6 mt-4">
                                <div className="flex items-center space-x-2">
                                    <div className="w-3 h-3 rounded-full bg-cyan-500"></div>
                                    <span className="text-sm text-gray-600">
                                        Complete {selectedData?.dealerAnalysis.regularInspections.complete}
                                    </span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                    <span className="text-sm text-gray-600">
                                        Pending {selectedData?.dealerAnalysis.regularInspections.pending}
                                    </span>
                                </div>
                            </div>
                            <div className="text-sm text-gray-600 mt-2">
                                Total regular inspections:{' '}
                                <span className="font-bold">{selectedData?.dealerAnalysis.regularInspections.total}</span>
                            </div>
                        </div>
                        <div
                            className="text-center cursor-pointer hover:bg-gray-100 transition-colors rounded-lg p-2"
                            onClick={() => handleAnalysisClick('dealer')}
                        >
                            <div className="relative h-64 w-full flex items-center justify-center">
                                <ChartContainer
                                    config={{
                                        complete: { label: 'Complete', color: '#06B6D4' },
                                        pending: { label: 'Pending', color: '#EF4444' },
                                    }}
                                    className="h-full w-full"
                                >
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={dealerSeasonalData}
                                                cx="50%"
                                                cy="50%"
                                                startAngle={360}
                                                endAngle={0}
                                                innerRadius={60}
                                                outerRadius={100}
                                                paddingAngle={2}
                                                dataKey="value"
                                            >
                                                {dealerSeasonalData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <ChartTooltip content={ChartTooltipContent} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </ChartContainer>
                                <div className="absolute flex flex-col items-center justify-center">
                                    <p className="text-xs text-gray-600">Total</p>
                                    <p className="text-2xl font-bold text-gray-800">
                                        {selectedData?.dealerAnalysis.seasonalInspections.total}
                                    </p>
                                </div>
                            </div>
                            <div className="flex justify-center space-x-6 mt-4">
                                <div className="flex items-center space-x-2">
                                    <div className="w-3 h-3 rounded-full bg-cyan-500"></div>
                                    <span className="text-sm text-gray-600">
                                        Complete {selectedData?.dealerAnalysis.seasonalInspections.complete}
                                    </span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                    <span className="text-sm text-gray-600">
                                        Pending {selectedData?.dealerAnalysis.seasonalInspections.pending}
                                    </span>
                                </div>
                            </div>
                            <div className="text-sm text-gray-600 mt-2">
                                Total seasonal inspections:{' '}
                                <span className="font-bold">{selectedData?.dealerAnalysis.seasonalInspections.total}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
