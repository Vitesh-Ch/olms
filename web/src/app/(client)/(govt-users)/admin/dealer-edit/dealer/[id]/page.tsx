'use client';
import { useParams, useRouter } from 'next/navigation';
import DealerEditForm from '../dealerEditForm';
import { getApplicantByIdWithDetails } from '@/actions/applicant/applicant';
import { Button } from '@/components/ui/button';
import { IoArrowBackOutline } from 'react-icons/io5';
import { ApplicantWithDetails } from '@/actions/applicant/applicant';
import { useEffect, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';

export default function EditDealerPage() {
    const { id } = useParams<{ id: string }>();

    const [dealer, setDealer] = useState<ApplicantWithDetails>({} as ApplicantWithDetails);
    const handleApiError = useApiErrorHandler();
    const router = useRouter();
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';

    useEffect(() => {
        const fetchDealer = async () => {
            if (!accessToken) return;
            try {
                const result = (await getApplicantByIdWithDetails(id, accessToken)) as ApplicantWithDetails;
                setDealer(result);
            } catch (error) {
                handleApiError(error);
            }
        };
        fetchDealer();
    }, [id]);

    return (
        <div className="min-h-screen py-24 bg-gray-50">
            <div className="max-w-6xl mx-auto px-4">
                <div className="flex items-center gap-4 mb-6">
                    <IoArrowBackOutline className="w-6 h-6" onClick={() => router.back()} />
                    <h1 className="text-xl font-bold">Update Dealer Details</h1>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
                    <h3 className="text-lg font-semibold mb-6 text-blue-900">Approved Licenses & Registered Firm Names</h3>

                    {dealer.licenseFirmPairs?.length > 0 ? (
                        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="p-2 text-left text-xs font-semibold text-gray-700 ">
                                            License Number
                                        </th>
                                        <th className="p-2 text-left text-xs font-semibold text-gray-700">
                                            Firm Name
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {dealer.licenseFirmPairs?.map((pair, index) => (
                                        <tr key={index} className="hover:bg-gray-50 transition-colors duration-150">
                                            <td className="p-2 whitespace-nowrap">
                                                <span className="font-mono text-sm font-bold text-blue-700 bg-blue-50 rounded-md">
                                                    {pair.licenseNumber}
                                                </span>
                                            </td>
                                            <td className="p-2">
                                                <span className="text-gray-900 font-medium">{pair.firmName}</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-10 bg-white rounded-lg border border-gray-200">
                            <p className="text-gray-500 italic">No approved licenses found for this dealer</p>
                        </div>
                    )}
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-[#EAEAEA] p-8">
                    <DealerEditForm dealer={dealer} />
                </div>
            </div>
        </div>
    );
}
