"use client"

import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function APMapCard({
  title,
  count,
}: {
  title: string
  count: number
}) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative mx-auto h-48 w-full max-w-[420px]">
          <Image
            src="/placeholder.svg?height=192&width=420"
            alt="Andhra Pradesh district map stylized"
            fill
            className="object-contain"
            priority
          />
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded bg-emerald-600 px-2 py-1 text-xs text-white shadow">
            License holders {count}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
