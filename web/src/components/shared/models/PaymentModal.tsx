"use client";

import React from "react";
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface PreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const OlmsPaymentModal: React.FC<PreviewModalProps> = ({
    isOpen,
    onClose,
}) => {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent
                className="w-[90vw] max-w-[500px] sm:max-w-[600px] md:max-w-[700px] p-4 sm:p-6 space-y-4 max-h-[80vh] flex flex-col"
                hideCloseIcon
            >
                <DialogTitle className="text-lg sm:text-xl font-bold flex justify-center">
                    Payment Process
                </DialogTitle>
                <ul className="list-disc pl-5 space-y-2">
                    <li>Select Next</li>
                    <li>Select Online Payment</li>
                    <li>Scroll to bottom, select SBI</li>
                    <li>Scroll to the bottom, and Select UPI</li>
                    <li>Select Mode of Payment and Confirm it</li>
                    <li>Pay the amount and wait until you see the challan document, then download it.</li>
                </ul>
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

export default OlmsPaymentModal;