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
import { ListFilter } from "lucide-react"

interface ManageRowsModalProps {
    options: string[]
    selectedOptions: string[]
    onSave: (categories: string[]) => void
}

export function ManageRowsModal({
    options,
    selectedOptions,
    onSave,
}: ManageRowsModalProps) {
    const [open, setOpen] = useState(false)
    const [localSelectedOptions, setLocalSelectedOptions] = useState<string[]>(selectedOptions)

    // Sync local state when modal opens
    useEffect(() => {
        if (open) {
            setLocalSelectedOptions(selectedOptions)
        }
    }, [open, selectedOptions])

    const handleToggle = (option: string) => {
        setLocalSelectedOptions(prev =>
            prev.includes(option) ? prev.filter(c => c !== option) : [...prev, option]
        );
    };

    const handleDone = () => {
        onSave(localSelectedOptions);
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2">
                    <ListFilter className="h-4 w-4" />
                    Manage Rows
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Manage Rows</DialogTitle>
                    <DialogDescription>
                        Select the rows you want to display.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
                    <div className="grid grid-cols-1 gap-4">
                        {options.map((option) => (
                            <div key={option} className="flex items-center space-x-2 ml-4">
                                <Checkbox
                                    id={`row-${option}`}
                                    checked={localSelectedOptions.includes(option)}
                                    onCheckedChange={() => handleToggle(option)}
                                />
                                <Label
                                    htmlFor={`row-${option}`}
                                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                >
                                    {option}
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
