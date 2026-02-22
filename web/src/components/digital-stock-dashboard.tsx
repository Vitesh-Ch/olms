"use client"

import React, { useState, useMemo, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts"
import { Download, Sprout, Leaf, Bug, MapPin, Calendar, Check, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { MultiSelect } from "@/components/ui/multi-select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format } from "date-fns"
import { getDigitalStockDashboardData, DashboardStockData } from "@/actions/dashboard/stockActions"

interface DigitalStockDashboardProps {
    session: any
}

const MODULES = [
    { id: "all", label: "All", icon: null },
    { id: "seeds", label: "Seeds", icon: Sprout },
    { id: "fertilizers", label: "Fertilizers", icon: Leaf },
    { id: "pesticides", label: "Pesticides", icon: Bug },
]

// Default/Initial Data
const INITIAL_DATA: DashboardStockData = {
    summary: {
        seeds: { totalStock: 0, totalSale: 0, balance: 0 },
        fertilizers: { totalStock: 0, totalSale: 0, balance: 0 },
        pesticides: { totalStock: 0, totalSale: 0, balance: 0 },
    },
    saleAnalysis: [],
    districtWise: [],
    approvals: { crops: 0, hybrids: 0 }
}

const MODULE_COLORS = {
    seeds: "#008F83",
    fertilizers: "#FFAC02",
    pesticides: "#C52500"
}

// PRODUCTS for filtering can be dynamic if needed, but keeping for now
const PRODUCTS = [
    { label: "Seeds", value: "seedsSale" },
    { label: "Fertilizers", value: "fertilizersSale" },
    { label: "Pesticides", value: "pesticidesSale" },
    { label: "Total", value: "totalSale" },
]

const GaugeChart = ({ value, total, color, label }: { value: number, total: number, color: string, label: string }) => {
    const data = [
        { name: "Value", value: value },
        { name: "Remaining", value: total - value },
    ]

    return (
        <div className="relative h-44 w-full flex items-center justify-center -mt-4">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="80%"
                        startAngle={180}
                        endAngle={0}
                        innerRadius={65}
                        outerRadius={85}
                        paddingAngle={0}
                        stroke="none"
                        dataKey="value"
                    >
                        <Cell key="cell-0" fill={color} strokeWidth={0} />
                        <Cell key="cell-1" fill="#F1F5F9" strokeWidth={0} />
                    </Pie>
                </PieChart>
            </ResponsiveContainer>
            <div className="absolute top-[60%] left-1/2 -translate-x-1/2 text-center pointer-events-none">
                <div className="text-xl font-bold text-gray-800">{label}</div>
            </div>
        </div>
    )
}

export function DigitalStockDashboard({ session }: DigitalStockDashboardProps) {
    const [activeTab, setActiveTab] = useState("all")
    const [selectedProducts, setSelectedProducts] = useState(["seedsSale", "fertilizersSale", "pesticidesSale"])
    const [analysisDate, setAnalysisDate] = useState(new Date())
    const [districtCategory, setDistrictCategory] = useState("seeds")
    const [dashboardData, setDashboardData] = useState<DashboardStockData>(INITIAL_DATA)
    const [loading, setLoading] = useState(true)

    const fetchDashboardData = useCallback(async () => {
        setLoading(true)
        try {
            const data = await getDigitalStockDashboardData()
            setDashboardData(data)
        } catch (error) {
            console.error("Failed to fetch dashboard data:", error)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchDashboardData()
    }, [fetchDashboardData])

    const userDesignations = useMemo(() => {
        const raw = session?.user?.designation
        if (Array.isArray(raw)) return raw
        if (typeof raw === 'string') {
            try {
                const parsed = JSON.parse(raw)
                return Array.isArray(parsed) ? parsed : [raw]
            } catch {
                return raw.split(',').map(s => s.trim())
            }
        }
        return []
    }, [session])

    const isJurisdictionLimited = userDesignations.some(d =>
        ["DAO", "ADA", "MAO"].some(prefix => d.toUpperCase().includes(prefix))
    )
    const userDesignationLabel = userDesignations[0] || "Staff"
    const jurisdictionName = isJurisdictionLimited ? `Your Jurisdiction (${userDesignationLabel})` : "State Level (Andhra Pradesh)"

    const renderGaugeCard = (id: string, module: any) => {
        const data = (dashboardData.summary as any)[id]
        if (!data) return null
        const color = (MODULE_COLORS as any)[id]

        return (
            <Card key={id} className="overflow-hidden border-none shadow-sm bg-white">
                <CardContent className="p-6">
                    <div className="flex items-start gap-4 mb-2">
                        <div className={cn("p-2 rounded-lg", id === 'seeds' ? 'bg-[#008F83]' : id === 'fertilizers' ? 'bg-[#FFAC02]' : 'bg-[#C52500]')}>
                            {module.icon && <module.icon size={20} className="text-white" />}
                        </div>
                        <div>
                            <h3 className="text-lg font-bold capitalize">{id === 'pesticides' ? 'Pesticides' : id === 'seeds' ? 'Seeds' : 'Fertiliser'}</h3>
                            <p className="text-[10px] text-muted-foreground">Digital Stock Overview</p>
                        </div>
                    </div>

                    <div className="flex justify-between items-center h-44">
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: color }} />
                                <span className="text-[11px] text-gray-600 font-medium">Total Sales Quantity - {data.totalSale.toLocaleString()} Kgs</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-sm opacity-60" style={{ backgroundColor: color }} />
                                <span className="text-[11px] text-gray-600 font-medium">Total Balance - {data.balance.toLocaleString()} Kgs</span>
                            </div>
                        </div>

                        <div className="w-1/2">
                            <GaugeChart
                                value={data.totalSale}
                                total={data.totalStock}
                                color={color}
                                label={`${data.totalStock.toLocaleString()} Kgs`}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="space-y-8 bg-[#F7F7F7] -m-6 p-6 min-h-screen">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Digital Stock Dashboard</h1>
                    {isJurisdictionLimited && (
                        <p className="text-xs text-muted-foreground mt-1">Showing data for your jurisdiction: <span className="font-semibold text-gray-700">{userDesignationLabel.split('(')[1]?.replace(')', '') || 'District Level'}</span></p>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    {loading && <Loader2 className="animate-spin text-[#008F83]" size={20} />}
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="bg-white p-1 rounded-lg border">
                        <TabsList className="bg-transparent border-none">
                            {MODULES.map(m => (
                                <TabsTrigger
                                    key={m.id}
                                    value={m.id}
                                    className="data-[state=active]:bg-[#008F83] data-[state=active]:text-white rounded-md px-6"
                                >
                                    {m.label}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>

                    <Button variant="outline" className="flex items-center gap-2 bg-[#008F83] text-white hover:bg-[#006e65] rounded-md border-none px-6">
                        <Download size={16} />
                        Export
                    </Button>
                </div>
            </div>

            {activeTab === "all" ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {MODULES.filter(m => m.id !== "all").map(m => renderGaugeCard(m.id, m))}
                </div>
            ) : (
                <div className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {renderGaugeCard(activeTab, MODULES.find(m => m.id === activeTab))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <Card className="lg:col-span-2">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-7">
                                <CardTitle className="text-md font-bold">Chosen Product Sale Analysis</CardTitle>
                                <div className="flex items-center gap-4">
                                    <MultiSelect
                                        options={PRODUCTS}
                                        onChange={(val) => {
                                            if (val.length <= 4) setSelectedProducts(val)
                                        }}
                                        selected={selectedProducts}
                                        placeholder="Select products"
                                        className="w-64"
                                    />

                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button variant="outline" className="flex items-center gap-2 min-w-[140px]">
                                                <Calendar size={16} />
                                                {format(analysisDate, "MMM - yyyy")}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-48 p-0" align="end">
                                            <div className="p-2 space-y-2">
                                                <select
                                                    className="w-full p-1 border rounded text-sm"
                                                    value={analysisDate.getMonth()}
                                                    onChange={(e) => setAnalysisDate(new Date(analysisDate.getFullYear(), parseInt(e.target.value)))}
                                                >
                                                    {Array.from({ length: 12 }).map((_, i) => (
                                                        <option key={i} value={i}>{format(new Date(2025, i), "MMMM")}</option>
                                                    ))}
                                                </select>
                                                <select
                                                    className="w-full p-1 border rounded text-sm"
                                                    value={analysisDate.getFullYear()}
                                                    onChange={(e) => setAnalysisDate(new Date(parseInt(e.target.value), analysisDate.getMonth()))}
                                                >
                                                    {[2023, 2024, 2025].map(y => (
                                                        <option key={y} value={y}>{y}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                </div>
                            </CardHeader>
                            <CardContent className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={dashboardData.saleAnalysis}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                        <XAxis
                                            dataKey="month"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fontSize: 12, fill: '#64748B' }}
                                        />
                                        <YAxis
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fontSize: 12, fill: '#64748B' }}
                                        />
                                        <Tooltip
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                            itemStyle={{ fontSize: '12px', fontWeight: '500' }}
                                        />
                                        <Legend
                                            verticalAlign="top"
                                            align="right"
                                            iconType="circle"
                                            wrapperStyle={{ paddingBottom: '20px', fontSize: '12px' }}
                                        />
                                        {selectedProducts.map((p, i) => (
                                            <Line
                                                key={p}
                                                type="monotone"
                                                dataKey={p}
                                                name={PRODUCTS.find(pt => pt.value === p)?.label || p}
                                                stroke={["#008F83", "#FFAC02", "#C52500", "#3b82f6"][i % 4]}
                                                strokeWidth={2.5}
                                                dot={{ r: 4, fill: ["#008F83", "#FFAC02", "#C52500", "#3b82f6"][i % 4], strokeWidth: 0 }}
                                                activeDot={{ r: 6, strokeWidth: 0 }}
                                            />
                                        ))}
                                    </LineChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-7">
                                <CardTitle className="text-md font-bold">District wise sale</CardTitle>
                                <select
                                    className="p-1 border rounded text-xs"
                                    value={districtCategory}
                                    onChange={(e) => setDistrictCategory(e.target.value)}
                                >
                                    <option value="seeds">Seeds</option>
                                    <option value="fertilizers">Fertilizers</option>
                                    <option value="pesticides">Pesticides</option>
                                </select>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-3 text-xs font-semibold text-muted-foreground border-b pb-2">
                                        <span>District name</span>
                                        <span className="text-right">Sale Kgs</span>
                                        <span className="text-right">Balance Kgs</span>
                                    </div>
                                    {dashboardData.districtWise.map((d, i) => {
                                        const deptData = (d as any)[districtCategory];
                                        return (
                                            <div key={i} className="grid grid-cols-3 text-sm py-2 border-b last:border-0">
                                                <span>{d.district}</span>
                                                <span className="text-right font-medium">{deptData?.sale.toLocaleString() || 0}</span>
                                                <span className="text-right font-medium">{deptData?.balance.toLocaleString() || 0}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Total Approvals Section - ONLY FOR SEEDS/ALL */}
                    {(activeTab === 'all' || activeTab === 'seeds') && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                            <Card className="bg-white">
                                <CardHeader>
                                    <CardTitle className="text-sm font-medium">Total Approvals of Crops & Hybrids</CardTitle>
                                </CardHeader>
                                <CardContent className="flex flex-col items-center justify-center py-6">
                                    <div className="text-5xl font-bold text-gray-900">
                                        {(dashboardData.approvals.crops + dashboardData.approvals.hybrids).toLocaleString()}
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-2">Total Approved Records</p>
                                </CardContent>
                            </Card>

                            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Card className="bg-green-50 border-none">
                                    <CardContent className="p-6 flex flex-col items-center justify-center text-center">
                                        <h4 className="text-sm font-medium text-green-800">Crops Approved</h4>
                                        <p className="text-3xl font-bold text-green-600 mt-2">{dashboardData.approvals.crops.toLocaleString()}</p>
                                        <p className="text-xs text-green-500 mt-1">Unique crop varieties</p>
                                    </CardContent>
                                </Card>
                                <Card className="bg-green-50 border-none">
                                    <CardContent className="p-6 flex flex-col items-center justify-center text-center">
                                        <h4 className="text-sm font-medium text-green-800">Hybrids Approved</h4>
                                        <p className="text-3xl font-bold text-green-600 mt-2">{dashboardData.approvals.hybrids.toLocaleString()}</p>
                                        <p className="text-xs text-green-500 mt-1">Unique hybrid varieties</p>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
