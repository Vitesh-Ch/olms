"use client"

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { useState, useEffect } from "react"
import { Settings2 } from "lucide-react"

interface Column {
    key: string
    label: string
}

interface ManageColumnsModalProps {
    columns: Column[]
    selectedColumns: string[]
    onSave: (columns: string[]) => void
}

export function ManageColumnsModal({
    columns,
    selectedColumns,
    onSave,
}: ManageColumnsModalProps) {
    const [open, setOpen] = useState(false)
    const [localSelectedColumns, setLocalSelectedColumns] = useState<string[]>(selectedColumns)

    // Sync local state when modal opens
    useEffect(() => {
        if (open) {
            setLocalSelectedColumns(selectedColumns)
        }
    }, [open, selectedColumns])

    const handleToggle = (key: string) => {
        setLocalSelectedColumns(prev =>
            prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
        );
    };

    const handleDone = () => {
        onSave(localSelectedColumns);
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2 bg-[#008F83] hover:bg-[#007770] text-white">
                    <Settings2 className="h-4 w-4" />
                    Manage Columns
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Manage Columns</DialogTitle>
                    <DialogDescription>
                        Select the columns you want to display in the table.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-1 gap-4">
                        {columns.filter(c => c.key !== 'category').map((column) => (
                            <div key={column.key} className="flex items-center space-x-2 ml-4">
                                <Checkbox
                                    id={`col-${column.key}`}
                                    checked={localSelectedColumns.includes(column.key)}
                                    onCheckedChange={() => handleToggle(column.key)}
                                />
                                <Label
                                    htmlFor={`col-${column.key}`}
                                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                >
                                    {column.label}
                                </Label>
                            </div>
                        ))}
                    </div>
                </div>
                <DialogFooter>
                    <Button onClick={handleDone}>Done</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
