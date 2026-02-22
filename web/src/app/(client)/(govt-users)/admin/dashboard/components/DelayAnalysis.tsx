'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, ReferenceLine, Legend, TooltipProps } from 'recharts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { getCompleteDelayMonitoringData } from '../../../../../../actions/dashboard/actions';
import { DelayApplicationCount, DelayMonitoringData, DelayMonitoringSummary } from '../../../../../../actions/dashboard/types';
import { Department } from '../../../../../../actions/dashboard/types';
import type { ContentType } from 'recharts/types/component/Tooltip';

interface CustomChartTooltipProps extends TooltipProps<any, any> {
    content?: ContentType<any, any>;
}

const CustomChartTooltip = ChartTooltip as React.ComponentType<CustomChartTooltipProps>;

interface CustomChartTooltipContentProps {
    active?: boolean;
    label?: React.ReactNode;
    payload?: { name: string; value: number; color: string }[];
    labelFormatter?: (value: string) => string;
}

const CustomChartTooltipContent = ChartTooltipContent as React.ComponentType<CustomChartTooltipContentProps>;

export enum DelayType {
    PENDING = 'PENDING',
    REJECTED = 'REJECTED',
    STAGE_DELAY = 'STAGE_DELAY',
    BOTTLENECK = 'BOTTLENECK',
}

interface Props {
  department: Department;
}

interface DelayAnalysisProps {
    dailyData: DelayMonitoringData[];
    summary: DelayMonitoringSummary;
    totalDelayedApplications: number;
    dailyDelayCounts: DelayApplicationCount[];
}

interface ChartConfig {
    [key: string]: {
        label: string;
        color: string;
    };
}

const chartConfig: ChartConfig = {
    applicationStageDelays: { label: 'Stage wise delays', color: '#10B981' },
    officerBottlenecks: { label: 'Officer bottlenecks', color: '#3B82F6' },
    rejectionsByStage: { label: 'Rejections by stage', color: '#F472B6' },
    longestPendingCase: { label: 'Longest pending case', color: '#06B6D4' },
};

export function DelayAnalysisComponent({ department }: Props) {
    const router = useRouter();
    const [selectedMonthYear, setSelectedMonthYear] = useState(() => {
        const currentDate = new Date();
        const year = currentDate.getFullYear();
        const month = (currentDate.getMonth() + 1).toString().padStart(2, '0');
        return `${year}-${month}`;
    });
    const [hoveredDay, setHoveredDay] = useState<string | null>(null);
    const [dailyData, setDailyData] = useState<DelayAnalysisProps>();
    const [loading, setLoading] = useState(false);

    const months = (() => {
        const monthsList = [];
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear();
        const currentMonth = currentDate.getMonth() + 1;

        for (let year = 2020; year <= currentYear; year++) {
            const maxMonth = year === currentYear ? currentMonth : 12;
            for (let month = 1; month <= maxMonth; month++) {
                const monthStr = month.toString().padStart(2, '0');
                const displayStr = `${monthNames[month - 1]} - ${year}`;
                const valueStr = `${year}-${monthStr}`;
                monthsList.push({ display: displayStr, value: valueStr });
            }
        }
        return monthsList;
    })();

    useEffect(() => {
        const fetchDailyData = async () => {
            setLoading(true);
            try {
                const data = await getCompleteDelayMonitoringData(selectedMonthYear, department as unknown as Department);
                setDailyData(data);
            } catch (error) {
                console.error('Error fetching daily delay data:', error);
                setDailyData(undefined);
            } finally {
                setLoading(false);
            }
        };
        fetchDailyData();
    }, [selectedMonthYear, department]);

    const selectedMonthData = months.find((m) => m.value === selectedMonthYear);
    const selectedMonthName = selectedMonthData ? selectedMonthData.display.split(' - ')[0] : 'December';
    const selectedYear = selectedMonthData ? selectedMonthData.display.split(' - ')[1] : '2024';
 const hoveredDayData = hoveredDay ? dailyData?.dailyData.find(d => d.date.toString() === hoveredDay) : null
    const handleChartClick = (data: any) => {
        if (data && data.activeLabel) {
            const day = String(data.activeLabel).padStart(2, '0');
            const selectedDate = `${selectedYear}-${selectedMonthYear.split('-')[1]}-${day}`;
            router.push(`/admin/dashboard/delay-analysis?date=${selectedDate}&department=${department}&type=All`);
        }
    };

    // ---- UPDATED handleTileClick USING ENUM ----
    const handleTileClick = (tileLabel: string) => {
        const selectedDate = `${selectedYear}-${selectedMonthYear.split('-')[1]}-01`;
        const typeMap: { [key: string]: DelayType } = {
            'Stage Delays': DelayType.STAGE_DELAY,
            'Officer Bottlenecks': DelayType.BOTTLENECK,
            Rejections: DelayType.REJECTED,
            'Longest Pending': DelayType.PENDING,
        };

        const enumValue = typeMap[tileLabel];
        if (enumValue) {
            router.push(`/admin/dashboard/delay-analysis?date=${selectedDate}&type=${enumValue}&department=${department}`);
        }
    };

    if (loading) {
        return (
            <Card className="pt-0">
                <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
                    <div className="grid flex-1 gap-1">
                        <CardTitle>Delay Monitoring Analysis</CardTitle>
                        <CardDescription>Showing delay metrics</CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-center h-[250px]">
                        <div className="flex items-center space-x-2">
                            <Loader2 className="w-6 h-6 animate-spin" />
                            <span>Loading daily data...</span>
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="pt-0 mb-6">
            <CardHeader className="flex items-center gap-2 space-y-0 border-b sm:flex-row">
                <div className="grid flex-1 gap-1 text-sm">
                    <CardTitle>
                        Delay Monitoring Analysis - {selectedMonthName} {selectedYear}
                    </CardTitle>
                    <CardDescription>
                        Showing delay metrics for {selectedMonthName} {selectedYear}
                    </CardDescription>
                </div>
                <Select value={selectedMonthYear} onValueChange={setSelectedMonthYear}>
                    <SelectTrigger className="w-[160px] rounded-lg sm:ml-auto" aria-label="Select a month">
                        <SelectValue placeholder="Select Month" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                        {months.map((month) => (
                            <SelectItem key={month.value} value={month.value} className="rounded-lg">
                                {month.display}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </CardHeader>
            <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
                {dailyData?.dailyData.length === 0 ? (
                    <div className="flex items-center justify-center h-[250px] text-gray-500">
                        No data available for {selectedMonthName} {selectedYear}
                    </div>
                ) : (
                    <div>
                        <ChartContainer className="aspect-auto h-[250px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart
                                    data={dailyData?.dailyData}
                                    margin={{ top: 10, right: 10, left: 0, bottom: 40 }}
                                    onMouseMove={(e: any) => {
                                        if (e && e.activeLabel) setHoveredDay(e.activeLabel);
                                    }}
                                    onMouseLeave={() => setHoveredDay(null)}
                                    onClick={handleChartClick}
                                >
                                    <defs>
                                        <linearGradient id="fillStageDelays" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10B981" stopOpacity={0.8} />
                                            <stop offset="95%" stopColor="#10B981" stopOpacity={0.1} />
                                        </linearGradient>
                                        <linearGradient id="fillBottlenecks" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1} />
                                        </linearGradient>
                                        <linearGradient id="fillRejections" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#F472B6" stopOpacity={0.8} />
                                            <stop offset="95%" stopColor="#F472B6" stopOpacity={0.1} />
                                        </linearGradient>
                                        <linearGradient id="fillPending" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.8} />
                                            <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.1} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid vertical={false} stroke="#f0f0f0" />
                                    <XAxis
                                        dataKey="date"
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={8}
                                        minTickGap={32}
                                        tickFormatter={(value: string) => value}
                                    />
                                    <CustomChartTooltip
                                        content={
                                            <CustomChartTooltipContent
                                                labelFormatter={(value: string) =>
                                                    `${new Date(`${selectedYear}-${selectedMonthYear.split('-')[1]}-${value.padStart(2, '0')}`).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}`
                                                }
                                            />
                                        }
                                    />
                                    {hoveredDay && (
                                        <ReferenceLine x={hoveredDay} stroke="#666" strokeDasharray="2 2" strokeWidth={1} />
                                    )}
                                    <Area
                                        type="natural"
                                        dataKey="applicationStageDelays"
                                        stroke="#10B981"
                                        fill="url(#fillStageDelays)"
                                        stackId="a"
                                        name="Stage wise delays"
                                    />
                                    <Area
                                        type="natural"
                                        dataKey="officerBottlenecks"
                                        stroke="#3B82F6"
                                        fill="url(#fillBottlenecks)"
                                        stackId="a"
                                        name="Officer bottlenecks"
                                    />
                                    <Area
                                        type="natural"
                                        dataKey="rejectionsByStage"
                                        stroke="#F472B6"
                                        fill="url(#fillRejections)"
                                        stackId="a"
                                        name="Rejections by stage"
                                    />
                                    <Area
                                        type="natural"
                                        dataKey="longestPendingCase"
                                        stroke="#06B6D4"
                                        fill="url(#fillPending)"
                                        stackId="a"
                                        name="Longest pending case"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </ChartContainer>

                        <div className="flex flex-wrap justify-start gap-6 mt-4">
                            <div className="flex items-center cursor-pointer" onClick={() => handleTileClick('Stage Delays')}>
                                <span className="w-3 h-3 rounded-sm mr-2" style={{ backgroundColor: '#16a34a' }}></span>
                                <span className="text-sm text-gray-700">Stage wise delays</span>
                            </div>
                            <div
                                className="flex items-center cursor-pointer"
                                onClick={() => handleTileClick('Officer Bottlenecks')}
                            >
                                <span className="w-3 h-3 rounded-sm mr-2" style={{ backgroundColor: '#3b82f6' }}></span>
                                <span className="text-sm text-gray-700">Officer bottlenecks</span>
                            </div>
                            <div className="flex items-center cursor-pointer" onClick={() => handleTileClick('Rejections')}>
                                <span className="w-3 h-3 rounded-sm mr-2" style={{ backgroundColor: '#ec4899' }}></span>
                                <span className="text-sm text-gray-700">Rejections by stage</span>
                            </div>
                            <div className="flex items-center cursor-pointer" onClick={() => handleTileClick('Longest Pending')}>
                                <span className="w-3 h-3 rounded-sm mr-2" style={{ backgroundColor: '#06b6d4' }}></span>
                                <span className="text-sm text-gray-700">Longest pending case</span>
                            </div>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
