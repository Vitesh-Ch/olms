"use server";
import { PDFDocument, PDFFont, PDFPage, StandardFonts } from "pdf-lib";
import fs from "fs/promises";
import { preAuthorizeApplicant } from "@/actions/applicant/authorizeApplicant";
import { findLicenseByID } from "@/actions/license/license";
import { FormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface";
import { SeedsDistrictFormData } from "@/sharedinterfaces/seeds/district/seedsDistrictFormData";
import { SeedsStateNotifiedFormData } from "@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData";
import { SeedsStateNonNotifiedFormData } from "@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData";
import { SeedsStateBothFormData } from "@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface";
import { Address } from "@/sharedinterfaces/address/address.interface";
import { getVillageName, getMandalName, getDistrictName, getSubDivisionName, newFormatDate, sanitizeText } from "@/components/utils/helpers";
import { Level } from "@/sharedutilities/enum/level";
import { findApplicationByID, updateApplication } from "@/actions/application/application";
import { RenewalDistrictDocs, SeedsRenewalApplication, StateRenewalDocs } from "@/sharedinterfaces/seeds/renewal/renewalAmendment";
import { savePdf } from "@/components/utils/getPdf";
import { SeedsFormDataType } from "@/sharedinterfaces/seeds/seedsTypes";
import { findLegacyDataById } from "@/actions/applicant/myLicense";
import { setSessionVariablesForSystem } from "@/actions/utils/rls/setSessionVariables";

export const generateRenewalFormC = async (id: string,
  token: string,
  level: string,
  applicationId: string,
) => {
  await preAuthorizeApplicant(token);
    console.log('formC in state for renewal FormC',+"appID-"+applicationId,+"id-"+id);
  const license = await findLicenseByID(id);
  let renewalApplication = await findApplicationByID(applicationId);
  const legacyId = (renewalApplication.formData as unknown as SeedsFormDataType)?.legacyId;
  let legacy;
  if (legacyId) {
    await setSessionVariablesForSystem();
    legacy = await findLegacyDataById(legacyId);
  }
  const application = license.licenseData as
    | SeedsDistrictFormData
    | SeedsStateNotifiedFormData
    | SeedsStateNonNotifiedFormData
    | SeedsStateBothFormData
    | null;

  const applicantName = application?.applicantDetails.fullName;
  const address = application?.saleAddress as Address;
  const licenseNumber = license.licenseNumber;
  const firmName = application?.firmDetails.firmName;
  const pdfDoc = await PDFDocument.create();
  let page = pdfDoc.addPage([595, 842]); // A4 size
  let { width, height } = page.getSize();

  // Embed fonts
  const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

  // Load and embed the image
  const imageBytes = await fs.readFile("./public/assets/ap-logo-new.png");
  const image = await pdfDoc.embedPng(imageBytes);

  let yPosition = height - 50;
  const lineHeight = 16;
  const marginBottom = 50;

  // Function to add a new page if needed
  const addNewPage = () => {
    page = pdfDoc.addPage([595, 842]);
    ({ width, height } = page.getSize());
    yPosition = height - 50;
  };
  // Helper function to capitalize the first letter of each word
  const capitalizeWords = (str: string): string => {
    if (!str) return str;
    return str
      .split(" ")
      .map((word) => (word ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : word))
      .join(" ");
  };
  const formatAddress = (address: Address | undefined) => {
    if (!address) return "";

    let addressString = [
      address.doorNo,
      address.location,
      address.isOutsideAp ? address.vtc : getVillageName(address.district ?? "", address.mmc ?? "", address.vtc ?? ""),
      address.isOutsideAp ? address.mmc : getMandalName(address.district ?? "", address.mmc ?? ""),
      address.isOutsideAp ? address.subDivision : getSubDivisionName(address.district ?? "", address.subDivision),
      address.isOutsideAp ? address.district : getDistrictName(address.district),
      address.state ? address.state : 'Andhra Pradesh',
      `Pin Code: ${address.pinCode}`
    ].filter(Boolean).join(", ");
    // ensuring the all the alphbest are in small case 
    // it will be easy to make all the first letter capital in words 
    return capitalizeWords(addressString.toLocaleLowerCase());


  };
  const formatDate = async (date: string | number | Date): Promise<string> => {
    const d = new Date(date);
    if (isNaN(d.getTime())) throw new Error('Invalid date');

    // Use UTC values to prevent timezone shift
    const day = String(d.getUTCDate()).padStart(2, '0');
    const month = String(d.getUTCMonth() + 1).padStart(2, '0');
    const year = d.getUTCFullYear();

    return `${day}-${month}-${year}`;
  };

  // Function to draw text and check for page overflow
  const drawText = (
    text: string,
    x: number,
    size = 12,
    font = regularFont,
    maxWidth?: number,
    indent = 0
  ) => {
    text = text.replace(/\t/g, " ").trim();
    if (yPosition <= marginBottom) addNewPage();

    const cleanText = sanitizeText(text);

    if (maxWidth) {
      const words = cleanText.split(" ");
      let line = "";
      let isFirstLine = true;

      for (const word of words) {
        const testLine = line + word + " ";
        // Use proper indentation for first line
        const currentX = isFirstLine ? x + indent : x;
        const currentMaxWidth = isFirstLine ? maxWidth - indent : maxWidth;

        const testWidth = font.widthOfTextAtSize(testLine, size);
        if (testWidth > currentMaxWidth) {
          page.drawText(line, { x: currentX, y: yPosition, size, font });
          yPosition -= lineHeight;
          line = word + " ";
          isFirstLine = false;
        } else {
          line = testLine;
        }
      }
      if (line.trim().length > 0) {
        const currentX = isFirstLine ? x + indent : x;
        page.drawText(line, { x: currentX, y: yPosition, size, font });
        yPosition -= lineHeight;
      }
    } else {
      page.drawText(cleanText, { x: x + indent, y: yPosition, size, font });
      yPosition -= lineHeight;
    }
  };

  // Function to draw an image at the top
  const drawImage = () => {
    if (yPosition <= marginBottom + 50) addNewPage();
    page.drawImage(image, {
      x: (width - 55) / 2,
      y: height - 125,
      width: 50,
      height: 50,
    });
    yPosition -= 20; // Increased space after image
  };
  const validityDate = legacy ? legacy.dateOfValidity : license ? license?.validity : 'N/A';
  const validity = await newFormatDate(validityDate ?? '');
  const grantedDate = legacy ? legacy.dateOfLicenseIssue : license ? license.createdTimeStamp : 'N/A';
  const granted = await newFormatDate(grantedDate ?? '');
  const addressText = await formatAddress(address) as string;
  console.log('details of dates****', 'legacId-' + legacyId, 'legacy-' + legacy, 'validity-' + validity + 'issueDate-' + granted);
  type TextChunk = {
    text: string;
    font: PDFFont;
  };
  const drawMixedText = (
    chunks: TextChunk[],
    x: number,
    fontSize: number,
    maxWidth: number = width - 144,
    justify: boolean = true
  ) => {
    if (yPosition <= marginBottom) addNewPage();

    let line = '';
    let currentX = x;
    let currentFont = chunks[0]?.font || regularFont;
    let wordsInLine: { word: string; font: PDFFont }[] = [];

    for (const chunk of chunks) {
      // Replace regular spaces with non-breaking spaces for consistent rendering
      let text = sanitizeText(chunk.text);
      const words = text.split(' ').map((word) => word || ' ');
      for (const word of words) {
        const testLine = line + (line ? ' ' : '') + word;
        const testWidth = currentFont.widthOfTextAtSize(testLine, fontSize);

        if (currentX + testWidth > x + maxWidth) {
          // Draw the current line with justification
          if (wordsInLine.length > 1 && justify) {
            // Calculate natural width of the line
            const naturalWidth = wordsInLine.reduce(
              (width, w) => width + w.font.widthOfTextAtSize(w.word + ' ', fontSize),
              0
            );
            const extraSpace = maxWidth - naturalWidth;
            const spacePerGap = extraSpace / (wordsInLine.length - 1);

            // Draw each word with adjusted spacing
            let wordX = x;
            for (let i = 0; i < wordsInLine.length; i++) {
              const { word, font } = wordsInLine[i];
              page.drawText(word, { x: wordX, y: yPosition, size: fontSize, font });
              wordX += font.widthOfTextAtSize(word, fontSize) + spacePerGap + font.widthOfTextAtSize(' ', fontSize);
            }
          } else {
            // Non-justified line (e.g., single word)
            let wordX = x;
            for (let i = 0; i < wordsInLine.length; i++) {
              const { word, font } = wordsInLine[i];
              page.drawText(word, { x: wordX, y: yPosition, size: fontSize, font });
              wordX += font.widthOfTextAtSize(word, fontSize) + font.widthOfTextAtSize(' ', fontSize);
            }
          }

          yPosition -= lineHeight;
          currentX = x;
          line = word + ' ';
          wordsInLine = [{ word, font: chunk.font }];
          currentFont = chunk.font;
        } else {
          line = testLine;
          wordsInLine.push({ word, font: chunk.font });
          currentFont = chunk.font;
        }
      }
    }

    // Draw the final line (non-justified, preserving individual word fonts)
    if (line) {
      let wordX = x;
      for (let i = 0; i < wordsInLine.length; i++) {
        const { word, font } = wordsInLine[i];
        page.drawText(word, { x: wordX, y: yPosition, size: fontSize, font });
        wordX += font.widthOfTextAtSize(word, fontSize) + font.widthOfTextAtSize(' ', fontSize);
      }
      yPosition -= lineHeight;
    }
  };

  const paragraphChunks: TextChunk[] = [
    {
      text: 'I/ We hereby apply for renewal of the license to carry on the business of dealer in seeds under the name and style of Shri/ M/s',
      font: regularFont,
    },
    {
      text: `${' '} ${firmName}${' '}`,
      font: boldFont,
    },
    {
      text: 'The license, desired to be renewed, was granted by the Licensing Authority for the State of Andhra Pradesh and allotted License No.',
      font: regularFont,
    },
    {
      text: `${' '}${licenseNumber}${' '}`,
      font: boldFont
    },
    {
      text: `valid up to`,
      font: regularFont
    },
    {
      text: `${' '}${validity}${' '}`,
      font: boldFont
    },
    {
      text: `granted on`,
      font: regularFont
    }, {
      text: `${' '}${granted}.${' '}`,
      font: boldFont
    }
  ];

  // Draw the image at the top
  drawImage();
  yPosition -= 70;
  // Title section
  drawText(
    "FORM 'C'",
    width / 2 - boldFont.widthOfTextAtSize("FORM 'A'", 14) / 2,
    14,
    boldFont
  );
  drawText(
    "(See clause 4)",
    width / 2 - regularFont.widthOfTextAtSize("(See clause 4)", 10) / 2,
    10
  );
  drawText(
    "APPLICATION FOR RENEWAL OF LICENCE TO CARRY ON THE BUSINESS OF",
    width / 2 -
    boldFont.widthOfTextAtSize(
      "APPLICATION FOR RENEWAL OF LICENCE TO CARRY ON THE BUSINESS OF",
      12
    ) /
    2,
    12,
    boldFont
  );
  drawText(
    "A DEALER IN SEEDS",
    width / 2 - boldFont.widthOfTextAtSize("A DEALER IN SEEDS", 12) / 2,
    12,
    boldFont
  );

  // Draw authority details
  drawText("To", 72);
  const distName = getDistrictName(address.district)
  if (level === Level.DISTRICT) {
    ["The Licensing Authority,",
      'District Agriculture Officer',
      `${distName}`,
      "State of Andhra Pradesh"
    ].forEach(
      (line) => drawText(line, 100)
    );

  } else {
    ["The Licensing Authority & Addl.Director of Agriculture,",
      'O/o the Commissioner and Director of Agriculture',
      "Govt. of Andhra Pradesh, Guntur"
    ].forEach(
      (line) => drawText(line, 100)
    );
  }

  yPosition -= 20;
  drawMixedText(paragraphChunks, 70, 12);
  yPosition -= 20;

  drawText("Signature of Applicant", 370, 12, boldFont);
  drawText("Full name and address of the applicant(s):", 72);

  const nameMaxWidth = 200;
  const nameIndent = 0;
  drawText(
      `Mr/Mrs ${applicantName || ''}`.trim(),
      72,
      12,
      regularFont,
      nameMaxWidth,
      nameIndent
  );

  drawText(addressText, 72, 12, regularFont, 200);
  // Save PDF
  const pdfBytes = await pdfDoc.save();
  const document = await savePdf(pdfBytes, 'Form-C', applicationId)

  let renewalData: SeedsRenewalApplication = JSON.parse(JSON.stringify(renewalApplication.renewalData))
  let districtDocs: RenewalDistrictDocs | StateRenewalDocs;

  if (level === Level.DISTRICT) {
    if (!renewalData.formData.requiredDocsForDistrict) {
      renewalData.formData.requiredDocsForDistrict = {};
    }
    districtDocs = renewalData.formData.requiredDocsForDistrict;
  } else {
    if (!renewalData.formData.requiredDocsForState) {
      renewalData.formData.requiredDocsForState = {};
    }
    districtDocs = renewalData.formData.requiredDocsForState;
  }

  districtDocs.applicationInFormC = [document];
  if (level === Level.DISTRICT) {
    renewalData.formData.requiredDocsForDistrict = JSON.parse(JSON.stringify(districtDocs))

  } else {
    renewalData.formData.requiredDocsForState = JSON.parse(JSON.stringify(districtDocs))
  }
  renewalApplication.renewalData = JSON.parse(JSON.stringify(renewalData))
  await updateApplication(applicationId, JSON.parse(JSON.stringify(renewalApplication)))

  const base64string = Buffer.from(pdfBytes).toString('base64');

  const formPdfWithData: FormPdfWithData = {
    formName: "Form C",
    pdf: pdfBytes,
    formData: JSON.parse(JSON.stringify(application)),
    base64: base64string
  };

  return document.url;
};
