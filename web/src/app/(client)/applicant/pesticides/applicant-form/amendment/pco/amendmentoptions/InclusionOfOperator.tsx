import { useFormContext, UseFormReturn } from 'react-hook-form';
import { useEffect } from 'react';
import { Text } from '@/components/ui/typography';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';
import { PcoAmendmentType } from '@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface';
import { OperatorTrainingDetailsForm } from '../../../pco/OperatorTrainingDetailsForm';
import { PesticidesFumigationApplication } from '@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationApplication';
import { PesticidesFumigationFormData } from '@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData';

export function InclusionOfOperator({
    amendmentApplication,
    form,
}: {
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
    form: UseFormReturn<any>;
}) {
    const { formState } = useFormContext();

    const insecticideDetails = (amendmentApplication?.formData as PesticidesFumigationFormData)?.insecticideDetails;

    let items = [];

    if (amendmentApplication?.formData?.legacyId) {
        const legacyInsecticideDetails = (amendmentApplication?.formData as PesticidesFumigationFormData)
            ?.approvalOfTechnicalExpertise;
        console.log('legacyInsecticideDetails', legacyInsecticideDetails);
        if (legacyInsecticideDetails?.methylBromide) {
            items.push({
                label: 'Methyl Bromide',
                value: 'Methyl Bromide',
            });
        } 
        
        if (legacyInsecticideDetails?.aluminumPhosphine) {
            items.push({
                label: 'Aluminium Phosphide',
                value: 'Aluminium Phosphide',
            });
        }
    }

    console.log(amendmentApplication, form, 'insecticideDetails', insecticideDetails);
    if (insecticideDetails?.insecticideAluminumPhosphine) {
        items.push({
            label: 'Aluminium Phosphide',
            value: 'Aluminium Phosphide',
        });
    }

    if (insecticideDetails?.insecticideMethylBromide) {
        items.push({
            label: 'Methyl Bromide',
            value: 'Methyl Bromide',
        });
    }
    useEffect(() => {
        const existingValues = form.getValues('inclusionOfOperator.proposedOperator');
        const isEmpty = !existingValues || (typeof existingValues === 'object' && Object.keys(existingValues).length === 0);

        if (isEmpty && amendmentApplication?.amendmentData) {
            form.reset({
                ...form.getValues(),
                inclusionOfOperator: {
                    ...form.getValues('inclusionOfOperator'),
                    proposedOperator:
                        (amendmentApplication?.amendmentData as PcoAmendmentType)?.inclusionOfOperator?.proposedOperator || {},
                },
            });
        }
    }, [amendmentApplication?.amendmentData, form]);

    return (
        <div className="mb-4 mt-4">
            <div className="mt-4">
                <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4 mb-3">
                    Operator details <span className="text-olms-secondary-red">*</span>
                </Text>
            </div>

            <OperatorTrainingDetailsForm
                form={form}
                applicationData={amendmentApplication as unknown as PesticidesFumigationApplication}
                namePrefix="inclusionOfOperator.proposedOperator"
                isAmendment
                nameOfInsecticideOptions={items}
                applicationId={amendmentApplication?.id || ''}
            />
        </div>
    );
}
