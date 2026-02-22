import { Button } from '@/components/ui/button';
import { useLoading } from '@/hooks/use-loading';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { FertilizersManufacturingFLicenseApplication } from '@/sharedinterfaces/fertilizers/manufacturing/manufacturingFLicenseApplication.interface';

export function FlicenseFinalFormPreview({
    onPrevious,
    onSign,
    applicationData,
    selectedType,
}: {
    onPrevious: () => void;
    onSign: () => void;
    applicationData: FertilizersManufacturingFLicenseApplication;
    selectedType: string;
}) {
    const [signedPdfUrl, setSignedPdfUrl] = useState<string | null>(null);

    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const { showLoading, hideLoading } = useLoading();
    const { id } = useParams<{ id: string }>();
    useEffect(() => {
        const fetchFile = async () => {
            if (id && accessToken && applicationData) {
                let fileName: string = '';
                if (selectedType === 'RENEWAL') {
                    fileName = applicationData.renewalData?.renewalFormData?.fRenewalRequiredDocs?.uploadFormD?.[0]?.url ?? '';
                } else {
                    fileName = applicationData.formData?.requiredDocsForFLicense?.uploadFormD?.[0]?.url ?? '';
                }

                if (fileName) {
                    try {
                        showLoading();
                        const response = await fetch(`/api/files/fileByUrl/${fileName}`, {
                            method: 'GET',
                            headers: {
                                Authorization: `Bearer ${accessToken}`,
                                'Content-Type': 'application/json',
                            },
                        });
                        if (!response.ok) throw new Error("Unauthorized or failed to fetch PDF");
                        const blob = await response.blob();
                        const blobUrl = window.URL.createObjectURL(blob);
                        setSignedPdfUrl(blobUrl);
                    } catch (error) {
                        console.error('Error fetching PDF:', error);
                    } finally {
                        hideLoading();
                    }
                }
            }
        };

        fetchFile();
    }, [id, accessToken, applicationData]);

    const previousNextStep = () => {
        onPrevious();
    };

    return (
        <div className="container">
            <div>
                <h1 className="font-semibold text-2xl text-olms-primary-dark-blue mb-6">Form D Preview</h1>
            </div>

            <div className="flex justify-center">
                <div className="w-[100%] h-[600px] ">
                    {signedPdfUrl && (
                        <div>
                            <iframe
                                src={signedPdfUrl + '#toolbar=0&navpanes=0&statusbar=0' + '#toolbar=0&navpanes=0&statusbar=0'}
                                width="100%"
                                height="600px"
                                title="Application PDF"
                            ></iframe>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex justify-end mb-52 items-center">
                <Button
                    onClick={previousNextStep}
                    type="button"
                    className="w-48 h-14 mr-5 mt-7 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 rounded-lg border-olms-primary-green flex justify-between items-center"
                >
                    <ChevronLeft style={{ width: '30px', height: '30px' }} />
                    <span className="flex-grow text-center">Edit</span>
                </Button>

                <Button
                    onClick={onSign}
                    className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                    style={{
                        background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                    }}
                >
                    <span className="flex-grow text-center">Next</span>
                    <ChevronRight style={{ width: '30px', height: '30px' }} />
                </Button>
            </div>
        </div>
    );
}
