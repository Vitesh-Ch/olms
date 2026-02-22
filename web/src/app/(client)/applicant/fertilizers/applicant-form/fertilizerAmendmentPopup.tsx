import React, { useState } from 'react';
import { AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogHeader, AlertDialogDescription } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

interface FertilizersAmendmentDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    message: string;
    onConfirm: () => void;
    onCancel?: () => void;
    confirmText?: string;
}

export const FertilizersAmendmentDialog: React.FC<FertilizersAmendmentDialogProps> = ({
    open,
    onOpenChange,
    message,
    onConfirm,
    onCancel,
    confirmText = 'Submit',
}) => {
    const [selectedOption, setSelectedOption] = useState<string | undefined>(undefined);

    const handleOptionChange = (option: string) => {
        setSelectedOption(option);
    };

    const handleSubmit = () => {
        if (selectedOption === 'yes') {
            onConfirm();
        } else {
            if (onCancel) {
                onCancel();
            } else {
                onOpenChange(false);
            }
        }
        setSelectedOption(undefined);
    };

    const handleClose = () => {
        onOpenChange(false);
        setSelectedOption(undefined)
    };

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent className="bg-white rounded-lg shadow-lg p-6 max-w-md mx-auto">
                <AlertDialogHeader>
                    <AlertDialogTitle className="sr-only">Amendment Confirmation</AlertDialogTitle>
                    <AlertDialogDescription></AlertDialogDescription>
                    <div className="flex justify-end">
                        <button onClick={handleClose} className="text-gray-500 text-xl">
                            ×
                        </button>
                    </div>
                </AlertDialogHeader>

                <div className="text-center mb-4">
                    <p className="text-[#0B5F72] font-medium text-lg">{message}</p>
                </div>

                <div className="space-y-2">
                    <button
                        type="button"
                        onClick={() => handleOptionChange('yes')}
                        className="w-full py-2 px-4 bg-white border border-[#0B5F72] rounded-md flex items-center text-left"
                    >
                        <div
                            className={`w-4 h-4 rounded-full border border-[#0B5F72] ${selectedOption === 'yes' ? 'bg-[#0B5F72]' : 'bg-white'} mr-2 flex-shrink-0 flex items-center justify-center`}
                        >
                            {selectedOption === 'yes' && <div className="w-2 h-2 bg-white rounded-full"></div>}
                        </div>
                        <span className="font-medium">Yes</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => handleOptionChange('no')}
                        className="w-full py-2 px-4 bg-white border border-[#0B5F72] rounded-md flex items-center text-left"
                    >
                        <div
                            className={`w-4 h-4 rounded-full border border-[#0B5F72] ${selectedOption === 'no' ? 'bg-[#0B5F72]' : 'bg-white'} mr-2 flex-shrink-0 flex items-center justify-center`}
                        >
                            {selectedOption === 'no' && <div className="w-2 h-2 bg-white rounded-full"></div>}
                        </div>
                        <span className="font-medium">No, continue to pay</span>
                    </button>
                </div>

                <div className="mt-4">
                    <Button
                        type="button"
                        className="h-10 w-full rounded-md bg-olms-linear-gradient px-4 py-2 text-white hover:opacity-90 focus:outline-none"
                        style={{ backgroundColor: selectedOption ? '#4BBA5C' : '#D9534F' }}
                        disabled={!selectedOption}
                        onClick={handleSubmit}
                    >
                        <span className="flex-grow text-center">{confirmText}</span>
                    </Button>
                </div>
            </AlertDialogContent>
        </AlertDialog>
    );
};