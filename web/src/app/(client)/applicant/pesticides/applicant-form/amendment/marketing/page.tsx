'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useApiErrorHandler } from '@/components/utils/error-handles';
import { useLoading } from '@/hooks/use-loading';
import { useSession } from 'next-auth/react';
import { Form } from '@/sharedinterfaces/license/myLicense.interface';
import { Department } from '@/sharedutilities/enum/department';
import { Level } from '@/sharedutilities/enum/level';
import { SubCategory } from '@/sharedutilities/enum/type';
import { PesticidesApplication } from '@/sharedinterfaces/seeds/seedsTypes';
import {
    findPesticideCoMarketingApplicationById,
    updatePesticideCoMarketingApplication,
} from '@/actions/pesticides/state/marketing/co-marketing/pesticideCoMarketingApplication';
import {
    findPesticideMarketingByOthersApplicationById,
    updatePesticideMarketingByOthersApplication,
} from '@/actions/pesticides/state/marketing/own-products-marketing-by-others/pesticideMarketingByOthersApplication';
import {
    findPesticideMarketingOwnProductsNonApApplicationById,
    updatePesticideMarketingOwnProductsNonApApplication,
} from '@/actions/pesticides/state/marketing/own-products-non-AP/nonApPesticidesMarketing';
import { MarketingAmendmentType } from '@/sharedinterfaces/pesticides/amendment/marketing/marketingAmendmentType';
import { PesticidesMarketingApplication } from '@/sharedinterfaces/seeds/seedsTypes';
import PesticidesMarketingAmendmentForm from './components/PesticidesMarketingAmendmentForm';
import {
    findPesticideMarketingOwnProductsApplicationById,
    updatePesticideMarketingOwnProductsApplication,
} from '@/actions/pesticides/state/marketing/own-products-AP/ApPesticideMarketingOwnProducts';
import { Category } from '@prisma/client';

export default function MarketingAmendmentForm() {
    const searchParams = useSearchParams();
    const formParam = searchParams.get('form');
    const applicationId = searchParams.get('applicationId');
    const [isPaymentSuccessful, setIsPaymentSuccessful] = useState(false);
    const [isPaymentInitiated, setIsPaymentInitiated] = useState(false);
    const form: Form = formParam ? JSON.parse(decodeURIComponent(formParam)) : {};
    const [amendmentApplication, setAmendmentApplication] = useState<PesticidesMarketingApplication>(
        {} as PesticidesMarketingApplication
    );
    const [isFromSelectedAmendment, setIsFromSelectedAmendment] = useState(false);

    const handleApiError = useApiErrorHandler();
    const { showLoading, hideLoading } = useLoading();
    const { data: session } = useSession();
    const accessToken = session?.accessToken ?? '';

    useEffect(() => {
        if (form.id && applicationId) {
            // Check if we have pre-selected amendment data from sessionStorage
            const isFromSelected = sessionStorage.getItem('isFromSelectedAmendment') === 'true';
            const storedAmendmentId = sessionStorage.getItem('selectedAmendmentId');

            if (isFromSelected && storedAmendmentId === applicationId) {
                try {
                    const storageKey = `selectedAmendment_${applicationId}`;
                    const selectedAmendmentData = sessionStorage.getItem(storageKey);

                    if (selectedAmendmentData) {
                        const selectedAmendment = JSON.parse(selectedAmendmentData);
                        console.log('Parsed selectedAmendment:', selectedAmendment);
                        console.log('selectedAmendment.amendmentData:', selectedAmendment.amendmentData);
                        console.log('selectedAmendment.amendmentData.firmType:', selectedAmendment.amendmentData?.firmType);
                        setAmendmentApplication(selectedAmendment as PesticidesMarketingApplication);
                        setIsFromSelectedAmendment(true);
                        console.log('Using pre-selected amendment data from sessionStorage:', selectedAmendment);

                        sessionStorage.removeItem('isFromSelectedAmendment');
                        sessionStorage.removeItem('selectedAmendmentId');
                        sessionStorage.removeItem(storageKey);
                    } else {
                        fetchApplicationData(form, accessToken);
                    }
                } catch (error) {
                    console.error('Error parsing selected amendment data from sessionStorage:', error);
                    fetchApplicationData(form, accessToken);
                }
            } else {
                fetchApplicationData(form, accessToken);
            }
        }

        // Cleanup function to remove any leftover sessionStorage data when component unmounts
        return () => {
            const isFromSelected = sessionStorage.getItem('isFromSelectedAmendment');
            if (isFromSelected === 'true') {
                const storedAmendmentId = sessionStorage.getItem('selectedAmendmentId');
                if (storedAmendmentId) {
                    const storageKey = `selectedAmendment_${storedAmendmentId}`;
                    sessionStorage.removeItem('isFromSelectedAmendment');
                    sessionStorage.removeItem('selectedAmendmentId');
                    sessionStorage.removeItem(storageKey);
                }
            }
        };
    }, [form.id, applicationId]);

    async function fetchApplicationData(form: Form, accessToken: string) {
        try {
            showLoading();
            let response: PesticidesMarketingApplication;
            if (
                form.department === Department.PESTICIDES &&
                form.level === Level.STATE &&
                form.category === Category.MARKETING &&
                applicationId
            ) {
                switch (form.subCategory) {
                    case SubCategory.OWN_PRODUCTS_WITH_IN_AP:
                        response = await findPesticideMarketingOwnProductsApplicationById(applicationId, accessToken);
                        break;
                    case SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS:
                        response = await findPesticideMarketingByOthersApplicationById(applicationId, accessToken);
                        break;
                    case SubCategory.OWN_PRODUCTS_AND_CO_MARKETING:
                        response = await findPesticideCoMarketingApplicationById(applicationId, accessToken);
                        break;
                    case SubCategory.OWN_PRODUCTS_OTHER_THAN_AP:
                        response = await findPesticideMarketingOwnProductsNonApApplicationById(applicationId, accessToken);
                        break;
                    default:
                        throw new Error('Unsupported marketing sub-category');
                }
                console.log('setAmendmentApplication', response);
                setAmendmentApplication(response);
                return response;
            }
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    }

    const handleNext = async (newData: Partial<MarketingAmendmentType>) => {
        try {
            let updatedApplication: PesticidesMarketingApplication = amendmentApplication;

            setAmendmentApplication((prev) => {
                if (!prev) return prev;

                updatedApplication = {
                    ...prev,
                    amendmentData: {
                        ...(prev.amendmentData ?? {}),
                        ...newData,
                    },
                } as PesticidesMarketingApplication;

                return updatedApplication;
            });

            showLoading();
            if (!applicationId || !updatedApplication) {
                return;
            }

            const cleanAmendmentApplication = JSON.parse(JSON.stringify(updatedApplication));

            let response: any;
            if (form.department === Department.PESTICIDES && form.category === Category.MARKETING) {
                switch (form.subCategory) {
                    case SubCategory.OWN_PRODUCTS_AND_CO_MARKETING:
                        response = await updatePesticideCoMarketingApplication(
                            applicationId,
                            cleanAmendmentApplication,
                            accessToken
                        );
                        setAmendmentApplication(response);
                        break;
                    case SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS:
                        response = await updatePesticideMarketingByOthersApplication(
                            applicationId,
                            cleanAmendmentApplication,
                            accessToken
                        );
                        setAmendmentApplication(response);
                        break;
                    case SubCategory.OWN_PRODUCTS_OTHER_THAN_AP:
                        response = await updatePesticideMarketingOwnProductsNonApApplication(
                            applicationId,
                            cleanAmendmentApplication,
                            accessToken
                        );
                        setAmendmentApplication(response);
                        break;
                    case SubCategory.OWN_PRODUCTS_WITH_IN_AP:
                        response = await updatePesticideMarketingOwnProductsApplication(
                            applicationId,
                            cleanAmendmentApplication,
                            accessToken
                        );
                        setAmendmentApplication(response);
                        break;
                }
                console.log('this is aftert click on next button', response);
            }
            // setShowChallan(
            //     (updatedApplication?.amendmentData as any)?.firmType === 'Request Cancellation of the License' || isReset
            //         ? false
            //         : true
            // );
        } catch (error) {
            handleApiError(error);
        } finally {
            hideLoading();
        }
    };

    const updateAmendementApplication = async (
        formType: Form,
        id: string,
        accessToken: string,
        updatedFormData: PesticidesApplication
    ) => {
        try {
            let response: any;
            const cleanAmendmentApplication = JSON.parse(JSON.stringify(updatedFormData));

            if (formType.department === Department.PESTICIDES && formType.category === Category.MARKETING && id) {
                switch (formType.subCategory) {
                    case SubCategory.OWN_PRODUCTS_AND_CO_MARKETING:
                        response = await updatePesticideCoMarketingApplication(id, cleanAmendmentApplication, accessToken);
                        setAmendmentApplication(response);
                        break;
                    case SubCategory.OWN_PRODUCTS_MARKETING_BY_OTHERS:
                        response = await updatePesticideMarketingByOthersApplication(id, cleanAmendmentApplication, accessToken);
                        setAmendmentApplication(response);
                        break;
                    case SubCategory.OWN_PRODUCTS_OTHER_THAN_AP:
                        response = await updatePesticideMarketingOwnProductsNonApApplication(
                            id,
                            cleanAmendmentApplication,
                            accessToken
                        );
                        setAmendmentApplication(response);
                        break;
                    case SubCategory.OWN_PRODUCTS_WITH_IN_AP:
                        response = await updatePesticideMarketingOwnProductsApplication(
                            id,
                            cleanAmendmentApplication,
                            accessToken
                        );
                        setAmendmentApplication(response);
                        break;
                }
            }
            return response;
        } catch (error) {
            console.error('Error updating amendment application:', error);
            throw error;
        }
    };

    return (
        <div>
            <div>
                <PesticidesMarketingAmendmentForm
                    onNext={handleNext}
                    amendmentApplication={amendmentApplication}
                    subCategory={form.subCategory ?? undefined}
                    isFromSelectedAmendment={isFromSelectedAmendment}
                />
            </div>
        </div>
    );
}
