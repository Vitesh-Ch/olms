"use client"

import { DigitalStockDashboard } from "@/components/digital-stock-dashboard"
import { useSession } from "next-auth/react"

export default function DigitalStockPage() {
    const { data: session } = useSession()

    return (
        <div className="container mx-auto py-6">
            <DigitalStockDashboard session={session} />
        </div>
    )
}
