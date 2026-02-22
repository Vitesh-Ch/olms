"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Home, User, LogOut } from "lucide-react"
import { Breadcrumbs } from "@/app/(client)/(govt-users)/mis-reports/components/navigation/breadcrumbs"

interface HeaderProps {
  title?: string
  showBackButton?: boolean
  showHomeButton?: boolean
  showBreadcrumbs?: boolean
}

export function Header({ title, showBackButton = false, showHomeButton = true, showBreadcrumbs = true }: HeaderProps) {
  const router = useRouter()
  const portalUrl =
    (typeof window !== "undefined" && (window as any).__NEXT_PUBLIC_PORTAL_URL) ||
    process.env.NEXT_PUBLIC_PORTAL_URL ||
    "/"

  return (
    <header>
      <div className="mt-[6rem]">
        <div className="flex justify-between items-center py-4 gap-3">
          <div className="flex flex-row items-start gap-3">
           <div className="flex flex-col">
             {showBackButton && (
              <Button variant="outline" size="sm" onClick={() => router.back()} className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </Button>
            )}
           </div>
            <div>
              <h1 className="text-xl md:text-2xl font-semibold text-gray-900">{title}</h1>
             </div>
          </div>
        </div>

        {showBreadcrumbs && (
          <div className="pb-3">
            <Breadcrumbs />
          </div>
        )}
      </div>
    </header>
  )
}

// Expose NEXT_PUBLIC_PORTAL_URL for client-side fallback in some runtimes
if (typeof window !== "undefined") {
  ; (window as any).__NEXT_PUBLIC_PORTAL_URL = process.env.NEXT_PUBLIC_PORTAL_URL
}
