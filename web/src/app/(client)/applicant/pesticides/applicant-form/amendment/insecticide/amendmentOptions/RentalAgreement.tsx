import { OlmsFileUpload } from '@/components/olmsFileUpload';
import { useFormContext, UseFormReturn, useFieldArray } from 'react-hook-form';
import { RentalAgreement } from '@/sharedutilities/enum/amendments';
import { useCallback, useEffect, useState } from 'react';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { Text } from '@/components/ui/typography';
import { createDocumentHandlers } from '@/components/utils/document-utils';
import { PesticidesManufacturingAmendmentApplicationtype } from '@/sharedinterfaces/seeds/seedsTypes';
import { ManufacturingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/manufacturing/manufacturingAmendmentType';
import { BioPesticideTypes } from '@/sharedinterfaces/pesticides/amendment/bio-pesticide/bioPesticide.interface';
import { PcoAmendmentType } from '@/sharedinterfaces/pesticides/amendment/pco/pcoAmendment.interface';
import { RetailAmendmentType } from '@/sharedinterfaces/pesticides/amendment/retail/retailAmendmentType';
import { RequiredDocsRentalAgreement } from '@/sharedinterfaces/pesticides/amendment/retail/retailAllAmendments';
import { OlmsStringRadioField } from '@/components/OlmsStringRadioField';
import { DatePickerViews } from '@/components/DatePicker';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { InsecticideFormData } from '@/sharedinterfaces/pesticides/insecticide/insecticideFormData.interface';
import { format } from 'date-fns';
import { Trash } from 'lucide-react';
import { getVillageName, getMandalName, getSubDivisionName, getDistrictName } from '@/components/utils/helpers';

type RequiredDocsFieldPaths = keyof RequiredDocsRentalAgreement;

const requiredDocsFields: RequiredDocsFieldPaths[] = ['copyOfRentalAgreement', 'originalLicense'];

const fieldToEnumMap: Record<RequiredDocsFieldPaths, string> = {
  copyOfRentalAgreement: RentalAgreement.COPY_OF_RENTAL_AGREEMENT,
  originalLicense: RentalAgreement.ORIGINAL_LICENSE,
};

const getFormattedAddress = (address: any) => {
  if (!address) return '';
  const { doorNo, location, district, mmc, vtc, subDivision, pinCode } = address;

  const village = getVillageName(district || '', mmc || '', vtc || '');
  const mandal = getMandalName(district || '', mmc || '');
  const subDiv = getSubDivisionName(district || '', subDivision || '');
  const distName = getDistrictName(district || '');

  return [doorNo, location, village, mandal, subDiv, distName, pinCode]
    .filter((part) => part && part.toString().trim() !== '')
    .join(', ');
};

export function ExtensionRentalAgreementInsecticide({
  amendmentApplication,
  form,
}: {
  amendmentApplication: PesticidesManufacturingAmendmentApplicationtype;
  form: UseFormReturn<any>;
}) {
  const { control, formState, watch, setValue } = useFormContext();
  const { data: session } = useSession();
  const { showLoading, hideLoading } = useLoading();
  const accessToken = session?.accessToken ?? '';
  const searchParams = useSearchParams();
  const id = searchParams.get('applicationId') ?? '';
  const authHeader = `Bearer ${accessToken}`;
  const handleApiError = useApiErrorHandler();

  const addressType = watch('extensionofRentalagreement.addressType');
  const formData = amendmentApplication?.formData as InsecticideFormData;

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'extensionofRentalagreement.godownExtension',
  });

  const godownExtensions = watch('extensionofRentalagreement.godownExtension');
  const isLegacy = (formData as any)?.legacyId;

  useEffect(() => {
    // Ideally use a more specific check than just errors object to avoid noise
    if (Object.keys(formState.errors).length > 0) {
      console.log('formstate.errors', JSON.stringify(formState.errors));
    }
  }, [formState.errors]);

  useEffect(() => {
    if ((addressType === 'GODOWN' || addressType === 'BOTH') && fields.length === 0) {
      append({ godownIndex: undefined, leaseDate: '' });
    }
  }, [addressType, fields.length, append]);

  const getInitialDocs = useCallback(
    (data?: any): RequiredDocsRentalAgreement => ({
      copyOfRentalAgreement:
        (data as RetailAmendmentType)?.extensionofRentalagreement?.requiredDocs?.copyOfRentalAgreement || [],
      originalLicense: (data as RetailAmendmentType)?.extensionofRentalagreement?.requiredDocs?.originalLicense || [],
    }),
    []
  );

  const [uploadDocuments, setUploadDocuments] = useState<RequiredDocsRentalAgreement>(() =>
    getInitialDocs(amendmentApplication?.amendmentData)
  );

  useEffect(() => {
    const requiredDocs = (amendmentApplication?.amendmentData as RetailAmendmentType)?.extensionofRentalagreement
      ?.requiredDocs;
    if (requiredDocs) {
      setUploadDocuments(getInitialDocs(amendmentApplication?.amendmentData as RetailAmendmentType));

      const currentValues = form.getValues();
      form.reset({
        ...currentValues,
        extensionofRentalagreement: {
          ...currentValues.extensionofRentalagreement,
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
    fieldPrefix: 'extensionofRentalagreement.requiredDocs',
  });

  useEffect(() => {
    const currentValues = form.getValues('extensionofRentalagreement');
    if (currentValues && currentValues.addressType === undefined) {
      if (currentValues.salePointExtension?.leaseDate && currentValues.godownExtension?.length > 0) {
        setValue('extensionofRentalagreement.addressType', 'BOTH');
      }
    }
  }, [form, setValue]);

  return (
    <div className="mb-4 mt-4">
      <div className="mb-4">
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue">
          Extension of Rental Agreement
          <span className="text-olms-secondary-red">*</span>
        </Text>
        <OlmsStringRadioField
          control={control}
          name="extensionofRentalagreement.addressType"
          options={[
            { label: 'Sale Address', value: 'SALE_POINT' },
            { label: 'Godown Address', value: 'GODOWN' },
            { label: 'Both', value: 'BOTH' },
          ]}
        />
      </div>



      {
        (addressType === 'SALE_POINT' || addressType === 'BOTH') && (
          <div className="mb-6 p-4 border rounded-md bg-gray-50">
            <Text className="font-semibold mb-2">Sale Point Address Details</Text>
            {formData?.salePointAddress?.leaseDate || isLegacy ? (
              <>
                <div className="mb-4">
                  <Text className="text-sm text-gray-600">
                    {getFormattedAddress(formData?.salePointAddress?.address)}
                  </Text>
                  {formData?.salePointAddress?.leaseDate && (
                    <Text className="text-sm text-gray-600 mt-1">
                      Existing Lease Date: {format(new Date(formData.salePointAddress.leaseDate), 'PPP')}
                    </Text>
                  )}
                </div>
                <div className="max-w-md">
                  <DatePickerViews
                    control={control}
                    name="extensionofRentalagreement.salePointExtension.leaseDate"
                    label="New Lease Date"
                    placeHolder="New Lease Date"
                    hidePastDates
                  />
                </div>
              </>
            ) : (
              <Text className="text-sm text-red-500 mt-1">No sale point available for validity extension</Text>
            )}
          </div>
        )
      }

      {
        (addressType === 'GODOWN' || addressType === 'BOTH') && (
          <div className="mb-6 p-4 border rounded-md bg-gray-50">
            <Text className="font-semibold mb-2">Godown Address Details</Text>
            {fields.map((field, index) => {
              const currentGodownIndex = godownExtensions?.[index]?.godownIndex;
              const selectedGodown =
                typeof currentGodownIndex === 'number' ? formData?.godownAddress?.[currentGodownIndex] : null;
              const hasLeaseDate = selectedGodown?.goDownleaseDate || isLegacy;

              return (
                <div key={field.id} className="mb-4 p-3 border rounded bg-white relative">
                  <div className="flex justify-between items-center">
                    <Text className="font-semibold text-sm">Godown Address {index + 1}</Text>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8"
                      onClick={() => remove(index)}
                    >
                      <Trash className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className={`grid grid-cols-1 ${hasLeaseDate ? 'md:grid-cols-2' : 'md:grid-cols-1'} gap-4 mt-2`}>
                    <div className="flex flex-col gap-1 w-full">
                      <FormField
                        control={control}
                        name={`extensionofRentalagreement.godownExtension.${index}.godownIndex`}
                        render={({ field }) => (
                          <FormItem className="w-full">
                            <Select
                              onValueChange={(val) => field.onChange(Number(val))}
                              value={field.value?.toString()}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select Godown" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {formData?.godownAddress?.map((godown, idx) => (
                                  <SelectItem key={idx} value={idx.toString()}>
                                    {godown.address ? getFormattedAddress(godown.address) : `Godown ${idx + 1}`}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {selectedGodown && selectedGodown.goDownleaseDate && (
                        <Text className="text-sm text-gray-600 mt-1">
                          Existing Lease Date: {format(new Date(selectedGodown.goDownleaseDate!), 'PPP')}
                        </Text>
                      )}
                    </div>
                    {(selectedGodown || isLegacy) && hasLeaseDate && (
                      <DatePickerViews
                        control={control}
                        name={`extensionofRentalagreement.godownExtension.${index}.leaseDate`}
                        label="New Lease Date"
                        placeHolder="New Lease Date"
                        hidePastDates
                      />
                    )}
                  </div>
                  {selectedGodown && !hasLeaseDate && !isLegacy && (
                    <div className="mt-2">
                      <Text className="text-sm text-red-500">
                        No Godown address point available for validity extension
                      </Text>
                    </div>
                  )}
                </div>
              );
            })}
            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => append({ godownIndex: undefined, leaseDate: '' })}
                className="mt-2 bg-teal-50 hover:bg-[#0B5F72]-100 text-teal-700 border-teal-300"
              >
                Add Godown
              </Button>
            </div>
          </div>
        )
      }

      <div>
        <Text className="text-2xl font-semibold text-olms-primary-dark-blue mt-4">
          List of Required Documents <span className="text-olms-secondary-red">*</span>
        </Text>
        <div className="grid gap-x-20 gap-y-6 mt-2">
          {requiredDocsFields.map((field) => (
            <OlmsFileUpload
              key={field}
              control={control}
              name={`extensionofRentalagreement.requiredDocs.${field}`}
              label={field}
              text={fieldToEnumMap[field]}
              selectedFiles={uploadDocuments[field]?.map((doc) => doc.name) || []}
              onFileUpload={(files) => handleFilesUpload(files, field)}
              onRemove={(doc) =>
                handleFilesRemove(doc, field, amendmentApplication?.id || '', amendmentApplication)
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
