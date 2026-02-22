'use client';

import React, { useEffect, useCallback, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, FormProvider } from 'react-hook-form';
import { z } from 'zod';
import { Text } from '@/components/ui/typography';
import { Button } from '@/components/ui/button';
import { OlmsFormInput } from '@/components/olmsInputField';
import { OlmsDropdownField } from '@/components/olmsDropdownSearch';
import { Genders } from '@/components/utils/dropdown-options';
import { Staff, Status, Gender, DesignationName, LoginType } from '@/sharedinterfaces/staff/staff.interface';
import { getStaffProfileById } from '@/actions/staff/staff';
import { useSession } from 'next-auth/react';
import { useLoading } from '@/hooks/use-loading';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useRouter, useSearchParams } from 'next/navigation';
import { getDistrictName, getMandal, getSubDivisionName } from '@/components/utils/helpers';
import { Department } from '@/sharedutilities/enum/department';
import { DatePickerViews } from '@/components/DatePicker';
import {
    dateValidation,
    dropDownValidation,
    emailValidation,
    mobileNumberValidation,
    nameValidation,
} from '@/sharedvalidation/validation-schema';
import { updateStaffProfileById } from '@/actions/staff/staff';

const staffSchema = z.object({
    name: z
        .string()
        .min(1, 'Name is required'),
    mobileNumber: mobileNumberValidation(),
    username: dropDownValidation('User Name'),
    email: z.preprocess((val) => (val === '' ? undefined : val), emailValidation().optional()),
    gender: dropDownValidation('Gender'),
    dob: dateValidation('Date of birth'),
});

export function AddEmployeeForm() {
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';
    const id = session?.user?.id ?? '';
    const router = useRouter();
    const searchParams = useSearchParams();
    const { showLoading, hideLoading } = useLoading();
    const handleApiError = useApiErrorHandler();

    const [applicationData, setApplicationData] = useState<Partial<Staff> | null>(null);

    const form = useForm<Staff>({
        resolver: zodResolver(staffSchema),
        mode: 'all',
        defaultValues: id
            ? {}
            : {
                  name: '',
                  mobileNumber: '',
                  username: '',
                  address: '',
                  email: '',
                  dob: new Date(),
                  gender: Gender.MALE,
              },
    });

    const { handleSubmit, control, reset, setValue, clearErrors, watch } = form;

    const stableShowLoading = useCallback(() => showLoading(), [showLoading]);
    const stableHideLoading = useCallback(() => hideLoading(), [hideLoading]);
    const stableHandleApiError = useCallback((error: unknown) => handleApiError(error), [handleApiError]);

    useEffect(() => {
        if (id && accessToken) {
            const fetchApplicationData = async () => {
                try {
                    stableShowLoading();
                    const response = await getStaffProfileById(id, accessToken);
                    if (response) {
                        setApplicationData(response);
                        reset({
                            name: response.name || '',
                            mobileNumber: response.mobileNumber || '',
                            address: response.address || '',
                            email: response.email || '',
                            dob: response.dob ? new Date(response.dob) : new Date(),
                            gender: response.gender || Gender.MALE,
                            username: response.username || '',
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

    console.log('kjhasdkjhsakjd');
    const onSubmit = async (data: Staff) => {
        console.log(data, 'data in profile');
        if (!id || !accessToken) return;
        try {
            showLoading();
            const updatedData = await updateStaffProfileById(id, data, accessToken);
            if (updatedData) {
                router.push('/staff/dashboard');
            }
        } catch (error) {
            stableHandleApiError(error);
        } finally {
            hideLoading();
        }
    };

    const onErrors = async (errors) => {
        console.log(errors, 'errors');
    };
    return (
        <div className="mt-20">
            <Text className="mb-6  text-left font-poppins text-xl font-medium tracking-tight text-[#0B5F72]">
                Employee Basic Details
            </Text>
            <div className="bg-white p-4 shadow">
                <FormProvider {...form}>
                    <form onSubmit={handleSubmit(onSubmit, onErrors)}>
                        <div className="mb-16 grid grid-cols-3 gap-x-12 gap-y-7">
                            <OlmsFormInput
                                control={control}
                                name="name"
                                label="Full Name"
                                placeholder="Full Name of the employee"
                                maxLength={35}
                            />
                            <OlmsDropdownField
                                control={control}
                                name="gender"
                                label="Gender"
                                items={Genders}
                                placeholder="Select Gender"
                            />
                            <OlmsFormInput
                                control={control}
                                name="username"
                                label="User Name"
                                placeholder="User Name"
                                maxLength={20}
                                disable={true}
                            />
                            {(applicationData?.address || !id) && (
                                <OlmsFormInput control={control} name="address" label="Address" placeholder="Enter Address" />
                            )}
                            {(applicationData?.email || !id) && (
                                <OlmsFormInput
                                    control={control}
                                    name="email"
                                    label="Personal Email"
                                    placeholder="Enter Personal Email"
                                />
                            )}
                            <OlmsFormInput
                                control={control}
                                name="mobileNumber"
                                label="Mobile Number"
                                placeholder="Enter Mobile Number"
                                maxLength={10}
                                disable={true}
                            />
                            <DatePickerViews
                                control={control}
                                name="dob"
                                label="Date of Birth"
                                placeHolder="Date of Birth"
                                views={['year', 'month', 'day']}
                            />
                        </div>

                        <div className="flex items-center justify-end gap-8">
                            <Button
                                type="button"
                                className="w-[140px] h-[43px] bg-[#0B5F72] rounded-[5px] text-white"
                                onClick={() => router.back()}
                            >
                                Back
                            </Button>

                            <Button
                                type="submit"
                                className="w-[140px] h-[43px] bg-[linear-gradient(238deg,_#4BBA5C_0%,_#008F83_100%)] rounded-[5px] text-white"
                            >
                                Submit
                            </Button>
                        </div>
                    </form>
                </FormProvider>
            </div>
        </div>
    );
}

export default AddEmployeeForm;
