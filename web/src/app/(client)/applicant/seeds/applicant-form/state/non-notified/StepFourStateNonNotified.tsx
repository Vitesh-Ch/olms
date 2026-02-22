import { Button } from '@/components/ui/button';
import React, { useEffect } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { z } from 'zod';
import { Text } from '@/components/ui/typography';
import {
    GermplasmDetailsSchema,
    RandDPersonalFacilitiesSchema,
    SeedMultiplicationFarmSchema,
    nonNotifiedVarietiesSchema,
    notifiedkindFormSchema,
    RandDPersonalDetailsSchemaWEB,
} from '@/sharedvalidation/schemas';
import { SeedsStateNonNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData';
import { SeedsStateNonNotifiedApplication } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedApplication';
import { RDDetails } from './RDDetails';
import { RandDPersonalFcilities } from './RDPersonalFacilities';
import { RDGermplasmdetails } from './RDGermplasmdetails';
import { NonNotifiedVarietiesDeveloped } from './NonNotifiedVarietiesDeveloped';
import { SeedsStateBothFormData } from '@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface';
import { SeedsStateBothApplication } from '@/sharedinterfaces/seeds/state/both/seedsStateBothApplication.interface';
import { Document, Upload } from '@/sharedinterfaces/document/document.interface';
import { NotifiedKinds } from '../notified/NotifiedKinds';
import { PersonDetails } from '@/sharedinterfaces/additionalInterfaces/rdPersonalDetails.interface';
import { booleanValidation, dropDownValidation, nameValidation, singleFileValidationSchema } from '@/sharedvalidation/validation-schema';
import { RandDFarmDetails } from '../both/RandDFarmDetails';
import { OlmsYesOrNoField } from '@/components/olmsYesOrNoField';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { useParams, useSearchParams } from 'next/navigation';
import { SeedsBreederDetails } from '../both/SeedsBreederDetails';
import { NonNotifiedDOC } from '@/sharedinterfaces/additionalInterfaces/nonNotifiedDoc.interface';

export function StepFormFourStateNonNotified({
    onNext,
    onPrevious,
    applicationData,
    selectedType,
}: {
    onNext: (data: Partial<SeedsStateNonNotifiedFormData> | Partial<SeedsStateBothFormData>) => void;
    onPrevious: () => void;
    applicationData: SeedsStateNonNotifiedApplication | SeedsStateBothApplication;
    selectedType: string;
}) {
    const { id } = useParams<{ id: string }>();
    const search = useSearchParams();

    const applicationId = search.get('applicationId') ?? '';
    const paramsId = search.get('id') ?? '';
    const ID = id || applicationId || paramsId;
    const rdPersonalDetails = applicationData.formData?.rdPersonalDetails;

    const rAndDFarmSchema = z.object({
        type: dropDownValidation('Type'),
        farmDetails: SeedMultiplicationFarmSchema,
    });
    const breederDetailsSchema = z.object({
        name: nameValidation('Name of Breeder developed'),
        educationalQualification: nameValidation('Breeder educational qualification', /^[^/=+\-@*]*$/),
        educationalQualificationCertificate: singleFileValidationSchema().optional(),
        breederCertificate: singleFileValidationSchema(true, 'Breeder Certificate is required'),
    });

    const nonNotifiedSchema = z.object({
        rdPersonalDetails: RandDPersonalDetailsSchemaWEB,
        rdPersonalFacilities: RandDPersonalFacilitiesSchema,
        rdGermplasmDetails: z.array(GermplasmDetailsSchema),
        // rdSeedMultiplicationFarm: z.array(SeedMultiplicationFarmSchema),
        // growOutTestingFarmDetails: z.array(ResearchFarmaAndGrowOutFarmSchema),
        rAndDFarm: z.array(rAndDFarmSchema),
        // researchFarm: z.array(ResearchFarmaAndGrowOutFarmSchema),
        // seedProcessingRegistration: z.array(SeedProcessingPlanSchema),
        seedTestingLaboratories: booleanValidation('Seed Testing Laboratories'),
        // seedTestingLaboratories: z.array(SeedTestingLaboratoriesSchema),
        detailedRDFacilitiesDoc: singleFileValidationSchema(true, 'Detailed R & D facilities document is required'),
        nonNotifiedVarieties: z.array(nonNotifiedVarietiesSchema()),
        // breederDetails: z.array(breederDetailsSchema)
    });

    const bothSchema = nonNotifiedSchema.extend({
        notifiedKinds: z.array(notifiedkindFormSchema),
    });

    const validationSchema = selectedType === 'State_Both' ? bothSchema : nonNotifiedSchema;

    const defaultNonNotifiedVarieties = {
        NameOfCrop: undefined,
        nameOfVariety: '',
        suitability: [],
        adaptability: undefined,
        responseToPest: '',
        expectedYeild: '',
        averageYield: '',
        howManyTrails: '',
        locationTrails: '',
        seasonAndYear: '',
        nonNotifiedDoc: {} as NonNotifiedDOC,
        trailDoc: {} as Document,
    };

    const form = useForm<Partial<SeedsStateNonNotifiedFormData> | Partial<SeedsStateBothFormData>>({
        resolver: zodResolver(validationSchema),
        mode: 'all',
        defaultValues: {
            rdPersonalDetails: {
                unitAddress: rdPersonalDetails?.unitAddress ?? {
                    district: '',
                    subDivision: '',
                    mmc: '',
                    vtc: '',
                    location: '',
                    doorNo: '',
                    pinCode: '',
                    isOutsideAp: undefined,
                },
                dateOfEstablishment: rdPersonalDetails?.dateOfEstablishment ?? undefined,
                persons:
                    rdPersonalDetails?.persons && rdPersonalDetails?.persons?.length > 0
                        ? rdPersonalDetails.persons
                        : ([
                              {
                                  personType: '',
                                  personName: '',
                                  fatherName: '',
                                  personAge: undefined,
                                  personDOJ: undefined,
                                  otherPersonType: '',
                              },
                          ] as PersonDetails[]),
                isDsirRegister: rdPersonalDetails?.isDsirRegister !== undefined ? rdPersonalDetails?.isDsirRegister : undefined,
                dsirRegisterNo: rdPersonalDetails?.dsirRegisterNo || '',
                dsirRegisterDateOfValidity: rdPersonalDetails?.dsirRegisterDateOfValidity ?? undefined,
                dsirCertificateDoc: rdPersonalDetails?.dsirCertificateDoc || ({} as Document),
                otherUniversity: {
                    registerOtherUniversity:
                        rdPersonalDetails?.otherUniversity?.registerOtherUniversity !== undefined
                            ? rdPersonalDetails?.otherUniversity?.registerOtherUniversity
                            : undefined,
                    dsirRegisterUniversityNo: rdPersonalDetails?.otherUniversity?.dsirRegisterUniversityNo || '',
                    recognizedBy: rdPersonalDetails?.otherUniversity?.recognizedBy || '',
                    dsirRegisterUniversityDate: rdPersonalDetails?.otherUniversity?.dsirRegisterUniversityDate || undefined,
                    registerUniversityDoc: rdPersonalDetails?.otherUniversity?.registerUniversityDoc || ({} as Document),
                },
            },
            rdPersonalFacilities: applicationData.formData?.rdPersonalFacilities ?? {
                // breederDetails: '',
                breedingStaff: '',
                seedProductionStaff: '',
                seedProcessingStaff: '',
                seedAnalystStaff: '',
            },
            rdGermplasmDetails: applicationData.formData?.rdGermplasmDetails ?? [],
            // rdSeedMultiplicationFarm:
            //   applicationData.formData?.rdSeedMultiplicationFarm ?? [],
            // growOutTestingFarmDetails:
            //   applicationData.formData?.growOutTestingFarmDetails ?? [],
            rAndDFarm: applicationData.formData?.rAndDFarm ?? [],
            // researchFarm: applicationData.formData?.researchFarm ?? [],
            // seedProcessingRegistration:
            //   applicationData.formData?.seedProcessingRegistration ?? [],
            seedTestingLaboratories:
                applicationData.formData?.seedTestingLaboratories !== undefined
                    ? applicationData.formData?.seedTestingLaboratories
                    : undefined,
            detailedRDFacilitiesDoc: applicationData.formData?.detailedRDFacilitiesDoc ?? ({} as Document),
            nonNotifiedVarieties: (() => {
                const varieties = applicationData.formData?.nonNotifiedVarieties;
                if (varieties && varieties.length > 0) {
                    return varieties.map((variety) => ({
                        ...variety,
                        adaptability: variety.adaptability,
                    }));
                }
                return [defaultNonNotifiedVarieties];
            })(),
            breederDetails: applicationData.formData?.breederDetails ?? [],
            ...(selectedType === 'State_Both' && {
                notifiedKinds: (applicationData.formData as SeedsStateBothFormData)?.notifiedKinds ?? [],
            }),
        },
    });

    const { handleSubmit, reset } = form;

    useEffect(() => {
        if (applicationData.formData) {
            reset({
                rdPersonalDetails: {
                    unitAddress: rdPersonalDetails?.unitAddress ?? {
                        district: '',
                        subDivision: '',
                        mmc: '',
                        vtc: '',
                        location: '',
                        doorNo: '',
                        pinCode: '',
                        isOutsideAp: undefined,
                    },
                    dateOfEstablishment: rdPersonalDetails?.dateOfEstablishment ?? undefined,
                    persons:
                        rdPersonalDetails?.persons && rdPersonalDetails?.persons?.length > 0
                            ? rdPersonalDetails.persons
                            : ([
                                  {
                                      personType: '',
                                      personName: '',
                                      fatherName: '',
                                      personAge: undefined,
                                      personDOJ: undefined,
                                      otherPersonType: '',
                                  },
                              ] as PersonDetails[]),
                    isDsirRegister:
                        rdPersonalDetails?.isDsirRegister !== undefined ? rdPersonalDetails?.isDsirRegister : undefined,
                    dsirRegisterNo: rdPersonalDetails?.dsirRegisterNo || '',
                    dsirRegisterDateOfValidity: rdPersonalDetails?.dsirRegisterDateOfValidity ?? undefined,
                    dsirCertificateDoc: rdPersonalDetails?.dsirCertificateDoc || ({} as Document),
                    otherUniversity: {
                        registerOtherUniversity:
                            rdPersonalDetails?.otherUniversity?.registerOtherUniversity !== undefined
                                ? rdPersonalDetails?.otherUniversity?.registerOtherUniversity
                                : undefined,
                        dsirRegisterUniversityNo: rdPersonalDetails?.otherUniversity?.dsirRegisterUniversityNo || '',
                        recognizedBy: rdPersonalDetails?.otherUniversity?.recognizedBy || '',
                        dsirRegisterUniversityDate: rdPersonalDetails?.otherUniversity?.dsirRegisterUniversityDate || undefined,
                        registerUniversityDoc: rdPersonalDetails?.otherUniversity?.registerUniversityDoc || ({} as Document),
                    },
                },
                rdPersonalFacilities: applicationData.formData?.rdPersonalFacilities ?? {
                    // breederDetails: '',
                    breedingStaff: '',
                    seedProductionStaff: '',
                    seedProcessingStaff: '',
                    seedAnalystStaff: '',
                },
                rdGermplasmDetails: applicationData.formData?.rdGermplasmDetails ?? [],
                // rdSeedMultiplicationFarm:
                //   applicationData.formData?.rdSeedMultiplicationFarm ?? [],
                // growOutTestingFarmDetails:
                //   applicationData.formData?.growOutTestingFarmDetails ?? [],
                rAndDFarm: applicationData.formData?.rAndDFarm ?? [],
                // researchFarm: applicationData.formData?.researchFarm ?? [],
                // seedProcessingRegistration:
                //   applicationData.formData?.seedProcessingRegistration ?? [],
                seedTestingLaboratories:
                    applicationData.formData?.seedTestingLaboratories !== undefined
                        ? applicationData.formData?.seedTestingLaboratories
                        : undefined,
                detailedRDFacilitiesDoc: applicationData.formData?.detailedRDFacilitiesDoc ?? ({} as Document),
                nonNotifiedVarieties: (() => {
                    const varieties = applicationData.formData?.nonNotifiedVarieties;
                    if (varieties && varieties.length > 0) {
                        return varieties.map((variety) => ({
                            ...variety,
                            adaptability: variety.adaptability,
                        }));
                    }
                    return [defaultNonNotifiedVarieties];
                })(),
                breederDetails: applicationData.formData?.breederDetails ?? [],
                ...(selectedType === 'State_Both' && {
                    notifiedKinds: (applicationData.formData as SeedsStateBothFormData)?.notifiedKinds ?? [],
                }),
            });
        }
    }, [applicationData, reset]);

    const { handleFileUpload, handleFileRemove } = useFileHandlers();

    const handleFileUploadWrapper = async (files: Upload) => {
        const uploadedDoc = await handleFileUpload(files, 'detailedRDFacilitiesDoc', ID);
        if (uploadedDoc) {
            form.clearErrors('detailedRDFacilitiesDoc');
            form.setValue('detailedRDFacilitiesDoc', uploadedDoc);
        }
    };

    const handleRemoveWrapper = async (docUrl: string) => {
        await handleFileRemove(form, 'detailedRDFacilitiesDoc', docUrl, ID, applicationData);
        form.setValue('detailedRDFacilitiesDoc', {} as Document);
    };

    const onSubmit = (data: Partial<SeedsStateNonNotifiedFormData> | Partial<SeedsStateBothFormData>) => {
        if (!data.convictedDetails?.isConvicted) {
            data.convictedDetails = {
                isConvicted: false,
                convictedDescription: undefined,
                convictedDocs: undefined,
            };
        }
        if (!data.rdPersonalDetails?.isDsirRegister) {
            if (data?.rdPersonalDetails) {
                data.rdPersonalDetails = {
                    ...data.rdPersonalDetails,
                    dsirRegisterNo: '',
                    dsirRegisterDateOfValidity: undefined,
                    dsirCertificateDoc: {} as Document,
                };
            }
        }

        if (!data.rdPersonalDetails?.otherUniversity?.registerOtherUniversity) {
            if (data?.rdPersonalDetails?.otherUniversity) {
                data.rdPersonalDetails.otherUniversity = {
                    ...data.rdPersonalDetails.otherUniversity,
                    dsirRegisterUniversityNo: '',
                    recognizedBy: '',
                    dsirRegisterUniversityDate: undefined,
                    registerUniversityDoc: {} as Document,
                };
            }
        }

        const cropsRequiringSauReport = ['PADDY', 'SUNFLOWER', 'MAIZE', 'GREEN_CHILLI', 'COTTON', 'CHILLIES_DRIED', 'BT_COTTON'];

        data.nonNotifiedVarieties?.map((nonNotified) => {
            if (!cropsRequiringSauReport.includes(nonNotified.NameOfCrop as string)) {
                nonNotified.nonNotifiedDoc.geacApproval = [];
                nonNotified.nonNotifiedDoc.leafLet = [];
                nonNotified.nonNotifiedDoc.sauTrailReport = [];
            }
        });
        onNext(data);
    };

    const onErrors = (errors: unknown) => {
        console.log('errors', errors);
    };

    return (
        <FormProvider {...form}>
            <div>
                <Text className="text-md mb-4 font-semibold text-olms-primary-dark-blue">
                    Details of seeds to be handled <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>

            {selectedType === 'State_Both' && <NotifiedKinds namePrefix="notifiedKinds" form={form} />}

            <form onSubmit={handleSubmit(onSubmit, onErrors)}>
                <Text className="text-xl font-semibold text-olms-primary-dark-blue">
                    Research and Development(R & D) Details <span className="text-olms-secondary-red">*</span>
                </Text>
                <RDDetails applicationData={applicationData} namePrefix="rdPersonalDetails" form={form} />

                <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                    Research and Development(R & D) Facilities <span className="text-olms-secondary-red">*</span>
                </Text>

                <RandDPersonalFcilities namePrefix="rdPersonalFacilities" form={form} />

                <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                    Germplasm details <span className="text-olms-secondary-red">*</span>
                </Text>

                <RDGermplasmdetails namePrefix="rdGermplasmDetails" form={form} />

                {/* <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
          R & D farm details{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>

        <RDSeedsMultiplicationFarm
          applicationData={applicationData}
          namePrefix="rAndDFarm"
          form={form}
          isCropFieldRequired={false}
          buttonName="Seed Multiplication Farm"
        /> */}

                <RandDFarmDetails form={form} namePrefix="rAndDFarm" applicationData={applicationData} />

                {/* <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
          Research Farm: <span className="text-olms-secondary-red">*</span>
        </Text>

        <RDSeedsMultiplicationFarm
          applicationData={applicationData}
          namePrefix="researchFarm"
          form={form}
          isCropFieldRequired={true}
          buttonName="Research Farm"
        /> */}

                {/* <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
          Grow-out testing farm details{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>

        <RDSeedsMultiplicationFarm
          applicationData={applicationData}
          namePrefix="growOutTestingFarmDetails"
          form={form}
          isCropFieldRequired={true}
          buttonName="Grow Out Testing Farm"
        /> */}

                {/* <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
          Seed processing plant registration{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>

        <SeedProcessingRegistrationPlan
          namePrefix="seedProcessingRegistration"
          form={form}
        /> */}

                <Text className="mt-4 mb-4 text-xl font-semibold text-olms-primary-dark-blue">
                    Seed Testing Laboratories <span className="text-olms-secondary-red">*</span>
                </Text>

                {/* <SeedTestingLabs namePrefix="seedTestingLaboratories" form={form} /> */}
                <OlmsYesOrNoField control={form.control} name="seedTestingLaboratories" />

                <div className="mt-8">
                    <OlmsDocsUpload
                        isPDFAllowed={true}
                        control={form.control}
                        name="detailedRDFacilitiesDoc"
                        label="detailedRDFacilitiesDoc"
                        onFileUpload={(files: Upload) => {
                            handleFileUploadWrapper(files);
                        }}
                        onRemove={(doc: string) => handleRemoveWrapper(doc)}
                        subLabel="Upload Detailed R & D facilities Document"
                    />
                </div>

                <Text className="mt-4 text-xl font-semibold text-olms-primary-dark-blue">
                    Non-notified varieties developed <span className="text-olms-secondary-red">*</span>
                </Text>

                <NonNotifiedVarietiesDeveloped
                    namePrefix="nonNotifiedVarieties"
                    form={form}
                    nonNotifiedVarieties={applicationData?.formData?.nonNotifiedVarieties}
                    applicationData={applicationData}
                />

                {/* <SeedsBreederDetails namePrefix="breederDetails" form={form} applicationData={applicationData} /> */}

                <div className="mb-52 mt-20 flex items-center justify-end">
                    <Button
                        type="button"
                        onClick={onPrevious}
                        className="mr-5 mt-7 flex h-16 w-[15%] items-center justify-between rounded-lg rounded-md border-2 border-olms-primary-green bg-olms-primary-white px-4 py-5 text-xl text-olms-primary-green hover:opacity-90 focus:outline-none"
                    >
                        <ChevronLeft style={{ width: '30px', height: '30px' }} />
                        <span className="flex-grow text-center">Prev</span>
                    </Button>

                    <Button
                        type="submit"
                        className="mt-7 h-16 w-[15%] rounded-md bg-olms-linear-gradient px-4 py-4 text-xl text-white hover:opacity-90 focus:outline-none"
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
    );
}
