'use server'

import { parseStringPromise } from 'xml2js'
import { Buffer } from 'buffer'


const commonPayload = {
  LAT: '17.8989',
  LONG: '83.8772',
  DEVMACID: '76:de:45:ed:4e:4e',
  DEVID: 'public',
  CONSENT: 'Y',
  SHRC: 'Y',
  VER: '2.5',
  ENV: '2',
  CH: '1',
  UDC: '1234567890',
  REF: 'ABCDEFGHIJKL',
  PFR: 'N',
  LANG: 'N',
}

const aadhaarUrl = process.env.AADHAAR_VERIFICATION_URL 

export async function generateOtp(aadhaar: string) {
  const body = {
    ...commonPayload,
    SERTYPE: '09',
    AADHAARNO: aadhaar,
    RRN: Math.floor(Math.random() * 1e12).toString(),
  }

  const res = await fetch(`${aadhaarUrl}/otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  const json = await res.json()

  const data = JSON.parse(json.data);

  return {
    ret: data?.ret,
    txn: data?.txn,
    errdesc: data?.errdesc || 'Unknown error',
  }
}

export async function authenticateUser(aadhaar: string, otp: string, txn: string) {
  const body = {
    ...commonPayload,
    SERTYPE: '02', // Authentication only
    AADHAARNO: aadhaar,
    RRN: Math.floor(Math.random() * 1e10).toString(),
    TXN: txn,
    OTP: otp,
  }
  const res = await fetch(`${aadhaarUrl}/auth`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  const json = await res.json()

  const data = JSON.parse(json.data)
  console.log('Authentication Response:', data)
  return {
    ret: data?.ret,
    errdesc: data?.errdesc || 'Unknown error',
    txn: data?.txn,
    code: data?.code || '',
  }
}


export async function submitKyc(aadhaar: string, otp: string, txn: string) {
  const body = {
    ...commonPayload,
    SERTYPE: '05',
    AADHAARNO: aadhaar,
    RRN: Math.floor(Math.random() * 1e10).toString(),
    TXN: txn,
    OTP: otp,
  }

  const res = await fetch('http://localhost:8080/kyc', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  const json = await res.json()

  const data = JSON.parse(json.data);

  if (data?.ret === 'y') {
    try {
      const xml = Buffer.from(data?.responseXML, 'base64').toString('utf-8')
      const name = await parseKycResponse(xml)

      return { ret: 'y', name: name }
    } catch (err) {
      return { ret: 'n', errdesc: 'Error decoding KYC XML' }
    }
  } else {
    return { ret: 'n', errdesc: data?.errdesc || 'KYC failed' }
  }
}

export async function parseKycResponse(xmlResponse: string) {
  // Create a new DOMParser instance
  const parser = new DOMParser();

  // Parse the XML string into a Document
  const xmlDoc = parser.parseFromString(xmlResponse, "text/xml");

  // Check for any parsing errors
  const parserError = xmlDoc.getElementsByTagName("parsererror");
  if (parserError.length > 0) {
    throw new Error("Error parsing XML: " + parserError[0].textContent);
  }

  // Extract the Poi element
  const poiElement = xmlDoc.getElementsByTagName("Poi")[0];

  // Check if the Poi element exists
  if (poiElement) {
    // Extract the name attribute
    const name = poiElement.getAttribute("name");
    return name; // Return the name or handle it as needed
  } else {
    throw new Error("Poi element not found in the XML response.");
  }
}

