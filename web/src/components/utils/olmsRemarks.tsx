"use client";

import React from "react";
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { decodeRemarks } from "@/utils/remarksEncoder";
import { SecureRemarksDisplay } from "@/components/ui/SecureRemarksDisplay";

interface PreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    remarks: {
        remarks: string;
        status?: string;
    } | null;
}

const statusColors: Record<string, string> = {
    REJECTED: "text-red-600",
    RETURNED: "text-red-600",
    APPROVED: "text-green-600",
    PENDING: "text-yellow-600",
    DEFAULT: "text-gray-600",
};

const OlmsRemarksModal: React.FC<PreviewModalProps> = ({
    isOpen,
    onClose,
    remarks,
}) => {
    if (!remarks) return null;

    const decodedRemarks = decodeRemarks(remarks.remarks);
    const lines = decodedRemarks?.trim()
        .split("\n")
        .filter(Boolean);

    const statusClass = remarks.status ?
        statusColors[remarks?.status] : statusColors.DEFAULT;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent
                className="w-[90vw] max-w-[500px] sm:max-w-[600px] md:max-w-[700px] p-4 sm:p-6 space-y-4 max-h-[80vh] flex flex-col"
                hideCloseIcon
            >
                <DialogTitle className="text-lg sm:text-xl font-bold flex justify-center">
                    Remarks
                </DialogTitle>

                <div className="text-sm sm:text-base">
                    <span className={`font-semibold ${statusClass}`}>
                        Status: {remarks.status}
                    </span>
                </div>

                <div className="text-sm sm:text-base text-gray-700 overflow-y-auto max-h-[50vh] sm:max-h-[60vh] scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                    {lines?.map((line, i) => (
                        <div key={i} className="mb-2 last:mb-0">
                           <SecureRemarksDisplay decodedText={line.trim()} />
                        </div>
                    ))}
                </div>

                <DialogFooter className="pt-4 flex justify-center">
                    <Button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-blue-700 text-sm sm:text-md font-semibold w-full sm:w-auto"
                        style={{
                            background: "linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)",
                        }}
                    >
                        <span className="flex-grow text-center">Close</span>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default OlmsRemarksModal;