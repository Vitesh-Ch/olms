"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { getFertilizerReportBySlug } from "@/lib/fertilizers-reports"
import { seedsReportRegistry, type SeedsReportId } from "@/lib/seeds-reports"
import { getReportConfigBySlug as getPesticidesReportBySlug } from "@/lib/pesticides-reports"

type Crumb = { label: string; href?: string }

function stripModulePrefix(title: string) {
  // Convert "Module – Report Name" into "Report Name" for the last crumb label
  const parts = title.split("–")
  return parts.length > 1 ? parts.slice(1).join("–").trim() : title
}

function moduleAnchor(mod: string) {
  // Link back to the module tab on the dashboard
  return `/#${mod.toLowerCase()}`
}

function toTitle(segment: string) {
  return segment
    .split("-")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ")
}

function mapReportLabel(module: string, slug: string) {
  switch (module) {
    case "pesticides": {
      const cfg = getPesticidesReportBySlug(slug)
      if (cfg) return stripModulePrefix(cfg.title)
      return toTitle(slug)
    }
    case "fertilizers": {
      const cfg = getFertilizerReportBySlug(slug)
      if (cfg) {
        // fertilizer titles are already full; strip "Fertilizers – "
        return stripModulePrefix(cfg.title)
      }
      return toTitle(slug)
    }
    case "seeds": {
      const cfg = seedsReportRegistry[slug as SeedsReportId]
      if (cfg) return stripModulePrefix(cfg.title)
      return toTitle(slug)
    }
    default:
      return toTitle(slug)
  }
}

export function Breadcrumbs() {
  const pathname = usePathname() || "/"
  // Build crumbs based on pathname segments
  const segments = pathname.split("/").filter(Boolean)

  const crumbs: Crumb[] = [{ label: "Dashboard", href: "/" }]

  if (segments.length === 0) {
    // On home
  } else if (segments.length === 1) {
    const mod = segments[0]
    crumbs.push({ label: toTitle(mod) })
  } else if (segments.length >= 2) {
    const mod = segments[0]
    const slug = segments.slice(1).join("/")
    crumbs.push({ label: toTitle(mod), href: moduleAnchor(mod) })
    crumbs.push({ label: mapReportLabel(mod, slug) })
  }

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {crumbs.map((c, idx) => {
          const isLast = idx === crumbs.length - 1
          return (
            <span className="flex items-center" key={`${c.label}-${idx}`}>
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage>{c.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link href={c.href || "#"}>{c.label}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {!isLast ? <BreadcrumbSeparator /> : null}
            </span>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
