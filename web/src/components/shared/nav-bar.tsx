'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { signOut, useSession } from 'next-auth/react';
import { Button } from '../ui/button';
import { Text } from '../ui/typography';
import { IoMenu } from 'react-icons/io5';
import { Form } from '@/sharedinterfaces/license/myLicense.interface';
import { findAllForms } from '@/actions/applicant/myLicense';
import { useApiErrorHandler } from '../utils/error-handles';
import { FormType } from '@/sharedutilities/enum/type';
import { Department, FormStatus, ApplicationStageStatus } from '@prisma/client';
import { getApplicantById } from '@/actions/applicant/applicant';
import { Applicant } from '@/sharedinterfaces/applicant/Applicant.interface';
import { decryptAadhaar, maskAadhaar } from '@/sharedutilities/crypto/aadhaarCrypto';
import { secureImageLoader } from '../utils/sanitize-img-path';
import { sanitizeFilePath } from '@/components/utils/helpers';
import { logout } from '@/actions/logout/logout';
import {getApplicantProfileById} from "@/actions/applicant/applicant";

// Define the image map constant
export const imageMap: Record<string, string> = {
    apLogoGreen: 'ap-logo-green.png',
    appHeadline: 'APP-Headline.png',
    agriLogo: 'agrilogo.png',
    profileIcon: 'profile-icon.png',
    appHeadingLogo: 'AgricultureHeadingLogo.png',
};

const NavBar = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const { data: session } = useSession();
    const [forms, setForms] = useState<Form[]>([]);
    const [legacyCount, setLegacyCount] = useState<number>(0);
    const [applicant, setApplicant] = useState<Applicant>({} as Applicant);

    // Validate image paths
    const validatedImages = Object.fromEntries(
        Object.entries(imageMap).map(([key, value]) => [key, sanitizeFilePath(value) ? value : 'default.png'])
    );

    const handleApiError = useApiErrorHandler();

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen((prev) => !prev);
    };

    const handleLogout = async () => {
        await logout(session?.accessToken as string);
        localStorage.removeItem('_grecaptcha');
        localStorage.removeItem('lastActivityTime');
        localStorage.removeItem('legacy-pesticides-licenseNumber');
        localStorage.removeItem('legacy-pesticides-option');
        localStorage.removeItem('nextauth.message');
        localStorage.removeItem('callbackUrl');
        localStorage.removeItem('last-login-date');

        signOut({ callbackUrl: '/auth/login' });
    };

    const getApplications = async () => {
        if (!session?.accessToken) return;
        try {
            const forms: Form[] = await findAllForms(session.user.id, session.accessToken);
            const legacyForms = forms.filter(
                (form) =>
                    form.type === FormType.LEGACY &&
                    form.department === Department.PESTICIDES &&
                    form.status !== ApplicationStageStatus.COMPLETED
            );

            setLegacyCount(legacyForms.length);
            setForms(forms);
        } catch (error) {
            handleApiError(error);
        }
    };

    useEffect(() => {
        getApplications();
    }, [session?.accessToken]);

    const getApplicant = async () => {
        if (!session?.user.id) return;
        try {
            const result = await getApplicantProfileById(session.user.id, session?.accessToken as string);
            if (result) {
                setApplicant(result);
            }
        } catch (error) {
            handleApiError(error);
        }
    };

    useEffect(() => {
        getApplicant();
    }, [session?.user.id]);

    const getLastLogin = () => {
        const lastLogin = localStorage.getItem('last-login-date');
        if (!lastLogin) {
            return '';
        }
        return lastLogin;
    };

    return (
        <nav className="sticky top-0 z-40 bg-white pb-4 h-[100px] left-0 w-full flex items-center justify-between p-4 bg-white drop-shadow-xl">
            <div className="flex items-center space-x-4 ml-6 sm:ml-10 lg:ml-40">
                <Image
                    src={`/api/image?name=${validatedImages.appHeadingLogo}`}
                    alt="AP Logo"
                    width={250}
                    height={150}
                    priority
                />
            </div>

            <div className="hidden md:flex font-bold gap-6 lg:gap-20 flex-grow justify-center">
                <Link href="/applicant/home" className="nav-buttons">
                    Home
                </Link>
                {/* <Link href="/applicant/alerts" className="nav-buttons">
          Alert
        </Link> */}
                <Link href="/applicant/my-licence" className="nav-buttons relative">
                    My Licences
                    {legacyCount > 0 && (
                        <span className="absolute -top-0 -right-7 bg-green-600 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                            {legacyCount}
                        </span>
                    )}
                </Link>
            </div>

            <div className="flex items-center space-x-2 mr-6 sm:mr-10 lg:mr-40">
                <Popover>
                    <PopoverTrigger>
                        <Image
                            src={`/api/image?name=${validatedImages.profileIcon}`}
                            alt="Profile"
                            width={44}
                            height={44}
                            className="cursor-pointer rounded-full"
                        />
                    </PopoverTrigger>

                    <PopoverContent className="w-80 bg-white shadow-lg rounded-lg p-4">
                        <div className="text-gray-800">
                            <Text className="text-lg font-bold text-black-600">{applicant?.fullName}</Text>
                            {applicant?.companyName && <Text className="text-sm font-medium mt-1">{applicant.companyName}</Text>}
                            {applicant?.gstNumber && (
                                <Text className="text-sm font-semibold mt-2">GST: {applicant.gstNumber}</Text>
                            )}
                            <div className="w-full border-b-2 border-b-[#B4B4B4] mt-2 mb-2"></div>
                            {applicant?.mobileNumber && (
                                <>
                                    <Text className="text-xs mt-2 text-[#C1C1C1]">Mobile number:</Text>
                                    <Text className="text-sm font-semibold">{applicant.mobileNumber}</Text>
                                </>
                            )}
                            {applicant?.emailID && (
                                <>
                                    <Text className="text-xs mt-2 text-[#C1C1C1]">Email ID:</Text>
                                    <Text className="text-sm font-semibold">{applicant.emailID}</Text>
                                </>
                            )}
                            {applicant?.aadharNumber && (
                                <>
                                    <Text className="text-xs mt-2 text-[#C1C1C1]">Aadhar no:</Text>
                                    <Text className="text-sm font-semibold">
                                        {maskAadhaar(decryptAadhaar(applicant.aadharNumber) ?? '')}
                                    </Text>
                                </>
                            )}
                            {applicant?.panNumber && (
                                <>
                                    <Text className="text-xs mt-2 text-[#C1C1C1]">PAN no:</Text>
                                    <Text className="text-sm font-semibold">{applicant.panNumber}</Text>
                                </>
                            )}
                            <Text className="text-xs mt-2 text-[#C1C1C1]">Last Login:</Text>
                            <Text className="text-sm font-semibold">{getLastLogin()}</Text>
                        </div>
                        <div className="mt-4 flex justify-end">
                            <Text className="text-red-600 font-semibold cursor-pointer hover:underline" onClick={handleLogout}>
                                Logout
                            </Text>
                        </div>
                    </PopoverContent>
                </Popover>
            </div>

            <div className="md:hidden flex flex-grow justify-end">
                <Button className="block focus:outline-none bg-white" aria-label="Open Menu" onClick={toggleMobileMenu}>
                    <IoMenu />
                </Button>
            </div>

            {isMobileMenuOpen && (
                <div className="absolute top-[100px] left-0 w-full bg-white shadow-md z-50 flex flex-col items-center py-4 space-y-4">
                    <Link href="/applicant/home" className="nav-buttons">
                        Home
                    </Link>
                    {/* <Link href="/applicant/alert" className="nav-buttons">
            Alert
          </Link> */}
                    <Link href="/applicant/my-licence" className="nav-buttons">
                        My License
                    </Link>
                </div>
            )}
        </nav>
    );
};

export default NavBar;
