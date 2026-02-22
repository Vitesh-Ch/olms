import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import { parseStringPromise, Builder } from 'xml2js';
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { setSessionVariablesForSystem } from "../../../../actions/utils/rls/setSessionVariables";
import { getFileByUrl } from "../../../../actions/documents/uploadedImage";

function decodeLicenseUri(uriValue: string): string {
  // Add padding if needed
  const padded = uriValue + '='.repeat((4 - (uriValue.length % 4)) % 4);
  return Buffer.from(padded.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
}


export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const apiKey = process.env.DIGILOCKER_API_KEY;
  const hmacHeader = req.headers.get('x-digilocker-hmac') || '';
  const computedHmac = crypto.createHmac('sha256', apiKey).update(rawBody).digest('base64');

  if (hmacHeader !== computedHmac) {
    //  return new NextResponse('<PullDocResponse><ResponseStatus status="0" /></PullDocResponse>', {
    //   status: 401,
    //  headers: { 'Content-Type': 'application/xml' },
    //});
  }

  await setSessionVariablesForSystem();

  const parsed = await parseStringPromise(rawBody, {
    explicitArray: false,
    ignoreAttrs: false,
    tagNameProcessors: [stripNamespace],
  });

  const reqBody = parsed.PullDocRequest;
  const { txn, ts } = reqBody.$;
  const uri = reqBody.DocURI?.trim();

  if (!uri || !uri.includes('-')) {
    return xmlResponse({ status: '0', txn, ts, error: 'Invalid DocURI' });
  }

  const licenseEncoded = uri.split('-').pop(); // assuming format: agile.ap.gov.in-license-XXXX
  const licenseNumber = decodeLicenseUri(licenseEncoded);

  let record = await prisma.license.findFirst({
    where: {
      licenseNumber,
      isDeleted: false,
    },
  });

  let isLegacy = false;

  if (!record) {
    record = await prisma.legacyData.findFirst({
      where: {
        licenseNumber,
        isDeleted: false,
      },
    });
    isLegacy = true;
  }

  if (!record) {
    return xmlResponse({ status: '0', txn, ts, error: 'License not found' });
  }

  const fileUrl = isLegacy
    ? record.documentUpload?.url
    : record.licenseData?.licenseDoc?.url;

  if (!fileUrl) {
    return xmlResponse({ status: '0', txn, ts, error: 'PDF URL missing' });
  }

  let pdf = await getFileByUrl(fileUrl);
  let pdfBase64 = pdf?.base64;
  
  const builder = new Builder();
  const response = {
    PullDocResponse: {
      ResponseStatus: { $: { status: '1', txn, ts }, _: '1' },
      DocDetails: {
        DocContent: pdfBase64
      },
    },
  };

  return new NextResponse(builder.buildObject(response), {
    headers: { 'Content-Type': 'application/xml' },
  });
}

// Strip XML namespace prefixes
function stripNamespace(name: string) {
  return name.includes(':') ? name.split(':')[1] : name;
}

// Error response helper
function xmlResponse({ status, txn, ts, error }: { status: '0' | '1'; txn: string; ts: string; error?: string }) {
  const builder = new Builder();
  const obj = {
    PullDocResponse: {
      ResponseStatus: { $: { status }, _: status },
      ...(error ? { Error: error } : {}),
    },
  };
  const xml = builder.buildObject(obj);
  return new NextResponse(xml, { headers: { 'Content-Type': 'application/xml' } });
}

