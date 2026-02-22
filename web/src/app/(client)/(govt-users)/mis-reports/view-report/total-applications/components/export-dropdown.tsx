"use client"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ChevronDown, ChevronLeft, FileSpreadsheet, FileText } from 'lucide-react';
import { useState } from "react";

interface ExportDropdownProps {
    handleExport: (scope: 'all' | 'page', format: 'excel' | 'pdf') => void;
    isIncludePage: boolean;
    disabled?: boolean;
}

export function ExportDropdown({ handleExport, isIncludePage = false, disabled = false }: ExportDropdownProps) {
    const [view, setView] = useState<'main' | 'all' | 'page'>('main');
    const [open, setOpen] = useState(false);

    const handleOpenChange = (isOpen: boolean) => {
        setOpen(isOpen);
        if (!isOpen) {
            // Reset view when closed
            setTimeout(() => setView('main'), 300);
        }
    }

    const renderMainView = () => (
        <div className="flex flex-col">
            <Button
                variant="ghost"
                className="justify-start rounded-none font-normal"
                onClick={() => setView('all')}
            >
                {isIncludePage === true ? 'Export All' : 'Export'} <ChevronDown className="ml-auto h-4 w-4 -rotate-90" />
            </Button>
            {isIncludePage === true && (
                <Button
                    variant="ghost"
                    className="justify-start rounded-none font-normal"
                    onClick={() => setView('page')}
                >
                    Export Page <ChevronDown className="ml-auto h-4 w-4 -rotate-90" />
                </Button>
            )}
        </div>
    );

    const renderSubView = (scope: 'all' | 'page') => (
        <div className="flex flex-col">
            <div className="flex items-center border-b px-2 py-1 mb-1">
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 mr-1"
                    onClick={() => setView('main')}
                >
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-xs font-semibold text-muted-foreground capitalize">
                    {scope === 'all' ? 'Export All' : 'Export Page'}
                </span>
            </div>
            <Button
                variant="ghost"
                className="justify-start rounded-none font-normal"
                onClick={() => {
                    handleExport(scope, 'excel');
                    setOpen(false);
                }}
            >
                <FileSpreadsheet className="mr-2 h-4 w-4" /> Excel
            </Button>
            <Button
                variant="ghost"
                className="justify-start rounded-none font-normal"
                onClick={() => {
                    handleExport(scope, 'pdf');
                    setOpen(false);
                }}
            >
                <FileText className="mr-2 h-4 w-4" /> PDF
            </Button>
        </div>
    );

    return (
        <Popover open={open} onOpenChange={handleOpenChange}>
            <PopoverTrigger asChild>
                <Button 
                    disabled={disabled}
                    className="bg-[#008F83] hover:bg-[#007770] text-white w-[140px] h-10 justify-between disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Export <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48 p-0" align="end">
                {view === 'main' && renderMainView()}
                {view === 'all' && renderSubView('all')}
                {view === 'page' && renderSubView('page')}
            </PopoverContent>
        </Popover>
    )
}
