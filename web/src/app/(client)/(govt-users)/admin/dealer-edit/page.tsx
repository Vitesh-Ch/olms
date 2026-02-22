'use client';
import DealerTable from './dealerTable';

export default function DealersScreen() {
    return (
        <div className="min-h-screen py-24">
            <h1 className="text-xl font-bold text-[#0B5F72] mb-6">Dealers Details</h1>

            <div className="bg-white border border-[#EAEAEA] rounded-xl p-6">
                <DealerTable />
            </div>
        </div>
    );
}
