import React from 'react';
import { Text } from "@/components/ui/typography";
import { ApPesticideMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsFormData.interface';
import { ApPesticideMarketingOwnProductsApplication } from '@/sharedinterfaces/pesticides/marketing/own-products-AP/ApPesticideMarketingOwnProductsApplication.interface';
import { PesticidesMarketingOtherAPStepSeven, PesticidesMarketingOtherAPStepSix } from '../marketing/own-products-other/PesticidesMarketingOtherAPStepSeven';
import { NonApPesticidesMarketingOwnProductsApplication } from '@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsApplication.interface';
import { PesticidesComarketingStepSix } from '../marketing/own-and-comarketing/PesticidesComarketingStepSeven';
import { PesticideCoMarketingApplication } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingApplication.interface';
import { PesticidesMarketingOwnAPStepSeven, PesticidesMarketingOwnAPStepSix } from '../marketing/own-products-ap/PesticidesMarketingOwnAPStepSeven';
import { NonApPesticidesMarketingOwnProductsFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-non-AP/nonApPesticidesMarketingOwnProductsFormData.interface';
import { PesticideCoMarketingFormData } from '@/sharedinterfaces/pesticides/marketing/co-marketing/PesticideCoMarketingFormData.interface';
import { PesticideMarketingByOthersFormData } from '@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersFormData.interface';
import { PesticideMarketingByOthersApplication } from '@/sharedinterfaces/pesticides/marketing/own-products-marketing-by-others/PesticideMarketingByOthersApplication.interface';
import { PesticidesMarketingByOthersStepSix } from '../marketing/own-products-marketing-by-others/PesticidesMarketingByOthersStepSeven';

export function PesticidesStepSix({
  onNext,
  onPrevious,
  selectedType,
  applicationData,
}: {
  onNext: (
    data: Partial<ApPesticideMarketingOwnProductsFormData>
      | Partial<NonApPesticidesMarketingOwnProductsFormData>
      | Partial<PesticideCoMarketingFormData>
      | Partial<PesticideMarketingByOthersFormData>
  ) => void;
  onPrevious: () => void;
  selectedType: string;
  applicationData: ApPesticideMarketingOwnProductsApplication
  | NonApPesticidesMarketingOwnProductsApplication
  | PesticideCoMarketingApplication
  | PesticideMarketingByOthersApplication
}) {
  return (
    <div className="w-full">
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
          List of the Required Documents <span className="text-olms-secondary-red">*</span>
        </Text>
      {selectedType === 'marketingOwnAP' ? (
        <PesticidesMarketingOwnAPStepSeven
          onNext={onNext}
          onPrevious={onPrevious}
          selectedType={selectedType}
          applicationData={applicationData as ApPesticideMarketingOwnProductsApplication}
        />
      ) :
        selectedType === 'marketing-non-ap' ? (
          <PesticidesMarketingOtherAPStepSeven
            onNext={onNext}
            onPrevious={onPrevious}
            selectedType={selectedType}
            applicationData={applicationData as NonApPesticidesMarketingOwnProductsApplication}
          />
        )
          :
          selectedType === 'own-and-co-marketing' ? (
            <PesticidesComarketingStepSeven
              onNext={onNext}
              onPrevious={onPrevious}
              applicationData={applicationData as PesticideCoMarketingApplication}
            />
          )
          :
          selectedType === 'marketingByOthers' ? (
            <PesticidesMarketingByOthersStepSix
              onNext={onNext}
              onPrevious={onPrevious}
              applicationData={applicationData as PesticideMarketingByOthersApplication}
            />
          )
            : (null)
      }
    </div>
  );
}
