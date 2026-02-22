
'use client';

import '@/app/globals.css';
import AuthSessionProvider from '@/components/auth/auth-provider';
import StaffAdminNavBar from '@/components/shared/staff-admin-nav-bar';
import SideBar from '@/components/shared/side-bar';
import { TbReport } from 'react-icons/tb';
import { Home, Settings, FolderKanban, Plus, Edit } from 'lucide-react';
import { Privilege, Role } from '@/sharedinterfaces/auth/role.interface';
import { useSession } from 'next-auth/react';
import { useInactivityLogout } from '@/components/auth/useInactivityLogout';
import { Department } from '@/sharedutilities/enum/department';
import { BsPeopleFill } from 'react-icons/bs';
import { FaRegFileAlt, FaWarehouse } from 'react-icons/fa';
import { TbLicense } from 'react-icons/tb';
import { usePathname } from 'next/navigation';

type MenuItem = {
  href?: string;
  icon?: React.ReactNode;
  label: string;
  subItems?: MenuItem[];
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const privileges = session?.user.privileges ?? [];
  const pathname = usePathname();
  const hideNav = pathname.includes('/esign-redirect');
  const raw = session?.user?.designation as string | string[] | undefined;

  let userDesignations: string[] = [];

  if (Array.isArray(raw)) {
    userDesignations = raw;
  } else if (typeof raw === 'string' && raw.trim() !== '') {
    try {
      // Most common case: stored as JSON string in JWT
      const parsed = JSON.parse(raw);
      userDesignations = Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      userDesignations = raw.split(',').map(s => s.trim()).filter(Boolean);
    }
  }
  const isJDAPesticides =
    Array.isArray(userDesignations) &&
    userDesignations.length === 1 &&
    userDesignations[0] === 'Joint Director of Agriculture (Pesticides)';


  const hasInspectionEnabled = ['MAO', 'ADA', 'DAO'].some(prefix =>
    userDesignations.some(d => typeof d === 'string' && d.startsWith(prefix))
  );

  const fertilizerSubmenu: MenuItem[] = [
    {
      href: '/admin/dashboard/fertilizers/form-o',
      icon: <Plus />,
      label: 'Add Form O',
    },
    {
      href: '/admin/dashboard/fertilizers/form-A2',
      icon: <Plus />,
      label: 'Form A2 (Other States)',
    },
    {
      icon: <Settings />,
      href: '/admin/dashboard/master-data',
      label: 'Master Data',
    },
  ];

  const baseMenuItems: MenuItem[] = [
    {
      href: `/admin/dashboard`,
      icon: <Home />,
      label: 'Dashboard',
    },
    {
      href: `/digital-stock`,
      icon: <FaWarehouse />,
      label: 'Digital Stock',
    },
    {
      href: `/legacy-data`,
      icon: <FaRegFileAlt />,
      label: 'Legacy data',
    },
    {
      href: `/mis-reports`,
      icon: <FolderKanban />,
      label: 'MIS Reports',
    },
  ];

  const canViewMisReports = userDesignations.some(d => {
    const exactMatches = [
      // Fertilizers
      'Agricultural Officer (Fertilizers)',
      'Assistant Director of Agriculture (Fertilizers)',
      'Deputy Director of Agriculture (Fertilizers)',
      'Joint Director of Agriculture (Fertilizers)',
      'Addl. Director of Agriculture (Fertilizers)',
      // Seeds
      'Agricultural Officer(SRC)-I',
      'Agricultural Officer(SRC)-II',
      'Assistant Director of Agriculture (SRC)',
      'Deputy Director of Agriculture (Seeds)',
      'Senior Office Assistant',
      'Superintendent',
      'Joint Director of Agriculture (Seeds)',
      'Addl. Director of Agriculture',
      // Pesticides
      'Agricultural Officer (Pesticides)',
      'Assistant Director of Agriculture (Pesticides)',
      'Deputy Director of Agriculture (Pesticides)',
      'Joint Director of Agriculture (Pesticides)',
      'Addl. Director of Agriculture (Pesticides)',
      'DDA',
      'Deputy Director of Agriculture',
      // C&DA
      'C & DA',
      // Full Names
      'Mandal Agricultural Officer',
      'Assistant Director of Agriculture (Regular)',
      'District Agricultural Officer'
    ];

    if (exactMatches.includes(d)) return true;

    // Prefix matches for Jurisdiction roles
    return ['MAO', 'DAO', 'ADA(R)', 'ADA (R)'].some(prefix => d.startsWith(prefix));
  });

  const staffMenuItems: MenuItem[] = [
    {
      href: '/staff/dashboard',
      icon: <Home />,
      label: 'Dashboard',
    },
    {
      href: `/digital-stock`,
      icon: <FaWarehouse />,
      label: 'Digital Stock',
    },
    ...(isJDAPesticides
      ? [
        {
          href: `/mis-reports/pesticides/application-reports-status`,
          icon: <TbReport />,
          label: 'Application Reports',
        },
      ]
      : []),
    {
      icon: <TbLicense />,
      label: 'License',
      subItems: [
        {
          href: '/staff/license/seeds',
          label: 'Seeds',
        },
        {
          href: '/staff/license/fertilizers',
          label: 'Fertilizers',
        },
        {
          href: '/staff/license/pesticides',
          label: 'Pesticides',
        },
      ],
    },
    {
      href: `/legacy-data`,
      icon: <FaRegFileAlt />,
      label: 'Legacy data',
    },
    ...(canViewMisReports
      ? [
        {
          href: `/mis-reports`,
          icon: <FolderKanban />,
          label: 'MIS Reports',
        },
      ]
      : []),
  ];

  const finalStaffMenuItems: MenuItem[] = hasInspectionEnabled
    ? [
      ...staffMenuItems,
      {
        icon: <TbReport />,
        label: 'Inspection Reports',
        subItems: [
          {
            href: '/inspection-reports',
            label: 'Normal',
          },
          {
            href: '/seasonal-inspections',
            label: 'Seasonal',
          },
        ],
      },
    ]
    : staffMenuItems;

  let adminMenuItems: MenuItem[] = [...baseMenuItems];

  if (privileges.includes(Privilege.FERTILIZERS_LEGACY)) {
    adminMenuItems = [
      ...adminMenuItems,
      {
        icon: <Plus />,
        label: 'Fertilizers',
        subItems: fertilizerSubmenu,
      },
    ];
  }
  if (privileges.includes(Privilege.SEEDS_LEGACY)) {
    adminMenuItems = [
      ...adminMenuItems,
      {
        href: `/admin/dealer-edit`,
        icon: <Edit />,
        label: 'Dealers',
      },
    ];
  }

  if (privileges.includes(Privilege.SUPER)) {
    adminMenuItems = [
      ...adminMenuItems,
      {
        href: `/admin/employee`,
        icon: <BsPeopleFill />,
        label: 'Employee',
      },
      {
        icon: <Settings />,
        label: 'Flow Config',
        subItems: [
          {
            href: `/admin/flowConfig?department=${Department.SEEDS}`,
            label: 'Seeds',
          },
          {
            href: `/admin/flowConfig?department=${Department.FERTILIZERS}`,
            label: 'Fertilizers',
          },
          {
            href: `/admin/flowConfig?department=${Department.PESTICIDES}`,
            label: 'Pesticides',
          },
        ],
      },
    ];
  }

  useInactivityLogout(session);

  return (
    <div className="relative min-h-screen w-full bg-[#F7F7F7]">
      <AuthSessionProvider>
        <div className="fixed top-0 left-0 right-0 z-50">{!hideNav && <StaffAdminNavBar />}</div>
        <SideBar menuItems={session?.user.role === Role.STAFF ? finalStaffMenuItems : adminMenuItems} hideNav={hideNav}>
          {children}
        </SideBar>
      </AuthSessionProvider>
    </div>
  );
}
