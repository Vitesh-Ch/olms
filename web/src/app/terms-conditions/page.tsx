'use client';

import React, { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Text } from '@/components/ui/typography';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function TermsAndConditions() {
    const router = useRouter();

    useEffect(() => {
        if (window.location.hash === '#deletion') {
            const userRightsSection = document.getElementById('user-rights');
            if (userRightsSection) {
                userRightsSection.scrollIntoView({ behavior: 'smooth' });
            }
        }
    }, []);

    // const searchParams = useSearchParams();

    // useEffect(() => {
    //     if (searchParams.get('section') === 'deletion') {
    //         const userRightsSection = document.getElementById('user-rights');
    //         if (userRightsSection) {
    //             userRightsSection.scrollIntoView({ behavior: 'smooth' });
    //         }
    //     }
    // }, [searchParams]);

    const handleNavigation = () => {
        if (window.location.hash === '#deletion') {
            router.push('/auth/login');
        } else {
            router.back();
        }
    };

    return (
        <div className="container my-10">
            <div className="flex items-center space-x-2">
                <ArrowLeft className="w-6 h-6 cursor-pointer text-[#0B5F72] hover:text-[#008F83]" onClick={handleNavigation} />
                <Text className="text-left font-semibold text-sm leading-[48px] tracking-[0px] text-[#0B5F72] opacity-100">
                    Back
                </Text>
            </div>

            <Text className="text-xl font-bold text-[#008F83] mb-4">Terms & Conditions for License Application Portal</Text>
            <Text className="text-[#0B5F72] mb-6">
                (Applicable to users applying for Seed, Pesticide, and Fertilizer licenses in Andhra Pradesh)
            </Text>

            <div className="mb-6">
                <Text className="text-xl font-semibold text-[#0B5F72] mb-2">1. Introduction</Text>
                <Text className="text-[#000000]">
                    This Privacy Policy outlines how we collect, use, share, and protect the personal information of users who
                    access the license application portal for Seeds, Pesticides, and Fertilizers in Andhra Pradesh.
                </Text>
            </div>

            <div className="mb-6">
                <Text className="text-xl font-semibold text-[#0B5F72] mb-2">2. Information We Collect</Text>
                <Text className="text-[#000000] font-semibold">We collect the following types of data:</Text>
                <Text className="list-disc pl-5 text-[#000000]">
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Personal identification data (Name, Address, Contact
                        Details).
                    </Text>
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Legacy license records and uploaded documents.
                    </Text>
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Mobile number for OTP verification.
                    </Text>
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Device location data (including background location access)
                        to verify physical sites and track inspection movement if applicable.
                    </Text>
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Camera and file access for document upload.
                    </Text>
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Digilocker-linked document data.
                    </Text>
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Payment-related information (processed via secure
                        third-party gateway).
                    </Text>
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>SMS communication logs.
                    </Text>
                </Text>
            </div>

            <div className="mb-6">
                <Text className="text-xl font-semibold text-[#0B5F72] mb-2">3. How We Use Your Information</Text>
                <Text className="text-[#000000] font-semibold">The information collected is used for:</Text>
                <Text className="list-disc pl-5 text-[#000000]">
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Processing and verifying license applications.
                    </Text>
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Validating physical locations of manufacturing, storage, or
                        sale premises using GPS location—even when the app is running in the background, if required during
                        inspections or site visits.
                    </Text>
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Enabling document uploads and authentication.
                    </Text>
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Sending SMS notifications and updates.
                    </Text>
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Sharing relevant data with authorized government
                        departments.
                    </Text>
                </Text>
            </div>

            <div className="mb-6">
                <Text className="text-xl font-semibold text-[#0B5F72] mb-2">4. Data Storage and Retention</Text>
                <Text className="text-[#000000]">
                    All data is stored securely on government infrastructure. Application data and associated documents are
                    retained indefinitely for legal, operational, and auditing purposes.
                </Text>
            </div>

            <div className="mb-6">
                <Text className="text-xl font-semibold text-[#0B5F72] mb-2">5. Third-Party Services and Integrations</Text>
                <Text className="text-[#000000] font-semibold">
                    We integrate with several government-authorized services including:
                </Text>
                <Text className="list-disc pl-5 text-[#000000]">
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Digilocker.
                    </Text>
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>SMS gateways.
                    </Text>
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Payment gateways.
                    </Text>
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Insight App and other government domains when necessary to
                        facilitate information exchange within or across departments.
                    </Text>
                </Text>
            </div>

            <div className="mb-6">
                <Text className="text-xl font-semibold text-[#0B5F72] mb-2">6. Challan Payments</Text>
                <Text className="text-[#000000]">
                    All payments in Agile are securely processed through the CFMS gateway, a government platform designed to
                    ensure transparency, security, user-friendly experience, protection against fraud, and proper accounting of
                    public funds. No payment details are stored in Agile.{' '}
                </Text>
            </div>

            <div className="mb-6">
                <Text className="text-xl font-semibold text-[#0B5F72] mb-2">7. Data Sharing</Text>
                <Text className="text-[#000000]">
                    User data may be shared with other government departments or agencies that are directly managed by the
                    Government or working on its behalf. This is done strictly for verification and inter-departmental processing
                    related to licensing.{' '}
                </Text>
            </div>

            <div className="mb-6">
                <Text className="text-xl font-semibold text-[#0B5F72] mb-2">8. Security Measures</Text>
                <Text className="text-[#000000]">
                    We implement security measures, including encryption and other technical safeguards to ensure that your data
                    is protected from unauthorized access, disclosure, or loss.
                </Text>
            </div>

            <div className="mb-6" id="user-rights">
                <Text className="text-xl font-semibold text-[#0B5F72] mb-2">9. User Rights</Text>
                <Text className="text-[#000000] font-semibold">Users have the right to:</Text>
                <Text className="list-disc pl-5 text-[#000000]">
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Request correction of inaccurate information.
                    </Text>
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Request deletion of their data (subject to regulatory
                        conditions).
                    </Text>
                </Text>
                <Text className="text-[#000000] font-semibold">
                    Such requests can be made through the contact channels provided on the portal.
                </Text>
            </div>

            <div className="mb-6">
                <Text className="text-xl font-semibold text-[#0B5F72] mb-2">10. Use of Cookies</Text>
                <Text className="text-[#000000]">
                    We use cookies to enhance the user experience and manage session data. We do not use cookies for tracking user
                    behavior or analytics purposes.{' '}
                </Text>
            </div>

            <div className="mb-6">
                <Text className="text-xl font-semibold text-[#0B5F72] mb-2">11. Changes to This Policy</Text>
                <Text className="text-[#000000]">
                    We reserve the right to update this Privacy Policy from time to time. Any changes will be posted on this
                    portal, and your continued use of the service implies acceptance of the revised policy.{' '}
                </Text>
            </div>

            <div className="mb-6">
                <Text className="text-xl font-semibold text-[#0B5F72] mb-2">12. Contact Information</Text>
                <Text className="text-[#000000] mb-2">
                    For questions or requests regarding this Privacy Policy, users can contact the support team through the
                    official government portal contact details.
                </Text>
                <Text className="text-[#4ABA5D] mb-1">
                    <span className="text-[#000000] font-semibold">Contact Id : </span> digicellap@gmail.com
                </Text>
            </div>

            <div className="mb-6">
                <Text className="text-xl font-semibold text-[#0B5F72] mb-2">13. Use of Location Services</Text>
                <Text className="text-[#000000]">
                    To ensure accuracy and integrity of location-based verifications, our application may collect location data
                    even when the app is in the background. This is essential to:
                </Text>
                <Text className="list-disc pl-5 text-[#000000]">
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Support on-site verification of premises for seed,
                        pesticide, or fertilizer license applications.
                    </Text>
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Enable geo-tagging of photographs and inspection logs for
                        audit purposes.
                    </Text>
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Ensure authenticity and reduce misuse of location-sensitive
                        services.
                    </Text>
                    <Text>
                        <span className="text-[#000000] mr-2">*</span>Deliver core services that would otherwise be non-functional
                        or severely limited without background location access.
                    </Text>
                </Text>
                <Text className="text-[#000000]">
                    We do not use location data for marketing or analytics purposes. All background location data is used strictly
                    for regulatory compliance and operational functionality.
                </Text>
            </div>
            <div className="mb-6">
                <Text className="text-xl font-semibold text-[#0B5F72] mb-2">14. Help Desk Contact Information</Text>
                <Text className="text-[#000000]">
                    For any queries, please contact the respective help desk numbers listed below:
                </Text>

                <Text className="text-[#4ABA5D] mb-1">
                    <span className="text-[#000000] font-semibold"> Seed Support: </span> 9281059351
                </Text>
                <Text className="text-[#4ABA5D] mb-1">
                    <span className="text-[#000000] font-semibold"> Fertilizer Support: </span> 9281059352
                </Text>
                <Text className="text-[#4ABA5D] mb-1">
                    <span className="text-[#000000] font-semibold"> Pesticide Support: </span> 9281059353
                </Text>
            </div>

            <div className="flex justify-center items-center w-full bottom-10 left-0 mb-20 mt-20">
                <Button
                    className="w-48 h-14 bg-olms-linear-gradient text-white text-xl py-4 px-4 rounded-md hover:opacity-90 focus:outline-none"
                    style={{
                        background: 'linear-gradient(207deg, #4BBA5C 0%, #008F83 100%)',
                    }}
                    onClick={handleNavigation}
                >
                    <span className="flex-grow text-center">OK</span>
                </Button>
            </div>
        </div>
    );
}
