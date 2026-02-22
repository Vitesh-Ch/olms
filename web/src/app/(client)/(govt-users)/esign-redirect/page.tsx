'use client';

import { useEffect } from 'react';

export default function ESignRedirectPage() {
    useEffect(() => {
        console.log('new window loaded successfully');
        console.log('Running redirect effect...');
        console.log('aspTxnID', localStorage.getItem('aspTxnID'));
        console.log('espUrl', localStorage.getItem('espUrl'));
        const aspTxnID = localStorage.getItem('aspTxnID');
        const signedXml = localStorage.getItem('signedXml');
        const espUrl = localStorage.getItem('espUrl');
        const jwtToken = localStorage.getItem('jwtToken');
        const applicationStatusId = localStorage.getItem('applicationStatusId');
        if (!aspTxnID || !signedXml || !jwtToken || !espUrl) {
            console.error('Missing required data');
            return;
        }

        const setCookieAndRedirect = async () => {
            try {
                const res = await fetch('/api/esign-callback/setup', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    credentials: 'include', // IMPORTANT: include cookies in response
                    body: JSON.stringify({ token: jwtToken, espTxnID: applicationStatusId }),
                });
                console.log('response from setup api', res);
                const data = await res.json();
                console.log('data from setup api', data);
                if (data.success) {
                    console.log('Cookie set successfully. Redirecting...');

                    // Allow small delay for cookie to be applied before redirecting
                    setTimeout(() => {
                        const form = document.createElement('form');
                        form.method = 'POST';
                        form.action = espUrl;
                        form.style.display = 'none';

                        const txnInput = document.createElement('input');
                        txnInput.type = 'hidden';
                        txnInput.name = 'aspTxnID';
                        txnInput.value = aspTxnID;
                        form.appendChild(txnInput);

                        const xmlInput = document.createElement('input');
                        xmlInput.type = 'hidden';
                        xmlInput.name = 'eSignRequest';
                        xmlInput.value = signedXml;
                        form.appendChild(xmlInput);

                        const contentTypeInput = document.createElement('input');
                        contentTypeInput.type = 'hidden';
                        contentTypeInput.name = 'Content-Type';
                        contentTypeInput.value = 'application/xml';
                        form.appendChild(contentTypeInput);

                        document.body.appendChild(form);
                        form.submit();
                        document.body.removeChild(form);
                    }, 500); // Give browser time to apply cookie
                } else {
                    console.error('Failed to set cookie');
                }
            } catch (err) {
                console.error('Error during setup:', err);
            }
        };

        setCookieAndRedirect();
    }, []);

    return (
        <div className="flex flex-col items-center justify-center h-screen">
            <p>Redirecting to eSign portal...</p>
        </div>
    );
}
