'use client';

import { useState, useMemo, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import DistrictsData from '@/sharedlocations/districts-SubDivisions.json';

// Type definitions based on the JSON structure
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
    // villages property exists but we might not need it for this filter
}

interface JurisdictionFilterProps {
    onFilterChange: (filters: { district?: string; subDivision?: string; mandal?: string }) => void;
    layout?: 'grid' | 'row';
    allowedLevels?: ('district' | 'subdivision' | 'mandal')[];
    initialValues?: { district?: string; subDivision?: string; mandal?: string };
    disabledLevels?: ('district' | 'subdivision' | 'mandal')[];
    districtDisabled?: boolean; // Optional prop to disable district selection
}

export function JurisdictionFilter({ onFilterChange, allowedLevels, layout = 'grid', initialValues, disabledLevels, districtDisabled = false }: JurisdictionFilterProps) {
    const [district, setDistrict] = useState<string>('');
    const [subDivision, setSubDivision] = useState<string>('');
    const [mandal, setMandal] = useState<string>('');
    
    // Initialize/Update from initialValues
    useEffect(() => {
        if (initialValues) {
            setDistrict(initialValues.district || '');
            if (initialValues.subDivision) setSubDivision(initialValues.subDivision);
            if (initialValues.mandal) setMandal(initialValues.mandal);
            
            // Only trigger if data is actually present to avoid clearing parent state unnecessarily on first mount
            if (initialValues.district) {
                 onFilterChange({ 
                    district: initialValues.district, 
                    subDivision: initialValues.subDivision, 
                    mandal: initialValues.mandal 
                });
            }
        }
    }, [initialValues]); // Add onFilterChange only if stable, or exclude it to avoid loops if unstable

    // Effect to clear values if they are no longer allowed
    useEffect(() => {
        if (!allowedLevels) return;

        let changed = false;
        let newDistrict = district;
        let newSubDivision = subDivision;
        let newMandal = mandal;

        if (!allowedLevels.includes('district') && district) {
            newDistrict = '';
            changed = true;
        }
        if (!allowedLevels.includes('subdivision') && subDivision) {
            newSubDivision = '';
            changed = true;
        }
        if (!allowedLevels.includes('mandal') && mandal) {
            newMandal = '';
            changed = true;
        }

        if (changed) {
            setDistrict(newDistrict);
            setSubDivision(newSubDivision);
            setMandal(newMandal);
            onFilterChange({ district: newDistrict, subDivision: newSubDivision, mandal: newMandal });
        }
    }, [allowedLevels, district, subDivision, mandal, onFilterChange]);

    // Memoize data for cascades
    const districtData = useMemo(() => {
        const params = DistrictsData.districts.map((d: District) => ({
            label: d.name,
            value: d.code,
        }));
        return [{ label: 'All', value: 'all' }, ...params];
    }, []);

    const subDivisionData = useMemo(() => {
        if (!district || district === 'all') return [];
        const selectedDistrict = DistrictsData.districts.find((d: District) => d.code === district);
        const subdivisions = selectedDistrict
            ? selectedDistrict.subdivisions.map((s: SubDivisions) => ({
                  label: s.name,
                  value: s.code,
              }))
            : [];
        return [{ label: 'All', value: 'all' }, ...subdivisions];
    }, [district]);

    const mandalData = useMemo(() => {
        if (!district || district === 'all' || !subDivision || subDivision === 'all') return [];
        const selectedDistrict = DistrictsData.districts.find((d: District) => d.code === district);
        const selectedSubDivision = selectedDistrict?.subdivisions.find((s: SubDivisions) => s.code === subDivision);
        const mandals = selectedSubDivision
            ? selectedSubDivision.mandals.map((m: Mandal) => ({
                  label: m.name,
                  value: m.code,
              }))
            : [];
        return [{ label: 'All', value: 'all' }, ...mandals];
    }, [district, subDivision]);

    // Visibility helpers
    const showDistrict = !allowedLevels || allowedLevels.includes('district');
    const showSubDivision = !allowedLevels || allowedLevels.includes('subdivision');
    const showMandal = !allowedLevels || allowedLevels.includes('mandal');

    // Handlers
    const handleDistrictChange = (value: string) => {
        setDistrict(value);
        setSubDivision('');
        setMandal('');
        onFilterChange({ district: value === 'all' ? undefined : value, subDivision: undefined, mandal: undefined });
    };

    const handleSubDivisionChange = (value: string) => {
        setSubDivision(value);
        setMandal('');
        onFilterChange({
            district: district === 'all' ? undefined : district,
            subDivision: value === 'all' ? undefined : value,
            mandal: undefined,
        });
    };

    const handleMandalChange = (value: string) => {
        setMandal(value);
        onFilterChange({
            district: district === 'all' ? undefined : district,
            subDivision: subDivision === 'all' ? undefined : subDivision,
            mandal: value === 'all' ? undefined : value,
        });
    };

    const containerClass = layout === 'grid' ? 'grid grid-cols-1 md:grid-cols-3 gap-4' : 'contents'; // Allows children to sit directly in parent grid/flex

    return (
        <div className={containerClass}>
            {showDistrict && (
                <div className="space-y-0 w-full sm:w-[160px]">
                    <Select value={district} onValueChange={handleDistrictChange} disabled={districtDisabled === true || disabledLevels?.includes('district')}>
                        <SelectTrigger id="district" className="h-9 text-xs disabled:bg-gray-200 disabled:opacity-100 disabled:text-gray-700">
                            <SelectValue placeholder="Select District" />
                        </SelectTrigger>
                        <SelectContent>
                            {districtData.map((d) => (
                                <SelectItem
                                    key={d.value}
                                    value={d.value}
                                    className="text-xs cursor-pointer"
                                    onPointerUp={(e) => {
                                        if (district === d.value) {
                                            handleDistrictChange('');
                                            e.preventDefault();
                                        }
                                    }}
                                >
                                    {d.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            )}

            {showSubDivision && (
                <div className="space-y-0 w-full sm:w-[160px]">
                    <Select value={subDivision} onValueChange={handleSubDivisionChange} disabled={!district || disabledLevels?.includes('subdivision')}>
                        <SelectTrigger id="subdivision" className="h-9 text-xs disabled:bg-gray-200 disabled:opacity-100 disabled:text-gray-700">
                            <SelectValue placeholder="Select Subdivision" />
                        </SelectTrigger>
                        <SelectContent>
                            {subDivisionData.map((s) => (
                                <SelectItem
                                    key={s.value}
                                    value={s.value}
                                    className="text-xs cursor-pointer"
                                    onPointerUp={(e) => {
                                        if (subDivision === s.value) {
                                            handleSubDivisionChange('');
                                            e.preventDefault();
                                        }
                                    }}
                                >
                                    {s.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            )}

            {showMandal && (
                <div className="space-y-0 w-full sm:w-[160px]">
                    <Select value={mandal} onValueChange={handleMandalChange} disabled={!subDivision || disabledLevels?.includes('mandal')}>
                        <SelectTrigger id="mandal" className="h-9 text-xs disabled:bg-gray-200 disabled:opacity-100 disabled:text-gray-700">
                            <SelectValue placeholder="Select Mandal" />
                        </SelectTrigger>
                        <SelectContent>
                            {mandalData.map((m) => (
                                <SelectItem
                                    key={m.value}
                                    value={m.value}
                                    className="cursor-pointer"
                                    onPointerUp={(e) => {
                                        if (mandal === m.value) {
                                            handleMandalChange('');
                                            e.preventDefault();
                                        }
                                    }}
                                >
                                    {m.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            )}
        </div>
    );
}
