'use client';

import React, { useRef, useCallback, useMemo, useState, useEffect } from 'react';
import { Control, FieldValues, Path, useController, useFormContext } from 'react-hook-form';
import { OlmsFormInput } from './olmsInputField';
import { OlmsDropdownField } from './olmsDropdownSearch';
import Districts from '@/sharedlocations/districts-SubDivisions.json';
import { MapPin } from 'lucide-react';
import GeoLocation from './geolocations';
import states from '@/sharedlocations/states.json';
import { toTitleCase } from './utils/helpers';

interface District {
    code: string;
    name: string;
    subdivisions: SubDivisions[];
}

interface SubDivisions {
    code: string;
    name: string;
    mandals: Mandal[];
}

interface Mandal {
    code: string;
    name: string;
    villages: Village[];
}

interface Village {
    code: string;
    name: string;
}
interface AddressProps<T extends FieldValues> {
    control: Control<T>;
    namePrefix: Path<T>;
    disable?: boolean;
    isGeolocation?: boolean;
    isDoorNumber?: boolean;
    isState?: boolean;
    isPincode?: boolean;
    includeFirmName?: boolean;
    isTextFields?: boolean;
    isLocation?: boolean;
    isStateDisabled?: boolean;
    otherStates?: boolean;
    selectedType?: string;
}

export const AddressComponents = <T extends FieldValues>({
    control,
    namePrefix,
    isGeolocation = false,
    disable = false,
    isDoorNumber = true,
    isPincode = true,
    isState = false,
    includeFirmName = false,
    isTextFields = false,
    isLocation = true,
    isStateDisabled = false,
    otherStates = false,
    selectedType = '',
}: AddressProps<T>) => {
    const { trigger, setValue, watch } = useFormContext();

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
    const { field: isOutsideAp } = useController({
        name: `${namePrefix}.isOutsideAp` as Path<T>,
        control,
    });

    const [isOpenMap, setIsOpenMap] = useState(false);
    const [geoCoordinates, setGeoCoordinates] = useState('');

    const prevDistrict = useRef<string | null>(districtField.value);
    const prevSubDivision = useRef<string | null>(subDivisionField.value);
    const prevMandal = useRef<string | null>(mandalField.value);
    const prevVillage = useRef<string | null>(villageField.value);
    const prevIsOutsideAp = useRef(isOutsideAp.value);

    useEffect(() => {
        if (isOutsideAp.value && prevIsOutsideAp.current === false) {
            setValue(`${namePrefix}.doorNo` as Path<T>, '' as T[Path<T>]);
            setValue(`${namePrefix}.location` as Path<T>, '' as T[Path<T>]);
            setValue(`${namePrefix}.district` as Path<T>, '' as T[Path<T>]);
            setValue(`${namePrefix}.subDivision` as Path<T>, '' as T[Path<T>]);
            setValue(`${namePrefix}.mmc` as Path<T>, '' as T[Path<T>]);
            setValue(`${namePrefix}.vtc` as Path<T>, '' as T[Path<T>]);
            setValue(`${namePrefix}.pinCode` as Path<T>, '' as T[Path<T>]);
            setValue(`${namePrefix}.coordinates` as Path<T>, '' as T[Path<T>]);
            setValue(`${namePrefix}.state` as Path<T>, '' as T[Path<T>]);
        }
        prevIsOutsideAp.current = isOutsideAp.value;
    }, [isOutsideAp.value, setValue, namePrefix]);

    useEffect(() => {
        if (!isOutsideAp.value && !otherStates) {
            setValue(`${namePrefix}.state` as Path<T>, 'Andhra Pradesh' as T[Path<T>]);
        }
    }, [isOutsideAp.value, otherStates, setValue, namePrefix]);

    const stateData = useMemo(
        () =>
            states.states.map((state) => ({
                label: state.label,
                value: state.value,
            })),
        []
    );

    const outSideStateData = useMemo(() => stateData.filter((state) => state.value !== 'Andhra Pradesh'), [stateData]);

    const districtData = useMemo(
        () =>
            Districts.districts.map((district: District) => ({
                label: district.name,
                value: district.code,
            })),
        []
    );

    const subDivisionData = useMemo(() => {
        const selectedDistrict = Districts.districts.find((d) => d.code === districtField.value);
        return selectedDistrict
            ? selectedDistrict.subdivisions.map((subDivision) => ({
                  label: toTitleCase(subDivision.name),
                  value: subDivision.code,
              }))
            : [];
    }, [districtField.value]);

    const mandalData = useMemo(() => {
        const selectedDistrict = Districts.districts.find((d) => d.code === districtField.value);
        const selectedSubDivision = selectedDistrict?.subdivisions.find((s) => s.code === subDivisionField.value);
        return selectedSubDivision
            ? selectedSubDivision.mandals.map((mandal) => ({
                  label: mandal.name,
                  value: mandal.code,
              }))
            : [];
    }, [districtField.value, subDivisionField.value]);

    const villageData = useMemo(() => {
        const selectedDistrict = Districts.districts.find((d) => d.code === districtField.value);
        const selectedSubDivision = selectedDistrict?.subdivisions.find((s) => s.code === subDivisionField.value);
        const selectedMandal = selectedSubDivision?.mandals.find((m) => m.code === mandalField.value);
        return selectedMandal
            ? selectedMandal.villages.map((village) => ({
                  label: village.name,
                  value: village.code,
              }))
            : [];
    }, [districtField.value, subDivisionField.value, mandalField.value]);

    const handleDistrict = useCallback(
        (value: string) => {
            if (prevDistrict.current && value !== prevDistrict.current) {
                districtField.onChange(value);
                subDivisionField.onChange('');
                mandalField.onChange('');
                villageField.onChange('');
                trigger([`${namePrefix}.subDivision`, `${namePrefix}.mmc`, `${namePrefix}.vtc`]);
            } else {
                districtField.onChange(value);
            }
            prevDistrict.current = value;
        },
        [districtField, subDivisionField, mandalField, villageField, trigger, namePrefix]
    );

    const handleSubDivision = useCallback(
        (value: string) => {
            subDivisionField.onChange(value);
            if (prevSubDivision.current && value !== prevSubDivision.current) {
                mandalField.onChange('');
                villageField.onChange('');
                trigger([`${namePrefix}.mmc`, `${namePrefix}.vtc`]);
            }
            prevSubDivision.current = value;
        },
        [subDivisionField, mandalField, villageField, trigger, namePrefix]
    );

    const handleMandal = useCallback(
        (value: string | null) => {
            if (prevMandal.current && value !== prevMandal.current) {
                villageField.onChange('');
                trigger(`${namePrefix}.vtc`);
            } else {
                mandalField.onChange(value);
            }
            prevMandal.current = value;
        },
        [mandalField, villageField, trigger, namePrefix]
    );

    const handleVillage = useCallback(
        (value: string | null) => {
            if (value !== prevVillage.current) {
                villageField.onChange(value);
                prevVillage.current = value;
            }
        },
        [villageField]
    );

    const handleCoordinates = () => {
        setIsOpenMap(true);
    };

    const updateCoordinates = (coords: string | string[]) => {
        const coordinatesStr = Array.isArray(coords) ? coords.join(',') : coords;

        const formattedCoordinates = coordinatesStr
            .split(',')
            .map((coord) => parseFloat(coord).toFixed(6))
            .join(',  ');

        setValue(`${namePrefix}.coordinates` as Path<T>, formattedCoordinates as T[Path<T>], { shouldValidate: true });
    };

    useEffect(() => {
        const coordinateValue = watch(`${namePrefix}.coordinates`);
        setGeoCoordinates(coordinateValue);
    }, [watch(`${namePrefix}.coordinates`)]);

    return (
        <div>
            {isOutsideAp.value || isTextFields ? (
                <>
                    <div className="grid grid-cols-3 gap-x-12 gap-y-7">
                        {isState && (
                            <OlmsDropdownField
                                control={control}
                                name={`${namePrefix}.state` as Path<T>}
                                label="State Name"
                                items={isOutsideAp.value ? outSideStateData : stateData}
                                placeholder="Name of the State"
                                disable={disable}
                            />
                        )}
                        <OlmsFormInput
                            control={control}
                            name={`${namePrefix}.district` as Path<T>}
                            label="District"
                            placeholder="Enter District"
                            disable={disable}
                        />
                        <OlmsFormInput
                            control={control}
                            name={`${namePrefix}.subDivision` as Path<T>}
                            label="Sub-Division"
                            placeholder="Sub-Division"
                            disable={disable}
                        />
                        <OlmsFormInput
                            control={control}
                            name={`${namePrefix}.mmc` as Path<T>}
                            label="Mandal"
                            placeholder="Enter Mandal"
                            disable={disable}
                        />
                        <OlmsFormInput
                            control={control}
                            name={`${namePrefix}.vtc` as Path<T>}
                            label="Village / Town / City"
                            placeholder="Enter Village/Town/City"
                            disable={disable}
                        />
                        {isLocation && (
                            <OlmsFormInput
                                control={control}
                                name={`${namePrefix}.location` as Path<T>}
                                label="Street/Area/Location"
                                placeholder="Enter Street/Area/Location"
                                disable={disable}
                            />
                        )}
                        {isDoorNumber && (
                            <OlmsFormInput
                                control={control}
                                name={`${namePrefix}.doorNo` as Path<T>}
                                label="Door No"
                                placeholder="Enter Door No"
                                disable={disable}
                            />
                        )}
                        <OlmsFormInput
                            control={control}
                            name={`${namePrefix}.pinCode` as Path<T>}
                            label="Pincode"
                            placeholder="Enter Pincode"
                            maxLength={6}
                            disable={disable}
                        />
                        {isGeolocation && (
                            <OlmsFormInput
                                control={control}
                                name={`${namePrefix}.coordinates` as Path<T>}
                                label="Coordinates"
                                placeholder="Enter location Coordinates"
                                icon={<MapPin className="w-5 h-5 text-gray-500" />}
                                onHandleClick={handleCoordinates}
                                readOnly={true}
                                disable={disable}
                            />
                        )}
                        <GeoLocation
                            isOpen={isOpenMap}
                            onClose={() => setIsOpenMap(false)}
                            onSelectCoordinates={updateCoordinates}
                            coordinates={geoCoordinates}
                        />
                    </div>
                </>
            ) : (
                <>
                    <div className="grid grid-cols-3 gap-x-12 gap-y-7">
                        {isState && (
                            <OlmsDropdownField
                                control={control}
                                name={`${namePrefix}.state` as Path<T>}
                                label="State Name"
                                items={otherStates ? outSideStateData : stateData}
                                placeholder="Name of the State"
                                disable={disable || isStateDisabled}
                            />
                        )}
                        <OlmsDropdownField
                            control={control}
                            name={`${namePrefix}.district` as Path<T>}
                            label="District"
                            items={districtData}
                            placeholder="Select District"
                            onChange={(e) => handleDistrict(e.target.value)}
                            disable={disable}
                        />
                        <OlmsDropdownField
                            control={control}
                            name={`${namePrefix}.subDivision` as Path<T>}
                            label="Sub-Division"
                            items={subDivisionData}
                            placeholder="Sub-Division"
                            onChange={(e) => handleSubDivision(e.target.value)}
                            disable={disable}
                        />
                        <OlmsDropdownField
                            control={control}
                            name={`${namePrefix}.mmc` as Path<T>}
                            label="Mandal"
                            items={mandalData}
                            placeholder="Select Mandal"
                            onChange={(e) => handleMandal(e.target.value)}
                            disable={disable}
                        />
                        <OlmsDropdownField
                            control={control}
                            name={`${namePrefix}.vtc` as Path<T>}
                            label="Village / Town / City"
                            items={villageData}
                            placeholder="Select Village"
                            onChange={(e) => handleVillage(e.target.value)}
                            disable={disable}
                        />
                        {isLocation && (
                            <OlmsFormInput
                                control={control}
                                name={`${namePrefix}.location` as Path<T>}
                                label="Street/Area/Location"
                                placeholder="Enter Street/Area/Location"
                                disable={disable}
                            />
                        )}
                        {isDoorNumber && (
                            <OlmsFormInput
                                control={control}
                                name={`${namePrefix}.doorNo` as Path<T>}
                                label="Door No"
                                placeholder="Enter Door No"
                                disable={selectedType !== 'LegacyMapping' ? disable : false}
                            />
                        )}
                        {isPincode && (
                            <OlmsFormInput
                                control={control}
                                name={`${namePrefix}.pinCode` as Path<T>}
                                label="Pincode"
                                placeholder="Enter Pincode"
                                maxLength={6}
                                disable={disable}
                            />
                        )}
                        {isGeolocation && (
                            <OlmsFormInput
                                control={control}
                                name={`${namePrefix}.coordinates` as Path<T>}
                                label="Coordinates"
                                placeholder="Enter location Coordinates"
                                icon={<MapPin className="w-5 h-5 text-gray-500" />}
                                onHandleClick={handleCoordinates}
                                readOnly={true}
                                disable={selectedType !== 'LegacyMapping' ? disable : false}
                            />
                        )}
                        <GeoLocation
                            isOpen={isOpenMap}
                            onClose={() => setIsOpenMap(false)}
                            onSelectCoordinates={updateCoordinates}
                            coordinates={geoCoordinates}
                        />
                    </div>
                </>
            )}
        </div>
    );
};

export default AddressComponents;
