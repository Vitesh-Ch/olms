import React from 'react';
import { StepFourDistrict } from '../district/StepFourDistrict';
import { StepFormFourStateNotified } from '../state/notified/StepFourStateNotified';
import { SeedsDistrictFormData } from '@/sharedinterfaces/seeds/district/seedsDistrictFormData';
import { SeedsStateNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData';
import { SeedsDistrictApplication } from '@/sharedinterfaces/seeds/district/seedsDistrictApplication.interface';
import { SeedsStateNotifiedApplication } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedApplication.interface';
import { SeedsStateNonNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData';
import { SeedsStateNonNotifiedApplication } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedApplication';
import { StepFormFourStateNonNotified } from '../state/non-notified/StepFourStateNonNotified';
import { SeedsStateBothApplication } from '@/sharedinterfaces/seeds/state/both/seedsStateBothApplication.interface';
import { SeedsStateBothFormData } from '@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface';
export function StepForm4({
  onNext,
  onPrevious,
  selectedType,
  applicationData,
}: {
  onNext: (
    data:
      | Partial<SeedsDistrictFormData>
      | Partial<SeedsStateNotifiedFormData>
      | Partial<SeedsStateNonNotifiedFormData>
      | Partial<SeedsStateBothFormData>,
  ) => void;
  onPrevious: () => void;
  selectedType: string;
  applicationData:
    | SeedsDistrictApplication
    | SeedsStateNotifiedApplication
    | SeedsStateNonNotifiedApplication
    | SeedsStateBothApplication
}) {
  return (
    <div className="w-full">
      {selectedType === 'district' ? (
        <StepFourDistrict
          onNext={onNext}
          onPrevious={onPrevious}
          applicationData={applicationData as SeedsDistrictApplication}
        />
      ) : selectedType === 'State_Notified' ? (
        <StepFormFourStateNotified
          onNext={onNext}
          onPrevious={onPrevious}
          applicationData={applicationData as SeedsStateNotifiedApplication}
        />
      ) : selectedType === 'State_Non_Notified' ? (
        <StepFormFourStateNonNotified
          onNext={onNext}
          selectedType={selectedType}
          onPrevious={onPrevious}
          applicationData={applicationData as SeedsStateNonNotifiedApplication}
        />
      ) : (
        <StepFormFourStateNonNotified
          onNext={onNext}
          onPrevious={onPrevious}
          selectedType={selectedType}
          applicationData={applicationData as SeedsStateBothApplication}
        />
      )}
    </div>
  );
}
