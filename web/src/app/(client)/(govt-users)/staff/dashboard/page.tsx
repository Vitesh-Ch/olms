'use client';
import { Text } from '@/components/ui/typography';
import { Card, CardContent } from '@/components/ui/card';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useSession } from 'next-auth/react';
import { seedsData, fertilizerData, pesticideData } from './data';

export default function StaffDashBoard() {
    const { data: session } = useSession();

    return (
        <div className="mx-auto py-20">
            <div
                className="text-white p-6 rounded-lg mb-6 flex justify-between items-center min-h-[200px] bg-cover bg-no-repeat bg-center"
                style={{ backgroundImage: "url('/assets/dashboardimage1.svg')" }}
            >
                <div className="mt-12">
                    <Text className="text-2xl font-bold">Dashboard</Text>
                    <Text className="text-lg">Hi, {session?.user.name} welcome back!</Text>
                    <Text className="text-sm">Track license approvals across departments.</Text>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-6">
                <Card>
                    <CardContent>
                        <div className="grid grid-cols-[60%_40%] mt-6">
                            <div className="flex">
                                <img className="mr-2 h-10 w-10 mt-1" src={'/assets/staff-seeds.svg'} alt="Seeds Icon"></img>
                                <div>
                                    <span className="block text-[#1C6C54]">Seeds</span>
                                    <span className="block flex-wrap font-semibold text-[12px]">
                                        Approved Licenses upto - 2024
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center text-[10px] mb-6">
                                <span className="w-2 h-2 mr-2 bg-[#1C6C54]"></span>Approved Licenses
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={seedsData}>
                                <XAxis dataKey="year" />
                                <Tooltip />
                                <Bar dataKey="approved" fill="#1C6C54" />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent>
                        <div className="grid grid-cols-[60%_40%] mt-6">
                            <div className="flex">
                                <img
                                    className="mr-2 h-10 w-10 mt-1"
                                    src={'/assets/staff-fertilizers.svg'}
                                    alt="Fertilizers Icon"
                                ></img>
                                <div>
                                    <span className="block text-[#FFAC02]">Fertilizers</span>
                                    <span className="block flex-wrap font-semibold text-[12px]">
                                        Approved Licenses upto - 2024
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center text-[10px] mb-6">
                                <span className="w-2 h-2 mr-2 bg-[#FFBE4F]"></span>Approved Licenses
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={fertilizerData}>
                                <XAxis dataKey="year" />
                                <Tooltip />
                                <Bar dataKey="approved" fill="#FFBE4F" />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent>
                        <div className="grid grid-cols-[60%_40%] mt-6">
                            <div className="flex">
                                <img
                                    className="mr-2 h-10 w-10 mt-1"
                                    src={'/assets/staff-pesticides.svg'}
                                    alt="Pesticides Icon"
                                ></img>
                                <div>
                                    <span className="block text-[#C52500]">Pesticide</span>
                                    <span className="block flex-wrap font-semibold text-[12px]">
                                        Approved Licenses upto - 2024
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center text-[10px] mb-6">
                                <span className="w-2 h-2 mr-2 bg-[#FAB0B0]"></span>Approved Licenses
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={pesticideData}>
                                <XAxis dataKey="year" />
                                <Tooltip />
                                <Bar dataKey="approved" fill="#FAB0B0" />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
