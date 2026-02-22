'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { LayoutDashboard, FileText, Bell, Package } from 'lucide-react'

const menuItems = [
  {
    title: 'Dashboard',
    href: '/admin/dashboard',
    icon: LayoutDashboard
  },
  {
    title: 'Reports Generator',
    href: '/admin/dashboard/reports',
    icon: FileText
  },
  {
    title: 'Notification Generator',
    href: '/admin/dashboard/notifications',
    icon: Bell
  },
  {
    title: 'Inventory Management',
    href: '/admin/dashboard/inventory',
    icon: Package
  }
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="w-64 bg-white shadow-lg">
      <div className="p-6">
        <h1 className="text-xl font-bold text-gray-800">OLMS Admin</h1>
      </div>
      
      <nav className="mt-6">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center px-6 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors",
                isActive && "bg-blue-50 text-blue-600 border-r-2 border-blue-600"
              )}
            >
              <Icon className="w-5 h-5 mr-3" />
              {item.title}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
