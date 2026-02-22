"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function TopFirmsCard({
  title,
  district,
  rows,
}: {
  title: string
  district: string
  rows: { subdivision: string; mandal: string; crop: string; variety: string; quantity: string }[]
}) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2 flex-row items-center justify-between">
        <CardTitle className="text-base">{title}</CardTitle>
        <div className="text-xs text-gray-500">
          District: <span className="font-medium">{district}</span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-gray-600">
                <th className="py-2 px-3">Sub division</th>
                <th className="py-2 px-3">Mandal</th>
                <th className="py-2 px-3">Crop</th>
                <th className="py-2 px-3">Variety</th>
                <th className="py-2 px-3">Total quantity</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((r, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="py-2 px-3">{r.subdivision}</td>
                  <td className="py-2 px-3">{r.mandal}</td>
                  <td className="py-2 px-3">{r.crop}</td>
                  <td className="py-2 px-3">{r.variety}</td>
                  <td className="py-2 px-3 tabular-nums">{r.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button className="mt-3 text-emerald-700 text-sm">Explore more</button>
      </CardContent>
    </Card>
  )
}
