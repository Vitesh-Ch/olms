import { Control, FieldErrors, FieldValues, Path, UseFormSetValue, UseFormWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { Messages } from '../../../../../shared/utilities/messages';
import OLMSInputField from '../../../../shared/components/OLMSInputField';
import React, { useEffect } from 'react';
import OLMSSelectField from '../../../../shared/components/OLMSSelectField';
import { theme } from '../../../../theme/core';
import OLMSDatePicker from '../../../../shared/components/OLMSDatePicker';
import { TypeOfOwnership } from '../../../../../shared/utilities/enum/nonNotified';
import OlmsPdfuploading from '../../../../shared/components/OLMSPdfUploading';
import OLMSAddressField from '../../../../shared/components/OLMSAddressField';
import { SeedsStateApplicationType } from '../../../../../shared/interfaces/seeds/seedsTypes';
import { MultiplicationFarmType } from '../../../../../shared/interfaces/additionalInterfaces/seedsShared.interface';

interface ResearchExapandableFarmProps<T extends FieldValues> {
  control: Control<T>;
  namePrefix: Path<T>;
  errors?: FieldErrors<T>;
  farmType: 'MultiplicationFarm' | 'ResearchFarm' | 'GrowOutTestingFarm';
  application?: SeedsStateApplicationType;
  setValue: UseFormSetValue<T>;
  watch: UseFormWatch<T>;
}

const ResearchExapandableFarm = <T extends FieldValues>({
  control,
  namePrefix,
  errors,
  farmType,
  application,
  setValue,
  watch,
}: ResearchExapandableFarmProps<T>) => {
  // Create farm type options matching web implementation
  const farmTypeOptions = Object.entries(MultiplicationFarmType).map(([key, value]) => ({
    label: value,
    value: key as MultiplicationFarmType,
  }));

  // Create ownership options matching web implementation (Own/Rented instead of OWN/RENTED)
  const typeOfOwners = [
    { label: 'Own', value: 'Own' },
    { label: 'Rented', value: 'Rented' },
  ];

  const fieldNames = Messages.NonNotifiedForm.MultiplicationFarm;

  // Watch for farm type and ownership type changes
  const farmTypeValue = watch(`${namePrefix}.type` as Path<T>);
  const ownerShipType = watch(`${namePrefix}.farmDetails.typeOfOwnership` as Path<T>);
  
  console.log('farmTypeValue', farmTypeValue);
  console.log('ownerShipType', ownerShipType);

  // Reset farm details when farm type changes (matching web implementation)
  useEffect(() => {
    if (farmTypeValue) {
      // Reset farm details when type changes
      setValue(`${namePrefix}.farmDetails` as Path<T>, {
        surveyNumber: '',
        address: {
          vtc: '',
          location: '',
          mmc: '',
          district: '',
          subDivision: '',
          pinCode: '',
          state: 'Andhra Pradesh',
        },
        areaInAcres: undefined,
        irrigationFacility: '',
        mechanizationDetails: '',
        typeOfOwnership: '',
        taxDocument: undefined,
        dateOfValidity: undefined,
        lessorDocument: undefined,
        leaseDocument: undefined,
      } as T[Path<T>]);
    }
  }, [farmTypeValue, setValue, namePrefix]);

  return (
    <View>
      {/* Farm Type Dropdown - matching web implementation */}
      <OLMSSelectField
        control={control}
        label="Type of Farm"
        data={farmTypeOptions}
        name={`${namePrefix}.type` as Path<T>}
        errorMessage={errors?.type?.message as string | undefined}
        onSelect={(value) =>
          setValue(`${namePrefix}.type` as Path<T>, value as T[Path<T>])
        }
      />

      {/* Only show farm details when farm type is selected - matching web implementation */}
      {farmTypeValue && (
        <>
          <OLMSAddressField
            control={control}
            namePrefix={`${namePrefix}.farmDetails.address` as Path<T>}
            errors={(errors?.farmDetails as any)?.address}
            isState={true}
            setValue={setValue}
            isDoorNo={false}
          />

          <OLMSInputField
            control={control}
            label={fieldNames.surveyNumber}
            name={`${namePrefix}.farmDetails.surveyNumber` as Path<T>}
            errorMessage={(errors?.farmDetails as any)?.surveyNumber?.message as string | undefined}
          />

          <OLMSInputField
            control={control}
            label={fieldNames.areaInAcres}
            keyboardType="numeric"
            name={`${namePrefix}.farmDetails.areaInAcres` as Path<T>}
            errorMessage={(errors?.farmDetails as any)?.areaInAcres?.message as string | undefined}
          />

          <OLMSInputField
            control={control}
            label={fieldNames.irrigationFacility}
            name={`${namePrefix}.farmDetails.irrigationFacility` as Path<T>}
            errorMessage={(errors?.farmDetails as any)?.irrigationFacility?.message as string | undefined}
          />

          <OLMSInputField
            control={control}
            label={fieldNames.mechanization}
            name={`${namePrefix}.farmDetails.mechanizationDetails` as Path<T>}
            errorMessage={(errors?.farmDetails as any)?.mechanizationDetails?.message as string | undefined}
          />

          <View style={style.radioInside}>
            <OLMSSelectField
              control={control}
              label={fieldNames.typeOfOwnership}
              data={typeOfOwners}
              name={`${namePrefix}.farmDetails.typeOfOwnership` as Path<T>}
              errorMessage={(errors?.farmDetails as any)?.typeOfOwnership?.message as string | undefined}
              onSelect={(value) =>
                setValue(`${namePrefix}.farmDetails.typeOfOwnership` as Path<T>, value as T[Path<T>])
              }
            />
            
            {/* Conditional rendering based on ownership type - matching web implementation */}
            {ownerShipType === 'Own' && (
              <OlmsPdfuploading
                control={control}
                title="Upload owner proof"
                description="Supported formats: .pdf"
                label="taxDocument"
                application={application}
                name={`${namePrefix}.farmDetails.taxDocument` as Path<T>}
                errorMessage={(errors?.farmDetails as any)?.taxDocument?.message as string | undefined}
              />
            )}
            
            {ownerShipType === 'Rented' && (
              <>
                <OLMSDatePicker
                  control={control}
                  label={fieldNames.dateOfValidity}
                  name={`${namePrefix}.farmDetails.dateOfValidity` as Path<T>}
                  errorMessage={(errors?.farmDetails as any)?.dateOfValidity?.message as string | undefined}
                />

                <OlmsPdfuploading
                  control={control}
                  title="Upload Lessor Proof"
                  description="Supported formats: .pdf"
                  label="lessorDocument"
                  application={application}
                  name={`${namePrefix}.farmDetails.lessorDocument` as Path<T>}
                  errorMessage={(errors?.farmDetails as any)?.lessorDocument?.message as string | undefined}
                />

                <OlmsPdfuploading
                  control={control}
                  title="Upload Lease Agreement"
                  description="Supported formats: .pdf"
                  label="leaseDocument"
                  application={application}
                  name={`${namePrefix}.farmDetails.leaseDocument` as Path<T>}
                  errorMessage={(errors?.farmDetails as any)?.leaseDocument?.message as string | undefined}
                />
              </>
            )}
          </View>
        </>
      )}
    </View>
  );
};

const style = StyleSheet.create({
  radioInside: {
    padding: 10,
    marginTop: 5,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.colors.olms_light_gray,
    borderRadius: 10,
    backgroundColor: theme.colors.olms_light_white,
  },
});

export default ResearchExapandableFarm;
