import React from 'react';
import { SeedsDistrictFormData } from '@/sharedinterfaces/seeds/district/seedsDistrictFormData';
import { SeedsStateNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData';
import { SeedsDistrictApplication } from '@/sharedinterfaces/seeds/district/seedsDistrictApplication.interface';
import { SeedsStateNotifiedApplication } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedApplication.interface';
import { SeedsStateNonNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData';
import { SeedsStateNonNotifiedApplication } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedApplication';
import { SeedsStateBothApplication } from '@/sharedinterfaces/seeds/state/both/seedsStateBothApplication.interface';
import { SeedsStateBothFormData } from '@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface';
import { StepSevenDistrict } from '../district/stepSevenDistrict';
import { Text } from "@/components/ui/typography";
import { StepFormSevenStateNotified } from '../state/notified/StepSevenStateNotified';
import { StepFormSevenStateNonNotified } from '../state/non-notified/StepSevenStateNonNotified';
import { StepFormSevenStateBoth } from '../state/both/StepFormSevenStateBoth';

export function StepForm7({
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
    <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
          List of the Required Documents{" "}
          <span className="text-olms-secondary-red">*</span>
        </Text>
      {selectedType === 'district' ? (
        <StepSevenDistrict
          onNext={onNext}
          onPrevious={onPrevious}
          applicationData={applicationData as SeedsDistrictApplication}
        />
      ) : selectedType === 'State_Notified' ? (
        <StepFormSevenStateNotified
          onNext={onNext}
          onPrevious={onPrevious}
          applicationData={applicationData as SeedsStateNotifiedApplication}
        />
      ) : selectedType === 'State_Non_Notified' ? (
        <StepFormSevenStateNonNotified
          onNext={onNext}
          onPrevious={onPrevious}
          applicationData={applicationData as SeedsStateNonNotifiedApplication}
        />
      ) : (
        <StepFormSevenStateBoth
          onNext={onNext}
          onPrevious={onPrevious}
          applicationData={applicationData as SeedsStateBothApplication}
        />
      )}
    </div>
  );
}
