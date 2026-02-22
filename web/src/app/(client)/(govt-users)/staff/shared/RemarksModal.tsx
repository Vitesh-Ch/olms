'use client';

import React, { useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { FieldValues, FormProvider, useForm } from 'react-hook-form';
import { OlmsFormTextarea } from '@/components/olms-textarea-field';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Messages } from '@/sharedutilities/messages';
import { Department } from '@/sharedutilities/enum/department';
import { RootState } from '@/redux/store';
import { saveDraftRemarks } from '@/redux/slices/stepSlice';
import { useDispatch, useSelector } from 'react-redux';
import { encodeRemarks } from '@/utils/remarksEncoder';

interface CustomDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (remarks: string) => void;
    department?: Department;
    isFertilizerInspection?: boolean;
    modalKey: string;
}

const RemarksModal: React.FC<CustomDialogProps> = ({
    isOpen,
    onClose,
    onSubmit,
    department,
    isFertilizerInspection,
    modalKey,
}) => {
    const dispatch = useDispatch();
    const [loading, setLoading] = React.useState(false);
    const [isSaving, setIsSaving] = React.useState(false);
    const savedDraft = useSelector((state: RootState) => state.step.draftRemarks[modalKey] || '');
    const showSaveButton = department !== Department.FERTILIZERS;

    const remarksSchema = z.object({
        remarks: z
            .string({
                required_error: `${'Remarks'}${Messages.ErrorMessages.name.required}`,
            })
            .trim()
            .min(1, {
                message: `${'Remarks'} is required`,
            }),
    });
    const form = useForm({
        resolver: zodResolver(remarksSchema),
        mode: 'all',
        defaultValues: {
            remarks: savedDraft,
        },
    });

    const { handleSubmit, control, watch, reset } = form;
    const currentRemarks = watch('remarks');

    useEffect(() => {
        if (isOpen && currentRemarks && currentRemarks !== savedDraft && showSaveButton) {
            const timeout = setTimeout(() => {
                dispatch(saveDraftRemarks({ key: modalKey, remarks: currentRemarks }));
            }, 500);
            return () => clearTimeout(timeout);
        }
    }, [currentRemarks, isOpen, modalKey, dispatch, savedDraft]);

    useEffect(() => {
        if (isOpen) {
            form.reset({
                remarks: savedDraft,
            });
        }
    }, [isOpen, savedDraft, reset]);

    const handleSaveDraft = () => {
        if (currentRemarks?.trim()) {
            dispatch(saveDraftRemarks({ key: modalKey, remarks: currentRemarks }));
            setIsSaving(true);
            setTimeout(() => setIsSaving(false), 1000);
        }
    };

    const onSave = async (data: FieldValues) => {
        const remarks = data.remarks as string;
        const encodedRemarks = encodeRemarks(remarks);
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            onClose();
            onSubmit(encodedRemarks);
        }, 1000);
    };

    const handleClose = () => {
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent>
                <FormProvider {...form}>
                    <form onSubmit={handleSubmit(onSave)} className="mt-6 mb-12">
                        <DialogHeader>
                            <DialogTitle className="h-[33px] my-4 text-center font-semibold text-[24px] leading-[20px] text-[#0B5F72] opacity-100">
                                Remarks
                            </DialogTitle>
                        </DialogHeader>

                        <div className="mb-6">
                            <OlmsFormTextarea
                                control={control}
                                name="remarks"
                                label="Remarks"
                                maxlength={department === Department.FERTILIZERS && isFertilizerInspection ? 120 : undefined}
                            />
                        </div>

                        <DialogFooter className={`flex ${showSaveButton ? 'justify-between' : 'justify-center'} items-center gap-4`}>
                            {showSaveButton && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleSaveDraft}
                                    disabled={!currentRemarks?.trim() || isSaving}
                                    className="text-white rounded-[5px] shadow-md hover:opacity-90"
                                    style={{
                                        background:
                                            'transparent linear-gradient(248deg, #4BBA5C 0%, #008F83 100%) 0% 0% no-repeat padding-box',
                                        opacity: 1,
                                    }}
                                >
                                    {isSaving ? 'Saved' : 'Save'}
                                </Button>
                            )}
                            <Button
                                type="submit"
                                className="w-[125px] h-[50px] text-white rounded-[5px] shadow-md hover:opacity-90"
                                style={{
                                    background:
                                        'transparent linear-gradient(248deg, #4BBA5C 0%, #008F83 100%) 0% 0% no-repeat padding-box',
                                    opacity: 1,
                                }}
                                loading={loading}
                            >
                                Submit
                            </Button>
                        </DialogFooter>
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    );
};

export default RemarksModal;
