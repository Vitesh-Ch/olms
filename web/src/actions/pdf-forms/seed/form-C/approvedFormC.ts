// src/actions/pdf-forms/seed/form-C/approvedFormC.ts
'use server';
import { getSafeFilePath } from '@/actions/documents/uploadedImage';
import { stat } from 'fs/promises';
import { PDFDocument, PDFFont, PDFPage, StandardFonts } from 'pdf-lib';
import fs from 'fs/promises';
import { findLicenseByID, updateValidityForLicense } from '@/actions/license/license';
import { findApplicationByID, updateApplication } from '@/actions/application/application';
import { SeedsDistrictFormData } from '@/sharedinterfaces/seeds/district/seedsDistrictFormData';
import { SeedsStateNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNotifiedFormData';
import { SeedsStateNonNotifiedFormData } from '@/sharedinterfaces/seeds/state/seedsStateNonNotifiedFormData';
import { SeedsStateBothFormData } from '@/sharedinterfaces/seeds/state/both/seedsStateBothFormData.interface';
import { savePdf } from '@/components/utils/getPdf';
import { SeedsRenewalApplication } from '@/sharedinterfaces/seeds/renewal/renewalAmendment';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { getDistrictName, getMandalName, getSeedsDistrictSealPaths, getSubDivisionName, getVillageName, newFormatDate } from '@/components/utils/helpers';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { Level } from '@/sharedutilities/enum/level';
import { findLegacyDataById } from '@/actions/applicant/myLicense';
import { setSessionVariablesForSystem } from '@/actions/utils/rls/setSessionVariables';
import { SeedsDistrictLicense } from '@/sharedinterfaces/seeds/license/seedsDistrictLicense.interface';
import { SeedsStateNonNotifiedLicense } from '@/sharedinterfaces/seeds/license/seedsStateNonNotifiedLicense.interface';
import { SeedsStateNotifiedLicense } from '@/sharedinterfaces/seeds/license/seedsStateNotifiedLicense.interface';
import { SeedsStateBothLicense } from '@/sharedinterfaces/seeds/license/seedsStateBothLicense.interface';
import { SeedsFormDataType } from '@/sharedinterfaces/seeds/seedsTypes';
import { getHashXMLFormC } from '@/actions/utils/eSign/renewal_E_Sign';

export const generateApprovedFormC = async (
    id?: string,
    applicationId?: string,
    fileName?: string,
    token?: string,
    level?: Level,
    isPreview = false,
) => {
    try {
        if (!applicationId || !fileName || !token) {
            return null;
        }

        let staff = await preAuthorizeStaff(token);

        let filePath = '';
        try {
            console.log('Generating approved Form C for:', { id, applicationId, fileName });
            filePath = await getSafeFilePath(fileName);
            await stat(filePath); // Ensure file exists
        } catch (error) {
            console.error(`File not found or inaccessible: ${filePath}`);
            throw new Error(`File not found: ${fileName}`);
        }

        let renewalApplication = await findApplicationByID(applicationId);

        let license: SeedsDistrictLicense | SeedsStateNonNotifiedLicense | SeedsStateNotifiedLicense | SeedsStateBothLicense = {} as SeedsDistrictLicense | SeedsStateNonNotifiedLicense | SeedsStateNotifiedLicense | SeedsStateBothLicense;
        if(isPreview) {
            const existingLicenseId = (JSON.parse(JSON.stringify(renewalApplication.existingLicenseId)))
            const existingLicense = await findLicenseByID(existingLicenseId)
            license.licenseData = (JSON.parse(JSON.stringify(renewalApplication.renewalData)) as SeedsRenewalApplication).formData as SeedsFormDataType;
            license.createdTimeStamp = existingLicense.createdTimeStamp as Date;
            license.licenseNumber = existingLicense.licenseNumber;
            license.validity = existingLicense.validity as Date;
            console.log("li****", license.licenseData.saleAddress)
        } else {
            if (!id || !fileName) return null;
            const newLicense = await findLicenseByID(id)
            license = JSON.parse(JSON.stringify(newLicense));
        }
        let legacyId = (license.licenseData as unknown as SeedsDistrictFormData)?.legacyId;
        let oldLicenseNumber;
        let legacy;
        if (legacyId) {
            await setSessionVariablesForSystem();
            legacy = await findLegacyDataById(legacyId);
            if (legacy) {
                oldLicenseNumber = legacy.licenseNumber;
            }
        }

        const application = license.licenseData as
            | SeedsDistrictFormData
            | SeedsStateNotifiedFormData
            | SeedsStateNonNotifiedFormData
            | SeedsStateBothFormData
            | null;

        const address = application?.saleAddress as Address;
        const licenseNumber = license.licenseNumber;

        // Load existing PDF
        const existingPdfBytes = await fs.readFile(filePath);
        const pdfDoc = await PDFDocument.load(existingPdfBytes);

        // Embed fonts
        const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
        const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

        // Load images
        const sealImageBytes = await fs.readFile(level === Level.DISTRICT ? getSeedsDistrictSealPaths(address.district ?? "") : "./public/assets/stateSealSeeds.png");
        const sealImage = await pdfDoc.embedPng(sealImageBytes);

        const borderImageBytes = await fs.readFile('./public/assets/seeds-border.png');
        const borderImage = await pdfDoc.embedPng(borderImageBytes);

        const watermarkImageBytes = await fs.readFile('./public/assets/Doc-Watermark.png');
        const watermarkImage = await pdfDoc.embedPng(watermarkImageBytes);

        const bgImageBytes = await fs.readFile('./public/assets/Fertilizer-background.png');
        const bgImage = await pdfDoc.embedPng(bgImageBytes);

        const tickMark = await fs.readFile('./public/assets/Check-2.png');
        const tickMarkBytes = await pdfDoc.embedPng(tickMark);
        // Page setup
        let page = pdfDoc.getPage(0);
        let { width, height } = page.getSize();
        const lineHeight = 16;
        const marginBottom = 50;
        let yPosition = height - 50;

        // Drawing helpers
        const drawBGImage = (p: PDFPage, w: number, h: number) => {
            p.drawImage(bgImage, { x: 30, y: 30, width: w - 60, height: h - 60, opacity: 0.1 });
        };

        const drawBorderImage = () => {
            page.drawImage(borderImage, { x: 15, y: 15, width: width - 30, height: height - 30 });
        };

        const drawWatermarkImage = () => {
            page.drawImage(watermarkImage, { x: 100, y: height - 600, width: 400, height: 400, opacity: 0.5 });
        };

        const addNewPage = (): PDFPage => {
            const newPage = pdfDoc.addPage([595, 842]);
            page = newPage; // Update current page
            ({ width, height } = newPage.getSize());
            yPosition = height - 50;
            drawBGImage(newPage, width, height);
            drawBorderImage();
            drawWatermarkImage();
            return newPage;
        };

        const drawSealImage = () => {
            const sealX = 112;
            const sealY = level === Level.STATE ? 100 : 70;
            const sealSize = 80;
            page.drawImage(sealImage, { x: sealX, y: sealY, width: sealSize, height: sealSize });
        };

        const formatDate = async (date: string | number | Date): Promise<string> => {
            const d = new Date(date);
            if (isNaN(d.getTime())) return 'N/A';
            const day = String(d.getDate()).padStart(2, '0');
            const month = String(d.getMonth() + 1).padStart(2, '0');
            return `${day}-${month}-${d.getFullYear()}`;
        };
        const formatDateForFiveYears = async (date: string | number | Date): Promise<string> => {
            const d = new Date(date);
            if (isNaN(d.getTime())) throw new Error('Invalid date');
            // Shift to IST (UTC+5:30) to get the correct "Logical Day"
            const istOffset = 5.5 * 60 * 60 * 1000;
            const istDate = new Date(d.getTime() + istOffset);
            // Add 5 years
            istDate.setUTCFullYear(istDate.getUTCFullYear() + 5);
            // Subtract 1 day
            istDate.setUTCDate(istDate.getUTCDate() - 1);
            const day = String(istDate.getUTCDate()).padStart(2, '0');
            const month = String(istDate.getUTCMonth() + 1).padStart(2, '0');
            const year = istDate.getUTCFullYear();
            return `${day}-${month}-${year}`;
        };
        
        function toDbTimestamp(dateStr: string | Date | null): Date | null {
            if (!dateStr) {
                console.warn('toDbTimestamp: null input');
                return null;
            }

            let formattedDate: string;
            if (dateStr instanceof Date && !isNaN(dateStr.getTime())) {
                const day = String(dateStr.getUTCDate()).padStart(2, '0');
                const month = String(dateStr.getUTCMonth() + 1).padStart(2, '0');
                const year = dateStr.getUTCFullYear();
                formattedDate = `${day}-${month}-${year}`;
            } else if (typeof dateStr === 'string' && /^\d{2}-\d{2}-\d{4}$/.test(dateStr)) {
                formattedDate = dateStr;
            } else {
                console.warn(`toDbTimestamp: invalid input: ${dateStr}`);
                return null;
            }

            try {
                const [day, month, year] = formattedDate.split("-").map(Number);
                // Return UTC Date to avoid local timezone shifts affecting the date value
                return new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
            } catch (error) {
                console.error(`toDbTimestamp: error parsing ${formattedDate}`);
                return null;
            }
        }

        const formatDateForGranted = async (date: string | number | Date | null): Promise<string> => {
            if (!date) return 'N/A';
            const d = new Date(date);
            if (isNaN(d.getTime())) return 'N/A';
            // Use UTC values to prevent timezone shift
            const day = String(d.getUTCDate()).padStart(2, '0');
            const month = String(d.getUTCMonth() + 1).padStart(2, '0');
            const year = d.getUTCFullYear();

            return `${day}-${month}-${year}`;
        };
        // Helper function to capitalize the first letter of each word
        const capitalizeWords = (str: string): string => {
            if (!str) return str;
            return str
                .split(' ')
                .map((word) => (word ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : word))
                .join(' ');
        };
        const formatAddress = (address: Address | undefined) => {
            if (!address) return '';

            let addressString = [
                address.doorNo,
                address.location,
                address.isOutsideAp ? address.vtc : getVillageName(address.district ?? "", address.mmc ?? "", address.vtc ?? ""),
                address.isOutsideAp ? address.mmc : getMandalName(address.district ?? "", address.mmc ?? ""),
                address.isOutsideAp ? address.subDivision : getSubDivisionName(address.district ?? "", address.subDivision),
                address.isOutsideAp ? address.district : getDistrictName(address.district),
                address.state ? address.state : 'Andhra Pradesh',
                `Pin Code: ${address.pinCode}`,
            ]
                .filter(Boolean)
                .join(', ');
            return capitalizeWords(addressString.toLocaleLowerCase());
        };

        const drawText = (text: string | undefined, x: number, size = 12, font = regularFont, maxWidth?: number, indent = 0) => {
            const cleanText = String(text || '').trim().replace(/\t/g, ' ').replace(/\n/g, ' ').trim();
            if (!cleanText) return;
            if (yPosition <= marginBottom) addNewPage();

            if (maxWidth) {
                const words = cleanText.split(' ');
                let line = '';
                let isFirstLine = true;
                for (const word of words) {
                    const testLine = line + word + ' ';
                    const currentX = isFirstLine ? x + indent : x;
                    const currentMax = isFirstLine ? maxWidth - indent : maxWidth;
                    const testWidth = font.widthOfTextAtSize(testLine, size);
                    if (testWidth > currentMax && line) {
                        page.drawText(line.trim(), { x: currentX, y: yPosition, size, font });
                        yPosition -= lineHeight;
                        line = word + ' ';
                        isFirstLine = false;
                    } else {
                        line = testLine;
                    }
                }
                if (line.trim()) {
                    const currentX = isFirstLine ? x + indent : x;
                    page.drawText(line.trim(), { x: currentX, y: yPosition, size, font });
                    yPosition -= lineHeight;
                }
            } else {
                page.drawText(cleanText, { x: x + indent, y: yPosition, size, font });
                yPosition -= lineHeight;
            }
        };

        const drawLine = (text: string, bold = false, indent = 0) => {
            const font = bold ? boldFont : regularFont;
            const words = text.split(' ');
            let line = '';
            let first = true;
            const maxW = width - 370 - 72;

            for (const w of words) {
                const test = line + (line ? ' ' : '') + w;
                const testW = font.widthOfTextAtSize(test, 12);
                if (testW > maxW - indent && line) {
                    page.drawText(line.trim(), {
                        x: 370 + indent,
                        y: yPosition,
                        size: 12,
                        font,
                    });
                    yPosition -= 16;
                    line = w + ' ';
                    first = false;
                } else {
                    line = test;
                }
            }
            if (line) {
                page.drawText(line.trim(), {
                    x: 370 + (first ? indent : indent),
                    y: yPosition,
                    size: 12,
                    font,
                });
                yPosition -= 16;
            }
        };

        type TextChunk = { text: string; font: PDFFont };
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
                const words = (chunk.text || '').split(' ').map((word) => word || '\u00A0');
                for (const word of words) {
                    const testLine = line + (line ? '\u00A0' : '') + word;
                    const testWidth = currentFont.widthOfTextAtSize(testLine, fontSize);

                    if (currentX + testWidth > x + maxWidth) {
                        // Draw the current line with justification
                        if (wordsInLine.length > 1 && justify) {
                            // Calculate natural width of the line
                            const naturalWidth = wordsInLine.reduce(
                                (width, w) => width + w.font.widthOfTextAtSize(w.word + '\u00A0', fontSize),
                                0
                            );
                            const extraSpace = maxWidth - naturalWidth;
                            const spacePerGap = extraSpace / (wordsInLine.length - 1);

                            // Draw each word with adjusted spacing
                            let wordX = x;
                            for (let i = 0; i < wordsInLine.length; i++) {
                                const { word, font } = wordsInLine[i];
                                page.drawText(word, { x: wordX, y: yPosition, size: fontSize, font });
                                wordX +=
                                    font.widthOfTextAtSize(word, fontSize) +
                                    spacePerGap +
                                    font.widthOfTextAtSize('\u00A0', fontSize);
                            }
                        } else {
                            // Non-justified line (e.g., single word)
                            let wordX = x;
                            for (let i = 0; i < wordsInLine.length; i++) {
                                const { word, font } = wordsInLine[i];
                                page.drawText(word, { x: wordX, y: yPosition, size: fontSize, font });
                                wordX += font.widthOfTextAtSize(word, fontSize) + font.widthOfTextAtSize('\u00A0', fontSize);
                            }
                        }

                        yPosition -= lineHeight;
                        currentX = x;
                        line = word + '\u00A0';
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
                    wordX += font.widthOfTextAtSize(word, fontSize) + font.widthOfTextAtSize('\u00A0', fontSize);
                }
                yPosition -= lineHeight;
            }
        };
        let formattedDate: string;
        if (isPreview) {
            formattedDate = await formatDateForFiveYears(license.validity as Date);
        } else {
            formattedDate = await formatDateForGranted(license.validity as Date);
        }
        const validityTimeStamp = toDbTimestamp(formattedDate);
        const validity = validityTimeStamp;
        if (legacy) {
            await updateValidityForLicense(license.id ?? "", validityTimeStamp ?? new Date());
        }
        const grantedDate = legacy ? legacy.dateOfLicenseIssue : license ? license.createdTimeStamp : 'N/A';
        const granted = await newFormatDate(grantedDate ?? '');
        const addressText = formatAddress(address);
        // === DRAW FINAL CONTENT ===
        drawBGImage(page, width, height);
        drawBorderImage();
        drawWatermarkImage();

        const paragraphChunks2: TextChunk[] = [
            { text: 'Certified that the Licence bearing No.', font: regularFont },
            { text: ` ${licenseNumber || 'N/A'} `, font: boldFont },
            { text: 'granted on', font: regularFont },
            { text: ` ${granted} `, font: boldFont },
            {
                text: `to carry on the business of a dealer in seeds at the premises situated ${addressText} is hereby renewed up to `,
                font: regularFont,
            },
            { text: ` ${await formatDateForGranted(validity ?? null)} `, font: boldFont },
            {
                text: `unless previously cancelled or suspended under the provisions of the Seeds (Control) Order, 1983.`,
                font: regularFont,
            },
        ];
        const currDate = legacy ? legacy.updatedTimeStamp : license.updatedTimeStamp;
        const issueDate = await formatDateForGranted(currDate ?? '');
        const date = await formatDate(license.updatedTimeStamp ?? new Date());

        const staffName = staff?.name || 'Unknown';
        const staffDesignation = staff?.username?.split('_')[0] || 'Officer';
        // assuming the ypostion is half of the page
        yPosition = 315;
        drawMixedText(paragraphChunks2, 70, 12);
        yPosition -= 15;
        drawText('Date:', 72);
        yPosition += 14;
        drawText(date, 100);
        yPosition += 12;
        const tickMarkWidth = 45;
        const tickMarkHeight = 45;
        const marginTop = 20; // Added margin top after table
        if (yPosition <= marginBottom + 25 + marginTop + tickMarkHeight) addNewPage();
        page.drawImage(tickMarkBytes, {
            x: 350 + 80 - (tickMarkWidth / 2), // Center above signature block
            y: yPosition - marginTop,
            width: tickMarkWidth,
            height: tickMarkHeight,
            opacity: 0.9,
        });
        yPosition -= 2 + tickMarkHeight;
        drawLine('Licensing Authority', true);
        drawLine('State of Andhra Pradesh', true);
        drawLine('Digitally Signed By');
        drawLine(`${staffName}, ${staffDesignation}`);
        if (level === Level.DISTRICT) {
            const distName = getDistrictName(address?.district ?? "");
            drawLine(`[${distName}]`);
        }
        drawLine('Approved');
        drawLine(date);
        yPosition += 130;
        drawText('Renewal No:', 72);
        yPosition += 16;
        drawText(licenseNumber, 135);
        if (oldLicenseNumber) {
            drawText('Old License No:', 72);
            yPosition += 16;
            drawText(oldLicenseNumber, 155);
        }
        yPosition -= 40;
        drawText('Seal:', 72);
        yPosition -= 10;
        drawSealImage();

        // Save and return
        const pdfBytes = await pdfDoc.save();
        if (isPreview) {
            return pdfBytes;
        }
        // const document = await savePdf(pdfBytes, 'Form-C', applicationId);
        // console.log("PDF doc  generated successfully url is &&&&&#####:", document.url);
        // let renewalData: SeedsRenewalApplication = JSON.parse(JSON.stringify(renewalApplication.renewalData));
        // renewalData.snapShot = document;
        // renewalApplication.renewalData = JSON.parse(JSON.stringify(renewalData));

        // await updateApplication(applicationId, JSON.parse(JSON.stringify(renewalApplication)));
        // console.log('PDF generated and application updated successfully', document, document.url);
        // return document.url;
        const pdfBBuffer = Buffer.from(pdfBytes);
        const response = await getHashXMLFormC(pdfBBuffer, '1', applicationId);
        console.log('response', response);
        return response;
    } catch (error) {
        console.error('Error generating PDF snapShot:', error);
        throw new Error('Failed to generate PDF snapShot');
    }
};
