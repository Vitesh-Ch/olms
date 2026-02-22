'use server'
import { updateApplicationStatusById } from "@/actions/applicationStatus/applicationStatus"
import { preAuthorizeStaff } from "@/actions/staff/authorizeStaff"
import { savePdf } from "@/components/utils/getPdf"
import { formatDate, getDistrictName, getMandalByCode, getMandalName, getVillageName } from "@/components/utils/helpers"
import { Address } from "@/sharedinterfaces/address/address.interface"
import { ApplicationStatus, StepStatus } from "@/sharedinterfaces/applicationStatus/applicationStatus.interface"
import { Document } from "@/sharedinterfaces/document/document.interface"
import { AddressInspectionReport, SeedsInspectionReport } from "@/sharedinterfaces/seeds/reports/seedsInspectionReport.interface"
import { PDFDocument, PDFImage, rgb, StandardFonts } from "pdf-lib"
import { getSafeFilePath } from "@/actions/documents/uploadedImage"
import { stat } from 'fs/promises'
import sharp from "sharp"
import imageSize from "image-size"
import fs from 'fs/promises'
import { extractObjectsWithKeys } from "@/actions/seasonal/seasonalInspections"
import { Department } from "@/sharedutilities/enum/department"

// Function to compare addresses (replicated from InspectionForm)
const compareAddresses = (addr1: Address | undefined, addr2: Address | undefined): boolean => {
    if (!addr1 || !addr2) return false;

    const defaultAddress: Address = {
        doorNo: '',
        location: '',
        district: '',
        mmc: '',
        subDivision: '',
        vtc: '',
        pinCode: '',
        state: '',
        coordinates: '',
    };

    const normalizedAddr1 = { ...defaultAddress, ...addr1 };
    const normalizedAddr2 = { ...defaultAddress, ...addr2 };

    return (
        normalizedAddr1.doorNo === normalizedAddr2.doorNo &&
        normalizedAddr1.location === normalizedAddr2.location &&
        normalizedAddr1.district === normalizedAddr2.district &&
        normalizedAddr1.mmc === normalizedAddr2.mmc &&
        normalizedAddr1.subDivision === normalizedAddr2.subDivision &&
        normalizedAddr1.vtc === normalizedAddr2.vtc &&
        normalizedAddr1.pinCode === normalizedAddr2.pinCode &&
        normalizedAddr1.coordinates === normalizedAddr2.coordinates
    );
};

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

// Main function
export const seedsInspectionReportPreview = async (applicationStatus: ApplicationStatus, token: string) => {
    const staff = await preAuthorizeStaff(token);
    const date = await formatDate(new Date());
    const staffName = staff?.name;
    const staffDesignation = `${staff?.username?.split('_')[0]} (${getMandalByCode(staff.username?.split('_')[1])} Mandal)`;
    if (!applicationStatus.id) {
        throw new Error("Application Not Found for User Sign");
    }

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

    // Function to format address
    const formatAddress = (input: Address | Address[]): string => {
        if (!input) return "";

        const format = (address: Address): string => {
            return [
                address.doorNo,
                address.location,
                address.vtc ? getVillageName(address.district ?? "", address.mmc ?? "", address.vtc) : '',
                address.mmc ? getMandalName(address.district ?? "", address.mmc) : '',
                address.district ? getDistrictName(address.district) : '',
                address.state ? address.state : 'Andhra Pradesh',
                `Pin Code: ${address.pinCode}`
            ].filter(Boolean).join(", ");
        };

        if (Array.isArray(input)) {
            return input.map(addr => format(addr)).join("; ");
        } else {
            return format(input);
        }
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

    // Function to draw table (unchanged, included for reference)
    const drawTable = (
        startY: number,
        tableData: any[][],
        regularFont: any,
        boldFont: any,
        columnWidths: number[]
    ) => {
        let currentY = startY;
        const [headers, ...rows] = tableData;
        const calculateRowHeight = (row: any[]) =>
            Math.max(...row.map((cell, colIndex) =>
                wrapText(cell?.toString(), columnWidths[colIndex] - 10, regularFont, 12).length * lineHeight
            ));

        const headerHeight = calculateRowHeight(headers);
        const rowHeights = rows.map(row => calculateRowHeight(row));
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

                wrappedLines.forEach(line => {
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

                wrappedLines.forEach(line => {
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
            const words = text.split(" ");
            let line = "";
            for (const word of words) {
                const testLine = line + word + " ";
                const testWidth = font.widthOfTextAtSize(testLine, size);
                if (testWidth > maxWidth) {
                    page.drawText(line, { x, y: yPosition, size, font });
                    yPosition -= lineHeight;
                    line = word + " ";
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

        drawText('Signature and Seal of Seeds Inspector', 350, 14, boldFont);
        yPosition -= 10;
        drawText('Digitally Signed By', 350);
        drawText(`${staffName}, ${staffDesignation}`, 350, 12, regularFont, width - 350);
        drawText(`${date}`, 350);
        drawText('Approved', 350);
    };

    // Function to draw image on a new page
    const drawClosing = (image?: PDFImage) => {
        addNewPage();
        yPosition = height - 50;
        drawSignature();
        if (image) {
            yPosition -= 20;
            const title = "Premises Photo";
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

    const strings = [
        'Name of Seeds Inspector & HeadQuarters',
        'Date of Inspection',
        'Name & Address of the seed firm',
        'Whether the application is for Fresh/ Renewal/ Amendment',
        'Seed License Number and its validity (If already granted by district JDA/ Addl.DA)',
        'Address of PremisesInspected (Enclosephotograph)',
        'Whether Name board of Firm is fixed firmly (Banners are strictly not allowed)',
        'Whether stock and price board exhibited',
        'Whether premises is used for Sale/ Storage/ Processing &Packing',
        'Availability of space for Sale/ Stock/ Processing & Packing (in Sq feet) & Capacity in MTs',
        'Mention about ventilation, type of floor & roof of the premises',
        'If Processing & Packing premises, mention whether Own/ Custom processing',
        'Processing machinery available in thepremies',
        'Whether Registered with APSSCA, if registered Reg.No and date of validity',
        'Whether Stock registers available (Including processing unit registers)',
        'Whether Cash / Credit Memorandum books are available',
        'Whether Sale/ Stock/ Processing & Packing premises are utilized for any other incompatalble materials like Fertilizers, pesticides etc.',
        'Whether the firm is submitting its Form-Ds regularly',
        'Whether his earlier license was under suspension/ Cancellation',
        'Whether any cases/ field complaints pending against the firm (6A Cases, Courtcases, Ht cases, IPC cases etc)',
        'History of previous Inspections & Seed samplings',
        'Mention recommendation of the premises is for Sale/ Storage/ Processing & Packing',
        'Specific recommendations of the Seed Inspector on the application'
    ];

    const data = applicationStatus.verificationData as SeedsInspectionReport;

    // Address comparison logic
    const saleAddress = data?.saleInspectionDetails?.siteAddress;
    const storageAddress = data?.storageInspectionDetails?.[0]?.siteAddress;
    const processingAddress = data?.processingInspectionDetails?.[0]?.siteAddress;

    const isSaleStorage = saleAddress && storageAddress ? compareAddresses(saleAddress, storageAddress) : false;
    const isSaleProcess = saleAddress && processingAddress ? compareAddresses(saleAddress, processingAddress) : false;
    const isStorageProcess = storageAddress && processingAddress ? compareAddresses(storageAddress, processingAddress) : false;
    const isSame = (isSaleStorage && isSaleProcess && isStorageProcess) || (isSaleStorage && !data?.processingInspectionDetails?.length) || (isSaleProcess && !data?.storageInspectionDetails?.length) || (isStorageProcess && !data?.saleInspectionDetails);

    const isSaleRequired = data?.saleInspectionDetails && !isSaleProcess && !isSaleStorage;
    const isStorageRequired = data?.storageInspectionDetails && data?.storageInspectionDetails?.length > 0 && !isSaleStorage && !isStorageProcess;
    const isProcessRequired = data?.processingInspectionDetails && data?.processingInspectionDetails?.length > 0 && !isSaleProcess && !isStorageProcess;

    // Function to generate remarks for inspection
    const generateRemarksForInspection = async (inspection: AddressInspectionReport | undefined, type: string): Promise<{ remarks: (string | null)[], image?: PDFImage }> => {
        if (!inspection) return { remarks: Array(strings.length).fill('') };

        let image: PDFImage | undefined;
        let addressRemark = formatAddress(inspection?.siteAddress) ?? '';
        if (inspection?.sitePhoto?.url) {
            try {
                const safeFilePath = await getSafeFilePath(inspection.sitePhoto.url);
                image = await processImage(safeFilePath, pdfDoc);
                addressRemark += ' (Photo is Available in Next Page)';
            } catch (error) {
                console.error(`Error processing image for ${type}:`, error);
                addressRemark += ' (Photo unavailable)';
            }
        }

        return {
            remarks: [
                `${data?.nameOfInspector ?? 'N/A'} - ${data?.headQuarters ?? 'N/A'}`,
                data?.dateOfInspection ? new Date(data.dateOfInspection).toLocaleDateString() : 'N/A',
                `${data?.firmName ?? 'N/A'}, ${formatAddress(data?.firmAddress) ?? 'N/A'}`,
                data?.applicationType ?? 'N/A',
                `${data?.licenseNumber ?? 'N/A'} ${data?.validity ? new Date(data.validity).toLocaleDateString() : 'N/A'}`,
                addressRemark,
                inspection?.nameBoard ?? 'N/A',
                inspection?.stockBoard ?? 'N/A',
                inspection?.usedForSale ?? 'N/A',
                inspection?.space ?? 'N/A',
                inspection?.ventilation ?? 'N/A',
                inspection?.ifProcessAndPacking ? inspection?.ifProcessAndPacking : 'N/A',
                inspection?.processingMachinery ? inspection?.processingMachinery : 'N/A',
                `${inspection?.apsscaRegNo ?? 'N/A'} ${inspection?.apsscaValidity ? new Date(inspection.apsscaValidity).toLocaleDateString() : 'N/A'}`,
                inspection?.stockRegisters ?? 'N/A',
                inspection?.cashOrCredit ?? 'N/A',
                inspection?.packingPremises ?? 'N/A',
                inspection?.formD ?? 'N/A',
                inspection?.underSuspension ?? 'N/A',
                inspection?.anyCases ?? 'N/A',
                inspection?.history ?? 'N/A',
                inspection?.recommendation ?? 'N/A',
                inspection?.specificRecommendations ?? 'N/A'
            ],
            image
        };
    };

    // Function to create table data
    const createTableData = async (inspection: AddressInspectionReport | undefined, type: string) => {
        const { remarks, image } = await generateRemarksForInspection(inspection, type);
        return {
            tableData: [
                ['Sl.No', 'Details', 'Remarks'],
                ...strings.map((string, index) => [
                    (index + 1).toString(),
                    string ?? "N/A",
                    remarks[index] ?? 'N/A'
                ])
            ],
            image
        };
    };

    // Generate tables based on conditions
    if (isSame && data?.sameSaleStorageProcessingDetails) {
        // Case 1: All addresses are the same
        const pageCount = pdfDoc.getPageCount();
        if (pageCount > 1) {
            addNewPage();
        }
        drawText(
            "Proforma for Inspection of Sale, Storage, and Processing",
            width / 2 - boldFont.widthOfTextAtSize("Proforma for Inspection of Sale, Storage, and Processing", 14) / 2,
            14,
            boldFont
        );
        drawText(
            "Premises for inclusion in the Seed license (Fresh/Renewal/Amendment)",
            100,
            14,
            boldFont
        );
        const { tableData, image } = await createTableData(data.sameSaleStorageProcessingDetails, "Combined");
        drawTable(yPosition, tableData, regularFont, boldFont, [50, 220, 220]);
        drawClosing(image);
    } else {
        // Case 2: Generate separate tables based on required inspections
        if (isSaleRequired && data?.saleInspectionDetails) {
            const pageCount = pdfDoc.getPageCount();
            if (pageCount > 1) {
                addNewPage();
            }
            drawText(
                "Proforma for Inspection of Sale",
                width / 2 - boldFont.widthOfTextAtSize("Proforma for Inspection of Sale", 14) / 2,
                14,
                boldFont
            );
            drawText(
                "Premises for inclusion in the Seed license (Fresh/Renewal/Amendment)",
                100,
                14,
                boldFont
            );
            const { tableData, image } = await createTableData(data.saleInspectionDetails, "Sale");
            drawTable(yPosition, tableData, regularFont, boldFont, [50, 220, 220]);
            drawClosing(image);
        }

        if (isStorageRequired && data?.storageInspectionDetails && data?.storageInspectionDetails?.length > 0) {
            for (const [index, inspection] of data.storageInspectionDetails.entries()) {
                const pageCount = pdfDoc.getPageCount();
                if (pageCount > 1) {
                    addNewPage();
                }
                drawText(
                    `Proforma for Inspection of Storage ${index !== 0 ? index + 1 : ''}`,
                    width / 2 - boldFont.widthOfTextAtSize(`Proforma for Inspection of Storage ${index + 1}`, 14) / 2,
                    14,
                    boldFont
                );
                drawText(
                    "Premises for inclusion in the Seed license (Fresh/Renewal/Amendment)",
                    100,
                    14,
                    boldFont
                );
                const { tableData, image } = await createTableData(inspection, "Storage");
                drawTable(yPosition, tableData, regularFont, boldFont, [50, 220, 220]);
                drawClosing(image);
            }
        }

        if (isProcessRequired && data?.processingInspectionDetails && data?.processingInspectionDetails?.length > 0) {
            for (const [index, inspection] of data.processingInspectionDetails.entries()) {
                const pageCount = pdfDoc.getPageCount();
                if (pageCount > 1) {
                    addNewPage();
                }
                drawText(
                    `Proforma for Inspection of Processing ${index !== 0 ? index + 1 : ''}`,
                    width / 2 - boldFont.widthOfTextAtSize(`Proforma for Inspection of Processing ${index + 1}`, 14) / 2,
                    14,
                    boldFont
                );
                drawText(
                    "Premises for inclusion in the Seed license (Fresh/Renewal/Amendment)",
                    100,
                    14,
                    boldFont
                );
                const { tableData, image } = await createTableData(inspection, "Processing");
                drawTable(yPosition, tableData, regularFont, boldFont, [50, 220, 220]);
                drawClosing(image);
            }
        }

        // Case 3: Handle combined inspections for same addresses
        if (isSaleStorage && !isStorageProcess && !isSaleProcess && data?.sameSaleStorageProcessingDetails) {
            const pageCount = pdfDoc.getPageCount();
            if (pageCount > 1) {
                addNewPage();
            }
            drawText(
                "Proforma for Inspection of Sale and Storage",
                width / 2 - boldFont.widthOfTextAtSize("Proforma for Inspection of Sale and Storage", 14) / 2,
                14,
                boldFont
            );
            drawText(
                "Premises for inclusion in the Seed license (Fresh/Renewal/Amendment)",
                100,
                14,
                boldFont
            );
            const { tableData, image } = await createTableData(data.sameSaleStorageProcessingDetails, "Sale and Storage");
            drawTable(yPosition, tableData, regularFont, boldFont, [50, 220, 220]);
            drawClosing(image);
        }

        if (isSaleProcess && !isSaleStorage && !isStorageProcess && data?.sameSaleStorageProcessingDetails) {
            const pageCount = pdfDoc.getPageCount();
            if (pageCount > 1) {
                addNewPage();
            }
            drawText(
                "Proforma for Inspection of Sale and Processing",
                width / 2 - boldFont.widthOfTextAtSize("Proforma for Inspection of Sale and Processing", 14) / 2,
                14,
                boldFont
            );
            drawText(
                "Premises for inclusion in the Seed license (Fresh/Renewal/Amendment)",
                100,
                14,
                boldFont
            );
            const { tableData, image } = await createTableData(data.sameSaleStorageProcessingDetails, "Sale and Processing");
            drawTable(yPosition, tableData, regularFont, boldFont, [50, 220, 220]);
            drawClosing(image);
        }

        if (isStorageProcess && !isSaleStorage && !isSaleProcess && data?.sameSaleStorageProcessingDetails) {
            const pageCount = pdfDoc.getPageCount();
            if (pageCount > 1) {
                addNewPage();
            }
            drawText(
                "Proforma for Inspection of Storage and Processing",
                width / 2 - boldFont.widthOfTextAtSize("Proforma for Inspection of Storage and Processing", 14) / 2,
                14,
                boldFont
            );
            drawText(
                "Premises for inclusion in the Seed license (Fresh/Renewal/Amendment)",
                100,
                14,
                boldFont
            );
            const { tableData, image } = await createTableData(data.sameSaleStorageProcessingDetails, "Storage and Processing");
            drawTable(yPosition, tableData, regularFont, boldFont, [50, 220, 220]);
            drawClosing(image);
        }
    }

    // Save PDF
    const pdfBytes = await pdfDoc.save();
    const document = await savePdf(pdfBytes, 'inspectionReport', applicationStatus.id);
    if (!document) return;

    document.label = data?.applicationType;

    await setPdfInInspectionReport(applicationStatus, document, token, Department.SEEDS);
    return pdfBytes;
};

export const setPdfInInspectionReport = async (
    applicationStatus: ApplicationStatus,
    document: Document,
    token: string,
    department: Department = Department.PESTICIDES
) => {
    if (applicationStatus.verificationData) {
        applicationStatus.verificationData.inspectionReportDoc = document;
        applicationStatus.actionTaken.status = StepStatus.INSPECTION_COMPLETED;
        applicationStatus.verificationData.dateOfInspection = new Date();
        if (department === Department.PESTICIDES) {
            const docs = await extractObjectsWithKeys(applicationStatus.verificationData?.saleInspectionDetails);
            applicationStatus.actionTaken.inspectionDocs = docs;

        }
    }

    // saving the changes
    return await updateApplicationStatusById(applicationStatus.id ?? '', applicationStatus, token, true);
};