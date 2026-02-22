'use client';

import { useEffect, useState } from 'react';
import { use } from 'react';
import { notFound } from 'next/navigation';
import { findLicenseByID } from '@/actions/license/license';
import { useSession } from "next-auth/react";

interface PreviewPageProps {
  params: Promise<{ id: string }>;
}

export default function PreviewPage({ params }: PreviewPageProps) {
  const { id } = use(params);
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [notFoundState, setNotFoundState] = useState(false);
  const [fullUrl, setFullUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { data: session } = useSession();

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log('Fetching license with id:', id);
        const license = await findLicenseByID(id);
        console.log('License:', license);

        if (!license) {
          console.error('License not found');
          setNotFoundState(true);
          setIsLoading(false);
          return;
        }

        const licenseData = JSON.parse(JSON.stringify(license.licenseData));
        const url = licenseData?.licenseDoc?.url;

        if (!url) {
          console.error('No URL found in licenseData');
          setNotFoundState(true);
          setIsLoading(false);
          return;
        }

        // Build the full API path
        const fullPath = `/api/files/qrCode/${encodeURIComponent(url)}`;

        // Use window.location.origin only on the client side
        const baseUrl =`${process.env.NEXTAUTH_URL}`;
        console.log('baseUrl', baseUrl);

        setFullUrl(`${baseUrl}${fullPath}`);
        console.log('Full URL:', `${baseUrl}${fullPath}`);

        const response = await fetch(fullPath, {
          method: "GET",
          // headers: {
          //   Authorization: `Bearer ${accessToken}`,
          // },
        });

        if (!response.ok) throw new Error('Failed to fetch PDF');

        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        setPdfBlobUrl(blobUrl);
        setIsLoading(false);

      } catch (err) {
        console.error('Error:', err);
        setNotFoundState(true);
        setIsLoading(false);
      }
    };

    fetchData();

    return () => {
      if (pdfBlobUrl) URL.revokeObjectURL(pdfBlobUrl);
    };
  }, [id]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-4xl bg-white shadow-md rounded p-4">
        {isLoading ? (
          <div className="text-gray-500 text-center py-20">Loading PDF...</div>
        ) : (
          <iframe
            src={fullUrl || ''}
            width="100%"
            height="800px"
            style={{ border: 'none' }}
          />
        )}
      </div>
    </div>
  );
}