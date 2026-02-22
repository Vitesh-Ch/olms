import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import {
    Control,
    FieldErrors,
    FieldValues,
    Path,
    useController,
    UseFormSetValue,
} from 'react-hook-form';
import OLMSInputField from './OLMSInputField';
import OLMSSelectField from './OLMSSelectField';
import locations from '../../../shared/locations/DistrictsforReport.json';
import { theme } from '../../theme/core';
import { Address } from '../../../shared/interfaces/address/address.interface';
import { Messages } from '../../../shared/utilities/messages';
import OLMSMapPicker from '../utilities/googleMaps';
import states from '../../../shared/locations/states.json';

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
    isLocation?: boolean;
}

const OLMSMinAddressField = <T extends FieldValues>({
    control,
    namePrefix,
    errors,
    onAddressSelect,
    isGeo = false,
    title,
    isDisable,
    setValue,
    isState = false,
    isPincode = false,
    isDoorNo = false,
    isLocation = false
}: AddressFieldProps<T>) => {
    const [isMapVisible, setIsMapVisible] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState<{
        latitude: number;
        longitude: number;
    } | null>(null);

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
        control 
    });
    const { field: villageField } = useController({ 
        name: `${namePrefix}.vtc` as Path<T>, 
        control 
    });

    const { field: isOutsideAp } = useController({
        name: `${namePrefix}.isOutsideAp` as Path<T>,
        control,
    });

    const prevDistrict = useRef<string | null>(districtField.value);
    const prevSubDivision = useRef<string | null>(subDivisionField.value);
    const prevMandal = useRef<string | null>(mandalField.value);
    const prevVillage = useRef<string | null>(villageField.value);
    const prevIsOutsideAp = useRef(isOutsideAp.value);

    useEffect(() => {
        if (isOutsideAp.value !== prevIsOutsideAp.current) {
            prevIsOutsideAp.current = isOutsideAp.value;

            setValue?.(`${namePrefix}.doorNo` as Path<T>, '' as T[Path<T>]);
            setValue?.(`${namePrefix}.location` as Path<T>, '' as T[Path<T>]);
            setValue?.(`${namePrefix}.district` as Path<T>, '' as T[Path<T>]);
            setValue?.(`${namePrefix}.subDivision` as Path<T>, '' as T[Path<T>]);
            setValue?.(`${namePrefix}.mmc` as Path<T>, '' as T[Path<T>]);
            setValue?.(`${namePrefix}.vtc` as Path<T>, '' as T[Path<T>]);
            setValue?.(`${namePrefix}.pinCode` as Path<T>, '' as T[Path<T>]);
            setValue?.(`${namePrefix}.state` as Path<T>, '' as T[Path<T>]);
        }
    }, [isOutsideAp.value, setValue]);

    useEffect(() => {
        if (isState && !isOutsideAp.value) {
            setValue?.(`${namePrefix}.state` as Path<T>, 'Andhra Pradesh' as T[Path<T>]);
        }
    }, [isState, isOutsideAp.value, setValue, namePrefix]);
    useEffect(() => { }, [districtField.value, mandalField.value, villageField.value]);

    const stateData = states.states.map((state) => ({
        label: state.label,
        value: state.value,
    }));

    const districtData = locations.districts.map((district) => ({
        label: district.name,
        value: district.code,
    }));

    const subDivisionData = 
        locations.districts
            .find((d) => d.code === districtField.value)
            ?.subdivisions.map((subDivision) => ({
                label: subDivision.name,
                value: subDivision.code,
            })) || [];

    const mandalData = 
        locations.districts
            .find((d) => d.code === districtField.value)
            ?.subdivisions.find((s) => s.code === subDivisionField.value)
            ?.mandals.map((mandal) => ({
                label: mandal.name,
                value: mandal.code,
            })) || [];

    const villageData = 
        locations.districts
            .find((d) => d.code === districtField.value)
            ?.subdivisions.find((s) => s.code === subDivisionField.value)
            ?.mandals.find((m) => m.code === mandalField.value)
            ?.villages.map((village) => ({
                label: village.name,
                value: village.code,
            })) || [];

    const handleDistrict = useCallback(
        (item: string) => {
            if (item !== prevDistrict.current) {
                districtField.onChange(item);
                subDivisionField.onChange('');
                if (prevMandal.current) {
                    mandalField.onChange('');
                }
                if (prevVillage.current) {
                    villageField.onChange('');
                }
                prevDistrict.current = item;
            }
        },
        [districtField, subDivisionField, mandalField, villageField],
    );

    const handleSubDivision = useCallback(
        (item: string) => {
            if (item !== prevSubDivision.current) {
                subDivisionField.onChange(item);
                if (prevMandal.current) {
                    mandalField.onChange('');
                }
                if (prevVillage.current) {
                    villageField.onChange('');
                }
                prevSubDivision.current = item;
            }
        },
        [subDivisionField, mandalField, villageField],
    );

    const handleMandal = useCallback(
        (item: string | null) => {
            if (item !== prevMandal.current) {
                mandalField.onChange(item);
                if (prevVillage.current) {
                    villageField.onChange('');
                }
                prevMandal.current = item;
            }
        },
        [mandalField, villageField],
    );

    const handleVillage = useCallback(
        (item: string | null) => {
            if (item !== prevVillage.current) {
                villageField.onChange(item);
                prevVillage.current = item;
            }
        },
        [villageField],
    );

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
                        label="Sub-Division"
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
                    {title && (
                        <View style={styles.titleContainer}>
                            <Text style={styles.title}>{title}</Text>
                            <Text style={styles.astrick}>{Messages.ApplicantFormMessages.asterisk}</Text>
                        </View>
                    )}
                    {isDoorNo && (
                        <OLMSInputField
                            label="Door number"
                            control={control}
                            name={`${namePrefix}.doorNo` as Path<T>}
                            errorMessage={errors?.doorNo?.message as string | undefined}
                            disabled={isDisable}
                        />
                    )}
                    {isLocation && (
                        <OLMSInputField
                            label="Street / Area / Location"
                            control={control}
                            name={`${namePrefix}.location` as Path<T>}
                            errorMessage={errors?.location?.message as string | undefined}
                            disabled={isDisable}
                        />
                    )}
                    <OLMSSelectField
                        label="District"
                        data={districtData}
                        control={control}
                        name={`${namePrefix}.district` as Path<T>}
                        errorMessage={errors?.district?.message as string | undefined}
                        onSelect={handleDistrict}
                        isDisabled={isDisable}
                    />
                    <OLMSSelectField
                        label="Sub-Division"
                        data={subDivisionData}
                        control={control}
                        name={`${namePrefix}.subDivision` as Path<T>}
                        errorMessage={errors?.subDivision?.message as string | undefined}
                        onSelect={handleSubDivision}
                        isDisabled={isDisable}
                    />
                    <OLMSSelectField
                        label="Mandal / Municipality"
                        data={mandalData}
                        control={control}
                        name={`${namePrefix}.mmc` as Path<T>}
                        errorMessage={errors?.mmc?.message as string | undefined}
                        onSelect={handleMandal}
                        isDisabled={isDisable}
                    />
                    <OLMSSelectField
                        label="Village / Town / City"
                        data={villageData}
                        control={control}
                        name={`${namePrefix}.vtc` as Path<T>}
                        errorMessage={errors?.vtc?.message as string | undefined}
                        onSelect={handleVillage}
                        isDisabled={isDisable}
                    />
                    {isState && (
                        <OLMSSelectField
                            label="State"
                            data={stateData}
                            control={control}
                            name={`${namePrefix}.state` as Path<T>}
                            errorMessage={errors?.state?.message as string | undefined}
                            isDisabled={true}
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
                        />
                    )}
                    {isGeo && (
                        <View>
                            <TouchableOpacity onPress={handleOpenMap} activeOpacity={0.7}>
                                <View pointerEvents="none">
                                    <OLMSInputField
                                        label="Add coordinates from map"
                                        control={control}
                                        name={`${namePrefix}.coordinates` as Path<T>}
                                        errorMessage={errors?.coordinates?.message as string | undefined}
                                        editable={false}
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

export default OLMSMinAddressField;

