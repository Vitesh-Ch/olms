import { ManufacturingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import React from 'react';
import { PesticidesManufacturingTechnicalsAmendmentTypes } from '@/components/utils/dropdown-options';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';
import { PesticidesManufacturingAmendmentForm } from '@/app/(client)/applicant/pesticides/applicant-form/amendment/manufacturing/PesticidesManufacturingAmendmentForm';

export const PesticidesManufacturingTechnicalsAmendments = ({
    onNext,
    amendmentApplication,
}: {
    onNext: (data: Partial<ManufacturingAmendmentType>, isReset?: boolean) => void;
    amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
}) => {
    return (
        <PesticidesManufacturingAmendmentForm
            title={'Pesticide Technical License Amendment'}
            dropdownItems={PesticidesManufacturingTechnicalsAmendmentTypes}
            amendmentApplication={amendmentApplication}
            onNext={onNext}
        />
    );
};
