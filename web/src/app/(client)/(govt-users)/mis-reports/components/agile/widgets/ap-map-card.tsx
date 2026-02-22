"use client"

import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function APMapCard({ title, count }: { title: string; count: number }) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative mx-auto h-56 w-full max-w-[520px]">
          <Image
            src="/placeholder.svg?height=224&width=520"
            alt="Andhra Pradesh map illustrative"
            fill
            className="object-contain"
            priority
          />
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded bg-emerald-600 px-2 py-1 text-xs text-white shadow">
            License holders <span className="font-semibold">{count}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
