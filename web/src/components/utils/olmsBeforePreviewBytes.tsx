'use client';

import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useLoading } from '@/hooks/use-loading';
import { useShowErrorToast } from '@/components/shared/toasts';

interface PreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    pdfBytes: ArrayBuffer | Uint8Array | null;
    fileName?: string;
}

const OlmsBeforePreviewBytes: React.FC<PreviewModalProps> = ({ isOpen, onClose, pdfBytes, fileName = 'License.pdf' }) => {
    const { showLoading, hideLoading } = useLoading();
    const { showErrorToast } = useShowErrorToast();
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!isOpen || !pdfBytes) return;

        showLoading();
        let url: string | null = null;
        try {
            const bytes = pdfBytes instanceof Uint8Array ? pdfBytes : new Uint8Array(pdfBytes);
            const copy = bytes.slice(); // ensures underlying buffer is a proper ArrayBuffer
            const blob = new Blob([copy.buffer], { type: 'application/pdf' });
            url = URL.createObjectURL(blob);
            setPdfUrl(url);
        } catch (error) {
            showErrorToast('Failed to generate PDF preview');
            console.error('Error creating PDF blob:', error);
        } finally {
            hideLoading();
        }

        return () => {
            if (url) {
                URL.revokeObjectURL(url);
                setPdfUrl(null);
            }
        };
    }, [isOpen, pdfBytes]);


    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="px-12 pb-10 pt-[50px]">
                {pdfUrl ? (
                    <iframe src={`${pdfUrl}#toolbar=0&navpanes=0&statusbar=0`} width="100%" height="550px" />
                ) : (
                    <p className="text-center">Loading PDF...</p>
                )}

                <DialogTitle></DialogTitle>
                <DialogDescription></DialogDescription>
                <DialogFooter className="flex justify-center items-center mt-4">
                    <Button
                        onClick={onClose}
                        className="w-auto rounded-[5px] text-white shadow-md hover:opacity-90"
                        style={{
                            background: 'transparent linear-gradient(248deg, #4BBA5C 0%, #008F83 100%)',
                        }}
                    >
                        Cancel
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default OlmsBeforePreviewBytes;
