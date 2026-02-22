import React, { useCallback, useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, FormProvider, useFieldArray } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { responsiblePersonValidation } from '@/sharedvalidation/validation-schema';
import { Person, SeedsPersonResponsible } from '@/sharedinterfaces/person/person.interface';
import { ResponsiblePersonType } from '@/sharedutilities/enum/responsiblePersonType';
import OlmsPreviewModal from '@/components/olmsPreviewModal';
import DownloadDocumentsSection from '../district/DownloadDocumentsSection';
import ResponsiblePersonTypeSelector from '../district/ResponsiblePersonTypeSelector';
import ResponsiblePersonForm from '../district/ResponsiblePersonForm';
import { SeedsDistrictFormData } from '@/sharedinterfaces/seeds/district/seedsDistrictFormData';
import { SeedsStateNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData';
import { SeedsStateNonNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData';
import { SeedsStateBothFormData } from '@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface';
import { SeedsDistrictApplication } from '@/sharedinterfaces/seeds/district/seedsDistrictApplication.interface';
import { SeedsStateNotifiedApplication } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedApplication.interface';
import { SeedsStateNonNotifiedApplication } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedApplication';
import { SeedsStateBothApplication } from '@/sharedinterfaces/seeds/state/both/seedsStateBothApplication.interface';
import { generateResponsiblePersonPreview } from '@/actions/pdf-forms/responsible-person/responsiblePerson';
import { encryptAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';

export function StepForm3({
    onNext,
    onPrevious,
    applicationData,
    selectedType,
    applicationId,
    accessToken,
}: {
    selectedType: string;
    applicationId?: string;
    accessToken?: string;
    onNext: (
        data:
            | Partial<SeedsDistrictFormData>
            | Partial<SeedsStateNotifiedFormData>
            | Partial<SeedsStateNonNotifiedFormData>
            | Partial<SeedsStateBothFormData>
    ) => void;
    onPrevious: () => void;
    applicationData:
        | SeedsDistrictApplication
        | SeedsStateNotifiedApplication
        | SeedsStateNonNotifiedApplication
        | SeedsStateBothApplication;
}) {
    const form = useForm({
        resolver: zodResolver(responsiblePersonValidation),
        mode: 'all',
        defaultValues: { responsiblePersons: [] as SeedsPersonResponsible[] },
    });

    const { handleSubmit, control, watch, reset } = form;
    const { fields, replace } = useFieldArray({
        control,
        name: 'responsiblePersons',
    });

    const persons = watch('responsiblePersons');
    const [show, setShow] = useState<boolean>(false);
    const [selectedPerson, setSelectedPerson] = useState<SeedsPersonResponsible | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [selectedOption, setSelectedOption] = useState<'legalAndDayToDay' | 'both' | undefined>();
    const [optionError, setOptionError] = useState<string | null>(null);

    useEffect(() => {
        if (applicationData?.formData?.responsiblePersons) {
            const personsArray: SeedsPersonResponsible[] = Array.isArray(applicationData.formData.responsiblePersons)
                ? applicationData.formData.responsiblePersons
                : Object.values(applicationData.formData.responsiblePersons) || [];

            const updatedPersons = personsArray.length
                ? personsArray.map((person) => ({
                      ...person,
                      residentialAddress: {
                          doorNo: person.residentialAddress?.doorNo ?? '',
                          location: person.residentialAddress?.location ?? '',
                          vtc: person.residentialAddress?.vtc ?? '',
                          mmc: person.residentialAddress?.mmc ?? '',
                          district: person.residentialAddress?.district ?? '',
                          subDivision: person.residentialAddress?.subDivision ?? '',
                          pinCode: person.residentialAddress?.pinCode ?? '',
                          state: person.residentialAddress?.state ?? '',
                          isOutsideAp: person.residentialAddress?.isOutsideAp ?? false,
                      },
                      postalAddress: {
                          doorNo: person.postalAddress?.doorNo ?? '',
                          location: person.postalAddress?.location ?? '',
                          vtc: person.postalAddress?.vtc ?? '',
                          mmc: person.postalAddress?.mmc ?? '',
                          district: person.postalAddress?.district ?? '',
                          subDivision: person.postalAddress?.subDivision ?? '',
                          pinCode: person.postalAddress?.pinCode ?? '',
                          state: person.postalAddress?.state ?? '',
                          isOutsideAp: person.postalAddress?.isOutsideAp ?? false,
                      },
                  }))
                : [{}];
            reset({ responsiblePersons: updatedPersons });

            const hasLegal = personsArray.some((person) => person.responsibleFor === ResponsiblePersonType.LEGAL_MATTERS);
            const hasDayToDay = personsArray.some(
                (person) => person.responsibleFor === ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES
            );
            const hasBoth = personsArray.some((person) => person.responsibleFor === ResponsiblePersonType.BOTH);
            const newOption = hasLegal && hasDayToDay ? 'legalAndDayToDay' : hasBoth ? 'both' : undefined;
            setSelectedOption(newOption);
            setShow(!!newOption);
        }
    }, [applicationData, replace]);

    useEffect(() => {
        if (!selectedOption && persons) {
            const hasLegal = persons.some((person) => person.responsibleFor === ResponsiblePersonType.LEGAL_MATTERS);
            const hasDayToDay = persons.some((person) => person.responsibleFor === ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES);
            const hasBoth = persons.some((person) => person.responsibleFor === ResponsiblePersonType.BOTH);
            const newOption = hasLegal && hasDayToDay ? 'legalAndDayToDay' : hasBoth ? 'both' : undefined;
            if (newOption !== selectedOption) {
                setSelectedOption(newOption);
                setShow(!!newOption);
            }
        }
    }, [persons, selectedOption]);

    const getDefaultValues = (type: ResponsiblePersonType): SeedsPersonResponsible => {
        const existingPerson = persons?.find((x: SeedsPersonResponsible) => x.responsibleFor === type);
        return {
            responsibleFor: type,
            age: existingPerson?.age || '',
            aadharNumber: existingPerson?.aadharNumber || '',
            designation: existingPerson?.designation || '',
            fatherName: existingPerson?.fatherName || '',
            mobileNumber: existingPerson?.mobileNumber || '',
            name: existingPerson?.name || '',
            emailID: existingPerson?.emailID || '',
            isMobileNumberVerified: existingPerson?.isMobileNumberVerified || undefined,
            postalAddress: {
                district: existingPerson?.postalAddress?.district || '',
                subDivision: existingPerson?.postalAddress?.subDivision || '',
                doorNo: existingPerson?.postalAddress?.doorNo || '',
                location: existingPerson?.postalAddress?.location || '',
                mmc: existingPerson?.postalAddress?.mmc || '',
                vtc: existingPerson?.postalAddress?.vtc || '',
                pinCode: existingPerson?.postalAddress?.pinCode || '',
                isOutsideAp: existingPerson?.postalAddress?.isOutsideAp ?? false,
                state: existingPerson?.postalAddress?.state || '',
            },
            residentialAddress: {
                district: existingPerson?.residentialAddress?.district || '',
                subDivision: existingPerson?.residentialAddress?.subDivision || '',
                doorNo: existingPerson?.residentialAddress?.doorNo || '',
                location: existingPerson?.residentialAddress?.location || '',
                mmc: existingPerson?.residentialAddress?.mmc || '',
                vtc: existingPerson?.residentialAddress?.vtc || '',
                pinCode: existingPerson?.residentialAddress?.pinCode || '',
                isOutsideAp: existingPerson?.residentialAddress?.isOutsideAp ?? false,
                state: existingPerson?.residentialAddress?.state || '',
            },
        };
    };

    const handleOptionChange = (value: 'legalAndDayToDay' | 'both') => {
        setSelectedOption(value);
        setShow(true);

        const personsArray: SeedsPersonResponsible[] = Array.isArray(applicationData?.formData?.responsiblePersons)
            ? applicationData.formData.responsiblePersons
            : Object.values(applicationData?.formData?.responsiblePersons || {});

        const getPerson = (type: ResponsiblePersonType) =>
            personsArray.find((p) => p.responsibleFor === type) || getDefaultValues(type);

        const newValues =
            value === 'legalAndDayToDay'
                ? [getPerson(ResponsiblePersonType.LEGAL_MATTERS), getPerson(ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES)]
                : [getPerson(ResponsiblePersonType.BOTH)];

        replace(newValues);
    };

    const validateOptions = useCallback(() => {
        if (selectedOption === undefined) {
            setOptionError('Please select at least one responsible person type.');
            return false;
        }
        setOptionError(null);
        return true;
    }, [selectedOption]);

    useEffect(() => {
        if (selectedOption !== undefined) {
            setOptionError(null);
        }
    }, [selectedOption]);

    // Updated submit handler
    const handleFormSubmit = useCallback(
        (
            data:
                | Partial<SeedsDistrictFormData>
                | Partial<SeedsStateNotifiedFormData>
                | Partial<SeedsStateNonNotifiedFormData>
                | Partial<SeedsStateBothFormData>
        ) => {
            // Encrypt Aadhaar numbers
            if (data.responsiblePersons) {
                data.responsiblePersons = data.responsiblePersons.map((x) => ({
                    ...x,
                    aadharNumber: x.aadharNumber ? encryptAadhaar(x.aadharNumber) : '',
                }));
            }

            onNext(data);
        },
        [onNext]
    );

    // Combined validation handler
    const onSubmit = useCallback(
        (e?: React.BaseSyntheticEvent) => {
            if (e) e.preventDefault();

            // First validate option selection
            if (!validateOptions()) return;

            // Then proceed with form validation
            handleSubmit(handleFormSubmit)();
        },
        [validateOptions, handleSubmit, handleFormSubmit]
    );

    // const onSubmit = (
    //   data:
    //     | Partial<SeedsDistrictFormData>
    //     | Partial<SeedsStateNotifiedFormData>
    //     | Partial<SeedsStateNonNotifiedFormData>
    //     | Partial<SeedsStateBothFormData>
    // ) => {

    //   if(data.responsiblePersons) {
    //     data.responsiblePersons.map((x) => {
    //       if(x.aadharNumber) {
    //         x.aadharNumber = encryptAadhaar(x.aadharNumber)
    //       }
    //     })
    //   }
    //   onNext(data);
    // };

    const generatePdfForPerson = useCallback(
        (person: SeedsPersonResponsible) => {
            return generateResponsiblePersonPreview(
                applicationData?.formData?.firmDetails?.firmName,
                person,
                applicationData?.formData?.saleAddress,
                applicationData?.formData.applicantDetails?.fullName ?? ''
            );
        },
        [applicationData?.formData?.firmDetails?.firmName]
    );

    const memoizedGeneratePdf = useCallback(
        () => generatePdfForPerson(selectedPerson as SeedsPersonResponsible),
        [generatePdfForPerson, selectedPerson]
    );

    const handlePreview = (label: ResponsiblePersonType) => {
        if (label === ResponsiblePersonType.LEGAL_MATTERS) {
            const legalPerson = persons?.find(
                (person: SeedsPersonResponsible) => person?.responsibleFor === ResponsiblePersonType.LEGAL_MATTERS
            );
            if (legalPerson) {
                setSelectedPerson(legalPerson);
                setShowModal(true);
            }
        }
        if (label === ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES) {
            const dayToDayPerson = persons?.find(
                (person: SeedsPersonResponsible) => person?.responsibleFor === ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES
            );
            if (dayToDayPerson) {
                setSelectedPerson(dayToDayPerson);
                setShowModal(true);
            }
        }
        if (label === ResponsiblePersonType.BOTH) {
            const bothPerson = persons?.find(
                (person: SeedsPersonResponsible) => person?.responsibleFor === ResponsiblePersonType.BOTH
            );
            if (bothPerson) {
                setSelectedPerson(bothPerson);
                setShowModal(true);
            }
        }
    };

    return (
        <div>
            {showModal && selectedPerson && (
                <OlmsPreviewModal
                    isOpen={showModal}
                    onClose={() => setShowModal(false)}
                    generatePdfFunction={memoizedGeneratePdf}
                    fileName={selectedPerson.responsibleFor || 'document'}
                />
            )}
            <FormProvider {...form}>
                <form
                    // onSubmit={handleSubmit(onSubmit)}
                    onSubmit={onSubmit}
                    className="mb-12 mt-6"
                >
                    <Text className="mb-6 text-left font-poppins text-xl font-medium tracking-tight text-[#0B5F72]">
                        Details of responsible person(s) <span className="text-olms-secondary-red">*</span>
                    </Text>
                    <Text className="h-[58px] text-[20px] font-medium leading-[30px] text-black">
                        Choose the type of responsible person, fill in the data, download the form, print on Rs.100/- stamp paper,
                        sign it, and upload it in the List of Required Documents screen.
                    </Text>

                    <ResponsiblePersonTypeSelector
                        selectedOption={selectedOption}
                        onOptionChange={handleOptionChange}
                        error={optionError}
                        responsiblePerson1={'Legal & Day to Day'}
                        responsiblePerson2={'If both are same'}
                    />
                    {show && selectedOption && (
                        <ResponsiblePersonForm
                            control={control}
                            form={form}
                            fields={fields}
                            name="responsiblePersons"
                            getLegal={selectedOption === 'legalAndDayToDay'}
                            getBoth={selectedOption === 'both'}
                            accessToken={accessToken}
                            applicationId={applicationId}
                        />
                    )}
                    {form.formState.isValid && (selectedOption === 'legalAndDayToDay' || selectedOption === 'both') && (
                        <DownloadDocumentsSection
                            getLegalAndDay={selectedOption === 'legalAndDayToDay'}
                            getBoth={selectedOption === 'both'}
                            onPreview={handlePreview}
                        />
                    )}

                    <div className="mb-52 flex items-center justify-end">
                        <Button
                            type="button"
                            onClick={onPrevious}
                            className="mr-5 mt-7 flex h-14 w-48 items-center justify-between rounded-lg border-2 border-olms-primary-green bg-olms-primary-white px-4 py-5 text-xl text-olms-primary-green hover:opacity-90"
                        >
                            <ChevronLeft style={{ width: '30px', height: '30px' }} />
                            <span className="flex-grow text-center">Prev</span>
                        </Button>
                        <Button
                            type="submit"
                            className="mt-7 h-14 w-48 rounded-md bg-olms-linear-gradient px-4 py-4 text-xl text-white hover:opacity-90"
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
