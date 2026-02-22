'use server';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { savePdf } from '@/components/utils/getPdf';
import { formatDate, getDistrictName, getMandalByCode, getMandalName, getVillageName } from '@/components/utils/helpers';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { PDFDocument, PDFImage, rgb, StandardFonts } from 'pdf-lib';
import { getSafeFilePath } from '@/actions/documents/uploadedImage';
import { stat } from 'fs/promises';
import sharp from 'sharp';
import imageSize from 'image-size';
import fs from 'fs/promises';
import { SeasonalInspection, SeedsSeasonalInspectionReport } from '@/sharedinterfaces/seasonal/seasonalInspection.interface';
import { SeasonalSeedStateInspectionReport } from '@/sharedinterfaces/seeds/reports/seasonalSeedStateInspection.interface';
import { SeasonalSeedDealerInspectionReport } from '@/sharedinterfaces/seeds/reports/seasonalSeedDealerInspection.interface';
import { updateSeasonalInspectionWithInspectionDoc } from '@/actions/seasonal/seasonalInspections';

// Function to process image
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

// Function to format address
const formatAddress = (address: Address | undefined): string => {
    if (!address) return '';

    return [
        address.doorNo,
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

// Main function - Handles both dealer and processing/packing unit reports
export const seasonalInspectionReportPreview = async (
    id: string,
    seasonalInspectionReport: SeasonalInspection,
    token: string
) => {
    const staff = await preAuthorizeStaff(token);
    const date = await formatDate(new Date());
    const staffName = staff?.name;
    const staffDesignation = `${staff?.username?.split('_')[0]} (${getMandalByCode(staff.username?.split('_')[1])} Mandal)`;
    const isProcessingPackingUnitReport =
        seasonalInspectionReport.inspectionData && 'nameOfProcessingPackingUnit' in seasonalInspectionReport.inspectionData;

    const pdfDoc = await PDFDocument.create();
    let page = pdfDoc.addPage([595, 842]); // A4 size
    let { width, height } = page.getSize();

    // Embed fonts
    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
    let yPosition = height - 50;
    const lineHeight = 25;
    const marginBottom = 50;
    const startX = 50;

    // Function to add a new page if needed
    const addNewPage = () => {
        page = pdfDoc.addPage([595, 842]);
        ({ width, height } = page.getSize());
        yPosition = height - 50;
    };

    const wrapText = (text: string, maxWidth: number, font: any, fontSize: number): string[] => {
        if (!text) return [];
        const cleanedText = text.replace(/\t/g, '').replace(/\n/g, ' ').replace(/\r/g, '').trim();
        let lines: string[] = [];
        let currentLine = '';

        const splitLongWord = (word: string, maxWidth: number): string[] => {
            const segments: string[] = [];
            let currentSegment = '';
            for (const char of word) {
                const testSegment = currentSegment + char;
                if (font.widthOfTextAtSize(testSegment, fontSize) > maxWidth) {
                    if (currentSegment) segments.push(currentSegment);
                    currentSegment = char;
                } else {
                    currentSegment = testSegment;
                }
            }
            if (currentSegment) segments.push(currentSegment);
            return segments;
        };

        const words = cleanedText.split(' ');
        for (const word of words) {
            if (font.widthOfTextAtSize(word, fontSize) > maxWidth) {
                const segments = splitLongWord(word, maxWidth);
                for (const segment of segments) {
                    const testLine = currentLine ? `${currentLine} ${segment}` : segment;
                    if (font.widthOfTextAtSize(testLine, fontSize) > maxWidth) {
                        if (currentLine) lines.push(currentLine.trim());
                        currentLine = segment;
                    } else {
                        currentLine = testLine;
                    }
                }
            } else {
                const testLine = currentLine ? `${currentLine} ${word}` : word;
                if (font.widthOfTextAtSize(testLine, fontSize) > maxWidth) {
                    if (currentLine) lines.push(currentLine.trim());
                    currentLine = word;
                } else {
                    currentLine = testLine;
                }
            }
        }

        if (currentLine.trim()) lines.push(currentLine.trim());
        return lines;
    };

    // Function to draw table
    const drawTable = (startY: number, tableData: any[][], regularFont: any, boldFont: any, columnWidths: number[]) => {
        let currentY = startY;
        const [headers, ...rows] = tableData;
        const calculateRowHeight = (row: any[]) =>
            Math.max(
                ...row.map(
                    (cell, colIndex) =>
                        wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 12).length * lineHeight
                )
            );

        const headerHeight = calculateRowHeight(headers);
        const rowHeights = rows.map((row) => calculateRowHeight(row));
        const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0);

        const drawHeaders = (y: number) => {
            page.drawLine({
                start: { x: startX, y },
                end: { x: startX + tableWidth, y },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });
            let xOffset = startX;
            headers.forEach((header, colIndex) => {
                const wrappedLines = wrapText(header?.toString(), columnWidths[colIndex] - 10, boldFont, 12);
                let textY = y - 15;

                wrappedLines.forEach((line) => {
                    page.drawText(line, {
                        x: xOffset + 5,
                        y: textY,
                        size: 12,
                        font: boldFont,
                        color: rgb(0, 0, 0),
                    });
                    textY -= lineHeight;
                });

                page.drawLine({
                    start: { x: xOffset, y },
                    end: { x: xOffset, y: y - headerHeight },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                xOffset += columnWidths[colIndex];
            });

            page.drawLine({
                start: { x: xOffset, y },
                end: { x: xOffset, y: y - headerHeight },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            return y - headerHeight;
        };

        currentY = drawHeaders(currentY);

        let rowIndex = 0;
        while (rowIndex < rows.length) {
            const rowHeight = rowHeights[rowIndex];
            if (currentY - rowHeight < marginBottom) {
                page.drawLine({
                    start: { x: startX, y: currentY },
                    end: { x: startX + tableWidth, y: currentY },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                addNewPage();
                currentY = drawHeaders(yPosition);
            }

            page.drawLine({
                start: { x: startX, y: currentY },
                end: { x: startX + tableWidth, y: currentY },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            let xOffset = startX;
            rows[rowIndex].forEach((cell, colIndex) => {
                const wrappedLines = wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 12);
                let textY = currentY - 15;

                wrappedLines.forEach((line) => {
                    page.drawText(line, {
                        x: xOffset + 5,
                        y: textY,
                        size: 12,
                        font: regularFont,
                        color: rgb(0, 0, 0),
                    });
                    textY -= lineHeight;
                });

                page.drawLine({
                    start: { x: xOffset, y: currentY },
                    end: { x: xOffset, y: currentY - rowHeight },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                xOffset += columnWidths[colIndex];
            });

            page.drawLine({
                start: { x: xOffset, y: currentY },
                end: { x: xOffset, y: currentY - rowHeight },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            currentY -= rowHeight;
            rowIndex++;
        }

        page.drawLine({
            start: { x: startX, y: currentY },
            end: { x: startX + tableWidth, y: currentY },
            thickness: 0.5,
            color: rgb(0, 0, 0),
        });

        yPosition = currentY - 20;
    };

    // Function to draw text
    const drawText = (text: string, x: number, size = 12, font = regularFont, maxWidth: number = width - 144) => {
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

    // Function to draw signature
    const drawSignature = () => {
        const sigHeight = 135;
        if (yPosition - sigHeight < marginBottom) {
            addNewPage();
        }

        drawText('Signature and Seal of Seed Inspector', 350, 14, boldFont);
        yPosition -= 10;
        drawText('Digitally Signed By', 350);
        drawText(`${staffName}, ${staffDesignation}`, 350, 12, regularFont, width - 350);
        drawText(`${date}`, 350);
        drawText('Approved', 350);
    };

    // Function to draw image on a new page (with customizable title)
    const drawClosing = (image?: PDFImage, photoTitle?: string) => {
        addNewPage();
        yPosition = height - 50;
        drawSignature();
        if (image) {
            yPosition -= 20;
            const title = photoTitle || 'Address of Premises Inspected (Enclose photograph)';
            const titleWidth = boldFont.widthOfTextAtSize(title, 14);
            page.drawText(title, {
                x: width / 2 - titleWidth / 2,
                y: yPosition,
                size: 14,
                font: boldFont,
                color: rgb(0, 0, 0),
            });
            yPosition -= 30;

            const imageHeight = 0.6 * height;
            if (yPosition - imageHeight < marginBottom) {
                yPosition = height - 50;
            }

            const imageY = yPosition - imageHeight;
            page.drawImage(image, {
                x: 0,
                y: imageY,
                width: width,
                height: imageHeight,
            });

            yPosition = imageY - 20;
        }
    };

    // Process and add photo if available
    let image: PDFImage | undefined;
    const photoUrl = (seasonalInspectionReport.inspectionData as SeedsSeasonalInspectionReport)?.photoAndLocationUpload?.photo
        ?.url;

    if (photoUrl) {
        try {
            const safeFilePath = await getSafeFilePath(photoUrl);
            image = await processImage(safeFilePath, pdfDoc);
        } catch (error) {
            console.error('Error processing image:', error);
        }
    }

    let tableData: any[][];
    let title: string;
    let signatureText: string;
    let pdfFileName: string;

    if (isProcessingPackingUnitReport) {
        // Processing/Packing Unit Report (State Level)
        const data = seasonalInspectionReport.inspectionData as SeasonalSeedStateInspectionReport;

        // Prepare license details
        const licenseDetails = data?.licenseNumber
            ? `${data.licenseNumber}${data.licenseDateOfIssue ? ' - Issued: ' + new Date(data.licenseDateOfIssue).toLocaleDateString() : ''}${data.licenseValidity ? ' - Valid until: ' + new Date(data.licenseValidity).toLocaleDateString() : ''}`
            : 'N/A';

        // Prepare APSSCA details
        const apsscaDetails = data?.apscaRegistrationNo
            ? `${data.apscaRegistrationNo}${data.apscaValidity ? ' - Valid until: ' + new Date(data.apscaValidity).toLocaleDateString() : ''}`
            : 'N/A';

        // Prepare prescribed registers details — fixed boolean comparison
        const prescribedRegistersText =
            data?.prescribedRegistersAvailable === true || data?.prescribedRegistersAvailable === 'NA'
                ? `${data.prescribedRegistersAvailable === true ? 'Yes' : 'NA'}\nA. Seed Processing Register (Basic Register-I): ${data.seedProcessingRegister === true ? 'Yes' : data.seedProcessingRegister === false ? 'No' : 'NA'}\nB. Seed Stock Register: ${data.seedStockRegister === true ? 'Yes' : 'No'}\nC. Foundation Seed Distribution Register: ${data.foundationSeedDistributionRegister === true ? 'Yes' : 'No'}\nD. Processing Details to be furnished to O/o C&DA (As per Annexure-I): ${data.processingDetailsFurnished === true ? 'Yes' : 'No'}\ne. Seed Production Plan to be furnished to O/o C&DA (As per annexure-2): ${data.seedProductionPlanFurnished === true ? 'Yes' : 'No'}`
                : (data?.prescribedRegistersAvailable ?? 'N/A');

        // Fixed field name: customProcessingForWhom → customProcessingFor
        const processingTypeText =
            data?.processingType === 'Custom Processing' || data?.processingType === 'CUSTOM PROCESSING'
                ? `${data.processingType}${data.customProcessingFor ? ' - For: ' + data.customProcessingFor : ''}`
                : (data?.processingType ?? 'N/A');

        // Generate table data for Processing/Packing Unit
        tableData = [
            ['Sl.No', 'Details', 'Remarks'],
            ['1', 'Date of Inspection :', data?.dateOfInspection ? new Date(data.dateOfInspection).toLocaleDateString() : 'N/A'],
            ['2', 'Name of the Seed Processing /Packing Unit :', data?.nameOfProcessingPackingUnit ?? 'N/A'],
            [
                '3',
                'Location of Processing/Packing Unit :',
                data?.locationOfProcessingPackingUnit ? formatAddress(data.locationOfProcessingPackingUnit) : 'N/A',
            ],
            ['4', 'Licence (Issued by Agrl. Dept/Factories Dept/PCB) No. date of issue and validity :', licenseDetails],
            ['5', 'Registration No. of APSSCA, and its validity :', apsscaDetails],
            ['6', 'No. of Units/Machinery available :', data?.numberOfUnitsMachinery ?? 'N/A'],
            ['7', 'Whether Licenses displayed in a prominent place or not :', data?.licensesDisplayed ?? 'N/A'],
            ['8', 'Whether the prescribed registers /Records are available/maintained or otherwise :', prescribedRegistersText],
            [
                '9',
                'Whether all registers, Delivery Challan and bill books are certified by concerned Seed Inspector or not :',
                data?.registersCertifiedByInspector ?? 'N/A',
            ],
            [
                '10',
                'Whether Transfer certificate ( for certified seed and way bill meant for seed receipts for processing are maintained properly or not :',
                data?.transferCertificateMaintained ?? 'N/A',
            ],
            [
                '11',
                'Whether all registers and records are maintained for each seed company separately or not: (for a processing plant acting as a custom Processing plant) :',
                data?.registersMaintainedSeparately ?? 'N/A',
            ], // fixed field name
            [
                '12',
                'Whether processed / unprocessed stocks maintained variety wise. Lot wise with labels :',
                data?.stocksMaintainedVarietyLotWise ?? 'N/A',
            ],
            [
                '13',
                'Whether seed is packed after receipt of germination results or not :',
                data?.seedPackedAfterGermination ?? 'N/A',
            ], // fixed field name
            [
                '14',
                'Whether germination register is available /maintained and required equipment/facility for conducting germination tests are available or not :',
                `${data?.germinationRegisterAvailable ?? 'N/A'}${data?.germinationEquipmentAvailable ? ' - Equipment: ' + data.germinationEquipmentAvailable : ''}`,
            ],
            ['15', 'Whether Form-D is submitted or not :', data?.formDSubmitted ?? 'N/A'],
            [
                '16',
                'Whether processing of own seed or custom processing, If so, for whom they are processing :',
                processingTypeText,
            ],
            [
                '17',
                'Whether sufficient storage space is provided for storage of raw seed/processed seed or not (indicate the storage space available in Sq.ft.) :',
                data?.storageSpaceAvailable ?? 'N/A',
            ],
            ['18', 'Whether sufficient ventilation is provided or not :', data?.sufficientVentilation ?? 'N/A'],
            ['19', 'Whether exhaust fans are provided or not :', data?.exhaustFansProvided ?? 'N/A'],
            ['20', 'Whether disposal of treated seed is properly done or not :', data?.disposalOfTreatedSeed ?? 'N/A'],
            [
                '21',
                'Whether stock register is maintained for seed treatment chemical or not :',
                data?.stockRegisterForTreatmentChemical ?? 'N/A',
            ],
            [
                '22',
                'Whether stock register balance is tallying with ground balance or not :',
                data?.stockRegisterBalanceTallying ?? 'N/A',
            ],
            ['23', 'Whether name of processing unit is displayed or not :', data?.processingUnitNameDisplayed ?? 'N/A'],
            [
                '24',
                'Whether labels on packing material is in prescribed proforma or not :',
                data?.labelsInPrescribedProforma ?? 'N/A',
            ], // fixed field name
            ['25', 'Specific remarks :', data?.specificRemarks ?? 'N/A'],
        ];

        title = 'Seasonal Inspection Report of Seed Processing/Packing Unit';
        signatureText = 'Signature of Inspecting Officer';
        pdfFileName = 'seasonalInspectionReport';
    } else {
        // Dealer Report (District/State - Sale/Storage)
        const data = seasonalInspectionReport.inspectionData as SeasonalSeedDealerInspectionReport;

        // Prepare storage and sale addresses
        const storageAddressText = data?.locationAndPlaceOfBusiness?.storage
            ? formatAddress(data.locationAndPlaceOfBusiness.storage)
            : 'N/A';
        const saleAddressText = data?.locationAndPlaceOfBusiness?.sale
            ? formatAddress(data.locationAndPlaceOfBusiness.sale)
            : 'N/A';

        // Prepare license validity
        const licenseValidityText = data?.licenseValidity
            ? `${data.seedLicenseNo ?? 'N/A'} - Valid until: ${new Date(data.licenseValidity).toLocaleDateString()}`
            : `${data?.seedLicenseNo ?? 'N/A'}`;

        const groundBalancesText =
            data?.groundBalancesTallying || data?.groundBalancesTallying === 'NA'
                ? `${data.groundBalancesTallying ? 'Yes' : data.groundBalancesTallying === 'NA' ? 'NA' : 'N/A'}${data.groundBalancesTallying}`
                : typeof data?.groundBalancesTallying === 'string'
                  ? data.groundBalancesTallying
                  : 'N/A';

        const containersLabeledText =
            data?.containersLabeled === true || data?.containersLabeled === 'NA'
                ? `${data.containersLabeled === true ? 'Yes' : 'NA'}${data.coMarketingList ? '\nCo-marketing observed: ' + data.coMarketingList : ''}`
                : (data?.containersLabeled ?? 'N/A');

        const formDText =
            data?.formDSubmitted === false || data?.formDSubmitted === 'NA'
                ? `${data.formDSubmitted === false ? 'No' : 'NA'}${data.formDFailureDuration ? ' - Failure period: ' + data.formDFailureDuration : ''}`
                : (data?.formDSubmitted ?? 'N/A');

        // Prepare remarks
        const remarksText = data?.remarks || 'N/A';

        // Generate table data for Dealer Report
        tableData = [
            ['Sl.No', 'Details', 'Remarks'],
            [
                '1',
                'Date of Inspection :',
                data?.dateOfInspection ? new Date(data.dateOfInspection).toLocaleDateString() : new Date().toLocaleDateString(),
            ],
            ['2', 'Name of the dealer :', data?.nameOfDealer ?? 'N/A'],
            ['3', 'Location and place of business :', ''],
            ['', 'a) Storage :', storageAddressText],
            ['', 'b) Sale :', saleAddressText],
            ['4', 'Seed License No. and its validity :', licenseValidityText],
            ['5', 'Whether license is displayed in conspicuous place :', data?.licenseDisplayed ?? 'N/A'],
            [
                '6',
                'Whether stock and sale premises are the same as mentioned in the Licence.',
                data?.stockAndSalePremisesSame ?? 'N/A',
            ],
            ['7', 'Suitability of premises for stocking and Sale :', data?.suitabilityOfPremises ?? 'N/A'],
            ['8', 'Whether stock and price Board exhibited :', data?.stockAndPriceBoardExhibited ?? 'N/A'],
            ['9', 'Whether Stock register maintained properly :', data?.stockRegisterMaintained ?? 'N/A'],
            [
                '10',
                'Whether ground balances are tallying with Stock Register. (give brand/Lot wise details separately).',
                groundBalancesText,
            ],
            ['11', 'Whether all Bills/Invoices verified with received seed stocks :', data?.billsInvoicesVerified ?? 'N/A'],
            ['12', 'Verify Source of supply certificate for received seed stocks :', data?.sourceOfSupplyVerified ?? 'N/A'],
            [
                '13',
                'Whether containers are labeled as per the provisions of the Seeds Act,1966 (enclose list if any co-marketing observed in the label)',
                containersLabeledText,
            ],
            [
                '14',
                'Whether the Dealer is informing arrivals of seed before commencement of Sale',
                data?.informingArrivals ?? 'N/A',
            ],
            ['15', 'Whether the Dealer is submitting Form-D regularly if not since how long he has failed.', formDText],
            [
                '16',
                'Whether the Dealer is issuing proper bills to the farmer containing details of brand, lot No., Price, Validity etc.',
                data?.properBillsIssued ?? 'N/A',
            ],
            ['17', 'Whether the dealer is obtained farmers signatures on sale bills :', data?.farmersSignaturesObtained ?? 'N/A'],
            ['18', 'Details of stock detained if any :', data?.stockDetainedDetails ?? 'N/A'],
            ['19', 'Details of stock seized if any :', data?.stockSeizedDetails ?? 'N/A'],
            ['20', 'Details of Seed Samples drawn Crop/Variety Lot No :', data?.seedSamplesDrawn ?? 'N/A'],
            ['21', 'Remarks :', remarksText],
        ];

        title = 'Inspection Report of Sale/ Storage Premises of Seed Dealer';
        signatureText = 'SEED INSPECTOR';
        pdfFileName = 'seasonalInspectionReport';
    }

    // Draw title
    const titleWidth = boldFont.widthOfTextAtSize(title, 16);
    drawText(title, width / 2 - titleWidth / 2, 16, boldFont);
    yPosition -= 10;

    // Draw table
    drawTable(yPosition, tableData, regularFont, boldFont, [50, 240, 255]);

    // Draw closing with signature and photo
    const photoTitle = isProcessingPackingUnitReport
        ? 'Location of Processing/Packing Unit (Enclose photograph)'
        : 'Address of Premises Inspected (Enclose photograph)';
    drawClosing(image, photoTitle);

    // Add signature section
    addNewPage();
    yPosition = height - 50;
    drawText(signatureText, width / 2 - boldFont.widthOfTextAtSize(signatureText, 14) / 2, 14, boldFont);
    yPosition -= 40;

    // Save PDF
    const pdfBytes = await pdfDoc.save();
    const document = await savePdf(pdfBytes, pdfFileName, id);
    if (!document) return;
    console.log('document in seeds pdf', document);
    if (seasonalInspectionReport.inspectionData) {
        if (seasonalInspectionReport.inspectionData) {
            seasonalInspectionReport.inspectionData.seasonalInpsectionDoc = document;
        }
        return await updateSeasonalInspectionWithInspectionDoc(id, seasonalInspectionReport, token as string);
    }

    return pdfBytes;
};
