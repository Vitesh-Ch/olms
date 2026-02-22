import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';
import { ManufacturingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import React from 'react';
import { PesticidesManufacturingFormulationAmendmentTypes } from '@/components/utils/dropdown-options';
import { PesticidesManufacturingAmendmentForm } from '@/app/(client)/applicant/pesticides/applicant-form/amendment/manufacturing/PesticidesManufacturingAmendmentForm';

export const PesticidesManufacturingFormulationAmendments = ({
    onNext,
    amendmentApplication,
}: {
    onNext: (data: Partial<ManufacturingAmendmentType>, isReset?: boolean) => void;
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
}) => {
    return (
        <PesticidesManufacturingAmendmentForm
            title={'Pesticide Formulation License Amendment'}
            dropdownItems={PesticidesManufacturingFormulationAmendmentTypes}
            amendmentApplication={amendmentApplication}
            onNext={onNext}
        />
    );
};
