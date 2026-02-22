import { useEffect, useState, memo } from 'react';
import { Text } from '@/components/ui/typography';
import AddressComponents from '@/components/addressFields';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { godownInspectionSchema } from '@/sharedvalidation/fertilizers-license-schemas';
import { z } from 'zod';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import {
    FertilizerRetailInspectionReport,
    FertilizerWholesaleInspectionReport,
    FertilizerFandA2InspectionReport
} from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';
import { Button } from '@/components/ui/button';
import { ChevronRight, MapPin } from 'lucide-react';
import { OlmsFormInput } from '@/components/olmsInputField';
import { useParams } from 'next/navigation';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { LegacyDocUpload } from '../../../legacy-data/legacy-fertilizers/legacyDocUpload';
import GeoLocation from '@/components/geolocations';

export const GodownInspection = memo(({
    onNext,
    onPrevious,
    inspectionData,
    applicationData
}: {
    onNext: (data: Partial<FertilizerWholesaleInspectionReport | FertilizerRetailInspectionReport | FertilizerFandA2InspectionReport>) => void;
    onPrevious: () => void;
    inspectionData: FertilizerWholesaleInspectionReport | FertilizerRetailInspectionReport | FertilizerFandA2InspectionReport;
    applicationData: ApplicationStatus
}) => {
    const { id } = useParams<{ id: string }>();

    const [isOpenMap, setIsOpenMap] = useState(false);
    const [geoCoordinates, setGeoCoordinates] = useState<string[]>([]);
    const [currentGodownIndex, setCurrentGodownIndex] = useState<number | null>(null); // New state to track the active index

    const validationSchema = z.object({
        godownInspectionDetails: z.array(godownInspectionSchema),
    });

    const form = useForm({
        resolver: zodResolver(validationSchema),
        mode: 'all',
    });

    const { control, handleSubmit, reset, formState: { isValid }, setValue } = form;
    const { handleFileUpload, handleFileRemove } = useFileHandlers();

    useEffect(() => {
        if (inspectionData?.godownInspectionDetails) {
            reset({
                godownInspectionDetails: inspectionData.godownInspectionDetails,
            });
            // Initialize geoCoordinates for each godown
            setGeoCoordinates(
                inspectionData.godownInspectionDetails.map((godown) => godown.godownLocation || '')
            );
        }
    }, [inspectionData, reset]);

    const handleFileUploadWrapper = async (files: Upload, index: number) => {
        const uploadedDoc = await handleFileUpload(
            files,
            'plinthAreaPhoto',
            id
        );
        if (uploadedDoc) {
            form.clearErrors(`godownInspectionDetails.${index}.plinthAreaPhoto`);
            form.setValue(`godownInspectionDetails.${index}.plinthAreaPhoto`, uploadedDoc, { shouldValidate: true });
        }
    };

    const handleFileRemoveWrapper = async (docUrl: string, index: number) => {
        await handleFileRemove(form, `godownInspectionDetails.${index}.plinthAreaPhoto`, docUrl, id, applicationData, true);
        form.setValue(`godownInspectionDetails.${index}.plinthAreaPhoto`, {} as Document, { shouldValidate: true });
    };

    const onSubmit = (data: Partial<FertilizerWholesaleInspectionReport | FertilizerRetailInspectionReport | FertilizerFandA2InspectionReport>) => {
        onNext(data);
    };

    const onError = (errors: unknown) => {
        console.log('errors in godown', errors);
    };

    const handleCoordinates = (index: number) => {
        setCurrentGodownIndex(index);
        setIsOpenMap(true);
        setGeoCoordinates((prev) => {
            const newCoords = [...prev];
            newCoords[index] = prev[index] || '';
            return newCoords;
        });
    };

    const updateCoordinates = (coords: string | string[], index: number) => {
        const coordinatesStr = Array.isArray(coords) ? coords.join(',') : coords;
        const formattedCoordinates = coordinatesStr
            .split(',')
            .map((coord) => parseFloat(coord).toFixed(6))
            .join(', ');

        setValue(`godownInspectionDetails.${index}.godownLocation`, formattedCoordinates, { shouldValidate: true });
        setGeoCoordinates((prev) => {
            const newCoords = [...prev];
            newCoords[index] = formattedCoordinates;
            return newCoords;
        });
    };

    return (
        <div>
            <div>
                <Text className="text-2xl font-semibold my-2">
                    Godown Inspection
                    <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>
            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, onError)}>
                    {Array.isArray(inspectionData?.godownInspectionDetails) && inspectionData.godownInspectionDetails.map((godown, index) => (
                        <div key={index}>
                            <div className="w-full rounded-lg border-2 border-olms-primary-argent bg-olms-white-smoke p-6">
                                <div>
                                    <Text className="text-2xl font-semibold my-2">
                                        Godown {index + 1}
                                        <span className="text-olms-secondary-red">*</span>
                                    </Text>
                                    <AddressComponents control={control} namePrefix={`godownInspectionDetails.${index}.address`} isGeolocation disable />
                                </div>

                                <div className='space-y-4 grid grid-cols-3 mt-4'>
                                    <OlmsFormInput
                                        control={control}
                                        name={`godownInspectionDetails.${index}.godownLocation`}
                                        label="Inspection godown location"
                                        placeholder="Inspection godown location"
                                        icon={<MapPin className="w-5 h-5 text-gray-500" />}
                                        onHandleClick={() => handleCoordinates(index)}
                                        readOnly={true}
                                    />
                                </div>

                                <div className='space-y-4 mt-8'>
                                    <OlmsFormInput control={control} name={`godownInspectionDetails.${index}.plinthArea`} label='Plinth area in sq. m' placeholder='Plinth area in sq. m' />
                                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-2">
                                        At the time of inspection of godown is there any other fertilizers
                                        <span className="text-olms-secondary-red">*</span>
                                    </Text>
                                    <div>
                                        <OlmsRadioField
                                            control={form.control}
                                            name={`godownInspectionDetails.${index}.isOtherFertilizers`}
                                            options={[
                                                { label: 'No', value: false },
                                                { label: 'Yes', value: true },
                                            ]}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-2">
                                        Whether the godown is suitable for storage
                                        <span className="text-olms-secondary-red">*</span>
                                    </Text>
                                    <div>
                                        <OlmsRadioField
                                            control={form.control}
                                            name={`godownInspectionDetails.${index}.isSuitabletoStore`}
                                            options={[
                                                { label: 'No', value: false },
                                                { label: 'Yes', value: true },
                                            ]}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Text className="text-2xl font-semibold text-olms-primary-dark-blue my-2">
                                        Whether any other fertiliser pertains to other units/dealer stock in Godown
                                        <span className="text-olms-secondary-red">*</span>
                                    </Text>
                                    <div>
                                        <OlmsRadioField
                                            control={form.control}
                                            name={`godownInspectionDetails.${index}.isFertilizerPertains`}
                                            options={[
                                                { label: 'No', value: false },
                                                { label: 'Yes', value: true },
                                            ]}
                                        />
                                    </div>
                                </div>

                                <div className='mt-6'>
                                    <LegacyDocUpload
                                        isPDFAllowed={false}
                                        isFertilizers
                                        control={control}
                                        name={`godownInspectionDetails.${index}.plinthAreaPhoto`}
                                        label="plinthAreaPhoto"
                                        subLabel="Upload Godown image"
                                        noteTitle="Choose files to upload"
                                        onFileUpload={(files: Upload) => handleFileUploadWrapper(files, index)}
                                        onRemove={(docUrl: string) => handleFileRemoveWrapper(docUrl, index)}
                                    />
                                </div>
                            </div>
                            <div className='my-6'>
                                <OlmsFormTextarea
                                    control={form.control}
                                    name={`godownInspectionDetails.${index}.additionalInfo`}
                                    label="Recommendation of the A.O/ADA"
                                />
                            </div>
                        </div>
                    ))}

                    {isOpenMap && currentGodownIndex !== null && (
                        <GeoLocation
                            isOpen={isOpenMap}
                            onClose={() => {
                                setIsOpenMap(false);
                                setCurrentGodownIndex(null);
                            }}
                            onSelectCoordinates={(locCoordinates) => updateCoordinates(locCoordinates, currentGodownIndex)}
                            coordinates={geoCoordinates[currentGodownIndex] || ''}
                        />
                    )}

                    <div className="flex justify-end mb-52 items-center">
                        <Button
                            type="submit"
                            className="mt-7 h-14 w-48 rounded-md bg-olms-linear-gradient px-4 py-4 text-xl text-white hover:opacity-90 focus:outline-none"
                            style={{ backgroundColor: isValid ? '#4BBA5C' : '#D9534F' }}
                        >
                            <span className="flex-grow text-center">Next</span>
                            <ChevronRight style={{ width: '30px', height: '30px' }} />
                        </Button>
                    </div>
                </form>
            </FormProvider>
        </div>
    );
});
