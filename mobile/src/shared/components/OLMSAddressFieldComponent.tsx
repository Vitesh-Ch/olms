import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Control, FieldErrors, FieldValues, Path, set, useController, UseFormSetValue } from 'react-hook-form';
import { Address } from '../../../shared/interfaces/address/address.interface';
import OLMSInputField from './OLMSInputField';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../../theme/core';
import { Messages } from '../../../shared/utilities/messages';
import OLMSSelectField from './OLMSSelectField';
import OLMSMapPicker from '../utilities/googleMaps';
import locations from '../../../shared/locations/districts.json';
import states from '../../../shared/locations/states.json';
import subDivisionjson from '../../../shared/locations/districts-SubDivisions.json';

interface AddressFieldProps<T extends FieldValues> {
  control: Control<T>;
  namePrefix: Path<T>;
  errors?: FieldErrors<T>;
  onAddressSelect?: (address: Address) => void;
  isGeo?: boolean;
  title?: string;
  isDisable?: boolean;
  setValue?: UseFormSetValue<T>;
  isState?: boolean;
  isPincode?: boolean;
  isDoorNo?: boolean;
  editable?: boolean;
}

const OLMSAddressFieldComponent = <T extends FieldValues>({
  control,
  namePrefix,
  errors,
  onAddressSelect,
  isGeo = false,
  title,
  isDisable,
  setValue,
  isState = false,
  isPincode = true,
  isDoorNo = true,
  editable = true
}: AddressFieldProps<T>) => {

  const [isMapVisible, setIsMapVisible] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  const { field: isOutsideAp } = useController({
    name: `${namePrefix}.isOutsideAp` as Path<T>,
    control,
  });

  const stateData = states.states.map((state) => ({
    label: state.label,
    value: state.value,
  }));

  const districtData = locations.districts.map((district) => ({
    label: district.name,
    value: district.code,
  }));

  const subDivision = (districtCode: string) => {
    const subdivision = subDivisionjson.districts.find(d => d.code === districtCode);
    if (!subdivision || !subdivision.subdivisions) return [];

    return subdivision.subdivisions.map(sub => ({
      label: sub.name,
      value: sub.code,
    }));
  };

  const { field: districtField } = useController({
    name: `${namePrefix}.district` as Path<T>,
    control,
  });
  const { field: subDivisionField } = useController({
    name: `${namePrefix}.subDivision` as Path<T>,
    control,
  });
  const { field: mandalField } = useController({
    name: `${namePrefix}.mmc` as Path<T>,
    control,
  });
  const { field: villageField } = useController({
    name: `${namePrefix}.vtc` as Path<T>,
    control,
  });


  const mandalData =
    subDivisionjson.districts
      .flatMap((district) => district.subdivisions || [])
      .find((subdivision) => subdivision.code === subDivisionField.value)
      ?.mandals.map((mandal) => ({
        label: mandal.name,
        value: mandal.code,
      })) || [];


  const villageData =
    subDivisionjson.districts
      .flatMap((district) => district.subdivisions || [])
      .flatMap((subdivision) => subdivision.mandals || [])
      .find((mandal) => mandal.code === mandalField.value)
      ?.villages.map((village) => ({
        label: village.name,
        value: village.code,
      })) || [];

      const isFirstRender = useRef(true);
      const prevIsOutsideAp = useRef(isOutsideAp.value);
  useEffect(() => {
    if (!isFirstRender.current && prevIsOutsideAp.current !== isOutsideAp.value) {
      setValue?.(`${namePrefix}.doorNo` as Path<T>, '' as T[Path<T>]);
      setValue?.(`${namePrefix}.outsideLocation` as Path<T>, '' as T[Path<T>]);
      setValue?.(`${namePrefix}.location` as Path<T>, '' as T[Path<T>]);
      setValue?.(`${namePrefix}.district` as Path<T>, '' as T[Path<T>]);
      setValue?.(`${namePrefix}.subDivision` as Path<T>, '' as T[Path<T>]);
      setValue?.(`${namePrefix}.mmc` as Path<T>, '' as T[Path<T>]);
      setValue?.(`${namePrefix}.vtc` as Path<T>, '' as T[Path<T>]);
      setValue?.(`${namePrefix}.pinCode` as Path<T>, '' as T[Path<T>]);
      setValue?.(`${namePrefix}.state` as Path<T>, '' as T[Path<T>]);
    }
    prevIsOutsideAp.current = isOutsideAp.value;
    isFirstRender.current = false;
  }, [isOutsideAp.value, setValue]);

  useEffect(() => {
    if (isState && !isOutsideAp.value) {
      setValue?.(`${namePrefix}.state` as Path<T>, 'Andhra Pradesh' as T[Path<T>]);
    }
  }, [isState, isOutsideAp.value, setValue, namePrefix]);


  const handleOpenMap = () => {
    setIsMapVisible(true);
  };

  const handleLocationSelect = (location: { latitude: number; longitude: number }) => {
    setSelectedLocation(location);
    if (onAddressSelect) {
      const currentAddress = control._getWatch(namePrefix) as Address;

      onAddressSelect({
        ...currentAddress,
        coordinates: `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`,
      });
    }
  };


  return (
    <View style={styles.container}>
      {!isOutsideAp.value && title && (
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.astrick}>{Messages.ApplicantFormMessages.asterisk}</Text>
        </View>
      )}

      {isOutsideAp.value ? (
        <>
          {isDoorNo && (
            <OLMSInputField
              label="Door number"
              control={control}
              name={`${namePrefix}.doorNo` as Path<T>}
              errorMessage={errors?.doorNo?.message as string | undefined}
              disabled={isDisable}
            />
          )}
          <OLMSInputField
            label="Street / Area / Location"
            control={control}
            name={`${namePrefix}.location` as Path<T>}
            errorMessage={errors?.location?.message as string | undefined}
            disabled={isDisable}
          />
          <OLMSInputField
            label="Village / Town / City"
            control={control}
            name={`${namePrefix}.vtc` as Path<T>}
            errorMessage={errors?.vtc?.message as string | undefined}
            disabled={isDisable}
          />
          <OLMSInputField
            label="Mandal / Municipality"
            control={control}
            name={`${namePrefix}.mmc` as Path<T>}
            errorMessage={errors?.mmc?.message as string | undefined}
            disabled={isDisable}
          />
          <OLMSInputField
            label="District"
            control={control}
            name={`${namePrefix}.district` as Path<T>}
            errorMessage={errors?.district?.message as string | undefined}
            disabled={isDisable}
          />
          <OLMSInputField
            label="SubDivision"
            control={control}
            name={`${namePrefix}.subDivision` as Path<T>}
            errorMessage={errors?.subDivision?.message as string | undefined}
            disabled={isDisable}
          />
          <OLMSSelectField
            label="State"
            data={stateData}
            control={control}
            name={`${namePrefix}.state` as Path<T>}
            errorMessage={errors?.state?.message as string | undefined}
            isDisabled={isDisable}
          />
          {isPincode && (
            <OLMSInputField
              label="Pincode"
              control={control}
              name={`${namePrefix}.pinCode` as Path<T>}
              maxlength={6}
              keyboardType="numeric"
              errorMessage={errors?.pinCode?.message as string | undefined}
              disabled={isDisable}
            />
          )}
        </>
      ) : (
        <>
          {isDoorNo && (
            <OLMSInputField
              label="Door number"
              control={control}
              name={`${namePrefix}.doorNo` as Path<T>}
              errorMessage={errors?.doorNo?.message as string | undefined}
              disabled={isDisable}
              editable={editable}
            />
          )}
          <OLMSInputField
            label="Street / Area / Location"
            control={control}
            name={`${namePrefix}.location` as Path<T>}
            errorMessage={errors?.location?.message as string | undefined}
            disabled={isDisable}
            editable={editable}
          />
          <OLMSSelectField
            label="District"
            data={districtData}
            control={control}
            name={`${namePrefix}.district` as Path<T>}
            errorMessage={errors?.district?.message as string | undefined}
            isDisabled={isDisable}
            editable={editable}
          />
          <OLMSSelectField
            label="SubDivision"
            data={subDivision(districtField.value)}
            control={control}
            name={`${namePrefix}.subDivision` as Path<T>}
            errorMessage={errors?.subDivision?.message as string | undefined}
            isDisabled={isDisable}
            editable={editable}
          />
          <OLMSSelectField
            label="Mandal / Municipality"
            data={mandalData}
            control={control}
            name={`${namePrefix}.mmc` as Path<T>}
            errorMessage={errors?.mmc?.message as string | undefined}
            isDisabled={isDisable}
            editable={editable}
          />
          <OLMSSelectField
            label="Village / Town / City"
            data={villageData}
            control={control}
            name={`${namePrefix}.vtc` as Path<T>}
            errorMessage={errors?.vtc?.message as string | undefined}
            isDisabled={isDisable}
            editable={editable}
          />
          {isState && (
            <OLMSSelectField
              label="State"
              data={stateData}
              control={control}
              name={`${namePrefix}.state` as Path<T>}
              errorMessage={errors?.state?.message as string | undefined}
              isDisabled={true}
              editable={editable}
            />
          )}

          {isPincode && (
            <OLMSInputField
              label="Pincode"
              control={control}
              name={`${namePrefix}.pinCode` as Path<T>}
              maxlength={6}
              keyboardType="numeric"
              errorMessage={errors?.pinCode?.message as string | undefined}
              disabled={isDisable}
              editable={editable}
            />
          )}
          {isGeo && (
            <View>
              <TouchableOpacity onPress={() => { editable && handleOpenMap() }} activeOpacity={0.7}>
                <View pointerEvents="none">
                  <OLMSInputField
                    label="Add coordinates from map"
                    control={control}
                    name={`${namePrefix}.coordinates` as Path<T>}
                    errorMessage={errors?.coordinates?.message as string | undefined}
                    editable={editable}
                  />
                </View>
              </TouchableOpacity>
            </View>
          )}

          <OLMSMapPicker
            visible={isMapVisible}
            onClose={() => setIsMapVisible(false)}
            onLocationSelect={handleLocationSelect}
            previousLocation={selectedLocation}
          />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 10,
    marginTop: 10,
  },
  titleContainer: { display: 'flex', flexDirection: 'row', marginBottom: 10 },
  title: {
    fontSize: theme.fontSizes.olms_normal,
    color: theme.colors.olms_dark_teal,
    fontWeight: 'bold',
  },
  astrick: {
    color: theme.colors.olms_error_red,
    marginLeft: 5,
  },
});

export default OLMSAddressFieldComponent;
