import { Button } from '@/components/ui/button';
import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { useLoading } from '@/hooks/use-loading';
import { FormPdfWithData } from '@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import { generateFLicensePDF } from '@/actions/pdf-forms/fertilisers/manufacturing/f-License';
import { Type } from '@/sharedutilities/enum/type';

export function FertilizerStepSeven({ onNext, onPrevious, selectedType }: { onNext: () => void; onPrevious: () => void; selectedType: Type }) {
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);

    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const { showLoading, hideLoading } = useLoading();
    const { id } = useParams<{ id: string }>();
    const fetchData = useCallback(async () => {
        try {
            showLoading();

            const response: FormPdfWithData = await generateFLicensePDF(id as string, accessToken, selectedType);

            const formData = JSON.parse(JSON.stringify(response.formData));
            const pdfBytes = new Uint8Array(response.pdf);
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);

            setPdfUrl(url);
        } catch (error) {
            console.error('Error fetching JSON:', error);
        } finally {
            hideLoading();
        }
    }, [id, accessToken]);

    useEffect(() => {
        if (id && accessToken) {
            fetchData();
        }
    }, [fetchData]);

    const handleDownload = () => {
        if (!pdfUrl) {
            alert('Download Failed: No PDF available.');
            return;
        }

        try {
            const link = document.createElement('a');
            link.href = pdfUrl;
            link.download = 'Form D.pdf';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            alert('Download Failed: Could not save the PDF file.');
            console.error('Download error:', error);
        }
    };

    const handleNext = () => {
        onNext();
    };
    return (
        <>
            <div className="container">
                <h3 className="mb-4 mt-12 text-2xl font-bold text-olms-primary-dark-blue justify-center">FORM-D</h3>
                <Text className="mb-7 text-lg font-semibold text-[#FF0000]">
                    Download and sign then scan the form, and upload it in the checklist.
                </Text>
            </div>

            <div className="flex gap-x-10 justify-center">
                <div className="w-[80%] h-[700px] justify-center">
                    {pdfUrl && (
                        <div>
                            <iframe
                                src={pdfUrl + '#toolbar=0&navpanes=0&statusbar=0' + '#toolbar=0&navpanes=0&statusbar=0'}
                                width="90%"
                                height="700px"
                                title="Application PDF"
                            ></iframe>
                        </div>
                    )}
                </div>
            </div>
            <div className="flex items-center mt-10 justify-center">
                <Button
                    onClick={handleDownload}
                    className="h-14 w-148 rounded-md bg-olms-linear-gradient px-3 py-3 text-xl text-white hover:opacity-90 focus:outline-none"
                    style={{
                        background: 'transparent linear-gradient(248deg, #4BBA5C 0%, #008F83 100%) 0% 0% no-repeat padding-box',
                    }}
                >
                    Download application Form D
                </Button>
            </div>
            <div className="mb-52 flex justify-between">
                <Button
                    onClick={onPrevious}
                    type="button"
                    className="mr-5 mt-7 flex h-14 w-48 items-center justify-between rounded-lg rounded-md border-2 border-olms-primary-green bg-olms-primary-white px-4 py-5 text-xl text-olms-primary-green hover:opacity-90 focus:outline-none"
                >
                    <ChevronLeft style={{ width: '30px', height: '30px' }} />
                    <span className="flex-grow text-center">Prev</span>
                </Button>

                <Button
                    type="button"
                    onClick={handleNext}
                    className="mt-7 h-14 w-48 rounded-md bg-olms-linear-gradient px-4 py-4 text-xl text-white hover:opacity-90 focus:outline-none"
                    style={{
                        background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                    }}
                >
                    <span className="flex-grow text-center">Next</span>
                    <ChevronRight style={{ width: '30px', height: '30px' }} />
                </Button>
            </div>
        </>
    );
}
