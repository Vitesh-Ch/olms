'use server';
import { PDFDocument, PDFFont, rgb, StandardFonts, PDFPage, PDFImage } from 'pdf-lib';
import fs, { stat } from 'fs/promises';
import { FormPdfWithData } from '@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface';
import { getDistrictName, getMandalName, getVillageName, formattedDate } from '@/components/utils/helpers';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { findApplicationStatusById } from '@/actions/applicationStatus/applicationStatus';
import { PesticidePcoInspectionReport } from '@/sharedinterfaces/pesticides/reports/PesticideInspectionReport.interface';
import { PesticidesFumigationApplication } from '@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationApplication';
import { PesticidesFumigationFormData } from '@/sharedinterfaces/pesticides/Fumigation/PesticidesFumigationFormData';
import { savePdf } from '@/components/utils/getPdf';
import { setPdfInInspectionReport } from '../../seed/reports/inspectionReport';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import sharp from 'sharp';
import imageSize from 'image-size';
import { getSafeFilePath } from '@/actions/documents/uploadedImage';
import { SeasonalInspection } from '@/sharedinterfaces/seasonal/seasonalInspection.interface';
import { updateSeasonalInspectionWithInspectionDoc } from '@/actions/seasonal/seasonalInspections';
import { findLicenseByID } from '@/actions/license/license';

const equipmentName: { [key: string]: string } = {
    fumigationCovers: 'Fumigation covers (Tarpaulin) Low density polythene films or Rubberized polythene sheets',
    sandSnakes: 'Sand snakes',
    hygrometer: 'Hygrometer',
    toolBox: 'Tool box',
    adhesiveTape: 'Adhesive Tape (Plastic) ',
    metalProbeALPTablets: 'Metal Probe for introducing ALP tablets',
    gasMask: 'Gas mask (Full vision face mask)',
    canisterALP: 'Canisters for use with ALP or Universal',
    dustMasks: 'Dust masks',
    portableOxgyenCylinder: 'Portable oxygen cylinder with nose and mouth cap',
    firstAidBox: 'First Aid box',
    goggles: 'Goggles',
    gloves: 'Gloves',
    resusciator: 'Resuscitator',
    gumBoats: 'Gum boats',
    phosphineGas: 'Phosphine gas detection strips',
    dragerType: 'Drager type multi- gas detector tubes',
    phosphineAlertnal: 'Phosphine:Alertnal monitor',
    fireExtinguishers: 'Fire extinguishers',
    magnifier: 'Magnifier (pocket type)',
    specimenTubes: 'Specimen tubes',
    plasticSamplingBags: 'Plastic sampling bags',
    gasMonitor: 'Gas monitoring equipment',
    computerAndInternet: 'Computer with mass storage device and internet',
    digitalCameraPhotography: 'Digital Camera having facility of video and photography',
};
const accessories: { [key: string]: string } = {
    fumigationCovers: 'Fumigation sheets (covers)',
    gasLeakChecker: 'Gas Leak Checker',
    halideLeakDetector: 'Halide Leak detector',
    vaporizerLPG: 'Vaporizer fitted with LPG orElectric Heater',
    gasMonitor: 'Gas Monitoring Equipment',
    stopWatch: 'Stopwatch',
    thermometer: 'Thermometer',
    axialFans: 'Axial Fans',
    gasMask: 'Gas Mask',
    selfContainedApparatus: 'Self contained breathing apparatus (SCBA)',
    MBCanApplicator: 'MB can applicator',
    sandSnakes: 'Sand snakes',
    calculator: 'Calculator',
    measuringTape: 'Measuring Tape',
    gasDistributionPipes: 'Gas distribution pipes',
    gasSamplingTube: 'Gas sampling tube/pipes',
    yTConnection: 'Y/T-connections',
    adhesiveTape: 'Adhesive/Sealing tape',
    gasDetector: 'Gas detector tubes',
    pumpGasDetectors: 'Pump for gas detector tubes',
    gloves: 'Gloves',
    Resuscitator: 'Resuscitator',
    toolBox: 'Tool Box',
    firstAidBox: 'First Aid box',
    plasticRopes: 'Plastic ropes (to hold sheets in place)',
    fireExtinguishers: 'Fire Extinguisher',
    ProtectiveApron: 'Protective apron or boiler suit',
};

interface Document {
    id: string;
    key: string;
    url: string;
    name: string;
    label: string;
}

export async function inspectionFormatForNewOrRenewalFumigation(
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
        let license;
        if (isSeasonal) {
            license = await findLicenseByID(seasonalInspectionData?.licenseId as string);
        }
        const applicationStatus = isSeasonal ? null : await findApplicationStatusById(id, token);
        const verificationData: PesticidePcoInspectionReport =
            isSeasonal && seasonalInspectionData
                ? seasonalInspectionData?.inspectionData
                : JSON.parse(JSON.stringify(applicationStatus?.verificationData));
        console.log('verificationData888888888', JSON.stringify(verificationData, null, 2));
        const application: PesticidesFumigationApplication = isSeasonal
            ? null
            : JSON.parse(JSON.stringify(applicationStatus?.application));
        const formData: PesticidesFumigationFormData =
            isSeasonal && license
                ? JSON.parse(JSON.stringify(license.licenseData))
                : JSON.parse(JSON.stringify(application.formData));
        const aluminiumPhosphideEquipment = verificationData.saleInspectionDetails?.aluminiumPhosphideEquipment;
        const methylBromideEquipment = verificationData.saleInspectionDetails?.methylBromideEquipment;
        const inspectionDetails = verificationData.saleInspectionDetails?.inspectionDetails;
        const premisesPhoto = verificationData?.saleInspectionDetails?.premisesPhoto as Document[] | undefined;

        let inspectionDetailsTableData: string[][] = [];
        if (inspectionDetails && Array.isArray(inspectionDetails) && inspectionDetails.length > 0) {
            inspectionDetailsTableData = [
                ['S.No', 'Name of Inspector', 'Designation', 'Recommended', 'Reason'],
                ...inspectionDetails
                    .map((inspectionDetail, index) => [
                        (index + 1).toString(),
                        inspectionDetail?.inspectorName || '',
                        inspectionDetail?.inspectorDesignation || '',
                        inspectionDetail?.recommended ? 'Yes' : 'No',
                        inspectionDetail?.reason || '',
                    ])
                    .filter((row) => row && Array.isArray(row)), // Filter out any invalid rows
            ];
        }
        let aluminiumPhosphideEquipmentTableData: string[][] = [];
        if (aluminiumPhosphideEquipment) {
            aluminiumPhosphideEquipmentTableData.push([
                'S.No',
                'Equipment',
                'Specification including ISI, if any',
                'Minimum No. of Units',
                'Purpose',
                'No. of units available',
            ]);
            let index = 1;
            for (const [key, value] of Object.entries(aluminiumPhosphideEquipment)) {
                // Skip fumigationCovers as it's a special nested structure
                if (key === 'fumigationCovers' && value && typeof value === 'object' && 'dropDown' in value) {
                    // Handle fumigationCovers separately if needed
                    continue;
                }
                // Ensure value is an object with the expected properties
                if (
                    value &&
                    typeof value === 'object' &&
                    ('specifications' in value || 'minUnits' in value || 'purpose' in value || 'availableUnits' in value)
                ) {
                    aluminiumPhosphideEquipmentTableData.push([
                        index.toString(),
                        equipmentName[key] || key,
                        (value as any).specifications || '',
                        (value as any).minUnits || '',
                        (value as any).purpose || '',
                        (value as any).availableUnits || '',
                    ]);
                    index++;
                }
            }
        }

        let methylBromideEquipmentTableData: string[][] = [];
        if (methylBromideEquipment) {
            methylBromideEquipmentTableData.push([
                'S.No',
                'Name of Equipment/Accessories ',
                'Specifications',
                'No. of units available',
            ]);
            let index = 1;
            for (const [key, value] of Object.entries(methylBromideEquipment)) {
                // Ensure value is an object with the expected properties
                if (value && typeof value === 'object' && ('specifications' in value || 'availableUnits' in value)) {
                    methylBromideEquipmentTableData.push([
                        index.toString(),
                        accessories[key] || key,
                        (value as any).specifications || '',
                        (value as any).availableUnits || '',
                    ]);
                    index++;
                }
            }
        }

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
        let startX = 50;

        const addNewPage = () => {
            page = pdfDoc.addPage([595, 842]);
            ({ width, height } = page.getSize());
            yPosition = height - 50;
        };
        const drawText = (text: string, x: number, size = 14, font = regularFont, maxWidth: number = width - 140) => {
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

        const processImage = async (filePath: string, pdfDoc: PDFDocument): Promise<PDFImage> => {
            await stat(filePath);
            const fileExtension = filePath.split('.').pop()?.toLowerCase();
            const buffer = await fs.readFile(filePath);
            const dimensions = imageSize(buffer);
            if (!dimensions.type || !['png', 'jpg', 'jpeg'].includes(dimensions.type)) {
                const convertedBuffer = await sharp(buffer).png().toBuffer();
                return await pdfDoc.embedPng(convertedBuffer);
            } else if (dimensions.type === 'png') {
                return await pdfDoc.embedPng(buffer);
            } else if (['jpg', 'jpeg'].includes(dimensions.type)) {
                return await pdfDoc.embedJpg(buffer);
            } else {
                throw new Error(`Unsupported image format: ${dimensions.type}`);
            }
        };
        const multipleImages = async (
            premisesPhoto: { id: string; key: string; url: string; name: string; label: string }[],
            pdfDoc: PDFDocument
        ): Promise<PDFImage[]> => {
            const images: PDFImage[] = [];

            try {
                const photoItems = premisesPhoto.filter((item) => item.key === 'premisesPhoto');

                for (const photo of photoItems) {
                    try {
                        const safeFilePath = await getSafeFilePath(photo.url);
                        const processedImage = await processImage(safeFilePath, pdfDoc);
                        if (processedImage) images.push(processedImage);
                    } catch (error) {
                        console.error(`Error processing image ${photo.name}:`, error);
                    }
                }
            } catch (error) {
                console.error('Error generating inspection images:', error);
            }

            return images;
        };

        const drawMultipleImages = (images: PDFImage[]) => {
            if (!images || images.length === 0) return;

            const title = 'Inspection Site Photos';
            const titleWidth = boldFont.widthOfTextAtSize(title, 14);

            for (let i = 0; i < images.length; i += 2) {
                addNewPage();

                // Page title
                page.drawText(title, {
                    x: width / 2 - titleWidth / 2,
                    y: height - 60,
                    size: 14,
                    font: boldFont,
                    color: rgb(0, 0, 0),
                });

                // Draw first image
                const firstImage = images[i];
                const imageWidth = width * 0.8;
                const imageHeight = height * 0.35;
                const marginX = (width - imageWidth) / 2;
                let y = height - 120;

                page.drawImage(firstImage, {
                    x: marginX,
                    y: y - imageHeight,
                    width: imageWidth,
                    height: imageHeight,
                });

                // Draw second image (if available)
                const secondImage = images[i + 1];
                if (secondImage) {
                    const secondY = y - imageHeight - 60;
                    page.drawImage(secondImage, {
                        x: marginX,
                        y: secondY - imageHeight,
                        width: imageWidth,
                        height: imageHeight,
                    });
                }
            }

            // Reset yPosition if needed
            yPosition = height - 40;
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
        const wrapText = (text: string, maxWidth: number, font: PDFFont, fontSize: number): string[] => {
            const cleanedText = text.replace(/\n/g, ' ').replace(/\r/g, '');
            const words = cleanedText.split(' ');
            const lines: string[] = [];
            let line = '';

            words.forEach((word) => {
                const testLine = line + word + ' ';
                const testWidth = font.widthOfTextAtSize(testLine, fontSize);
                if (testWidth > maxWidth) {
                    lines.push(line.trim());
                    line = word + ' ';
                } else {
                    line = testLine;
                }
            });

            if (line.trim().length > 0) {
                lines.push(line.trim());
            }

            return lines;
        };
        const drawTable = (startY: number, tableData: any[][], regularFont: any, boldFont: any, columnWidths: number[]) => {
            let currentY = startY;

            // Validate tableData
            if (!tableData || !Array.isArray(tableData) || tableData.length === 0) {
                console.warn('Invalid tableData provided to drawTable');
                return;
            }

            // Separate headers and rows
            const [headers, ...rows] = tableData;

            // Validate headers
            if (!headers || !Array.isArray(headers)) {
                console.warn('Invalid headers in tableData');
                return;
            }

            // Calculate row heights dynamically based on wrapped text
            const calculateRowHeight = (row: any[]) => {
                if (!row || !Array.isArray(row) || row.length === 0) {
                    return lineHeight; // Return default height if row is invalid or empty
                }
                const heights = row.map((cell, colIndex) => {
                    const cellText = cell?.toString() || '';
                    const columnWidth = columnWidths[colIndex] || 100; // Fallback width
                    return wrapText(cellText, columnWidth - 10, regularFont, 14).length;
                });
                const maxHeight = heights.length > 0 ? Math.max(...heights) : 1;
                return maxHeight * lineHeight;
            };

            const headerHeight = calculateRowHeight(headers);
            const rowHeights = (rows && Array.isArray(rows) ? rows : []).map((row) => calculateRowHeight(row));

            const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0);

            // Helper function to draw headers
            const drawHeaders = (y: number) => {
                // Draw horizontal line at the top of the header row
                page.drawLine({
                    start: { x: startX, y },
                    end: { x: startX + tableWidth, y },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });
                let xOffset = startX;
                headers.forEach((header, colIndex) => {
                    const wrappedLines = wrapText(header?.toString(), columnWidths[colIndex] - 10, boldFont, 14);
                    let textY = y - 15;

                    wrappedLines.forEach((line) => {
                        page.drawText(line, {
                            x: xOffset + 5,
                            y: textY,
                            size: 14,
                            font: boldFont,
                            color: rgb(0, 0, 0),
                        });
                        textY -= lineHeight; // Move text position for next line
                    });

                    // Draw vertical line (column separator)
                    page.drawLine({
                        start: { x: xOffset, y },
                        end: { x: xOffset, y: y - headerHeight },
                        thickness: 0.5,
                        color: rgb(0, 0, 0),
                    });

                    xOffset += columnWidths[colIndex];
                });

                // Draw the final vertical line for the last column
                page.drawLine({
                    start: { x: xOffset, y },
                    end: { x: xOffset, y: y - headerHeight },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                return y - headerHeight; // Return updated Y position
            };
            // Draw headers for the initial table
            currentY = drawHeaders(currentY);

            // Draw table row by row, ensuring proper pagination
            const validRows = rows && Array.isArray(rows) ? rows : [];
            let rowIndex = 0;
            while (rowIndex < validRows.length) {
                // If current row does not fit on the current page, add a new page and draw headers
                if (currentY - rowHeights[rowIndex] < marginBottom) {
                    // Draw bottom horizontal line
                    page.drawLine({
                        start: { x: startX, y: currentY },
                        end: { x: startX + tableWidth, y: currentY },
                        thickness: 0.5,
                        color: rgb(0, 0, 0),
                    });

                    addNewPage();
                    currentY = drawHeaders(yPosition); // Draw headers on the new page
                }

                // Draw horizontal line (row separator)
                page.drawLine({
                    start: { x: startX, y: currentY },
                    end: { x: startX + tableWidth, y: currentY },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                // Draw row content
                let xOffset = startX;
                const currentRow = validRows[rowIndex];
                if (!currentRow || !Array.isArray(currentRow)) {
                    rowIndex++;
                    continue;
                }
                currentRow.forEach((cell, colIndex) => {
                    const wrappedLines = wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 14);
                    let textY = currentY - 15;

                    wrappedLines.forEach((line) => {
                        page.drawText(line, {
                            x: xOffset + 5,
                            y: textY,
                            size: 14,
                            font: regularFont,
                            color: rgb(0, 0, 0),
                        });
                        textY -= lineHeight; // Move text position for next line
                    });

                    // Draw vertical line (column separator)
                    page.drawLine({
                        start: { x: xOffset, y: currentY },
                        end: { x: xOffset, y: currentY - rowHeights[rowIndex] },
                        thickness: 0.5,
                        color: rgb(0, 0, 0),
                    });

                    xOffset += columnWidths[colIndex];
                });

                // Draw the final vertical line for the last column
                page.drawLine({
                    start: { x: xOffset, y: currentY },
                    end: { x: xOffset, y: currentY - rowHeights[rowIndex] },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                // Move Y position for the next row
                currentY -= rowHeights[rowIndex];
                rowIndex++;
            }

            // Draw bottom horizontal line
            page.drawLine({
                start: { x: startX, y: currentY },
                end: { x: startX + tableWidth, y: currentY },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            yPosition = currentY - 20;
        };
        const formatAddress = (input: Address | Address[]): string | string[] => {
            if (!input) return '';

            const format = (address: Address): string => {
                return [
                    address.doorNo ? `D.No:-${address.doorNo}` : '',
                    address.location,
                    address.vtc ? getVillageName(address.district ?? '', address.mmc ?? '', address.vtc) : '',
                    address.mmc ? getMandalName(address.district ?? '', address.mmc) : '',
                    address.district ? getDistrictName(address.district) : '',
                    address.state ? address.state : 'Andhra Pradesh',
                    `Pin Code: ${address.pinCode}`,
                ]
                    .filter(Boolean)
                    .join(', ');
            };

            if (Array.isArray(input)) {
                return input.map((addr) => format(addr));
            } else {
                return format(input);
            }
        };
        const drawGroupedInspectionTable = (data: any[], x: number, y: number) => {
            const columnWidths = [45, 250, 250];
            const lineHeight = 16;
            const textSize = 10;
            const headerRow = { number: 'S.NO', key: 'Details to be checked', value: '' };
            const headerHeight = lineHeight + 10;
            let xPosition = x;
            page.drawRectangle({
                x: xPosition,
                y: y - headerHeight,
                width: columnWidths[0],
                height: headerHeight,
                borderWidth: 1,
                borderColor: rgb(0, 0, 0),
            });
            page.drawText(headerRow.number, {
                x: xPosition + columnWidths[0] / 2 - boldFont.widthOfTextAtSize(headerRow.number, textSize) / 2,
                y: y - 15,
                size: 14,
                font: boldFont,
                color: rgb(0, 0, 0),
            });
            xPosition += columnWidths[0];
            page.drawRectangle({
                x: xPosition,
                y: y - headerHeight,
                width: columnWidths[1],
                height: headerHeight,
                borderWidth: 1,
                borderColor: rgb(0, 0, 0),
            });
            page.drawText(headerRow.key, {
                x: xPosition + columnWidths[1] / 2 - boldFont.widthOfTextAtSize(headerRow.key, textSize) / 2,
                y: y - 15,
                size: 14,
                font: boldFont,
                color: rgb(0, 0, 0),
            });
            xPosition += columnWidths[1];
            page.drawRectangle({
                x: xPosition,
                y: y - headerHeight,
                width: columnWidths[2],
                height: headerHeight,
                borderWidth: 1,
                borderColor: rgb(0, 0, 0),
            });
            page.drawText(headerRow.value, {
                x: xPosition + columnWidths[2] / 2 - boldFont.widthOfTextAtSize(headerRow.value, textSize) / 2,
                y: y - 15,
                size: textSize,
                font: boldFont,
                color: rgb(0, 0, 0),
            });
            y -= headerHeight;

            data.forEach((row) => {
                xPosition = x;
                if (row.subRows && row.subRows.length > 0) {
                    const subRowHeights = row.subRows.map((subRow: { [x: string]: string; key: string }) => {
                        const keyLines = wrapText(subRow.key, columnWidths[1] - 10, regularFont, textSize);
                        const valueLines = wrapText(subRow.value || '', columnWidths[2] - 10, regularFont, textSize);
                        return Math.max(keyLines.length, valueLines.length) * lineHeight + 10;
                    });
                    const totalGroupHeight = subRowHeights.reduce((a: any, b: any) => a + b, 0);
                    page.drawRectangle({
                        x: xPosition,
                        y: y - totalGroupHeight,
                        width: columnWidths[0],
                        height: totalGroupHeight,
                        borderWidth: 1,
                        borderColor: rgb(0, 0, 0),
                    });
                    page.drawText(`${row.number}`, {
                        x: xPosition + 5,
                        y: y - 15,
                        size: textSize,
                        font: regularFont,
                        color: rgb(0, 0, 0),
                    });
                    xPosition += columnWidths[0];
                    row.subRows.forEach((subRow: { key: string; value: string }, index: any) => {
                        const keyLines = wrapText(subRow.key, columnWidths[1] - 10, regularFont, textSize);
                        const valueLines = wrapText(subRow.value, columnWidths[2] - 10, regularFont, textSize);
                        const subRowHeight = Math.max(keyLines.length, valueLines.length) * lineHeight + 10;
                        page.drawRectangle({
                            x: xPosition,
                            y: y - subRowHeight,
                            width: columnWidths[1],
                            height: subRowHeight,
                            borderWidth: 1,
                            borderColor: rgb(0, 0, 0),
                        });
                        let keyY = y - 15;
                        keyLines.forEach((line) => {
                            page.drawText(line, {
                                x: xPosition + 5,
                                y: keyY,
                                size: textSize,
                                font: regularFont,
                                color: rgb(0, 0, 0),
                            });
                            keyY -= lineHeight;
                        });
                        page.drawRectangle({
                            x: xPosition + columnWidths[1],
                            y: y - subRowHeight,
                            width: columnWidths[2],
                            height: subRowHeight,
                            borderWidth: 1,
                            borderColor: rgb(0, 0, 0),
                        });
                        let valueY = y - 15;
                        valueLines.forEach((line) => {
                            page.drawText(line, {
                                x: xPosition + columnWidths[1] + 5,
                                y: valueY,
                                size: textSize,
                                font: regularFont,
                                color: rgb(0, 0, 0),
                            });
                            valueY -= lineHeight;
                        });
                        y -= subRowHeight;
                    });
                } else {
                    const rowHeight = wrapText(row.key, columnWidths[1] - 10, regularFont, textSize).length * lineHeight + 10;
                    page.drawRectangle({
                        x: xPosition,
                        y: y - rowHeight,
                        width: columnWidths[0],
                        height: rowHeight,
                        borderWidth: 1,
                        borderColor: rgb(0, 0, 0),
                    });
                    page.drawText(`${row.number}`, {
                        x: xPosition + 5,
                        y: y - 15,
                        size: textSize,
                        font: regularFont,
                        color: rgb(0, 0, 0),
                    });
                    xPosition += columnWidths[0];
                    page.drawRectangle({
                        x: xPosition,
                        y: y - rowHeight,
                        width: columnWidths[1],
                        height: rowHeight,
                        borderWidth: 1,
                        borderColor: rgb(0, 0, 0),
                    });
                    let keyY = y - 15;
                    wrapText(row.key, columnWidths[1] - 10, regularFont, textSize).forEach((line) => {
                        page.drawText(line, {
                            x: xPosition + 5,
                            y: keyY,
                            size: textSize,
                            font: regularFont,
                            color: rgb(0, 0, 0),
                        });
                        keyY -= lineHeight;
                    });
                    page.drawRectangle({
                        x: xPosition + columnWidths[1],
                        y: y - rowHeight,
                        width: columnWidths[2],
                        height: rowHeight,
                        borderWidth: 1,
                        borderColor: rgb(0, 0, 0),
                    });
                    let valueY = y - 15;
                    wrapText(row.value, columnWidths[2] - 10, regularFont, textSize).forEach((line) => {
                        page.drawText(line, {
                            x: xPosition + columnWidths[1] + 5,
                            y: valueY,
                            size: textSize,
                            font: regularFont,
                            color: rgb(0, 0, 0),
                        });
                        valueY -= lineHeight;
                    });
                    y -= rowHeight;
                }
                if (y <= 50) {
                    addNewPage();
                    y = height - 50;
                }
            });

            return y;
        };
        const applicantDetails = formData.applicantDetails;
        const applicantAddress = formData.applicantAddress;
        const formattedAddress = formatAddress(applicantAddress);
        const siteAddress = formatAddress(verificationData.saleInspectionDetails?.siteAddress || []);
        const operatorTrainingDetails = verificationData.operatorTrainingDetails || [];
        const operatorNames = operatorTrainingDetails
            .map((operator) => operator.operatorFullName)
            .filter(Boolean) // Ensure no empty or undefined names
            .join(', ');
        const operatorQualification = operatorTrainingDetails
            .map((operator) => operator.operatorQualification)
            .filter(Boolean) // Ensure no empty or undefined names
            .join(', ');
        const inspectionData = [
            {
                number: '1',
                subRows: [
                    {
                        key: 'A) Name & Designation of officers who conducted the Inspection',
                        value: `${verificationData.officerName}`,
                    },
                    {
                        key: 'B) Date of Inspection',
                        value: verificationData.inspectionReportDate
                            ? `${new Date(verificationData.inspectionReportDate).toLocaleString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-')}`
                            : 'N/A',
                    },
                    {
                        key: 'C) Name of the commercial pest control operators (Fumigation) firm with address',
                        value: `${verificationData.firmName}, ${siteAddress}`,
                    },
                    {
                        key: 'D) Name of the applicant & Permanent address with phone number',
                        value: `${applicantDetails.fullName}, ${formattedAddress}, Ph.No: ${applicantDetails.mobileNumber}`,
                    },
                    // { key: "E) Designation & correspondence address", value: `` },
                ],
            },
            {
                number: '2',
                subRows: [
                    { key: 'A) Name of the Fumigation operator or Technical person', value: `${operatorNames}` },
                    {
                        key: 'B) Details of qualification of fumigation operator / Technical person',
                        value: `${operatorQualification}`,
                    },
                ],
            },
            {
                number: '4',
                key: 'Stock position of ALP/MB on date with the firm (as physically verified) For Renewal',
                value: `${verificationData.saleInspectionDetails?.ALPAndMBStockOnInspection ? 'YES' : 'NO'}`,
            },
            {
                number: '5',
                key: 'Whether the fumigation/safety Equipment possessed by the firm are in working condition',
                value: `${verificationData.saleInspectionDetails?.fumigationAndSafetyEquipment ? 'YES' : 'NO'}`,
            },
            {
                number: '6',
                key: 'Whether the firm possesses separate place for storage of fumigants',
                value: `${verificationData.saleInspectionDetails?.hasSeparateFumigantStorage ? 'YES' : 'NO'}`,
            },
            {
                number: '7',
                key: 'Principal Certificates attached for inclusion',
                value: `${verificationData.saleInspectionDetails?.arePrincipalCertificatesAttached ? 'YES' : 'NO'}`,
            },
            {
                number: '8',
                key: 'List of the Registers maintained ',
                value: `${verificationData.saleInspectionDetails?.registersMaintained ? 'YES' : 'NO'}`,
            },
            {
                number: '9',
                key: 'List of the Fumigation & Safety equipment',
                value: `${verificationData.saleInspectionDetails?.fumigationAndSafetyEquipment ? 'YES' : 'NO'}`,
            },
            {
                number: '10',
                key: 'Remarks and Recommendations of the inspecting officer',
                value: `${verificationData.saleInspectionDetails?.additionalInfo}`,
            },
        ];
        drawImage();
        drawText(
            'GOVERNMENT OF ANDHRA PRADESH',
            width / 2 - boldFont.widthOfTextAtSize('GOVERNMENT OF ANDHRA PRADESH', 14) / 2,
            14,
            boldFont
        );
        drawText(
            'DEPARTMENT OF AGRICULTURE',
            width / 2 - boldFont.widthOfTextAtSize('DEPARTMENT OF AGRICULTURE', 14) / 2,
            14,
            boldFont
        );
        drawText(
            'PROFORMA FOR THE INSPECTION OF A COMMERCIAL PEST CONTROL',
            width / 2 - boldFont.widthOfTextAtSize('PROFORMA FOR THE INSPECTION OF A COMMERCIAL PEST CONTROL', 14) / 2,
            14,
            boldFont
        );
        drawText(
            'OPERATORATIONS UNIT (FUMIGATION) FOR NEW/RENEWAL',
            width / 2 - boldFont.widthOfTextAtSize('OPERATORATIONS UNIT (FUMIGATION) FOR NEW/RENEWAL', 14) / 2,
            14,
            boldFont
        );
        yPosition = drawGroupedInspectionTable(inspectionData, 35, yPosition);
        yPosition -= 20;
        // drawText("Signature of the Inspecting Officer with Seal", 350);
        drawText('Details of Fumigation Operators/ Technical Person', 72, 14, boldFont);
        drawText('Details of Inspecting officer', 72, 14, boldFont);
        if (inspectionDetailsTableData) {
            drawTable(yPosition, inspectionDetailsTableData, regularFont, boldFont, [50, 100, 100, 100, 90]);
            yPosition -= 20;
        }

        //LIST OF ESSENTIAL EQUIPMENTS FOR ALUMINIUM PHOSPHIDE
        drawText(
            'LIST OF ESSENTIAL EQUIPMENTS FOR ALUMINIUM PHOSPHIDE',
            width / 2 - boldFont.widthOfTextAtSize('LIST OF ESSENTIAL EQUIPMENTS FOR ALUMINIUM PHOSPHIDE', 14) / 2,
            14,
            boldFont
        );
        if (aluminiumPhosphideEquipmentTableData) {
            drawTable(yPosition, aluminiumPhosphideEquipmentTableData, regularFont, boldFont, [50, 100, 100, 75, 90, 75]);
            yPosition -= 20;
        }
        drawText(
            'List of Essential Equipments and Accessories for undertaking MB fumigation',
            width / 2 -
                boldFont.widthOfTextAtSize('List of Essential Equipments and Accessories for undertaking MB fumigation', 14) / 2,
            14,
            boldFont
        );
        if (methylBromideEquipmentTableData) {
            drawTable(yPosition, methylBromideEquipmentTableData, regularFont, boldFont, [50, 150, 200, 90]);
            yPosition -= 20;
        }
        const imagess: PDFImage[] = await multipleImages(premisesPhoto ?? ([] as Document[]), pdfDoc);
        yPosition = drawSignatureBlock(page, 400, yPosition, staffName, staffDesignation, formattedString, tickMarkBytes);
        if (imagess && imagess.length > 0) {
            drawMultipleImages(imagess);
        }
        const pdfBytes = await pdfDoc.save();
        const document = await savePdf(
            pdfBytes,
            'inspectionReport',
            id,
            'PROFORMA FOR THE INSPECTION OF A COMMERCIAL PEST CONTROL'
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
        let res;
        if (applicationStatus) {
            await setPdfInInspectionReport(applicationStatus, document, token);
        }
        console.log('saved application status', res);
        const base64string = Buffer.from(pdfBytes).toString('base64');
        const formPdfWithData: FormPdfWithData = {
            formName: 'PCO',
            pdf: pdfBytes,
            base64: base64string,
            formData: JSON.parse(JSON.stringify(inspectionData)),
        };
        return pdfBytes;
    } catch (error) {
        console.error('Error generating NOC Form B:', error);
        throw new Error(error instanceof Error ? error.message : 'Error generating NOC Form B');
    }
}
