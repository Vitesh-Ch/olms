'use client';

import { useState, useEffect } from 'react';
import { Department, DashboardStats } from '../../../../../actions/dashboard/types';
import { getDashboardStats } from '../../../../../actions/dashboard/actions';
import { DepartmentFilter } from './components/DepartmentFilter';
import { ApplicationsOverview } from './components/ApplicationsOverview';
import { DelayAnalysisComponent } from './components/DelayAnalysis';
import { TopCompanies } from './components/TopCompanies';
import { ApprovalsChart } from './components/ApprovalsChart';
import { InspectionCoverage } from './components/InspectionCoverage';
import { InventoryAnalysis } from './components/InventoryAnalysis';
import { RejectedCountAnalysis } from './components/RejectedCountAnalysis';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { Privilege } from '@/sharedinterfaces/auth/role.interface';

export default function DashboardPage() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const userPrivilege = session?.user.privileges ?? [];

    const userPrivileges = session?.user.privileges ?? [];

    const getInitialDepartment = () => {
        if (userPrivileges.includes(Privilege.SEEDS_LEGACY)) {
            return Department.SEEDS;
        }
        if (userPrivileges.includes(Privilege.FERTILIZERS_LEGACY)) {
            return Department.FERTILIZERS;
        }
        if (userPrivileges.includes(Privilege.PESTICIDES_LEGACY)) {
            return Department.PESTICIDES;
        }
        return Department.ALL; // default for super or mixed privileges
    };

    const [selectedDepartment, setSelectedDepartment] = useState<Department>(getInitialDepartment());
    const [dashboardData, setDashboardData] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const data = await getDashboardStats(selectedDepartment, accessToken);
                setDashboardData(data);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        if (accessToken) {
            fetchData();
        }
    }, [selectedDepartment, accessToken]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Card className="p-8">
                    <CardContent className="flex items-center space-x-4">
                        <Loader2 className="w-8 h-8 animate-spin" />
                        <p>Loading dashboard data...</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (!dashboardData) {
        return (
            <div className="flex items-center justify-center h-full">
                <Card className="p-8">
                    <CardContent>
                        <p>Error loading dashboard data. Please try again.</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="p-4 pl-0 pr-0 mt-20">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

                {userPrivilege.includes(Privilege.SUPER) && (
                    <DepartmentFilter selectedDepartment={selectedDepartment} onDepartmentChange={setSelectedDepartment} />
                )}
            </div>

            {/* Applications Overview - Always shown */}
            <ApplicationsOverview data={dashboardData.applicationsOverview} selectedDepartment={selectedDepartment} />

            {/* Show additional components only when not "ALL" */}
            {selectedDepartment !== Department.ALL && (
                <>
                    <div className="grid grid-cols-2 lg:grid-cols-2 gap-4">
                        <DelayAnalysisComponent department={selectedDepartment} />
                        <TopCompanies data={dashboardData.topCompanies} selectedDepartment={selectedDepartment} />
                        <ApprovalsChart data={dashboardData.approvals} selectedDepartment={selectedDepartment} />
                        <InventoryAnalysis data={dashboardData.inventory} />
                    </div>
                    <InspectionCoverage data={dashboardData.inspections} />
                    <RejectedCountAnalysis department={selectedDepartment} />
                </>
            )}
        </div>
    );
}
