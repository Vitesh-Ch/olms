'use client';

import { FC, useCallback, useEffect, useState } from 'react';
import { FormProvider, Path, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { ApplicationStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { QuestionBlock } from '../../../shared/QuestionBlock';
import {
    PesticidesManufacturingReportData,
    PesticidesManufacturingInspectionReport,
    MachineryEquipmentChecklist,
    EquipmentForQualityControl,
    PackagingPlantAndEquipment,
    DetailMachinery,
} from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { PesticideManufacturingInspectionStepOneSchema } from '@/sharedvalidation/insepection-reports-schema';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsRadioField } from '@/components/OlmsRadioField';
import { MinimumInfrastructure } from './MinimumInfrastructure';
import { OlmsMonthYearSelector } from '@/components/OLMSMonthYearSelector';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';
import AddressComponents from '@/components/addressFields';
import { PesticidesFormDataType, PesticidesManufacturingAmendmentFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { SubCategory } from '@/sharedutilities/enum/type';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { useSession } from 'next-auth/react';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useParams } from 'next/navigation';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';

interface StepProps {
    onNext: (data: Partial<PesticidesManufacturingInspectionReport>) => void;
    applicationData: ApplicationStatus;
    onPrev: () => void;
}

const ManufacturingInspectionStepOne: FC<StepProps> = ({ onNext, applicationData, onPrev }) => {
    const saleData = applicationData?.verificationData?.saleInspectionDetails as PesticidesManufacturingReportData;
    const formData = applicationData?.application?.formData as PesticidesManufacturingAmendmentFormDataType;

    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const accessToken = session?.accessToken ?? '';
    const authHeader = `Bearer ${accessToken}`;
    const { id } = useParams();
    const ID = id as string;

    const createInfrastructureDefaults = (data?: MachineryEquipmentChecklist) => ({
        feedingChannelChute: data?.feedingChannelChute ?? undefined,
        jawCrusher: data?.jawCrusher ?? undefined,
        rawMaterialFeedTank: data?.rawMaterialFeedTank ?? undefined,
        pulveriser: data?.pulveriser ?? undefined,
        blender: data?.blender ?? undefined,
        siever: data?.siever ?? undefined,
        bagFilter: data?.bagFilter ?? undefined,
        homogenizer: data?.homogenizer ?? undefined,
        ballMill: data?.ballMill ?? undefined,
        weighingMachine: data?.weighingMachine ?? undefined,
        platformBalance: data?.platformBalance ?? undefined,
        vesselWithStirrer: data?.vesselWithStirrer ?? undefined,
        drier: data?.drier ?? undefined,
        coolingMachine: data?.coolingMachine ?? undefined,
        sprayer: data?.sprayer ?? undefined,
        waterTankForLiquid: data?.waterTankForLiquid ?? undefined,
        filter: data?.filter ?? undefined,
    });

    const createQualityControlDefaults = (data?: EquipmentForQualityControl) => ({
        weighingBalance: data?.weighingBalance ?? undefined,
        oven: data?.oven ?? undefined,
        refrigerator: data?.refrigerator ?? undefined,
        phMeter: data?.phMeter ?? undefined,
        spcMeter: data?.spcMeter ?? undefined,
        ghAnalyzer: data?.ghAnalyzer ?? undefined,
        labSGCR: data?.labSGCR ?? undefined,
        pestiRepo: data?.pestiRepo ?? undefined,
        bismForm: data?.bismForm ?? undefined,
        sieveshaker: data?.sieveshaker ?? undefined,
        fumeHood: data?.fumeHood ?? undefined,
        distilPure: data?.distilPure ?? undefined,
        fpApparatus: data?.fpApparatus ?? undefined,
        mpApparatus: data?.mpApparatus ?? undefined,
    });

    const createPackagingDefaults = (data?: PackagingPlantAndEquipment) => ({
        pMachinery: data?.pMachinery ?? undefined,
        fMachine: data?.fMachine ?? undefined,
        wMachine: data?.wMachine ?? undefined,
        bMachine: data?.bMachine ?? undefined,
        sMachine: data?.sMachine ?? undefined,
        lEquipment: data?.lEquipment ?? undefined,
    });

    const inspectionPurpose = [{
        label: 'New Licence',
        value: 'NEW_LICENCE',
    }, {
        label: 'Renewal of Licence',
        value: 'RENEWAL_OF_LICENCE',
    }, {
        label: 'Addition of new products/items',
        value: 'ADDITION_OF_NEW_PRODUCTS_ITEMS',
    },
    {
        label: 'Annual/Surprise Inspection',
        value: 'ANNUAL_SURPRISE_INSPECTION',
    },
    {
        label: 'Any other',
        value: 'OTHERS',
    }

]

    const _defaultValues: Partial<PesticidesManufacturingReportData> = {
        nameOfManufacturingUnit: formData?.firmDetails?.firmName,
        siteAddress: {
            doorNo: formData?.manufacturingAddress?.doorNo ?? '',
            location: formData?.manufacturingAddress?.location ?? '',
            district: formData?.manufacturingAddress?.district ?? '',
            subDivision: formData?.manufacturingAddress?.subDivision ?? '',
            mmc: formData?.manufacturingAddress?.mmc ?? '',
            vtc: formData?.manufacturingAddress?.vtc ?? '',
            pinCode: formData?.manufacturingAddress?.pinCode ?? '',
        },
        purposeOfInspection: saleData?.purposeOfInspection ?? '',
        otherPurposeOfInspection: saleData?.otherPurposeOfInspection ?? undefined,
        unitRegister: {
            isUnitRegistered: saleData?.unitRegister?.isUnitRegistered ?? undefined,
            registrationNumber: saleData?.unitRegister?.registrationNumber ?? '',
            yearOfRegistration: saleData?.unitRegister?.yearOfRegistration ?? '',
        },
        isUnitCertifiedByAuthority: saleData?.isUnitCertifiedByAuthority ?? undefined,
        whetherSufficientProvisions: saleData?.whetherSufficientProvisions ?? undefined,
        hasUnitSeparate: saleData?.hasUnitSeparate ?? undefined,
        isMachineryWorking: saleData?.isMachineryWorking ?? undefined,
        detailsOfMachinery: {
            ecFormulation: saleData?.detailsOfMachinery?.ecFormulation ?? ({} as DetailMachinery),
            dpFormulation: saleData?.detailsOfMachinery?.dpFormulation ?? ({} as DetailMachinery),
            wpFormulation: saleData?.detailsOfMachinery?.wpFormulation ?? ({} as DetailMachinery),
            weedicides: saleData?.detailsOfMachinery?.weedicides ?? ({} as DetailMachinery),
            other: saleData?.detailsOfMachinery?.other ?? ({} as DetailMachinery),
        },
        pesticidesFormulationDetails: {
            minimumInfrastructure: createInfrastructureDefaults(saleData?.pesticidesFormulationDetails?.minimumInfrastructure),
            epquipmentForQualityControl: createQualityControlDefaults(
                saleData?.pesticidesFormulationDetails?.epquipmentForQualityControl
            ),
            packagingPlantAndEquipment: createPackagingDefaults(
                saleData?.pesticidesFormulationDetails?.packagingPlantAndEquipment
            ),
        },
        pesticidesTechnicalDetails: {
            minimumInfrastructure: createInfrastructureDefaults(saleData?.pesticidesTechnicalDetails?.minimumInfrastructure),
            epquipmentForQualityControl: createQualityControlDefaults(
                saleData?.pesticidesTechnicalDetails?.epquipmentForQualityControl
            ),
            packagingPlantAndEquipment: createPackagingDefaults(saleData?.pesticidesTechnicalDetails?.packagingPlantAndEquipment),
        },
        // internalAnalysis: saleData?.internalAnalysis ?? undefined,
        internalAnalysisList:
            (saleData?.internalAnalysisList?.length ?? 0) > 0
                ? saleData?.internalAnalysisList
                : [
                      {
                          nameOfBioPesticides: '',
                          year: '',
                          frequencyOfAnalysis: '',
                          analysisResults: '',
                      },
                  ],
        whetherBathRoomFacility: saleData?.whetherBathRoomFacility ?? undefined,
        unitMade: {
            hasUnitMade: saleData?.unitMade?.hasUnitMade ?? undefined,
            unitDescription: saleData?.unitMade?.unitDescription ?? '',
        },
        arrangements: {
            detailsOfArrangements: saleData?.arrangements?.detailsOfArrangements ?? undefined,
            arrangementDetails: saleData?.arrangements?.arrangementDetails ?? '',
        },
    };

    const form = useForm<PesticidesManufacturingInspectionReport>({
        resolver: zodResolver(
            PesticideManufacturingInspectionStepOneSchema(applicationData.application?.applicationForm?.subCategory)
        ),
        mode: 'all',
        defaultValues: {
            saleInspectionDetails: _defaultValues,
        },
    });

    const { control, reset, watch } = form;

    useEffect(() => {
        console.log('manufacturing inspection form', applicationData);
        reset({
            saleInspectionDetails: _defaultValues,
        });
    }, [applicationData, reset]);

    const isUnitRegistered = watch('saleInspectionDetails.unitRegister.isUnitRegistered');
    const hasUnitMade = watch('saleInspectionDetails.unitMade.hasUnitMade');
    const detailsOfArrangements = watch('saleInspectionDetails.arrangements.detailsOfArrangements');
    // const internalAnalysis = watch('saleInspectionDetails.internalAnalysis');

    const getInitialDocs = useCallback(
        () => ({
            bioPesticideFormulatedList: saleData?.bioPesticideFormulatedList,
        }),
        [saleData]
    );

    const [uploadDocuments, setUploadDocuments] = useState(getInitialDocs);

    const createHandlers = () => {
        return createDocumentHandlers<any>({
            form,
            setUploadDocuments,
            id: ID,
            authHeader,
            showLoading,
            hideLoading,
            handleApiError,
            fieldPrefix: 'saleInspectionDetails.detailsOfMachinery',
        });
    };
    const { handleFilesUpload, handleFilesRemove } = createHandlers();

    const onSubmit = (data: Partial<PesticidesManufacturingInspectionReport>) => {
        console.log('manufacturing inspection form step one', data);
        onNext(data);
    };

    const onerror = (error: unknown) => {
        console.log('error', error);
    };

    const detailsOfMachineryComponent = (prefix: string,key: string, text: string) => {
        const isRequiredMachinery = watch(`${prefix}.isRequiredMachinery` as Path<PesticidesManufacturingInspectionReport>);
        return (
            <>
                <QuestionBlock
                    control={control}
                    name={`${prefix}.isRequiredMachinery` as Path<PesticidesManufacturingInspectionReport>}
                    question={`Is ${text} required?"`}
                />
                {isRequiredMachinery && (
                    <OlmsFileUpload
                        control={control}
                        name={`${prefix}.machineryDetails` as Path<PesticidesManufacturingInspectionReport>}
                        label={`${key}.machineryDetails`}
                        text={text}
                        onFileUpload={(files) => handleFilesUpload(files, `${key}.machineryDetails`)}
                        onRemove={(doc) => handleFilesRemove(doc, `${key}.machineryDetails`, applicationData?.id || '', applicationData)}
                    />
                )}
            </>
        );
    };

    return (
        <div className="h-auto mb-16 gap-x-4">
            <FormProvider {...form}>
                <form onSubmit={form.handleSubmit(onSubmit, onerror)}>
                    <div className="mb-16 bg-white rounded-[10px] p-6 grid grid-cols-1 gap-y-8">
                        <Text className="text-l font-semibold">1.Name of the manufacturing unit</Text>
                        <OlmsFormInput
                            control={control}
                            name="saleInspectionDetails.nameOfManufacturingUnit"
                            label="Name of the Manufacturing Unit"
                            placeholder="Name of the Manufacturing Unit"
                            disable
                        />
                        <Text className="text-l font-semibold mt-4">2.Manufacturing Unit Address</Text>
                        <AddressComponents control={control} namePrefix="saleInspectionDetails.siteAddress" disable />
                        <Text className="text-l font-semibold mt-4">3.Purpose of the Inspection</Text>
                            <OlmsDropdownField
                                control={control}
                                name="saleInspectionDetails.purposeOfInspection"
                                label="Purpose of the Inspection"
                                items={inspectionPurpose}
                                placeholder="Purpose of the Inspection"
                            />
                            {
                                watch('saleInspectionDetails.purposeOfInspection') === 'OTHERS' && (
                                    <OlmsFormInput
                                        control={control}
                                        name="saleInspectionDetails.otherPurposeOfInspection"
                                        label="Other Purpose of the Inspection"
                                        placeholder="Please specify"
                                    />
                                )
                            }
                        <QuestionBlock
                            control={control}
                            name="saleInspectionDetails.unitRegister.isUnitRegistered"
                            question="4.1. Is the Unit registered with DGT/Department of Industries & Commerce?"
                        />
                        {isUnitRegistered && (
                            <>
                                <OlmsFormInput
                                    control={control}
                                    name="saleInspectionDetails.unitRegister.registrationNumber"
                                    label="Registration number"
                                    placeholder="Registration number"
                                />
                                <OlmsMonthYearSelector
                                    control={control}
                                    name="saleInspectionDetails.unitRegister.yearOfRegistration"
                                    label="Year of Registration"
                                    onlyYears={true}
                                />
                            </>
                        )}
                        <QuestionBlock
                            control={control}
                            name="saleInspectionDetails.isUnitCertifiedByAuthority"
                            question="5. Is the Unit certified by the Authority under Factories Act ?"
                        />
                        <Text>6(a). Infrastructural Facilities *</Text>
                        <QuestionBlock
                            control={control}
                            name="saleInspectionDetails.whetherSufficientProvisions"
                            question="6.1. Whether sufficient provisions have been made for storage of raw material and finished products of EC, WP, DP, Weedicides etc separately."
                        />
                        <QuestionBlock
                            control={control}
                            name="saleInspectionDetails.hasUnitSeparate"
                            question="6.2. Has the Unit separate sheds and machinery required for the formulation of EC, WP, DP, Weedicides etc ?"
                        />
                        <QuestionBlock
                            control={control}
                            name="saleInspectionDetails.isMachineryWorking"
                            question="6.3. Is the machinery in working order ?"
                        />
                        {/* <QuestionBlock
                            control={control}
                            name="saleInspectionDetails.detailsOfMachinery"
                            question="4. Details of Machinery (List to be attached)"
                        /> */}
                        <div className="mt-4">
                            <Text className={`text-[#000000] text-lg font-semibold mb-2`}>
                                6(b). Details of Machinery (List to be attached)
                                <span className="text-olms-secondary-red">*</span>
                            </Text>
                            <div className="space-y-4">
                                {detailsOfMachineryComponent(
                                    'saleInspectionDetails.detailsOfMachinery.ecFormulation',
                                    'ecFormulation',
                                    'For EC Formulation'
                                )}
                                {detailsOfMachineryComponent(
                                    'saleInspectionDetails.detailsOfMachinery.dpFormulation',
                                    'dpFormulation',
                                    'For DP Formulation'
                                )}
                                {detailsOfMachineryComponent(
                                    'saleInspectionDetails.detailsOfMachinery.wpFormulation',
                                    'wpFormulation',
                                    'For WP Formulation'
                                )}
                                {detailsOfMachineryComponent(
                                    'saleInspectionDetails.detailsOfMachinery.weedicides',
                                    'weedicides',
                                    'For Weedicides'
                                )}
                                {detailsOfMachineryComponent(
                                    'saleInspectionDetails.detailsOfMachinery.other',
                                    'other',
                                    'For any other'
                                )}
                            </div>
                        </div>

                        <Text>7. Is the Laboratory equipped as per ISI requirements (List of equipments to be given)</Text>
                        {applicationData.application?.applicationForm?.subCategory !==
                            SubCategory.MANUFACTURING_PESTICIDE_TECHNICALS && (
                            <>
                                <Text>Pesticide Formulations machinery details</Text>
                                <MinimumInfrastructure
                                    control={control}
                                    infrastructureName="saleInspectionDetails.pesticidesFormulationDetails.minimumInfrastructure"
                                    equipName="saleInspectionDetails.pesticidesFormulationDetails.epquipmentForQualityControl"
                                    packagingName="saleInspectionDetails.pesticidesFormulationDetails.packagingPlantAndEquipment"
                                />
                            </>
                        )}
                        {applicationData.application?.applicationForm?.subCategory !==
                            SubCategory.MANUFACTURING_PESTICIDE_FORMULATIONS && (
                            <>
                                <Text>Pesticide Technicals machinery details</Text>
                                <MinimumInfrastructure
                                    control={control}
                                    infrastructureName="saleInspectionDetails.pesticidesTechnicalDetails.minimumInfrastructure"
                                    equipName="saleInspectionDetails.pesticidesTechnicalDetails.epquipmentForQualityControl"
                                    packagingName="saleInspectionDetails.pesticidesTechnicalDetails.packagingPlantAndEquipment"
                                />
                            </>
                        )}
                        {/* <QuestionBlock
                            control={control}
                            name="saleInspectionDetails.internalAnalysis"
                            question="8. Internal analysis of pesticides carried out"
                        />
                        {internalAnalysis && ( */}
                        <Text className={`text-[#000000] text-lg font-semibold mb-2`}>
                            8. Internal analysis of pesticides carried out
                            <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <div className="rounded-lg border-2 border-olms-primary-argent p-6 bg-olms-white-smoke">
                            <DynamicArrayInput
                                form={form}
                                name="saleInspectionDetails.internalAnalysisList"
                                defaultValue={{
                                    nameOfBioPesticides: '',
                                    year: '',
                                    frequencyOfAnalysis: '',
                                }}
                                addButton={<span className="text-white">+ Add</span>}
                                title=""
                            >
                                {(index: number) => (
                                    <div>
                                        <Text className="text-[#000000] text-lg font-semibold mb-4">
                                            Internal analysis of pesticides carried out {index + 1}
                                        </Text>
                                        <div className="grid grid-cols-1 gap-x-12 gap-y-7">
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.internalAnalysisList.${index}.year`}
                                                label="Year"
                                                placeholder="Year"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.internalAnalysisList.${index}.nameOfBioPesticides`}
                                                label="Name(s) of product(s)"
                                                placeholder="Name(s) of product(s)"
                                            />
                                            <OlmsFormInput
                                                control={control}
                                                name={`saleInspectionDetails.internalAnalysisList.${index}.frequencyOfAnalysis`}
                                                label="Frequency of analysis of different chemicals and their results"
                                                placeholder="Frequency of analysis of different chemicals and their results"
                                            />
                                        </div>
                                    </div>
                                )}
                            </DynamicArrayInput>
                        </div>
                        {/* )} */}
                        <QuestionBlock
                            control={control}
                            name="saleInspectionDetails.whetherBathRoomFacility"
                            question="9. Whether Bathroom/Toilet facilities have been provided at the site?"
                        />
                        <QuestionBlock
                            control={control}
                            name="saleInspectionDetails.unitMade.hasUnitMade"
                            question="10. Has the Unit made adequate arrangements for fire-fighting devices ?"
                        />
                        {hasUnitMade && (
                            <OlmsFormTextarea
                                control={control}
                                name="saleInspectionDetails.unitMade.unitDescription"
                                label="Description"
                            />
                        )}
                        <QuestionBlock
                            control={control}
                            name="saleInspectionDetails.arrangements.detailsOfArrangements"
                            question="11. Details of arrangements made for discharge of dust particles, fumes, effluents etc"
                        />
                        {detailsOfArrangements && (
                            <OlmsFormTextarea
                                control={control}
                                name="saleInspectionDetails.arrangements.arrangementDetails"
                                label="Description"
                            />
                        )}
                    </div>
                    <div className="flex flex-row items-center justify-end">
                        <Button
                            type="button"
                            onClick={onPrev}
                            className="w-48 h-14 mr-5 mt-7 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 rounded-lg border-olms-primary-green flex justify-between items-center"
                        >
                            <ChevronLeft style={{ width: '30px', height: '30px' }} />
                            <span className="flex-grow text-center">Prev</span>
                        </Button>
                        <Button
                            type="submit"
                            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                            style={{
                                background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                            }}
                        >
                            <span className="flex-grow text-center">Next</span>
                            <ChevronRight style={{ width: '30px', height: '30px' }} />
                        </Button>
                    </div>
                </form>
            </FormProvider>
        </div>
    );
};

export default ManufacturingInspectionStepOne;
