'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { signOut, useSession } from 'next-auth/react';
import { IoNotificationsOutline } from 'react-icons/io5';
import { FaUserCircle } from 'react-icons/fa';
import { useDispatch } from 'react-redux';
import { clearSelectedTab } from '@/redux/slices/stepSlice';
import ChangePasswordModal from '@/components/changePasswordModal';
import { secureImageLoader } from '../utils/sanitize-img-path';
import { sanitizeFilePath } from '@/components/utils/helpers';
import { logout } from '@/actions/logout/logout';
import { Text } from '../ui/typography';
import { useRouter } from 'next/navigation';

// Define the image map constant
export const imageMap: Record<string, string> = {
    apGovLogo: 'AP-Gov-Logo.png',
    appHeadline: 'APP-Headline.png',
    agriLogo: 'agrilogo.png',
    appHeadingLogo: 'AgricultureHeadingLogo.png',
    apLogoGreen: 'ap-logo-green.png',
    profileIcon2: 'profile-icon2.png',
    HeaderLeftPerson: 'HeaderPersonCM.png',
    HeaderRightPerson: 'HeaderPerson2.png',
};

const NavBar = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { data: session } = useSession();
    const dispatch = useDispatch();
    const router = useRouter();
    // Validate image paths
    const validatedImages = Object.fromEntries(
        Object.entries(imageMap).map(([key, value]) => [key, sanitizeFilePath(value) ? value : 'default.png'])
    );

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen((prev) => !prev);
    };

    const handleLogout = async () => {
        dispatch(clearSelectedTab());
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

    const getLastLogin = () => {
        const lastLogin = localStorage.getItem('last-login-date');
        return lastLogin || '';
    };

    const handleViewProfile = () => {
        console.log('view profile');
        router.push('/staff/profile');
    };

    return (
        <nav className="sticky top-0 z-40 grid grid-cols-4 items-center p-4 shadow-md  h-[100px] bg-white">
            <div></div>
            <div className="flex items-center space-x-3">
                <Image
                    src={`/api/image?name=${validatedImages.HeaderLeftPerson}`}
                    alt="Chief Minister"
                    width={50}
                    height={50}
                    priority
                    className="object-contain"
                />
                <div className="flex flex-col justify-center">
                    <span className="text-[10px] font-bold leading-tight">Sri Nara Chandrababu Naidu</span>
                    <span className="text-[10px] leading-tight">
                        Hon’ble Chief Minister of
                        <br />
                        Andhra Pradesh
                    </span>
                </div>
            </div>

            <div className="flex items-center justify-start space-x-3 mr-12">
                <Image
                    src={`/api/image?name=${validatedImages.appHeadingLogo}`}
                    alt="AP Logo"
                    width={380}
                    height={90}
                    sizes="(max-width: 768px) 80vw, 300px"
                    className="w-auto h-auto max-h-[70px] object-contain"
                    priority
                />
            </div>

            <div className="flex items-center space-x-3 justify-end">
                <div className="flex flex-col justify-center text-right">
                    <span className="text-[10px] font-bold leading-tight">Sri Kinjarapu Atchannaidu</span>
                    <span className="text-[10px] leading-tight">
                        Hon’ble Minister for Agriculture
                        <br />
                        Co-Operation, Marketing Animal
                        <br />
                        Husbandry, Dairy Development & Fisheries
                    </span>
                </div>
                <Image
                    src={`/api/image?name=${validatedImages.HeaderRightPerson}`}
                    alt="Minister"
                    width={50}
                    height={50}
                    priority
                    className="object-contain"
                />
            </div>

            {/* Right Section: Notifications and User Popover */}
            {/* <div className="justify-end flex items-center space-x-4">
                <button className="relative flex items-center">
                    <IoNotificationsOutline size={28} className="text-gray-600 hover:text-gray-900 cursor-pointer" />
                </button>

                <Popover>
                    <PopoverTrigger>
                        <div className="flex items-center space-x-2 cursor-pointer p-2 border border-gray-200 rounded-md">
                            <FaUserCircle size={28} className="text-gray-700" />
                            <div className="hidden sm:flex sm:flex-col sm:items-start">
                                <span className="text-sm font-bold">{session?.user?.name || 'User'}</span>
                                <div className="text-xs font-semibold">{session?.user?.designation}</div>
                            </div>
                        </div>
                    </PopoverTrigger>

                    <PopoverContent className="w-48 bg-white shadow-lg rounded-lg">
                        <div className="flex flex-col space-y-3">
                            <button onClick={handleViewProfile} className="text-left p-2 hover:bg-gray-100 rounded-md">
                                Profile
                            </button>
                            <button onClick={() => setIsModalOpen(true)} className="text-left p-2 hover:bg-gray-100 rounded-md">
                                Change Password
                            </button>
                            <button onClick={handleLogout} className="text-left p-2 hover:bg-gray-100 rounded-md">
                                Logout
                            </button>
                        </div>

                        <div className="text-gray-800">
                            <Text className="text-xs mt-2 text-[#C1C1C1]">Last Login:</Text>
                            <Text className="text-sm font-semibold">{getLastLogin()}</Text>
                        </div>
                    </PopoverContent>
                </Popover>
            </div> */}

            {/* <ChangePasswordModal open={isModalOpen} onClose={() => setIsModalOpen(false)} /> */}
        </nav>

    //   <ChangePasswordModal open={isModalOpen} onClose={() => setIsModalOpen(false)} />
    // </>
    );
};

export default NavBar;
