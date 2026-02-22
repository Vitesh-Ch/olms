import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import React from "react";
import { redirect } from "next/navigation";

export const FormButtons = ({
    selectedAmendment,
    onBack,
    isNextDisabled = false
}: {
    selectedAmendment: string | null;
    onBack?: () => void;
    isNextDisabled?: boolean;
}) => (
    <div className="flex justify-between mb-52 items-center w-full">
        <Button
            type="button"
            onClick={onBack ?? (() => {
                redirect('/applicant/my-licence')
            })}
            className="w-48 h-14 bg-olms-linear-gradient mt-7 text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
            style={{
                background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
            }}
        >
            <span className="flex-grow text-center">Back</span>
        </Button>

        {selectedAmendment && (
            <Button
                type="submit"
                disabled={isNextDisabled}
                className="w-48 h-14 bg-olms-linear-gradient text-white text-xl mt-7 py-4 px-4 rounded-md hover:opacity-90 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                    background: isNextDisabled
                        ? '#ccc'
                        : 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                }}
            >
                <span className="flex-grow text-center">Next</span>
                <ChevronRight style={{ width: '30px', height: '30px' }} />
            </Button>
        )}
    </div>
);