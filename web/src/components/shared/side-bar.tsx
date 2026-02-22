'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuItem,
    SidebarProvider,
    SidebarInset,
    SidebarMenuButton,
} from '@/components/ui/sidebar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useSession, signOut } from 'next-auth/react';
import { useDispatch } from 'react-redux';
import { clearSelectedTab } from '@/redux/slices/stepSlice';
import { logout } from '@/actions/logout/logout';
import { IoNotificationsOutline } from 'react-icons/io5';
import { FaUserCircle } from 'react-icons/fa';
import { Text } from '@/components/ui/typography';
import { useRouter } from 'next/navigation';
import ChangePasswordModal from '@/components/changePasswordModal';
import { FaUsers, FaChartBar, FaBell, FaWarehouse } from 'react-icons/fa';
import { FaAngleDown } from 'react-icons/fa6';

type MenuItem = {
    href?: string;
    icon?: React.ReactNode;
    label: string;
    subItems?: MenuItem[];
};

export default function SideBar({
    children,
    menuItems,
    hideNav,
}: {
    children: React.ReactNode;
    menuItems: MenuItem[];
    hideNav?: boolean;
}) {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [expandedMenu, setExpandedMenu] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { data: session } = useSession();
    const dispatch = useDispatch();
    const router = useRouter();

    const getPathWithoutQuery = (href: string) => {
        return href.split('?')[0];
    };

    useEffect(() => {
        const activeParent = menuItems.find((item: MenuItem) =>
            item.subItems?.some(
                (subItem: MenuItem) =>
                    subItem.href &&
                    `${pathname}${searchParams.toString() ? '?' + searchParams.toString() : ''}` === subItem.href
            )
        );
        setExpandedMenu(activeParent ? activeParent.label : null);
    }, [pathname, searchParams, menuItems]);

    const toggleMenu = (label: string) => {
        setExpandedMenu(expandedMenu === label ? null : label);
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

    const defaultMenuItems: MenuItem[] = [
        { href: '/dashboard', icon: <FaChartBar />, label: 'Dashboard' },
        { href: '/employee', icon: <FaUsers />, label: 'Employee module' },
        { href: '/reports', icon: <FaChartBar />, label: 'Reports generator' },
        { href: '/notifications', icon: <FaBell />, label: 'Notification generator' },
        { href: '/inventory', icon: <FaWarehouse />, label: 'Inventory Management' },
    ];

    return (
        <SidebarProvider>
            <div className="flex w-full">
                {!hideNav && (
                    <Sidebar className="w-52 z-50">
                        <div className="flex flex-col items-center p-4">
                            <img src="/assets/AGileLogo.png" alt="AGile Logo" className="h-12 w-auto" />
                        </div>
                        <div className="flex items-center px-4 py-2">
                            <Popover>
                           <PopoverTrigger>
                                <div className="flex items-center justify-between space-x-2 w-full cursor-pointer">
                                    <FaUserCircle size={24} className="text-gray-700" />
                                    <span className="text-sm font-semibold text-center flex-1 mx-auto">
                                        {session?.user?.name || 'Admin'}
                                    </span>
                                    <FaAngleDown className="text-xs text-gray-500" />
                                </div>
                            </PopoverTrigger>
                                <PopoverContent className="w-48 bg-white shadow-lg rounded-md mt-2">
                                    <div className="flex flex-col space-y-2 p-2 text-[14px]">
                                        <span className="text-xs font-semibold">{session?.user?.username}</span>
                                        <button onClick={handleViewProfile} className="text-left py-1 hover:bg-gray-100 rounded">
                                            Profile
                                        </button>
                                        <button
                                            onClick={() => setIsModalOpen(true)}
                                            className="text-left py-1 hover:bg-gray-100 rounded"
                                        >
                                            Change Password
                                        </button>
                                        <button onClick={handleLogout} className="text-left py-1 hover:bg-gray-100 rounded">
                                            Logout
                                        </button>
                                    </div>
                                    <div className="text-gray-600 text-[12px] p-2">
                                        <span>Last Login: {getLastLogin()}</span>
                                    </div>
                                </PopoverContent>
                            </Popover>
                        </div>
                        <SidebarContent>
                            <SidebarGroup>
                                <SidebarGroupContent>
                                    <SidebarMenu className="m-4 gap-2">
                                        {menuItems.map((item: MenuItem) => {
                                            const pathWithoutQuery = item.href ? getPathWithoutQuery(item.href) : '';
                                            const isAnySubItemActive =
                                                item.subItems &&
                                                item.subItems.some(
                                                    (subItem: MenuItem) =>
                                                        subItem.href &&
                                                        `${pathname}${searchParams.toString() ? '?' + searchParams.toString() : ''}` ===
                                                            subItem.href
                                                );
                                            const isActive =
                                                (pathname === pathWithoutQuery && !isAnySubItemActive) ||
                                                (item.label === 'Employee' && pathname.startsWith('/admin/employee')) ||
                                                (item.label === 'Legacy data' && pathname.startsWith('/legacy-data')) ||
                                                (item.label === 'Flow Config' && pathname.startsWith('/admin/flowConfig'));

                                            return (
                                                <SidebarMenuItem key={item.label}>
                                                    <SidebarMenuButton
                                                        asChild
                                                        className={isActive ? 'bg-[#008F83] text-white' : 'bg-[#F7F7F7]'}
                                                        onClick={() => item.subItems && toggleMenu(item.label)}
                                                    >
                                                        {item.href ? (
                                                            <Link
                                                                href={item.href}
                                                                className={`flex items-center gap-2 rounded-md px-3 py-2 transition-colors ${
                                                                    isActive
                                                                        ? 'bg-[#008F83] text-[#FFFFFF]'
                                                                        : 'text-gray-400 hover:bg-[#008F83] hover:text-white'
                                                                }`}
                                                            >
                                                                {item.icon}
                                                                <span>{item.label}</span>
                                                            </Link>
                                                        ) : (
                                                            <div
                                                                className={`flex items-center gap-2 rounded-md px-3 py-2 transition-colors cursor-pointer ${
                                                                    isActive
                                                                        ? 'bg-[#008F83] text-[#FFFFFF]'
                                                                        : 'text-gray-400 hover:bg-[#008F83] hover:text-white'
                                                                }`}
                                                            >
                                                                {item.icon}
                                                                <span>{item.label}</span>
                                                            </div>
                                                        )}
                                                    </SidebarMenuButton>
                                                    {item.subItems && expandedMenu === item.label && (
                                                        <ul className="ml-6 mt-1">
                                                            {item.subItems.map((subItem: MenuItem) => {
                                                                const isSubActive =
                                                                    subItem.href &&
                                                                    `${pathname}${searchParams.toString() ? '?' + searchParams.toString() : ''}` ===
                                                                        subItem.href;

                                                                return (
                                                                    <li
                                                                        key={subItem.label}
                                                                        data-sidebar="submenu-item"
                                                                        className="group/submenu-item relative"
                                                                    >
                                                                        <SidebarMenuButton
                                                                            asChild
                                                                            className={
                                                                                isSubActive
                                                                                    ? 'bg-[#008F83] text-white'
                                                                                    : 'bg-[#F7F7F7]'
                                                                            }
                                                                        >
                                                                            {subItem.href ? (
                                                                                <Link
                                                                                    href={subItem.href}
                                                                                    className={`flex items-center gap-2 rounded-md px-3 py-1 text-sm transition-colors ${
                                                                                        isSubActive
                                                                                            ? 'bg-[#008F83] text-[#FFFFFF]'
                                                                                            : 'text-gray-400 hover:bg-[#008F83] hover:text-white'
                                                                                    }`}
                                                                                >
                                                                                    <span>{subItem.label}</span>
                                                                                </Link>
                                                                            ) : (
                                                                                <div className="flex items-center gap-2 px-3 py-1 text-sm text-gray-400 cursor-pointer">
                                                                                    <span>{subItem.label}</span>
                                                                                </div>
                                                                            )}
                                                                        </SidebarMenuButton>
                                                                    </li>
                                                                );
                                                            })}
                                                        </ul>
                                                    )}
                                                </SidebarMenuItem>
                                            );
                                        })}
                                    </SidebarMenu>
                                </SidebarGroupContent>
                            </SidebarGroup>
                        </SidebarContent>
                    </Sidebar>
                )}
                <SidebarInset className="w-full max-w-[100%] overflow-hidden z-10">
                    <main className="flex-1 max-w-[100%] overflow-hidden p-6">{children}</main>
                </SidebarInset>
            </div>
            <ChangePasswordModal open={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </SidebarProvider>
    );
}
