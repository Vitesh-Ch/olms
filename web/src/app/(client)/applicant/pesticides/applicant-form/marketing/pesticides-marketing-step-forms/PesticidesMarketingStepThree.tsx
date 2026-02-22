'use-client';
import React, { useEffect, useMemo, useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Text } from '@/components/ui/typography';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import { Button } from '@/components/ui/button';
import { OlmsYesOrNoField } from '@/components/olmsYesOrNoField';
import DynamicArrayInput from '@/components/shared/dynamic-array-input';
import { pesticidesStepThreeMarketingInAp } from '@/sharedvalidation/pesticides-schemas';
import { Document, Upload } from '@/sharedinterfaces/document/document.interface';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { Qualification } from '@/sharedinterfaces/pesticides/qualification.interface';
import { useParams } from 'next/navigation';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { QualificationFields } from '../../manufacturing/QualificationFields';
import { MarketingQualificationFields } from '../own-products-ap/MarketingQualificationFields';
import { ApPesticideMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import { ResponsiblePersonFields } from '../own-products-ap/ResponisblePersonFields';
import { Checkbox } from '@/components/ui/checkbox';
import { PesticideCoMarketingFormData } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { NonApPesticidesMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { PesticidesMarketingApplication } from '@/sharedinterfaces/seeds/seedsTypes';
import DocumentPreview from './DownloadDocumentPreview';
import { Person } from '@/sharedinterfaces/person/person.interface';
import { PesticideMarketingByOthersFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import { MarketingChemistQualification } from '../own-products-ap/MarketingChemistQualification';
import { DropdownItem } from '@/components/utils/dropdown-options';
import { ManufacturingUnitDetails } from '@/sharedinterfaces/pesticides/marketing/manufacturingUnitDetails.interface';
import { encryptAadhaar } from "@/sharedutilities/crypto/aadhaarCrypto";
export function PesticidesMarketingStepThree({
    onNext,
    applicationData,
    selectedType,
    onPrevious,
}: {
    onNext: (
        data:
            | Partial<PesticideCoMarketingFormData>
            | Partial<ApPesticideMarketingOwnProductsFormData>
            | Partial<NonApPesticidesMarketingOwnProductsFormData>
            | Partial<PesticideMarketingByOthersFormData>
    ) => void;
    selectedType: string;
    applicationData?: PesticidesMarketingApplication;
    onPrevious: () => void;
}) {
    const form = useForm({
        resolver: zodResolver(pesticidesStepThreeMarketingInAp),
        mode: 'all',
    });

    const [sameAsQualityControl, setSameAsQualityControl] = useState(false);
    const [sameAsQualityControlForAuthorizer, setSameAsQualityControlForAuthorizer] = useState(false);
    const [sameAsDayToDay, setSameAsDayToDay] = useState(false);

    const { control, handleSubmit, reset, watch, getValues } = form;
    const isEmptyPerson = (input: Person | Person[] | undefined): boolean => {
        if (Array.isArray(input)) {
            return input.every((person) =>
                Object.values(person).every((value) => value === '' || value === null || value === undefined)
            );
        }

        if (typeof input === 'object' && input !== null) {
            return Object.values(input).every((value) => value === '' || value === null || value === undefined);
        }

        return true;
    };

    useEffect(() => {
        if (applicationData?.formData) {
            reset({
                applicantQualification: {
                    name: applicationData.formData.applicantQualification?.name || '',
                    fatherName: applicationData.formData.applicantQualification?.fatherName || '',
                    designation: applicationData.formData.applicantQualification?.designation || '',
                    qualification: applicationData.formData.applicantQualification?.qualification || '',
                    experience: applicationData.formData.applicantQualification?.experience || '',
                    qualificationDocs: applicationData.formData.applicantQualification?.qualificationDocs,
                },
                chemistQualification:
                    applicationData.formData.chemistQualification?.length > 0
                        ? applicationData.formData.chemistQualification.map((chemist) => ({
                              ...chemist,
                              isQualified: chemist.isQualified ?? undefined,
                          }))
                        : [
                              {
                                  name: '',
                                  fatherName: '',
                                  designation: '',
                                  qualification: '',
                                  experience: '',
                                  manufactureUnit: '',
                                  aadhaar: '',
                                  mobileNumber: '',
                                  postalAddress: '',
                              },
                          ],
                responsibleDayToDayPerson:
                    (applicationData?.formData?.responsibleDayToDayPerson ?? []).length > 0
                        ? (applicationData.formData.responsibleDayToDayPerson ?? []).map((person) => ({
                              ...person,
                          }))
                        : [
                              {
                                  name: '',
                                  age: '',
                                  fatherName: '',
                                  designation: '',
                                  qualification: '',
                                  residentialAddress: '',
                                  postalAddress: '',
                                  mobileNumber: '',
                              },
                          ],
                responsibleAuthorizedPerson:
                    (applicationData?.formData?.responsibleAuthorizedPerson ?? []).length > 0
                        ? (applicationData.formData.responsibleAuthorizedPerson ?? []).map((person) => ({
                              ...person,
                          }))
                        : [
                              {
                                  name: '',
                                  age: '',
                                  fatherName: '',
                                  designation: '',
                                  qualification: '',
                                  residentialAddress: '',
                                  postalAddress: '',
                                  mobileNumber: '',
                              },
                          ],
            });
            if (applicationData?.formData) {
                const dayToDay = applicationData.formData.responsibleDayToDayPerson ?? [];
                const qualityPerson = applicationData.formData.responsibleQualityPerson ?? [];
                const authorizedPerson = applicationData.formData.responsibleAuthorizedPerson ?? [];

                const isSameDayAuth = JSON.stringify(dayToDay) === JSON.stringify(authorizedPerson) && !isEmptyPerson(dayToDay);

                setSameAsDayToDay(isSameDayAuth);
            }
        }
    }, [applicationData, reset]);

    useEffect(() => {
        if (sameAsDayToDay) {
            const sameAsDayToDayPerson = form.getValues('responsibleDayToDayPerson');
            form.setValue('responsibleAuthorizedPerson', sameAsDayToDayPerson);
            form.clearErrors('responsibleAuthorizedPerson');
        } else {
            form.setValue('responsibleAuthorizedPerson', {
                name: '',
                age: '',
                fatherName: '',
                designation: '',
                qualification: '',
                residentialAddress: '',
                postalAddress: '',
                mobileNumber: '',
                aadharNumber: '',
            });
        }
    }, [sameAsDayToDay, form]);

const onSubmit = async (
  data:
    | Partial<PesticideCoMarketingFormData>
    | Partial<ApPesticideMarketingOwnProductsFormData>
    | Partial<NonApPesticidesMarketingOwnProductsFormData>
    | Partial<PesticideMarketingByOthersFormData>
) => {
  // Define which fields contain arrays of people with aadhaar
  const aadhaarFieldsInArray = [
    'responsibleDayToDayPerson',
    'responsibleAuthorizedPerson',
  ] as const;

  // Field that contains array of chemists (different key name)
  const chemistField = 'chemistQualification' as const;

  // Helper to encrypt aadhaar in place
  const encryptPersonAadhaar = (person: any) => {
    if (person?.aadharNumber) {
      person.aadharNumber = encryptAadhaar(person.aadharNumber);
    }
    if (person?.aadhaar) {  // ← support both naming styles if needed
      person.aadhaar = encryptAadhaar(person.aadhaar);
    }
  };

  // 1. Process arrays of responsible persons
  for (const field of aadhaarFieldsInArray) {
    const persons = data[field];
    if (Array.isArray(persons)) {
      persons.forEach(encryptPersonAadhaar);
    }
  }

  // 2. Process chemists array
  const chemists = data[chemistField];
  if (Array.isArray(chemists)) {
    chemists.forEach((chemist) => {
      if (chemist?.aadhaar) {
        chemist.aadhaar = encryptAadhaar(chemist.aadhaar);
      }
    });
  }

  onNext(data);
};

    useEffect(() => {
        if (applicationData?.formData) {
            reset(applicationData.formData);
        }
    }, [applicationData, reset]);

    const ownManufactureData: ManufacturingUnitDetails[] =
        watch('ownManufactureUnitDetails') || ([] as ManufacturingUnitDetails[]);
    const otherManufactureData: ManufacturingUnitDetails[] =
        watch('manufactureUnitDetails') || ([] as ManufacturingUnitDetails[]);

    const coMarketingUnitsdata = {
        own: watch('ownManufactureUnitDetails') || ([] as ManufacturingUnitDetails[]),
        other: watch('otherManufactureUnitDetails') || ([] as ManufacturingUnitDetails[]),
        coMarketing: watch('coMarketingManufactureUnitDetails') || ([] as ManufacturingUnitDetails[]),
    };

    const marketingByOthersUnits = {
        own: watch('manufacturingUnitWithinAp') || ([] as ManufacturingUnitDetails[]),
        other: watch('manufacturingUnitsOtherThanAp') || ([] as ManufacturingUnitDetails[]),
        coMarketing: watch('coMarketingbyOthersManufacturingUnit') || ([] as ManufacturingUnitDetails[]),
    };

    const chemistQualifications = watch('chemistQualification') || [];

const manufacturingUnitsData: DropdownItem[] = useMemo(() => {
    const existingFirmNames = new Set<string>();

    const getUnits = (): ManufacturingUnitDetails[] => {
        switch (selectedType) {
            case 'marketingOwnAP':
                return ownManufactureData;
            case 'marketingByOthers':
                return [
                    ...marketingByOthersUnits.own,
                    ...marketingByOthersUnits.other,
                    ...marketingByOthersUnits.coMarketing,
                ];
            case 'own-and-co-marketing':
                return [...coMarketingUnitsdata.own, ...coMarketingUnitsdata.other, ...coMarketingUnitsdata.coMarketing];
            case 'marketing-non-ap':
                return otherManufactureData;
            default:
                return [];
        }
    };

    //  Only add from valid manufacture units
    getUnits().forEach((unit: ManufacturingUnitDetails) => {
        if (unit.firmName && unit.licenseNo) {
            existingFirmNames.add(unit.firmName);
        }
    });

    return Array.from(existingFirmNames).map((firmName) => {
        const unit = getUnits().find((u) => u.firmName === firmName);
        const label = unit?.licenseNo ? `${firmName} (${unit.licenseNo})` : firmName;

        return {
            value: label,
            label: label,
        };
    });
}, [chemistQualifications]);

    const chemistQualificationWatch = watch('chemistQualification') || [];
    const chemistQualificationIndex = chemistQualificationWatch.length - 1;
    const chemistQualificationEntry = chemistQualificationWatch[chemistQualificationIndex] || {};
    const ischemistQualificationEntryValid =
        chemistQualificationEntry.name?.trim() &&
        chemistQualificationEntry.fatherName?.trim() &&
        chemistQualificationEntry.designation?.trim() &&
        chemistQualificationEntry.qualification?.trim() &&
        chemistQualificationEntry.experience?.trim() &&
        chemistQualificationEntry.aadhaar?.trim() &&
        chemistQualificationEntry.mobileNumber?.trim() &&
        chemistQualificationEntry.postalAddress?.trim() 

    const { id } = useParams<{ id: string }>();
    // const { handleFileUpload, handleFileRemove } = useFileHandlers();
    // const handleApiError = useApiErrorHandler();
    // const handleFileUploadWrapper = async (
    //     files: Upload,
    //     mainFiledName: keyof ApPesticideMarketingOwnProductsFormData,
    //     index?: number
    // ) => {
    //     const uploadedDoc = await handleFileUpload(files, 'qualificationDocs', id);

    //     const fieldPath =
    //         index !== undefined ? `${mainFiledName}.${index}.qualificationDocs` : `${mainFiledName}.qualificationDocs`;

    //     if (uploadedDoc) {
    //         form.clearErrors(fieldPath);
    //         form.setValue(fieldPath, uploadedDoc);
    //     } else {
    //         handleApiError(`No document uploaded for ${fieldPath}`);
    //     }
    // };

    // const handleRemoveWrapper = async (
    //     docUrl: string,
    //     fieldName: keyof Qualification,
    //     mainFiledName: keyof ApPesticideMarketingOwnProductsFormData,
    //     index?: number
    // ) => {
    //     const fieldPath = index !== undefined ? `${mainFiledName}.${index}.${fieldName}` : `${mainFiledName}.${fieldName}`;
    //     await handleFileRemove(form, fieldPath, docUrl, id, applicationData);
    //     form.setValue(fieldPath, {} as Document);
    // };

    const onError = (error: unknown) => {
        console.log('On error', error);
    };
    return (
        <div>
            {/* <Text className="text-xl font-semibold text-olms-primary-dark-blue">Applicant Qualification </Text>
            <Text className="text-sm font-semibold text-olms-primary-black mt-4">Qualification of the Applicant </Text> */}

            <FormProvider {...form}>
                <form onSubmit={handleSubmit(onSubmit, onError)}>
                    <div>

                        <Text className="text-xl font-semibold text-olms-primary-dark-blue mt-4">
                            Details of Chemist/ Quality Control 
                            <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <Text className="text-sm font-semibold text-olms-primary-black mt-4">
                            Qualification of the Chemist technical Personnel under Employment of the Applicant
                        </Text>

                        <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4">
                            <DynamicArrayInput
                                form={form}
                                name="chemistQualification"
                                defaultValue={{
                                    name: '',
                                    fatherName: '',
                                    designation: '',
                                    qualification: '',
                                    experience: '',
                                    manufactureUnit: '',
                                    aadhaar: '',
                                    mobileNumber: '',
                                    postalAddress: '',
                                    qualificationDocs: {},
                                }}
                                addButton={<span className="text-white">+ Add chemist</span>}
                                disable={!ischemistQualificationEntryValid}
                                title="Chemist"
                            >
                                {(index: number) => (
                                    <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#ffffff] mt-4">
                                        <Text className="text-md font-semibold text-olms-primary-black mt-4 mb-4">
                                            Chemist {index + 1}
                                        </Text>
                                        <MarketingChemistQualification
                                            namePrefix={`chemistQualification.${index}`}
                                            manufactureUnits={manufacturingUnitsData}
                                            isManufactureUnit={true}
                                            form={form}
                                        />
{/* 
                                        <div className="mt-4">
                                            <Text className="text-md font-semibold text-olms-primary-black mt-4 mb-4">
                                                Upload Biodata
                                            </Text>
                                            <OlmsDocsUpload
                                                isPDFAllowed={true}
                                                control={form.control}
                                                name={`chemistQualification.${index}.qualificationDocs`}
                                                subLabel="Upload Qualification Certificate"
                                                label="qualificationDocs"
                                                onFileUpload={(files: Upload) =>
                                                    handleFileUploadWrapper(files, 'chemistQualification', index)
                                                }
                                                onRemove={(doc: string) =>
                                                    handleRemoveWrapper(doc, 'qualificationDocs', 'chemistQualification', index)
                                                }
                                            />
                                        </div> */}
                                    </div>
                                )}
                            </DynamicArrayInput>
                        </div>

                        <Text className="text-xl font-semibold text-olms-primary-dark-blue mt-4">
                            Responsible Person Details
                            <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <Text className="text-sm font-semibold text-olms-primary-black mt-4 mb-4">
                            Details of the Person(s) Responsible for Day to Day Administration and authorized
                            personnel to sign on Principal Certificate on behalf of the manufacturing unit.
                        </Text>

                        <Text className="text-sm font-semibold text-olms-primary-black mt-6">
                            Responsible for Day to Day Administration
                            <span className="text-olms-secondary-red">*</span>
                        </Text>

                        <DynamicArrayInput
                            form={form}
                            name="responsibleDayToDayPerson"
                            defaultValue={{
                                name: '',
                                fatherName: '',
                                age: '',
                                designation: '',
                                qualification: '',
                                residentialAddress: '',
                                postalAddress: '',
                                mobileNumber: '',
                                aadharNumber: '',
                            }}
                            title="Responsible for Day to Day Administration"
                        >
                            {(index: number) => (
                                <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4 mb-4">
                                    <ResponsiblePersonFields form={form} namePrefix={`responsibleDayToDayPerson.${index}`} />
                                </div>
                            )}
                        </DynamicArrayInput>

                        <Text className="text-sm font-semibold text-olms-primary-black mt-6">
                            Responsible to sign on PC
                            <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <div className="mt-4 ml-1 flex items-center space-x-2">
                            <Checkbox
                                id="sameAsDayToDay"
                                checked={sameAsDayToDay}
                                className="h-5 w-5"
                                onCheckedChange={(checked) => setSameAsDayToDay(checked === true)}
                            />
                            <Text className="text-sm font-semibold text-olms-primary-dark-blue">
                                Same as Day to Day Administration
                            </Text>
                        </div>

                        <DynamicArrayInput
                            form={form}
                            name="responsibleAuthorizedPerson"
                            defaultValue={{
                                name: '',
                                fatherName: '',
                                age: '',
                                designation: '',
                                qualification: '',
                                residentialAddress: '',
                                postalAddress: '',
                                mobileNumber: '',
                                aadharNumber: '',
                            }}
                            title="Responsible for Authorized Person"
                        >
                            {(index: number) => (
                                <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4 mb-4">
                                    <ResponsiblePersonFields form={form} namePrefix={`responsibleAuthorizedPerson.${index}`} />
                                </div>
                            )}
                        </DynamicArrayInput>
                    </div>
                    <div>
                        {selectedType === 'marketingByOthers' && (
                            <div>
                                <Text className="text-xl font-semibold text-[#0B5F72] mt-6 mb-6">
                                    Must download document(s)
                                    <span className="text-olms-secondary-red">*</span>
                                </Text>
                                <Text className="text-md   text-olms-secondary-red mt-6 mb-6">
                                    CHECK THE DETAILS, DOWNLOAD, AND SCAN ON COMPANY LETTER HEAD WITH RESPECTIVE SIGNATURE AND
                                    SEAL, AND UPLOAD IT IN THE STEP 6.
                                </Text>

                                <div className="mt-6">
                                    <DocumentPreview />
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="flex justify-between items-center">
                        <Button
                            type="button"
                            onClick={onPrevious}
                            className="w-48 h-14 mt-7 text-olms-primary-green bg-olms-primary-white text-xl py-5 px-4 rounded-md hover:opacity-90 focus:outline-none border-2 border-olms-primary-green flex justify-between items-center"
                        >
                            <ChevronLeft style={{ width: '30px', height: '30px' }} />
                            <span className="flex-grow text-center">Prev</span>
                        </Button>

                        <Button
                            type="submit"
                            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none disabled:opacity-50"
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
}
