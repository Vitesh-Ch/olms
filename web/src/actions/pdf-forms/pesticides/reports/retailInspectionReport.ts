'use server';
import { PDFDocument, PDFFont, rgb, StandardFonts, PDFPage } from 'pdf-lib';
import fs from 'fs/promises';
import { FormPdfWithData } from '@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface';
import { findApplicationStatusById } from '@/actions/applicationStatus/applicationStatus';
import { PesticidesInsecticideInspectionReport } from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { InsecticideApplication } from '@/sharedinterfaces/pesticides/insecticide/insecticideApplication.interface';
import { getVillageName, getMandalName, getDistrictName, formattedDate } from '@/components/utils/helpers';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { InsecticideAddress } from '@/sharedinterfaces/pesticides/insecticide/insecticideAddress.interface';
import { savePdf } from '@/components/utils/getPdf';
import { setPdfInInspectionReport } from '../../seed/reports/inspectionReport';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { SeasonalInspection } from '@/sharedinterfaces/seasonal/seasonalInspection.interface';
import { updateSeasonalInspectionWithInspectionDoc } from '@/actions/seasonal/seasonalInspections';

export async function generateRetailInspectionReport(
    id: string,
    token: string,
    isSeasonal: boolean = false,
    seasonalInspectionData?: SeasonalInspection
) {
    try {
        const staff = await preAuthorizeStaff(token);
        const staffName = staff?.name;
        const staffDesignation = staff?.username?.split('_')[0] || '';
        const date = new Date();
        const formattedString = await formattedDate(date);
        const applicationStatus = isSeasonal ? null : await findApplicationStatusById(id, token);
        const data: PesticidesInsecticideInspectionReport =
            isSeasonal && seasonalInspectionData
                ? seasonalInspectionData?.inspectionData
                : applicationStatus
                  ? JSON.parse(JSON.stringify(applicationStatus?.verificationData))
                  : null;
        const application: InsecticideApplication = applicationStatus
            ? JSON.parse(JSON.stringify(applicationStatus?.application))
            : null;
        const pdfDoc = await PDFDocument.create();
        let page = pdfDoc.addPage([595, 842]);
        let { width, height } = page.getSize();
        const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
        const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
        const imageBytes = await fs.readFile('./public/assets/ap-logo-new.png');
        const image = await pdfDoc.embedPng(imageBytes);
        const tickMark = await fs.readFile('./public/assets/Check-2.png');
        const tickMarkBytes = await pdfDoc.embedPng(tickMark);
        let yPosition = height - 50;
        const lineHeight = 22;
        const marginBottom = 50;

        const addNewPage = () => {
            page = pdfDoc.addPage([595, 842]);
            ({ width, height } = page.getSize());
            yPosition = height - 50;
        };
        const formatAddress = (
            input: Address | Address[] | InsecticideAddress | InsecticideAddress[] | undefined
        ): string | string[] => {
            if (!input) return '';

            const extractAddress = (addr: Address | InsecticideAddress): Address => {
                return 'address' in addr ? addr.address : addr;
            };

            const format = (address: Address): string => {
                return [
                    address.doorNo,
                    address.location,
                    address.vtc ? getVillageName(address.district ?? '', address.mmc ?? '', address.vtc) : '',
                    address.mmc ? getMandalName(address.district ?? '', address.mmc) : '',
                    address.district ? getDistrictName(address.district) : '',
                    address.state || 'Andhra Pradesh',
                    address.pinCode ? `Pin Code: ${address.pinCode}` : '',
                ]
                    .filter(Boolean)
                    .join(', ');
            };

            if (Array.isArray(input)) {
                return input.map((item) => format(extractAddress(item)));
            } else {
                return format(extractAddress(input));
            }
        };

        const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth: number = width - 140) => {
            if (yPosition <= marginBottom) addNewPage();

            if (maxWidth) {
                const words = text.split(' ');
                let line = '';
                for (const word of words) {
                    const testLine = line + word + ' ';
                    const testWidth = font.widthOfTextAtSize(testLine, size);
                    if (testWidth > maxWidth) {
                        page.drawText(line, { x, y: yPosition, size, font });
                        yPosition -= lineHeight;
                        line = word + ' ';
                    } else {
                        line = testLine;
                    }
                }
                if (line.trim().length > 0) {
                    page.drawText(line, { x, y: yPosition, size, font });
                    yPosition -= lineHeight;
                }
            } else {
                page.drawText(text, { x, y: yPosition, size, font });
                yPosition -= lineHeight;
            }
        };
        const drawSignatureBlock = (
            page: PDFPage,
            containerX: number,
            containerY: number,
            staffName: string,
            staffDesignation: string,
            date: string, // Expect a pre-formatted date string
            tickMarkBytes: any
        ): number => {
            const tickMarkWidth = 45;
            const tickMarkHeight = 45;
            const lineHeight = 22;

            if (containerY <= marginBottom + 50) {
                addNewPage();
                containerY = yPosition;
            }

            page.drawImage(tickMarkBytes, {
                x: containerX - 55, // Tick mark to the left of x: 400 (i.e., 400 - 55 = 345)
                y: containerY - tickMarkHeight + 5,
                width: tickMarkWidth,
                height: tickMarkHeight,
                opacity: 0.9,
            });

            page.drawText('Digitally Signed By Inspecting Officer', {
                x: containerX, // Keep at x: 400
                y: containerY,
                size: 14,
                font: regularFont,
            });
            page.drawText(`${staffName.toUpperCase()}, ${staffDesignation}`, {
                x: containerX, // Keep at x: 400
                y: containerY - lineHeight,
                size: 12,
                font: boldFont,
            });
            page.drawText(`Date : ${date}`, {
                x: containerX, // Keep at x: 400
                y: containerY - lineHeight * 2,
                size: 14,
                font: regularFont,
            });

            return containerY - lineHeight * 3;
        };
        const drawImage = () => {
            if (yPosition <= marginBottom + 50) addNewPage();
            page.drawImage(image, {
                x: (width - 50) / 2,
                y: height - 60,
                width: 50,
                height: 50,
            });
            yPosition -= 20;
        };
        function wrapText(text: string, maxWidth: number, font: PDFFont, fontSize: number): string[] {
            const words = text.split(' ');
            const lines: string[] = [];
            let currentLine = '';

            for (const word of words) {
                const testLine = currentLine + word + ' ';
                const testWidth = font.widthOfTextAtSize(testLine, fontSize);
                if (testWidth > maxWidth) {
                    lines.push(currentLine.trim());
                    currentLine = word + ' ';
                } else {
                    currentLine = testLine;
                }
            }
            if (currentLine.trim().length > 0) {
                lines.push(currentLine.trim());
            }
            return lines;
        }

        const drawInspectionTable = (data: any[], x: number, y: number) => {
            const columnWidths = [30, 250, 220];
            const lineHeight = 15;

            data.forEach((row) => {
                const keyLines = wrapText(row.key, columnWidths[1] - 12, regularFont, 12);
                let valueLines: string[] = [];

                if (Array.isArray(row.value)) {
                    row.value.forEach((val: string, index: number) => {
                        const wrapped = wrapText(`${index + 1}. ${val.trim()}`, columnWidths[2] - 12, regularFont, 12);
                        valueLines.push(...wrapped, '');
                    });
                } else {
                    valueLines = wrapText(String(row.value ?? ''), columnWidths[2] - 12, regularFont, 12);
                }

                const maxLines = Math.max(keyLines.length, valueLines.length);
                const adjustedRowHeight = maxLines * lineHeight + 10;

                // ✅ PAGE BREAK CHECK BEFORE DRAWING THE ROW
                if (y - adjustedRowHeight <= 50) {
                    addNewPage();
                    y = height - 50; // Reset Y for new page
                }

                // Now draw row safely (will always fit on page)
                let xPosition = x;

                // Number cell
                page.drawRectangle({
                    x: xPosition,
                    y: y - adjustedRowHeight,
                    width: columnWidths[0],
                    height: adjustedRowHeight,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                });
                page.drawText(`${row.number}`, {
                    x: xPosition + 5,
                    y: y - 15,
                    size: 10,
                    font: regularFont,
                    color: rgb(0, 0, 0),
                });

                // Key cell
                xPosition += columnWidths[0];
                page.drawRectangle({
                    x: xPosition,
                    y: y - adjustedRowHeight,
                    width: columnWidths[1],
                    height: adjustedRowHeight,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                });
                let keyY = y - 15;
                keyLines.forEach((line) => {
                    page.drawText(line, {
                        x: xPosition + 5,
                        y: keyY,
                        size: 10,
                        font: regularFont,
                        color: rgb(0, 0, 0),
                    });
                    keyY -= lineHeight;
                });

                // Value cell
                xPosition += columnWidths[1];
                page.drawRectangle({
                    x: xPosition,
                    y: y - adjustedRowHeight,
                    width: columnWidths[2],
                    height: adjustedRowHeight,
                    borderWidth: 1,
                    borderColor: rgb(0, 0, 0),
                });
                let valueY = y - 15;
                valueLines.forEach((line) => {
                    page.drawText(line, {
                        x: xPosition + 5,
                        y: valueY,
                        size: 10,
                        font: regularFont,
                        color: rgb(0, 0, 0),
                    });
                    valueY -= lineHeight + 3;
                });

                // Move Y down after drawing the row
                y -= adjustedRowHeight;
            });

            return y;
        };

        const formatDate = (date: string | number | Date): string => {
            if (!date) return '';
            const validDate = new Date(date);

            if (isNaN(validDate.getTime())) {
                throw new Error('Invalid date provided to formatDate');
            }

            const day = String(validDate.getDate()).padStart(2, '0');
            const month = String(validDate.getMonth() + 1).padStart(2, '0');
            const year = validDate.getFullYear();

            return `${day}-${month}-${year}`; // DD-MM-YYYY
        };

        const firmName = isSeasonal
            ? data.nameOfThePerson
            : JSON.parse(JSON.stringify(application.formData))?.insecticideFirmDetails?.firmName;
        console.log(data, 'InspectionReport ===================');
        const inspectionData = [
            { number: 1, key: 'Date of the Inspection', value: `${formatDate(data.dateOfInspection ?? '')}` },
            { number: 2, key: 'Name of the Dealer', value: `${firmName}` },
            { number: 3, key: 'License Number', value: `${data.licenseNumber}` },
            { number: 4, key: 'a) Sale point address', value: `${formatAddress(data.saleAddress)}` },
            { number: '', key: 'b) Storage address', value: `${formatAddress(data.godownAddress)}` },
            {
                number: 5,
                key: 'Whether the applicant is eligible under exemption from educational qualifications as per the Rule 10(1-A) of Insecticide Rule, 1971?',
                value: `${data.saleInspectionDetails?.isEligibleForEducationalExemption ? 'YES' : 'NO'}`,
            },
            {
                number: 6,
                key: 'If No., Whether the Responsible person engaged has prescribed qualification as per the Rule 10 (1-A) of Rule, 1971',
                value: `${data.saleInspectionDetails?.hasResponsiblePersonQualification ?? 'N/A'}`,
            },
            {
                number: 7,
                key: 'Whether the Applicant has paid prescribed fee/ submitted challan as per the Rule 10 (2) of Insecticide Rules, 1971?',
                value: `${data.saleInspectionDetails?.hasApplicantPaidChallanFee ? 'YES' : 'NO'}`,
            },
            {
                number: 8,
                key: 'Whether the Godown(s) is/are suitable for storage pesticides?',
                value: `${data.saleInspectionDetails?.isGodownSuitableForPesticideStorage ? 'YES' : 'NO'}`,
            },
            {
                number: 9,
                key: 'Whether food articles are also stored in any of the above premises?',
                value: `${data.saleInspectionDetails?.isFoodStoredInPremises ? 'YES' : 'NO'}`,
            },
            {
                number: 10,
                key: 'Whether the Godown(s) is/well ventilated?',
                value: `${data.saleInspectionDetails?.isGodownWellVentilated ? 'YES' : 'NO'}`,
            },
            {
                number: 11,
                key: 'Whether the Godown(s) is/with sufficient storage space?',
                value: `${data.saleInspectionDetails?.hasGodownSufficientStorageSpace ? 'YES' : 'NO'}`,
            },
            {
                number: 12,
                key: 'If Yes, approximate area of storage space in square Foot.',
                value: `${data.saleInspectionDetails?.approximateStorageSpaceAreaSqFt ? `${data.saleInspectionDetails?.storageSpaceAreaSqFt}` : 'NO'}`,
            },
            {
                number: 13,
                key: 'Recommendations',
                value: (() => {
                    const recommendations = data?.saleInspectionDetails?.inspectionDetails || [];
                    if (recommendations.length === 0) return 'N/A';

                    return recommendations.map((item: any) => {
                        if (item.recommended)
                            return `YES, Recommeded for issue of License, ${item.inspectorName || 'N/A'} ${item.inspectorDesignation || 'N/A'}`;
                        else return `NO, ${item.reason || 'No reason provided'} ${item.inspectorName || 'N/A'}`;
                    });
                })(),
            },
        ];
        drawImage();
        drawText(
            'GOVERNMENT OF ANDHRA PRADESH',
            width / 2 - boldFont.widthOfTextAtSize('GOVERNMENT OF ANDHRA PRADESH', 12) / 2,
            12,
            boldFont
        );
        drawText(
            'DEPARTMENT OF AGRICULTURE',
            width / 2 - boldFont.widthOfTextAtSize('DEPARTMENT OF AGRICULTURE', 12) / 2,
            12,
            boldFont
        );
        drawText(
            'INSPECTION PROFORMA FOR PESTICIDE RETAIL OUTTLET WHILE ISSUE',
            width / 2 - boldFont.widthOfTextAtSize('INSPECTION PROFORMA FOR PESTICIDE RETAIL OUTTLET WHILE ISSUE', 12) / 2,
            12,
            boldFont
        );
        page.drawLine({
            start: {
                x:
                    width / 2 -
                    boldFont.widthOfTextAtSize('INSPECTION PROFORMA FOR PESTICIDE RETAIL OUTTLET WHILE ISSUE', 12) / 2 -
                    5,
                y: height - 120,
            },
            end: {
                x:
                    width / 2 +
                    boldFont.widthOfTextAtSize('INSPECTION PROFORMA FOR PESTICIDE RETAIL OUTTLET WHILE ISSUE', 12) / 2 +
                    5,
                y: height - 120,
            },
            thickness: 1,
            color: rgb(0, 0, 0),
        });
        drawText('OF NEW LICENSE', width / 2 - boldFont.widthOfTextAtSize('OF NEW LICENSE', 12) / 2, 12, boldFont);
        page.drawLine({
            start: { x: width / 2 - boldFont.widthOfTextAtSize('OF NEW LICENSE', 12) / 2 - 5, y: height - 140 },
            end: { x: width / 2 + boldFont.widthOfTextAtSize('OF NEW LICENSE', 12) / 2 + 5, y: height - 140 },
            thickness: 1,
            color: rgb(0, 0, 0),
        });
        yPosition = drawInspectionTable(inspectionData, 50, yPosition);
        addNewPage();
        yPosition = height - 50;

        drawText('Name of the Insecticide Inspector with Designation: ', 50);
        yPosition -= 20;

        yPosition = drawSignatureBlock(page, 360, yPosition, staffName, staffDesignation, formattedString, tickMarkBytes);
        const pdfBytes = await pdfDoc.save();
        const document = await savePdf(
            pdfBytes,
            'inspectionReport',
            id,
            'INSPECTION PROFORMA FOR PESTICIDE RETAIL OUTTLET WHILE ISSUE'
        );
        if (isSeasonal && seasonalInspectionData) {
            if (seasonalInspectionData.inspectionData) {
                seasonalInspectionData.inspectionData.seasonalInpsectionDoc = document;
            }
            return await updateSeasonalInspectionWithInspectionDoc(
                seasonalInspectionData?.id,
                seasonalInspectionData,
                token as string
            );
        }
        if (applicationStatus) {
            await setPdfInInspectionReport(applicationStatus, document, token);
        }
        const base64string = Buffer.from(pdfBytes).toString('base64');
        const formPdfWithData: FormPdfWithData = {
            formName: 'PCO',
            pdf: pdfBytes,
            base64: base64string,
            formData: JSON.parse(JSON.stringify(inspectionData)),
        };
        return formPdfWithData;
    } catch (error) {
        console.error('Error generating NOC Form B:', error);
        throw new Error(error instanceof Error ? error.message : 'Error generating NOC Form B');
    }
}
