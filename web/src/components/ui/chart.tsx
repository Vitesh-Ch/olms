"use client"

import type * as React from "react"
import { cn } from "@/lib/utils"
import { Tooltip as RechartsTooltip, Legend as RechartsLegend, ResponsiveContainer } from "recharts"
import type { TooltipProps } from 'recharts';

export function ChartContainer({ className, children }: React.PropsWithChildren<{ className?: string }>) {
  return (
    <div className={cn("h-[280px] w-full", className)}>
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </div>
  )
}

export function ChartTooltipContent({
  label,
  payload,
}: {
  active?: boolean;
  label?: React.ReactNode;
  payload?: { name: string; value: number; color: string }[];
}) {
  if (!payload || payload.length === 0) return null;
  const items = payload as any;
  return (
    <div className="rounded-md border bg-white p-2 text-sm shadow-sm">
      {/* {label ? <div className="mb-1 font-medium text-gray-700">{label}</div> : null} */}
      <ul className="space-y-1">
        {items.map((p: any, i: number) => (
          <li key={i} className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded" style={{ backgroundColor: p.color }} />
              <span className="text-gray-600">{p.name}</span>
            </div>
            <span className="font-semibold tabular-nums">{p.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ChartTooltip({
  formatter,
}: {
  formatter?: (value: any, name: any, entry: any, index: number) => any;
}) {
  return (
    <RechartsTooltip
      isAnimationActive={false}
      cursor={{ fill: 'rgba(2,6,23,0.04)' }}
      content={({ label, payload }: TooltipProps<any, any>) => {
        if (!payload || payload.length === 0) return null;
        return (
          <ChartTooltipContent
            label={label}
            payload={payload.map((p) => ({
              name: p.name,
              value: formatter ? formatter(p.value, p.name, p, 0) : p.value,
              color: p.color || p.fill,
            }))}
          />
        );
      }}
    />
  );
}

export function ChartLegend() {
  return (
    <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs text-gray-600">
      <RechartsLegend
        verticalAlign="top"
        align="left"
        content={(props: any) => {
          const items = props?.payload ?? []
          return (
            <ul className="flex flex-wrap gap-4">
              {items.map((it: any, idx: number) => (
                <li key={idx} className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded" style={{ backgroundColor: it.color }} />
                  {it.value}
                </li>
              ))}
            </ul>
          )
        }}
      />
    </div>
  )
}
