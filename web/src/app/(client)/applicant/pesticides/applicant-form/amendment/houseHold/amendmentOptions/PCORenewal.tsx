import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useFormContext, UseFormReturn } from 'react-hook-form';
import { useCallback, useEffect, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { Text } from '@/components/ui/typography';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';

import {
    NonFumigationAmendmentType,
    RequiredDocsForPestControl,
} from '@/sharedinterfaces/pesticides/amendment/non-fumigation/NonFumigation';
import { PestControlLables } from '@/sharedutilities/enum/amendments';

type RequiredDocsFieldPaths = keyof RequiredDocsForPestControl;

const requiredDocsFields: RequiredDocsFieldPaths[] = [
    'licenseCopy',
    'gst',
    'photos',
    'aadharCard',
    'responsiblePerson',
    'rentalAgreement',
    'bachelorOfScience',
];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    licenseCopy: PestControlLables.LICENSE_COPY,
    gst: PestControlLables.GST,
    photos: PestControlLables.PHOTOS,
    aadharCard: PestControlLables.AADHAR_CARD,
    responsiblePerson: PestControlLables.RESPONSIBLE_PERSON,
    rentalAgreement: PestControlLables.RENTAL_AGREEMENT,
    bachelorOfScience: PestControlLables.BACHELOR_OF_SEIENCE,
};

export function PestControlHouseHold({
    amendmentApplication,
    form,
}: {
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
    form: UseFormReturn<any>;
}) {
    const { control, formState } = useFormContext();
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();
    const id = searchParams.get("applicationId") ?? "";
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();

    useEffect(() => {
        console.log('formstate.errors', JSON.stringify(formState.errors));
    }, [formState.errors]);

    const getInitialDocs = useCallback(
        (data?: NonFumigationAmendmentType): RequiredDocsForPestControl => ({
            licenseCopy: (data as NonFumigationAmendmentType)?.pestControl?.requiredDocs?.licenseCopy || [],
            gst: (data as NonFumigationAmendmentType)?.pestControl?.requiredDocs?.gst || [],
            photos: (data as NonFumigationAmendmentType)?.pestControl?.requiredDocs?.photos || [],
            aadharCard: (data as NonFumigationAmendmentType)?.pestControl?.requiredDocs?.aadharCard || [],
            responsiblePerson: (data as NonFumigationAmendmentType)?.pestControl?.requiredDocs?.responsiblePerson || [],
            rentalAgreement: (data as NonFumigationAmendmentType)?.pestControl?.requiredDocs?.rentalAgreement || [],
            bachelorOfScience: (data as NonFumigationAmendmentType)?.pestControl?.requiredDocs?.bachelorOfScience || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForPestControl>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );

    useEffect(() => {
        const requiredDocs = (amendmentApplication?.amendmentData as NonFumigationAmendmentType)?.pestControl?.requiredDocs;
        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData as NonFumigationAmendmentType));
            form.reset({
                ...form.getValues(),
                pestControl: {
                    ...form.getValues('pestControl'),
                    requiredDocs: requiredDocs || {},
                },
            });
        }
    }, [amendmentApplication?.amendmentData, form, getInitialDocs]);

    const { handleFilesUpload, handleFilesRemove } = createDocumentHandlers<any>({
        form,
        setUploadDocuments,
        id,
        authHeader,
        showLoading,
        hideLoading,
        handleApiError,
        fieldPrefix: 'pestControl.requiredDocs',
    });

    return (
        <div className="mb-4 mt-4">
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-8">
                List of the required documents <span className="text-olms-secondary-red">*</span>
                </Text>
                <Text className="text-sm font-semibold text-olms-primary-black mt-2">
                Pest Control operation Renewal of License - Rule 10. (3A) of Insecticide rules 1971
                </Text>
                <div className="grid gap-x-20 gap-y-6 mt-2">
                    {requiredDocsFields.map((field) => (
                        <OlmsFileUpload
                            key={field}
                            control={control}
                            name={`pestControl.requiredDocs.${field}`}
                            label={field}
                            text={fieldToEnumMap[field]}
                            selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
                            onFileUpload={(files) => handleFilesUpload(files, field)}
                            onRemove={(doc) =>
                                handleFilesRemove(doc, field, amendmentApplication?.id || '', amendmentApplication)
                            }
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
