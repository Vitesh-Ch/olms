import { ManufacturingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import React from 'react';
import { PesticidesManufacturingBothAmendmentTypes } from '@/components/utils/dropdown-options';
import { PesticidesManufacturingAmendmentForm } from '@/app/(client)/applicant/pesticides/applicant-form/amendment/manufacturing/PesticidesManufacturingAmendmentForm';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';

export const PesticidesManufacturingBothFormulationsAndTechnicalsAmendments = ({
    onNext,
    amendmentApplication,
}: {
    onNext: (data: Partial<ManufacturingAmendmentType>, isReset?: boolean) => void;
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
}) => {
    return (
        <PesticidesManufacturingAmendmentForm
            title={'Pesticide Both Formulation and Technical License Amendment'}
            dropdownItems={PesticidesManufacturingBothAmendmentTypes}
            amendmentApplication={amendmentApplication}
            onNext={onNext}
        />
    );
};
