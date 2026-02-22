"use client";

import React, { useRef, useCallback, useMemo, useState, useEffect } from "react";
import { Control, FieldValues, Path, useController, useFormContext } from "react-hook-form";
import Districts from "@/sharedlocations/districts-SubDivisions.json";
import states from "@/sharedlocations/states.json";
import { OlmsFormInput } from "@/components/olmsInputField";
import { OlmsDropdownField } from "@/components/olmsDropdownSearch";
import { toTitleCase } from "@/components/utils/helpers";
import { Jurisdiction } from "@/sharedinterfaces/address/jurisdiction.interface";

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
  isDoorNumber?: boolean;
  isState?: boolean;
  isPincode?: boolean;
  jurisdictionData?: Jurisdiction[];
  isTextFields?: boolean;
  isDropDownFileds?: boolean;
  disableJurisdictionFields?: boolean;
}

export const LegacyAddressComponent = <T extends FieldValues>({
  control,
  namePrefix,
  disable = false,
  isDoorNumber = true,
  isPincode = true,
  isState = false,
  jurisdictionData,
  isTextFields = false,
  isDropDownFileds = false,
  disableJurisdictionFields = false,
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

  const prevDistrict = useRef<string | null>(districtField.value);
  const prevSubDivision = useRef<string | null>(subDivisionField.value);
  const prevMandal = useRef<string | null>(mandalField.value);
  const prevVillage = useRef<string | null>(villageField.value);
  const prevIsOutsideAp = useRef(isOutsideAp.value);

  useEffect(() => {
    if (isOutsideAp.value && prevIsOutsideAp.current === false) {
      setValue(`${namePrefix}.location` as Path<T>, "" as T[Path<T>]);
      setValue(`${namePrefix}.district` as Path<T>, "" as T[Path<T>]);
      setValue(`${namePrefix}.subDivision` as Path<T>, "" as T[Path<T>]);
      setValue(`${namePrefix}.mmc` as Path<T>, "" as T[Path<T>]);
      setValue(`${namePrefix}.vtc` as Path<T>, "" as T[Path<T>]);
      setValue(`${namePrefix}.pinCode` as Path<T>, "" as T[Path<T>]);
      setValue(`${namePrefix}.state` as Path<T>, "" as T[Path<T>]);
    }
    prevIsOutsideAp.current = isOutsideAp.value;
  }, [isOutsideAp.value, setValue, namePrefix]);

  // Jurisdiction handling
  const hasJurisdictionData = jurisdictionData && jurisdictionData.length > 0;
  const isSingleJurisdiction = hasJurisdictionData && jurisdictionData.length === 1;
  const isMandalNullInJurisdiction = isSingleJurisdiction && jurisdictionData && jurisdictionData[0].mandalCode === null;

  // Check if districts, subdivisions, or mandals are the same across jurisdictionData
  const uniqueDistricts = hasJurisdictionData
    ? new Set(jurisdictionData.map(j => j.districtCode)).size
    : 0;
  const uniqueSubDivisions = hasJurisdictionData
    ? new Set(jurisdictionData.map(j => `${j.districtCode}-${j.divisionCode}`)).size
    : 0;
  const uniqueMandals = hasJurisdictionData
    ? new Set(jurisdictionData.map(j => `${j.districtCode}-${j.divisionCode}-${j.mandalCode || ''}`)).size
    : 0;

  // Auto-set district and subdivision if they are unique
  useEffect(() => {
    if (hasJurisdictionData && uniqueDistricts === 1) {
      const districtCode = jurisdictionData[0].districtCode;
      setValue(`${namePrefix}.district` as Path<T>, districtCode as T[Path<T>]);
    }
    if (hasJurisdictionData && uniqueSubDivisions === 1) {
      const divisionCode = jurisdictionData[0].divisionCode;
      setValue(`${namePrefix}.subDivision` as Path<T>, divisionCode as T[Path<T>]);
    }
    if (isSingleJurisdiction && jurisdictionData && !isMandalNullInJurisdiction) {
      const jurisdiction = jurisdictionData[0];
      setValue(`${namePrefix}.mmc` as Path<T>, jurisdiction.mandalCode as T[Path<T>]);
    }
  }, [hasJurisdictionData, uniqueDistricts, uniqueSubDivisions, isSingleJurisdiction, isMandalNullInJurisdiction, jurisdictionData, setValue, namePrefix]);

  const stateData = states.states.map((state) => ({
    label: state.label,
    value: state.value,
  }));

  const districtData = useMemo(() => {
    if (hasJurisdictionData) {
      const districtCodes = new Set(jurisdictionData.map(j => j.districtCode));
      return Districts.districts
        .filter(district => districtCodes.has(district.code))
        .map((district: District) => ({
          label: district.name,
          value: district.code,
        }));
    }
    return Districts.districts.map((district: District) => ({
      label: district.name,
      value: district.code,
    }));
  }, [hasJurisdictionData, jurisdictionData]);

  const subDivisionData = useMemo(() => {
    const selectedDistrict = Districts.districts.find(
      (d) => d.code === districtField.value
    );
    if (hasJurisdictionData && selectedDistrict) {
      const subDivisionCodes = new Set(
        jurisdictionData
          .filter(j => j.districtCode === districtField.value)
          .map(j => j.divisionCode)
      );
      return selectedDistrict.subdivisions
        .filter(subDivision => subDivisionCodes.has(subDivision.code))
        .map((subDivision) => ({
          label: toTitleCase(subDivision.name),
          value: subDivision.code,
        }));
    }
    return selectedDistrict
      ? selectedDistrict.subdivisions.map((subDivision) => ({
        label: toTitleCase(subDivision.name),
        value: subDivision.code,
      }))
      : [];
  }, [districtField.value, hasJurisdictionData, jurisdictionData]);

  const mandalData = useMemo(() => {
    const selectedDistrict = Districts.districts.find(
      (d) => d.code === districtField.value
    );
    const selectedSubDivision = selectedDistrict?.subdivisions.find(
      (s) => s.code === subDivisionField.value
    );
    if (hasJurisdictionData && selectedDistrict && selectedSubDivision) {
      const mandalCodes = new Set(
        jurisdictionData
          .filter(j =>
            j.districtCode === districtField.value &&
            j.divisionCode === subDivisionField.value
          )
          .map(j => j.mandalCode)
          .filter(code => code !== null) // Include only non-null mandal codes
      );
      return selectedSubDivision.mandals
        .filter(mandal => mandalCodes.size === 0 || mandalCodes.has(mandal.code))
        .map((mandal) => ({
          label: mandal.name,
          value: mandal.code,
        }));
    }
    return selectedSubDivision
      ? selectedSubDivision.mandals.map((mandal) => ({
        label: mandal.name,
        value: mandal.code,
      }))
      : [];
  }, [districtField.value, subDivisionField.value, hasJurisdictionData, jurisdictionData]);

  const villageData = useMemo(() => {
    const selectedDistrict = Districts.districts.find(
      (d) => d.code === districtField.value
    );
    const selectedSubDivision = selectedDistrict?.subdivisions.find(
      (s) => s.code === subDivisionField.value
    );
    const selectedMandal = selectedSubDivision?.mandals.find(
      (m) => m.code === mandalField.value
    );
    return selectedMandal
      ? selectedMandal.villages.map((village) => ({
        label: village.name,
        value: village.code,
      }))
      : [];
  }, [districtField.value, subDivisionField.value, mandalField.value]);

  // Handlers
  const handleDistrict = useCallback(
    (value: string) => {
      districtField.onChange(value);
      if (prevDistrict.current && value !== prevDistrict.current) {
        subDivisionField.onChange("");
        mandalField.onChange("");
        villageField.onChange("");
        trigger([
          `${namePrefix}.subDivision`,
          `${namePrefix}.mmc`,
          `${namePrefix}.vtc`,
        ]);
      }
      prevDistrict.current = value;
    },
    [districtField, subDivisionField, mandalField, villageField, trigger, namePrefix]
  );

  const handleSubDivision = useCallback(
    (value: string) => {
      subDivisionField.onChange(value);
      if (prevSubDivision.current && value !== prevSubDivision.current) {
        mandalField.onChange("");
        villageField.onChange("");
        trigger([`${namePrefix}.mmc`, `${namePrefix}.vtc`]);
      }
      prevSubDivision.current = value;
    },
    [subDivisionField, mandalField, villageField, trigger, namePrefix]
  );

  const handleMandal = useCallback(
    (value: string) => {
      mandalField.onChange(value);
      if (prevMandal.current && value !== prevMandal.current) {
        villageField.onChange("");
        trigger(`${namePrefix}.vtc`);
      }
      prevMandal.current = value;
    },
    [mandalField, villageField, trigger, namePrefix]
  );

  const handleVillage = useCallback(
    (value: string) => {
      villageField.onChange(value);
      prevVillage.current = value;
    },
    [villageField]
  );

  return (
    <div className="w-full p-3 sm:p-4">
      {isTextFields ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 sm:gap-x-8 lg:gap-x-12 gap-y-4 sm:gap-y-7">
          <div className="w-full">
            <OlmsFormInput
              control={control}
              name={`${namePrefix}.district` as Path<T>}
              label="District"
              placeholder="District"
              disable={disable || disableJurisdictionFields || uniqueDistricts === 1}
            />
          </div>
          <div className="w-full">
            <OlmsFormInput
              control={control}
              name={`${namePrefix}.subDivision` as Path<T>}
              label="Sub-Division"
              placeholder="Sub-Division"
              disable={disable || disableJurisdictionFields || uniqueSubDivisions === 1}
            />
          </div>
          <div className="w-full">
            <OlmsFormInput
              control={control}
              name={`${namePrefix}.mmc` as Path<T>}
              label="Mandal"
              placeholder="Mandal / Municipality"
              disable={disable || disableJurisdictionFields || (isSingleJurisdiction && !isMandalNullInJurisdiction)}
            />
          </div>
          <div className="w-full">
            <OlmsFormInput
              control={control}
              name={`${namePrefix}.vtc` as Path<T>}
              label="Village / Town / City"
              placeholder="Village / Town / City"
              disable={disable}
            />
          </div>
          <div className="w-full">
            <OlmsFormInput
              control={control}
              name={`${namePrefix}.location` as Path<T>}
              label="Street/Area/Location"
              placeholder="Enter Street/Area/Location"
              disable={disable}
            />
          </div>
          {isState && (
            <div className="w-full">
              <OlmsDropdownField
                control={control}
                name={`${namePrefix}.state` as Path<T>}
                label="State Name"
                items={stateData}
                placeholder="Name of the State"
                disable={disable}
              />
            </div>
          )}
          {isPincode && (
            <div className="w-full">
              <OlmsFormInput
                control={control}
                name={`${namePrefix}.pinCode` as Path<T>}
                label="Pincode"
                placeholder="PIN Code"
                maxLength={6}
                disable={disable}
              />
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 sm:gap-x-8 lg:gap-x-12 gap-y-4 sm:gap-y-7">
          <div className="w-full">
            <OlmsDropdownField
              control={control}
              name={`${namePrefix}.district` as Path<T>}
              label="District"
              items={districtData}
              placeholder="District"
              onChange={(e) => handleDistrict(e.target.value)}
              disable={disable || disableJurisdictionFields || uniqueDistricts === 1}
            />
          </div>
          <div className="w-full">
            <OlmsDropdownField
              control={control}
              name={`${namePrefix}.subDivision` as Path<T>}
              label="Sub-Division"
              items={subDivisionData}
              placeholder="Sub-Division"
              onChange={(e) => handleSubDivision(e.target.value)}
              disable={disable || disableJurisdictionFields || uniqueSubDivisions === 1}
            />
          </div>
          <div className="w-full">
            <OlmsDropdownField
              control={control}
              name={`${namePrefix}.mmc` as Path<T>}
              label="Mandal / Municipality"
              items={mandalData}
              placeholder="Mandal / Municipality"
              onChange={(e) => handleMandal(e.target.value)}
              disable={disable || disableJurisdictionFields || (isSingleJurisdiction && !isMandalNullInJurisdiction)}
            />
          </div>
          <div className="w-full">
            <OlmsDropdownField
              control={control}
              name={`${namePrefix}.vtc` as Path<T>}
              label="Village / Town / City"
              items={villageData}
              placeholder="Village / Town / City"
              onChange={(e) => handleVillage(e.target.value)}
              disable={disable}
            />
          </div>
          <div className="w-full">
            <OlmsFormInput
              control={control}
              name={`${namePrefix}.location` as Path<T>}
              label="Street / Area / Location & Door no"
              placeholder="Street / Area / Location & Door no"
              disable={disable}
            />
          </div>
          {isState && (
            <div className="w-full">
              <OlmsDropdownField
                control={control}
                name={`${namePrefix}.state` as Path<T>}
                label="State Name"
                items={stateData}
                placeholder="Name of the State"
                disable={disable}
              />
            </div>
          )}
          {isPincode && (
            <div className="w-full">
              <OlmsFormInput
                control={control}
                name={`${namePrefix}.pinCode` as Path<T>}
                label="PIN Code"
                placeholder="PIN Code"
                maxLength={6}
                disable={disable}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LegacyAddressComponent;