"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export type Firm = {
  subdivision: string
  mandal: string
  crop: string
  variety: string
  quantity: string
}
export function TopFirmsTable({
  title,
  firms,
  district,
}: {
  title: string
  firms: Firm[]
  district: string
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
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500">
                <th className="py-2">Sub division</th>
                <th className="py-2">Mandal</th>
                <th className="py-2">Crop</th>
                <th className="py-2">Variety</th>
                <th className="py-2">Total quantity</th>
              </tr>
            </thead>
            <tbody>
              {firms.map((f, i) => (
                <tr key={i} className="border-t">
                  <td className="py-2">{f.subdivision}</td>
                  <td className="py-2">{f.mandal}</td>
                  <td className="py-2">{f.crop}</td>
                  <td className="py-2">{f.variety}</td>
                  <td className="py-2 tabular-nums">{f.quantity}</td>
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
