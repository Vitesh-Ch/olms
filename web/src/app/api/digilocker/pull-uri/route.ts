import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import { parseStringPromise, Builder } from 'xml2js';
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { setSessionVariablesForSystem } from "../../../../actions/utils/rls/setSessionVariables";
import { getFileByUrl } from "../../../../actions/documents/uploadedImage";

function encodeLicenseNumber(licenseNumber: string) {
  return Buffer.from(licenseNumber)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, ''); // remove padding
}

function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}


export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const apiKey = process.env.DIGILOCKER_API_KEY;
  const hmacHeader = req.headers.get('x-digilocker-hmac') || '';
  const computedHmac = crypto.createHmac('sha256', apiKey).update(rawBody).digest('base64');

  if (hmacHeader !== computedHmac) {
    //return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await setSessionVariablesForSystem();

  const xml = await parseStringPromise(rawBody, {
    explicitArray: false,
    ignoreAttrs: false,
    tagNameProcessors: [stripNamespace],
  });

  const reqBody = xml.PullURIRequest;
  const { txn, ts } = reqBody.$;
  const doc = reqBody.DocDetails;

  const licenseNumber = doc.license_number?.trim();
  const aadhaar = doc.UID?.trim();
  const mobile = doc.Mobile?.trim();

  if (!licenseNumber || !aadhaar || !mobile) {
    return xmlResponse({ status: '0', txn, ts, error: 'Missing required fields' });
  }

  console.log("licenseNumber:",licenseNumber);
  console.log("mobileNumber:",mobile);
  console.log("aadharNumber:",aadhaar);

  let record = await prisma.license.findFirst({
    where: {
      licenseNumber,
      isDeleted: false,
      applicant: {
        isDeleted: false,
        aadharNumber: aadhaar,
        mobileNumber: mobile,
      },
    },
    include: { 
      applicant: true,
      applications: {
        include: { applicationForm: true },
        orderBy: { updatedTimeStamp: "desc" }, // Order by lastUpdated descending
      }
    }
  });

  let isLegacy = false;

  // Fallback to legacy data
  if (!record) {
    record = await prisma.legacyData.findFirst({
      where: {
        licenseNumber,
        isDeleted: false,
        applicant: {
          isDeleted: false,
          aadharNumber: aadhaar,
          mobileNumber: mobile,
        },
      },
      include: { applicant: true },
    });
    isLegacy = true;
  }

  if (!record) {
    return xmlResponse({ status: '0', txn, ts, error: 'License not found' });
  }

  // Resolve the file path from the license data
  const fileUrl = isLegacy
    ? record.documentUpload?.url
    : record.licenseData?.licenseDoc?.url;

  console.log("FILE URL:", fileUrl);

  const issueDate = isLegacy
    ? record.dateOfLicenseIssue?.toISOString().split('T')[0]
    : record.createdTimeStamp.toISOString()?.split('T')[0];

  const validity = isLegacy
    ? record.dateOfValidity?.toISOString().split('T')[0]
    : record.validity?.toISOString()?.split('T')[0];

  const category = isLegacy
    ? record.department + ' ' + record.level + ' ' + record.category?.replaceAll('_', ' ')
    : record.applications[0]?.applicationForm?.department + ' ' +
        record.applications[0]?.applicationForm?.level + ' ' +
        record.applications[0]?.applicationForm?.category?.replaceAll('_', ' ');

  if (!fileUrl) {
    return xmlResponse({ status: '0', txn, ts, error: 'PDF file URL not found' });
  }

  let pdf = await getFileByUrl(fileUrl);
  let pdfBase64 = pdf?.base64;

  // Generate metadata XML and encode it
  const metadataXml = generateMetadataXml({
    licenseNumber,
    issueDate: issueDate,
    validTo: validity ? formatDate(validity) : '',
    fullName: record.applicant?.fullName || '',
    dob: '', // Optional if known
    gender: '', // Optional if known
    firmName: record.licenseData?.firmDetails?.firmName || '',
    mobile: record.applicant?.mobileNumber || '',
    address: '', // Optional
    category: category || ''
  });

  const xmlBase64 = Buffer.from(metadataXml, 'utf-8').toString('base64');

  const licenseEncoded = encodeLicenseNumber(licenseNumber);
  const docURI = `in.gov.apagrisnet-PSLSC-${licenseEncoded}`;

  const builder = new Builder();

  const response = {
    PullURIResponse: {
      ResponseStatus: { $: { Status: '1', txn, ts } },
      DocDetails: {
        IssuedTo: {
          Persons: {
            Person: {
              $: {
                name: record.applicant?.fullName || '',
                phone: record.applicant?.mobileNumber || '',
              },
              Photo: { $: { format: 'JPG' }, _: '' },
            },
          },
        },
        URI: docURI,
        DocContent: pdfBase64,
        DataContent: xmlBase64,
      },
    },
  };

  return new NextResponse(builder.buildObject(response), {
    headers: { 'Content-Type': 'application/xml' },
  });
}

// Removes XML namespace prefixes
function stripNamespace(name: string) {
  return name.includes(':') ? name.split(':')[1] : name;
}

// Builds XML error/failure response
function xmlResponse({ status, txn, ts, error }: { status: '0' | '1'; txn: string; ts: string; error?: string }) {
  const builder = new Builder();
  const xml = builder.buildObject({
    PullURIResponse: {
      ResponseStatus: { $: { Status: status, txn, ts } },
      ...(error ? { Error: error } : {}),
    },
  });
  return new NextResponse(xml, { headers: { 'Content-Type': 'application/xml' } });
}

export function generateMetadataXml({
  licenseNumber,
  issueDate,
  validTo,
  fullName,
  dob,
  gender,
  firmName,
  mobile,
  address,
  category,
}: {
  licenseNumber: string;
  issueDate: string;
  validTo: string;
  fullName: string;
  dob: string;
  gender: string;
  firmName: string;
  mobile: string;
  address: string;
  category: string;
}) {
  const builder = new Builder({
    headless: false,
    xmldec: {
      version: '1.0',
      encoding: 'utf-8',
      standalone: undefined,
    },
    renderOpts: {
      pretty: true,
    },
  });

  const xmlObject = {
    Certificate: {
      $: {
        language: '99',
        name: category,
        type: 'PSLSC',
        number: licenseNumber,
        validFromDate: formatDate(issueDate),
        issuedAt: '',
        issueDate: formatDate(issueDate),
        status: 'A',
      },
      IssuedBy: {
        Organization: {
          $: {
            name: 'Commissioner & Director of Agriculture',
            code: '',
            tin: '',
            uid: '',
            type: 'SG',
          },
          Address: {
            $: {
              type: 'official',
              line1: '',
              line2: '',
              house: '',
              landmark: '',
              locality: '',
              vtc: '',
              district: '',
              pin: '',
              state: 'AP',
              country: 'IN',
            },
          },
        },
      },
      IssuedTo: {
        Person: {
          $: {
            uid: '',
            title: '',
            name: fullName,
            dob: dob ? formatDate(dob) : '',
            age: '',
            swd: '',
            swdIndicator: '',
            motherName: '',
            gender: gender || '',
            maritalStatus: '',
            relationWithHof: '',
            disabilityStatus: '',
            category: '',
            religion: '',
            phone: '',
            email: '',
          },
          Address: {
            $: {
              type: 'permanent',
              line1: '',
              line2: '',
              house: '',
              landmark: '',
              locality: '',
              vtc: '',
              district: '',
              pin: '',
              state: 'AP',
              country: 'IN',
            },
          },
          Photo: '',
        },
      },
      CertificateData: {
        CertificateDetails: {
          FirmName: firmName || '',
          Mobile: mobile || '',
          Category: category,
          LicenseNo: licenseNumber,
        },
      },
      Signature: {
        $: {
          xmlns: 'http://www.w3.org/2000/09/xmldsig#',
        },
      },
    },
  };

  return builder.buildObject(xmlObject);
}

