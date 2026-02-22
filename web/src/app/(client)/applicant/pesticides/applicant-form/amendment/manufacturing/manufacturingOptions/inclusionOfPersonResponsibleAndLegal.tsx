'use client';

import { UseFormReturn, useFieldArray } from 'react-hook-form';
import { Text } from '@/components/ui/typography';
import { InclusionOfPersonResponsibleDayToDay } from '@/sharedutilities/enum/amendments';
import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useCallback, useEffect, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';
import { ManufacturingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { RequiredDocsForResponsiblePerson } from '@/sharedinterfaces/pesticides/amendment/manufacturing/inclusionAndDeletion.interface';
import { OlmsFormInput } from '@/components/olmsInputField';
import { BioPesticideTypes } from '@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface';
import { PcoAmendmentType } from '@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface';
import { LeaveLicenseAmendmentType } from '@/sharedinterfaces/pesticides/amendment/leaveLicense/leaveLicense.interface';
import { RetailAmendmentType } from '@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType';
import ResponsiblePersonTypeSelector from '@/app/(client)/applicant/seeds/applicant-form/district/ResponsiblePersonTypeSelector';
import { ResponsiblePersonType } from '@/sharedutilities/enum/responsiblePersonType';
import { Qualification } from '@/sharedinterfaces/pesticides/qualification.interface';
import { QualificationFields } from '../../../manufacturing/QualificationFields';

type RequiredDocsFieldPaths = keyof RequiredDocsForResponsiblePerson;
const requiredDocsFields: RequiredDocsFieldPaths[] = ['copyOfAuthorisationLetter', 'copyOfManufacturingLicense', 'requestLetter'];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
    copyOfAuthorisationLetter: InclusionOfPersonResponsibleDayToDay.COPY_OF_AUTHORIZATION,
    copyOfManufacturingLicense: InclusionOfPersonResponsibleDayToDay.COPY_OF_MANUFACTURING_LICENSE,
    requestLetter: InclusionOfPersonResponsibleDayToDay.REQUEST_LETTER,
};
export function InclusionOfResponsiblePersonAndLegalForm({
    form,
    amendmentApplication,
}: {
    form: UseFormReturn<any>;
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
}) {
    const { data: session } = useSession();
    const { showLoading, hideLoading } = useLoading();
    const accessToken = session?.accessToken ?? '';
    const searchParams = useSearchParams();
    const id = searchParams.get('applicationId') ?? '';
    const authHeader = `Bearer ${accessToken}`;
    const handleApiError = useApiErrorHandler();
    const [selectedOption, setSelectedOption] = useState<'legalAndDayToDay' | 'both' | undefined>();
    const { control, watch, formState } = form;
    const { errors, isSubmitted } = formState;
    const [show, setShow] = useState<boolean>(false);
    const { fields, replace } = useFieldArray({
        control,
        name: 'inclusionOfResponsibleAndLegalPerson.proposedResponsibleAndLegalPerson',
    });
    const [originalOption, setOriginalOption] = useState<'legalAndDayToDay' | 'both' | undefined>(undefined);
    const [originalPersons, setOriginalPersons] = useState<any[]>([]);
    const getInitialDocs = useCallback(
        (
            data?:
                | ManufacturingAmendmentType
                | PcoAmendmentType
                | BioPesticideTypes
                | RetailAmendmentType
                | LeaveLicenseAmendmentType
        ): RequiredDocsForResponsiblePerson => ({
            copyOfAuthorisationLetter:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)
                    ?.inclusionOfResponsibleAndLegalPerson?.requiredDocs?.copyOfAuthorisationLetter || [],
            copyOfManufacturingLicense:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)
                    ?.inclusionOfResponsibleAndLegalPerson?.requiredDocs?.copyOfManufacturingLicense || [],
            requestLetter:
                (data as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType)
                    ?.inclusionOfResponsibleAndLegalPerson?.requiredDocs?.requestLetter || [],
        }),
        []
    );

    const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsForResponsiblePerson>(() =>
        getInitialDocs(amendmentApplication?.amendmentData)
    );

    useEffect(() => {
        const requiredDocs = (
            amendmentApplication?.amendmentData as ManufacturingAmendmentType | BioPesticideTypes | LeaveLicenseAmendmentType
        )?.inclusionOfResponsibleAndLegalPerson?.requiredDocs;
        if (requiredDocs) {
            setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData));
            form.reset({
                ...form.getValues(),
                inclusionOfResponsibleAndLegalPerson: {
                    ...form.getValues('inclusionOfResponsibleAndLegalPerson'),
                    proposedResponsibleAndLegalPerson: {
                        ...form.getValues('inclusionOfResponsibleAndLegalPerson.proposedResponsibleAndLegalPerson'),
                        nameOfPerson: (
                            amendmentApplication?.amendmentData as
                                | ManufacturingAmendmentType
                                | BioPesticideTypes
                                | LeaveLicenseAmendmentType
                        )?.inclusionOfResponsibleAndLegalPerson?.proposedResponsibleAndLegalPerson?.nameOfPerson,
                        designation: (
                            amendmentApplication?.amendmentData as
                                | ManufacturingAmendmentType
                                | BioPesticideTypes
                                | LeaveLicenseAmendmentType
                        )?.inclusionOfResponsibleAndLegalPerson?.proposedResponsibleAndLegalPerson?.designation,
                        qualification: (
                            amendmentApplication?.amendmentData as
                                | ManufacturingAmendmentType
                                | BioPesticideTypes
                                | LeaveLicenseAmendmentType
                        )?.inclusionOfResponsibleAndLegalPerson?.proposedResponsibleAndLegalPerson?.qualification,
                    },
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
        fieldPrefix: 'inclusionOfResponsibleAndLegalPerson.requiredDocs',
    });

    const persons = watch('inclusionOfResponsibleAndLegalPerson.proposedResponsibleAndLegalPerson') as
        | ResponsiblePersonQualification[]
        | undefined;

    const personsArray = persons ?? [];
    const handleOptionChange = async (value: 'legalAndDayToDay' | 'both') => {
        if (value === selectedOption) return;

        const previousOption = selectedOption;
        setSelectedOption(value);
        setShow(true);

        form.setValue('inclusionOfResponsibleAndLegalPerson.responsibleFor', value, {
            shouldValidate: true,
            shouldDirty: true,
        });

        const getDefaultPerson = (type: ResponsiblePersonType) => ({
            name: '',
            designation: '',
            qualification: [] as Qualification[],
            experience: '',
            responsibleFor: type,
        });

        let newFields: any[] = [];

        if (value === 'legalAndDayToDay') {
            newFields = [
                { ...getDefaultPerson(ResponsiblePersonType.LEGAL_MATTERS) },
                { ...getDefaultPerson(ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES) },
            ];
        } else if (value === 'both') {
            newFields = [{ ...getDefaultPerson(ResponsiblePersonType.BOTH) }];
        }

        if (value === originalOption && originalPersons.length > 0) {
            replace(originalPersons);
        } else {
            replace(newFields);
        }

        await form.trigger('inclusionOfResponsibleAndLegalPerson.responsibleFor');
    };

    useEffect(() => {
        if (fields.length > 0 && originalPersons.length === 0) {
            setOriginalPersons(fields);
            const currentOption = fields.every((p) => p.responsibleFor === ResponsiblePersonType.BOTH)
                ? 'both'
                : 'legalAndDayToDay';
            setOriginalOption(currentOption);
            setSelectedOption(currentOption);
        }
    }, [fields]);

    return (
        <div className="mb-4 mt-4">
            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
                    Details of Responsible & legal person <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>
            <div className="rounded-lg border-2 border-[#C1C1C1] bg-[#ffffff] p-6">
                <ResponsiblePersonTypeSelector
                    selectedOption={selectedOption}
                    onOptionChange={handleOptionChange}
                    error={errors.inclusionOfResponsibleAndLegalPerson?.responsibleFor?.message}
                    responsiblePerson1={'Legal & Day to Day'}
                    responsiblePerson2={'If both are same'}
                />
                {show && selectedOption && (
                    <div className="border-2 border-[#C1C1C1] rounded-lg p-6 w-full bg-[#F4F4F4] mt-4 mb-4 space-y-6">
                        {fields.map((field, index) => {
                            const person = personsArray[index] || {
                                responsibleFor:
                                    value === 'both'
                                        ? ResponsiblePersonType.BOTH
                                        : index === 0
                                          ? ResponsiblePersonType.LEGAL_MATTERS
                                          : ResponsiblePersonType.DAY_TO_DAY_ACTIVITIES,
                            };

                            const label =
                                selectedOption === 'both'
                                    ? 'Person Responsible for Both Legal & Day-to-Day Activities'
                                    : person.responsibleFor === ResponsiblePersonType.LEGAL_MATTERS
                                      ? 'Person Responsible for Legal Matters'
                                      : 'Person Responsible for Day-to-Day Activities';

                            return (
                                <div key={field.id} className="border-2 border-[#C1C1C1] rounded-lg p-6 bg-white">
                                    <Text className="text-lg font-semibold text-olms-primary-black mb-4">{label}</Text>
                                    <QualificationFields
                                        namePrefix={`inclusionOfResponsibleAndLegalPerson.proposedResponsibleAndLegalPerson.${index}`}
                                    />
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <div>
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
                    List of the Required Documents <span className="text-olms-secondary-red">*</span>
                </Text>
                <Text className="text-xs text-black font-semibold mt-1 mb-4">Inclusion of Responsible and Legal Person</Text>
                <div className="grid gap-x-20 gap-y-6 mt-5">
                    {requiredDocsFields.map((field) => (
                        <OlmsFileUpload
                            key={field}
                            control={control}
                            name={`inclusionOfResponsibleAndLegalPerson.requiredDocs.${field}`}
                            label={field}
                            text={fieldToEnumMap[field]}
                            selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
                            onFileUpload={(files) => handleFilesUpload(files, field)}
                            onRemove={(doc) => handleFilesRemove(doc, field, id, amendmentApplication)}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
