'use client';

import React, { useEffect, useCallback, useState, useRef, useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, FormProvider, useFieldArray, useController, Path } from 'react-hook-form';
import { z } from 'zod';
import { Text } from '@/components/ui/typography';
import { Button } from '@/components/ui/button';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { OlmsDocsUpload } from '@/components/olmsDocUpload';
import {
    Designations,
    Statuses,
    Genders,
    EmployeeRoles,
    PrivilegeSelect,
    Departments,
} from '@/components/utils/dropdown-options';
import {
    Staff,
    Status,
    Gender,
    DesignationName,
    LoginType,
    StaffDesignation,
    Designation,
} from '@/sharedinterfaces/staff/staff.interface';
import { Upload } from '@/sharedinterfaces/document/document.interface';
import { createStaff, getStaffById, updateStaffById } from '@/actions/staff/staff';
import { useSession } from 'next-auth/react';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useFileHandlers } from '@/components/utils/file-handlers';
import { useRouter, useSearchParams } from 'next/navigation';
import { OLMSMultiSelectDropdown } from '@/components/OLMSMultiSelectField';
import { Department } from '@/sharedutilities/enum/department';
import { DatePickerViews } from '@/components/DatePicker';
import {
    dateValidation,
    dropDownValidation,
    emailValidation,
    mobileNumberValidation,
    nameValidation,
} from '@/sharedvalidation/validation-schema';
import Districts from '@/sharedlocations/districts-SubDivisions.json';
import { toTitleCase } from '@/components/utils/helpers';
import { Document } from '@/sharedinterfaces/document/document.interface';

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
}

const staffSchema = (isOfficialEmail: boolean, isEmail: boolean) =>
    z.object({
        name: nameValidation('Name'),
        empId: dropDownValidation('Employee Id'),
        mobileNumber: mobileNumberValidation(),
        role: dropDownValidation('Role'),
        username: dropDownValidation('User Name'),
        status: dropDownValidation('Status'),
        address: z.string().optional(),
        email: isEmail ? emailValidation() : z.any().optional(),
        officialEmail: isOfficialEmail ? emailValidation() : z.any().optional(),
        dob: dateValidation('Date of birth'),
        gender: dropDownValidation('Gender'),
        photo: z.any().optional(),
        password: z.string().min(6, 'Password must be at least 6 characters').optional(),
        privileges: z.array(z.string()).optional(),
        loginType: z.nativeEnum(LoginType).optional(),
        staffDesignations: z
            .array(
                z.object({
                    id: z.string().optional(),
                    designation: z.object({
                        department: z.string().min(1, 'Department required'),
                        designation: z.string().min(1, 'Designation required'),
                    }),
                    jurisdiction: z.object({
                        stateCode: z.string().optional(),
                        districtCode: z.string().optional(),
                        divisionCode: z.string().optional(),
                        mandalCode: z.string().optional(),
                        villageCodes: z.array(z.string()).optional(),
                    }),
                })
            )
            .min(1, 'At least one designation is required'),
    });

export function AddEmployeeForm() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const router = useRouter();
    const searchParams = useSearchParams();
    const isEdit = searchParams.get('isEdit') === 'true';
    const id = searchParams.get('id') ?? '';
    const isViewMode = !!id && !isEdit;
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();
    const { handleFileUpload, handleFileRemove } = useFileHandlers();
    const [applicationData, setApplicationData] = useState<Partial<Staff> | null>(null);
    const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
    const isOfficialEmail = applicationData?.officialEmail ? true : false;
    const isEmail = applicationData?.email ? true : false;

    const form = useForm<Staff>({
        resolver: zodResolver(staffSchema(isOfficialEmail, isEmail)),
        mode: 'all',
        defaultValues: id
            ? {}
            : {
                  name: '',
                  empId: '',
                  mobileNumber: '',
                  role: undefined,
                  username: '',
                  status: Status.ACTIVE,
                  address: '',
                  email: '',
                  officialEmail: '',
                  dob: new Date(),
                  gender: Gender.MALE,
                  password: '',
                  privileges: [],
                  loginType: LoginType.USERNAME_PASSWORD,
                  photo: { url: '' },
                  staffDesignations: [],
              },
    });

    const { handleSubmit, control, reset, setValue, clearErrors, watch, trigger } = form;
    const { fields, append, remove } = useFieldArray({
        control,
        name: 'staffDesignations',
    });

    const url = process.env.BASE_URL;

    const stableShowLoading = useCallback(() => showLoading(), [showLoading]);
    const stableHideLoading = useCallback(() => hideLoading(), [hideLoading]);
    const stableHandleApiError = useCallback((error: unknown) => handleApiError(error), [handleApiError]);

    useEffect(() => {
        if (id && accessToken) {
            const fetchApplicationData = async () => {
                try {
                    stableShowLoading();
                    const response = await getStaffById(id, accessToken);
                    console.log('Fetched Staff Data:***********', response);
                    if (response) {
                        setApplicationData(response);
                        reset({
                            name: response.name || '',
                            empId: response.empId || '',
                            mobileNumber: response.mobileNumber || '',
                            role: response.role || undefined,
                            status: response.status || Status.ACTIVE,
                            address: response.address || '',
                            email: response.email || '',
                            officialEmail: response.officialEmail || '',
                            dob: response.dob ? new Date(response.dob) : new Date(),
                            gender: response.gender || Gender.MALE,
                            photo: (response.photo as Document) || ({} as Document),
                            username: response.username || '',
                            password: response.password || '',
                            privileges: response.privileges || [],
                            loginType: response.loginType || LoginType.USERNAME_PASSWORD,
                            staffDesignations:
                                response.staffDesignations?.map((sd) => ({
                                    id: sd.id || undefined,
                                    designation: {
                                        department: (sd.designation?.department as Department) || undefined,
                                        designation: (sd.designation?.designation as DesignationName) || undefined,
                                    },
                                    jurisdiction: {
                                        stateCode: sd.jurisdiction?.stateCode || 'AP',
                                        districtCode: sd.jurisdiction?.districtCode || '',
                                        divisionCode: sd.jurisdiction?.divisionCode || '',
                                        mandalCode: sd.jurisdiction?.mandalCode || '',
                                        villageCodes: sd.jurisdiction?.villageCodes || [],
                                    },
                                })) || [],
                        });
                    }
                } catch (error) {
                    stableHandleApiError(error);
                } finally {
                    stableHideLoading();
                }
            };
            fetchApplicationData();
        }
    }, [id]);

    useEffect(() => {
        if (applicationData?.photo?.url) {
            const constructedUrl = `${url}/api/files/${applicationData.photo.url}`;
            stableShowLoading();
            fetch(constructedUrl, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
            })
                .then((res) => res.json())
                .then((data) => {
                    if (data.base64 && data.contentType) {
                        const base64Image = `data:${data.contentType};base64,${data.base64}`;
                        setImageUrl(base64Image);
                    }
                    stableHideLoading();
                })
                .catch((error) => {
                    stableHandleApiError(error);
                    setImageUrl(undefined);
                    stableHideLoading();
                });
        } else {
            setImageUrl(undefined);
        }
    }, [applicationData?.photo?.url, url]);

    const handleFileUploadWrapper = async (files: Upload) => {
        const uploadedDoc = await handleFileUpload(files, 'photo', id);
        if (uploadedDoc) {
            clearErrors('photo');
            setValue('photo', uploadedDoc);
        }
    };

    const handleRemoveWrapper = async (docUrl: string) => {
        await handleFileRemove(form, 'photo', docUrl, id);
        setValue('photo', {
            url: '',
            name: '',
        });
    };

    const onSubmit = async (data: Staff) => {
        try {
            console.log('Submitting Staff Data:', data);
            stableShowLoading();
            const staffData: Staff = {
                ...data,
                staffDesignations: data.staffDesignations?.map((sd) => ({
                    id: sd.id,
                    staffId: id || '',
                    designationId: sd.id || '',
                    designation: {
                        department: sd.designation?.department ?? ('' as Department),
                        designation: sd.designation?.designation ?? ('' as DesignationName),
                    },
                    jurisdiction: {
                        stateCode: sd.jurisdiction?.stateCode ?? 'AP',
                        districtCode: sd.jurisdiction?.districtCode,
                        divisionCode: sd.jurisdiction?.divisionCode,
                        mandalCode: sd.jurisdiction?.mandalCode,
                        villageCodes: sd.jurisdiction?.villageCodes || [],
                    },
                    createdTimeStamp: sd.id ? new Date() : new Date(),
                    isDeleted: false,
                })),
            };
            if (!isEdit) {
                console.log('Creating Staff:', staffData);
                await createStaff(staffData, accessToken);
            } else {
                console.log(id, 'Updating Staff:', staffData);
                await updateStaffById(id, staffData, accessToken);
            }
            router.push('/admin/employee');
        } catch (error) {
            stableHandleApiError(error);
        } finally {
            stableHideLoading();
        }
    };

    const onError = (errors: unknown) => {
        console.log('errors', errors);
    };

    const districtData = Districts.districts.map((district: District) => ({
        label: district.name,
        value: district.code,
    }));

    // const JurisdictionDropdowns = ({ index, disable }: { index: number; disable: boolean }) => {
    //     const { field: districtField } = useController({
    //         name: `staffDesignations.${index}.jurisdiction.districtCode` as Path<Staff>,
    //         control,
    //     });
    //     const { field: divisionField } = useController({
    //         name: `staffDesignations.${index}.jurisdiction.divisionCode` as Path<Staff>,
    //         control,
    //     });
    //     const { field: mandalField } = useController({
    //         name: `staffDesignations.${index}.jurisdiction.mandalCode` as Path<Staff>,
    //         control,
    //     });

    //     const prevDistrict = useRef<string>(districtField?.value as any);
    //     const prevDivision = useRef<string>(divisionField?.value as any);

    //     const subDivisionData = useMemo(() => {
    //         const selectedDistrict = Districts.districts.find((d) => d.code === districtField.value);
    //         return selectedDistrict
    //             ? selectedDistrict.subdivisions.map((subDivision) => ({
    //                   label: toTitleCase(subDivision.name),
    //                   value: subDivision.code,
    //               }))
    //             : [];
    //     }, [districtField.value]);

    //     const mandalData = useMemo(() => {
    //         const selectedDistrict = Districts.districts.find((d) => d.code === districtField.value);
    //         const selectedSubDivision = selectedDistrict?.subdivisions.find((s) => s.code === divisionField.value);
    //         return selectedSubDivision
    //             ? selectedSubDivision.mandals.map((mandal) => ({
    //                   label: mandal.name,
    //                   value: mandal.code,
    //               }))
    //             : [];
    //     }, [districtField.value, divisionField.value]);

    //     const handleDistrict = useCallback(
    //         (value: string) => {
    //             if (prevDistrict.current && value !== prevDistrict.current) {
    //                 districtField.onChange(value);
    //                 divisionField.onChange('');
    //                 mandalField.onChange('');
    //                 trigger([
    //                     `staffDesignations.${index}.jurisdiction.divisionCode`,
    //                     `staffDesignations.${index}.jurisdiction.mandalCode`,
    //                 ]);
    //             } else {
    //                 districtField.onChange(value);
    //             }
    //             prevDistrict.current = value;
    //         },
    //         [districtField, divisionField, mandalField, trigger, index]
    //     );

    //     const handleSubDivision = useCallback(
    //         (value: string) => {
    //             if (prevDivision.current && value !== prevDivision.current) {
    //                 divisionField.onChange(value);
    //                 mandalField.onChange('');
    //                 trigger(`staffDesignations.${index}.jurisdiction.mandalCode`);
    //             } else {
    //                 divisionField.onChange(value);
    //             }
    //             prevDivision.current = value;
    //         },
    //         [divisionField, mandalField, trigger, index]
    //     );
    // const handleMandal = useCallback(
    //     (value: string) => {
    //         if (prevMandal.current && value !== prevMandal.current) {
    //             mandalField.onChange(value);
    //             villageField.onChange([]); // reset on mandal change
    //             trigger(`staffDesignations.${index}.jurisdiction.villageCodes`);
    //         } else {
    //             mandalField.onChange(value);
    //         }
    //         prevMandal.current = value;
    //     },
    //     [mandalField, villageField, trigger, index]
    // );
    //     return (
    //         <>
    //             <OlmsDropdownField
    //                 control={control}
    //                 name={`staffDesignations.${index}.jurisdiction.districtCode`}
    //                 label="District"
    //                 placeholder="Select District"
    //                 items={districtData}
    //                 onChange={(e) => handleDistrict(e.target.value)}
    //                 disable={disable}
    //             />
    //             <OlmsDropdownField
    //                 control={control}
    //                 name={`staffDesignations.${index}.jurisdiction.divisionCode`}
    //                 label="Sub-Division"
    //                 placeholder="Select Sub-Division"
    //                 items={subDivisionData}
    //                 onChange={(e) => handleSubDivision(e.target.value)}
    //                 disable={disable}
    //             />
    //             <OlmsDropdownField
    //                 control={control}
    //                 name={`staffDesignations.${index}.jurisdiction.mandalCode`}
    //                 label="Mandal"
    //                 placeholder="Select Mandal"
    //                 items={mandalData}
    //                 disable={disable}
    //             />
    //              <OLMSMultiSelectDropdown
    //             control={control}
    //             name={`staffDesignations.${index}.jurisdiction.villageCodes`}
    //             label="Villages"
    //             placeholder="Select Villages"
    //             items={villageData}
    //             disable={disable}
    //         />
    //         </>
    //     );
    // };

    const JurisdictionDropdowns = ({ index, disable }: { index: number; disable: boolean }) => {
    const { field: districtField } = useController({
        name: `staffDesignations.${index}.jurisdiction.districtCode` as Path<Staff>,
        control,
    });
    const { field: divisionField } = useController({
        name: `staffDesignations.${index}.jurisdiction.divisionCode` as Path<Staff>,
        control,
    });
    const { field: mandalField } = useController({
        name: `staffDesignations.${index}.jurisdiction.mandalCode` as Path<Staff>,
        control,
    });
    const { field: villageField } = useController({
        name: `staffDesignations.${index}.jurisdiction.villageCodes` as Path<Staff>,
        control,
    });

    const prevDistrict = useRef<string>(districtField?.value as any);
    const prevDivision = useRef<string>(divisionField?.value as any);
    const prevMandal = useRef<string>(mandalField?.value as any);

    // -----------------------
    // District → Subdivision
    // -----------------------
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
        const selectedSubDivision = selectedDistrict?.subdivisions.find((s) => s.code === divisionField.value);
        return selectedSubDivision
            ? selectedSubDivision.mandals.map((mandal) => ({
                  label: mandal.name,
                  value: mandal.code,
              }))
            : [];
    }, [districtField.value, divisionField.value]);

    const villageData = useMemo(() => {
        const selectedDistrict = Districts.districts.find((d) => d.code === districtField.value);
        const selectedSubDivision = selectedDistrict?.subdivisions.find((s) => s.code === divisionField.value);
        const selectedMandal = selectedSubDivision?.mandals.find((m) => m.code === mandalField.value);

        return selectedMandal
            ? selectedMandal.villages.map((village) => ({
                  label: village.name,
                  value: village.code,
              }))
            : [];
    }, [districtField.value, divisionField.value, mandalField.value]);

    const handleDistrict = useCallback(
        (value: string) => {
            if (prevDistrict.current && value !== prevDistrict.current) {
                districtField.onChange(value);
                divisionField.onChange('');
                mandalField.onChange('');
                villageField.onChange([]); // reset villages

                trigger([
                    `staffDesignations.${index}.jurisdiction.divisionCode`,
                    `staffDesignations.${index}.jurisdiction.mandalCode`,
                    `staffDesignations.${index}.jurisdiction.villageCodes`,
                ]);
            } else {
                districtField.onChange(value);
            }
            prevDistrict.current = value;
        },
        [districtField, divisionField, mandalField, villageField, trigger, index]
    );

    const handleSubDivision = useCallback(
        (value: string) => {
            if (prevDivision.current && value !== prevDivision.current) {
                divisionField.onChange(value);
                mandalField.onChange('');
                villageField.onChange([]); // reset villages
                trigger([
                    `staffDesignations.${index}.jurisdiction.mandalCode`,
                    `staffDesignations.${index}.jurisdiction.villageCodes`,
                ]);
            } else {
                divisionField.onChange(value);
            }
            prevDivision.current = value;
        },
        [divisionField, mandalField, villageField, trigger, index]
    );

    const handleMandal = useCallback(
        (value: string) => {
            if (prevMandal.current && value !== prevMandal.current) {
                mandalField.onChange(value);
                villageField.onChange([]); // reset on mandal change
                trigger(`staffDesignations.${index}.jurisdiction.villageCodes`);
            } else {
                mandalField.onChange(value);
            }
            prevMandal.current = value;
        },
        [mandalField, villageField, trigger, index]
    );

    // -----------------------
    // Render Fields
    // -----------------------
    return (
        <>
            <OlmsDropdownField
                control={control}
                name={`staffDesignations.${index}.jurisdiction.districtCode`}
                label="District"
                placeholder="Select District"
                items={districtData}
                onChange={(e) => handleDistrict(e.target.value)}
                disable={disable}
            />

            <OlmsDropdownField
                control={control}
                name={`staffDesignations.${index}.jurisdiction.divisionCode`}
                label="Sub-Division"
                placeholder="Select Sub-Division"
                items={subDivisionData}
                onChange={(e) => handleSubDivision(e.target.value)}
                disable={disable}
            />

            <OlmsDropdownField
                control={control}
                name={`staffDesignations.${index}.jurisdiction.mandalCode`}
                label="Mandal"
                placeholder="Select Mandal"
                items={mandalData}
                onChange={(e) => handleMandal(e.target.value)}
                disable={disable}
            />

            <OLMSMultiSelectDropdown
                control={control}
                name={`staffDesignations.${index}.jurisdiction.villageCodes`}
                label="Villages"
                placeholder="Select Villages"
                items={villageData}
                disable={disable}
            />
        </>
    );
};

    return (
        <div className="gap-4 pr-2">
            <div className="bg-white p-4 shadow">
                <FormProvider {...form}>
                    <form onSubmit={handleSubmit(onSubmit, onError)} className="mb-12">
                        <Text className="mb-6 text-left font-poppins text-xl font-medium tracking-tight text-[#0B5F72]">
                            Employee Basic Details <span className="text-olms-secondary-red">*</span>
                        </Text>

                        <div className="mb-16 mt-8 grid grid-cols-3 gap-x-12 gap-y-7">
                            <OlmsFormInput
                                control={control}
                                name="name"
                                label="Full Name"
                                placeholder="Full Name of the employee"
                                maxLength={35}
                                disable={isViewMode}
                            />
                            <OlmsDropdownField
                                control={control}
                                name="gender"
                                label="Gender"
                                items={Genders}
                                placeholder="Select Gender"
                                disable={isViewMode}
                            />
                            <OlmsFormInput
                                control={control}
                                name="empId"
                                label="Employee ID"
                                placeholder="Employee ID"
                                maxLength={20}
                                disable={isViewMode}
                            />
                            {(applicationData?.address || !id) && (
                                <OlmsFormInput
                                    control={control}
                                    name="address"
                                    label="Address"
                                    placeholder="Enter Address"
                                    disable={isViewMode}
                                />
                            )}
                            {(applicationData?.email || !id) && (
                                <OlmsFormInput
                                    control={control}
                                    name="email"
                                    label="Personal Email"
                                    placeholder="Enter Personal Email"
                                    disable={isViewMode}
                                />
                            )}
                            <OlmsFormInput
                                control={control}
                                name="mobileNumber"
                                label="Mobile Number"
                                placeholder="Enter Mobile Number"
                                maxLength={10}
                                disable={isViewMode}
                            />
                            <DatePickerViews
                                control={control}
                                name="dob"
                                label="Date of Birth"
                                placeHolder="Date of Birth"
                                views={['year', 'month', 'day']}
                                disabled={isViewMode}
                            />
                            {(applicationData?.photo || !id) && (
                                <OlmsDocsUpload
                                    isPDFAllowed={false}
                                    control={form.control}
                                    name={'photo'}
                                    label="photo"
                                    onFileUpload={(files: Upload) => {
                                        handleFileUploadWrapper(files);
                                    }}
                                    onRemove={(doc) => handleRemoveWrapper(doc)}
                                    subLabel="Upload Employee Photo"
                                    customText="passport size photo is preferable"
                                    isDisabled={isViewMode}
                                />
                            )}
                        </div>

                        <Text className="mb-6 text-left font-poppins text-xl font-medium tracking-tight text-[#0B5F72]">
                            Employee Job Details <span className="text-olms-secondary-red">*</span>
                        </Text>
                        <div className="mb-16 mt-8 flex flex-col gap-y-7">
                            <div className="grid grid-cols-3 gap-x-12 gap-y-7">
                                <OlmsDropdownField
                                    control={control}
                                    name="role"
                                    label="Role"
                                    placeholder="Select Role"
                                    items={EmployeeRoles}
                                    disable={isViewMode}
                                />
                                {(applicationData?.officialEmail || !id) && (
                                    <OlmsFormInput
                                        control={control}
                                        name="officialEmail"
                                        label="Official Email"
                                        placeholder="Enter Official Email"
                                        disable={isViewMode}
                                    />
                                )}
                                <OlmsDropdownField
                                    control={control}
                                    name="status"
                                    label="Status"
                                    placeholder="Select Status"
                                    items={Statuses}
                                    disable={isViewMode}
                                />
                                {(applicationData?.username || !id) && (
                                    <OlmsFormInput
                                        control={control}
                                        name="username"
                                        label="User Name"
                                        placeholder="User Name"
                                        disable={isViewMode}
                                    />
                                )}
                                {!id && (
                                    <OlmsFormInput
                                        control={control}
                                        name="password"
                                        label="Password"
                                        placeholder="Enter Password"
                                        type="password"
                                        disable={isViewMode}
                                    />
                                )}
                                {!id && (
                                    <OlmsDropdownField
                                        control={control}
                                        name="loginType"
                                        label="Login Type"
                                        placeholder="Select Login Type"
                                        items={Object.values(LoginType).map((type) => ({ label: type, value: type }))}
                                        disable={isViewMode}
                                    />
                                )}
                                {/* {!id && ( */}
                                    <OLMSMultiSelectDropdown
                                        control={control}
                                        name="privileges"
                                        label="Privileges"
                                        placeholder="Select Privileges"
                                        items={PrivilegeSelect}
                                        disable={isViewMode}
                                    />
                                {/* )} */}
                            </div>

                            {fields.map((field, index) => (
                                <div key={field.id} className="border border-[#EAEAEA] rounded-[5px] p-4 bg-white shadow-sm">
                                    <div className="flex justify-between items-center mb-4">
                                        <Text className="text-left font-poppins text-lg font-medium text-[#0B5F72]">
                                            Designation {index + 1}
                                        </Text>
                                        {fields.length > 1 && !isViewMode && (
                                            <Button
                                                type="button"
                                                className="bg-red-500 text-white h-[40px] rounded-[5px]"
                                                onClick={() => remove(index)}
                                            >
                                                Remove
                                            </Button>
                                        )}
                                    </div>
                                    <div className="grid grid-cols-3 gap-x-12 gap-y-7">
                                        <OlmsDropdownField
                                            control={control}
                                            name={`staffDesignations.${index}.designation.designation`}
                                            label="Designation"
                                            placeholder="Select Designation"
                                            items={Designations.map((d) => ({
                                                label: d.label,
                                                value: d.value,
                                            }))}
                                            disable={isViewMode}
                                        />
                                        <OlmsDropdownField
                                            control={control}
                                            name={`staffDesignations.${index}.designation.department`}
                                            label="Department"
                                            placeholder="Enter Department"
                                            items={Departments}
                                            disable={isViewMode}
                                        />
                                        {/* {(watch(`staffDesignations.${index}.jurisdiction.stateCode`) || !id) && ( */}
                                        <OlmsFormInput
                                            control={control}
                                            name={`staffDesignations.${index}.jurisdiction.stateCode`}
                                            label="State Code"
                                            placeholder="Enter State Code"
                                            disable={isViewMode}
                                        />
                                        {/* )} */}
                                        <JurisdictionDropdowns index={index} disable={isViewMode} />
                                    </div>
                                </div>
                            ))}
                            {!isViewMode && (
                                <Button
                                    type="button"
                                    className="w-[200px] h-[43px] bg-[#0B5F72] rounded-[5px] text-white mt-4"
                                    onClick={() =>
                                        append({
                                            id: '',
                                            designation: {
                                                department: undefined,
                                                designation: undefined,
                                            },
                                            jurisdiction: {
                                                stateCode: 'AP',
                                                districtCode: '',
                                                divisionCode: '',
                                                mandalCode: '',
                                            },
                                        } as StaffDesignation)
                                    }
                                >
                                    Add Designation
                                </Button>
                            )}
                        </div>

                        <div className="flex items-center justify-end gap-8">
                            <Button
                                type="button"
                                className="w-[140px] h-[43px] bg-[#0B5F72] rounded-[5px] text-white"
                                onClick={() => router.back()}
                            >
                                Back
                            </Button>
                            {!isViewMode && (
                                <Button
                                    type="submit"
                                    className="w-[140px] h-[43px] bg-[linear-gradient(238deg,_#4BBA5C_0%,_#008F83_100%)] rounded-[5px] text-white"
                                >
                                    {isEdit ? 'Update' : 'Create'}
                                </Button>
                            )}
                        </div>
                    </form>
                </FormProvider>
            </div>
        </div>
    );
}

export default AddEmployeeForm;
