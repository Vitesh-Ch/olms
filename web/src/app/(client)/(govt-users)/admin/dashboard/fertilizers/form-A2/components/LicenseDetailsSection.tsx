import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { OlmsFormInput } from '@/components/olmsInputField';
import { DatePickerViews } from '@/components/DatePicker';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { fertilizersCategories, fertilizersManufacturing, fertilizersRetail, fertilizersWholesale } from '@/components/utils/dropdown-options';
import { useFormContext } from 'react-hook-form';

interface DropdownItem {
  value: string;
  label: string;
}

enum Category {
  MANUFACTURING = 'MANUFACTURING',
  RETAIL = 'RETAIL',
  WHOLESALE = 'WHOLESALE',
}

interface LicenseDetailsSectionProps {
  isCreatingNew: boolean;
  control: any;
}

const LicenseDetailsSection: React.FC<LicenseDetailsSectionProps> = ({ isCreatingNew, control }) => {
  const { watch } = useFormContext();
  const category = watch('category');

  const getSubCategories = (category?: Category): DropdownItem[] => {
    if (category === Category.MANUFACTURING) {
      return fertilizersManufacturing;
    } else if (category === Category.RETAIL) {
      return fertilizersRetail;
    } else if (category === Category.WHOLESALE) {
      return fertilizersWholesale;
    }
    return [];
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isCreatingNew ? 'Create New License' : 'License Details'}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <OlmsFormInput
            control={control}
            name="licenseNumber"
            label="License Number"
            placeholder={'License Number'}
          />
          <OlmsFormInput
            control={control}
            name="firmName"
            label="Firm Name"
            placeholder="Enter firm name"
          />
          <DatePickerViews
            control={control}
            name="licenseIssuanceDate"
            label="License Issuance Date"
            placeHolder="License Issuance Date"
          />
          <DatePickerViews
            control={control}
            name="licenseValidity"
            label="License Validity Date"
            placeHolder="License Validity Date"
            startingDate={watch('licenseIssuanceDate')}
          />
          <OlmsDropdownField
            control={control}
            name="category"
            label="License Category"
            items={fertilizersCategories}
            placeholder="Enter license category"
            disable={!isCreatingNew}
          />
          <OlmsDropdownField
            control={control}
            name="subCategory"
            label="License Sub Category"
            items={getSubCategories(category)}
            placeholder="Enter license sub category"
            disable={!isCreatingNew || !category}
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default LicenseDetailsSection;