'use server'
import { findApplicationStatusById, updateApplicationStatusById } from "@/actions/applicationStatus/applicationStatus"
import { PDFDocument, rgb, StandardFonts } from "pdf-lib"
import { FertilizerWholesaleInspectionReport, WholesaleInspectionReportData } from "@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface"
import { formattedDate, getDistrictName, getMandalName, getVillageName } from "@/components/utils/helpers"
import { Address } from "@/sharedinterfaces/address/address.interface"
import { savePdf } from "@/components/utils/getPdf"
import { FertilizersWholesaleFormData } from "@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface"
import { preAuthorizeStaff } from "@/actions/staff/authorizeStaff"
import { ApplicationStatus, StepStatus } from "@/sharedinterfaces/applicationStatus/applicationStatus.interface"
import { findAllFertilizersGrades } from "@/actions/fertilizers/products/fertilizersProducts"
import { Type } from "@/sharedutilities/enum/type"
import { FertilizersFormDataTypeForRetailAndWholesale, FertillizersRenewalApplicationType } from "@/sharedinterfaces/seeds/seedsTypes"
import { FertilizersWholesaleRenewalApplication, FertilizersWholesaleRenewalFormData } from "@/sharedinterfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface"
import { findLicenseByID } from "@/actions/license/license"

export const FertilizersWholesaleInspectionReport = async (applicationStatus: ApplicationStatus, token: string, stepStatus?: StepStatus) => {
    await preAuthorizeStaff(token);

    const applicationStatusRecord = await findApplicationStatusById(applicationStatus.id ?? '', token);
    const verficationDataRecord = applicationStatusRecord.verificationData;
    if (verficationDataRecord?.saleInspectionDetails) {
        const wholesaleInspectionData: WholesaleInspectionReportData = JSON.parse(
            JSON.stringify(verficationDataRecord?.saleInspectionDetails)
        );
        if (wholesaleInspectionData && wholesaleInspectionData.id && wholesaleInspectionData.isSigned === true) {
            return { response: null, isSigned: true };
        }
    }

    const type = applicationStatus.application?.applicationForm?.type;

    const isRenewal = type === Type.RENEWAL;
    // const subCategory = applicationStatus.application?.applicationForm?.subCategory;
    const wholesaleData = applicationStatus?.application?.formData as FertilizersWholesaleFormData
    const storageAddress = isRenewal ? (applicationStatus.application?.renewalData as FertilizersWholesaleRenewalApplication)?.renewalFormData?.praposedData?.storageAddress ?? [] : (applicationStatus.application?.formData as FertilizersWholesaleFormData)?.storageAddress;
    const data = applicationStatus.verificationData as FertilizerWholesaleInspectionReport

    let formData
    if (type === Type.NEW || type === Type.AMMENDMENT) {
        formData = applicationStatus?.application?.formData as FertilizersFormDataTypeForRetailAndWholesale
    } else {
        formData = (applicationStatus?.application?.renewalData as unknown as FertillizersRenewalApplicationType).renewalFormData as FertilizersWholesaleRenewalFormData
    }
    if (!formData) {
        return { response: null, isSigned: false }
    }
    const pdfDoc = await PDFDocument.create()
    let page = pdfDoc.addPage([595, 842]) // A4 size
    let { width, height } = page.getSize()

    // Embed fonts
    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)
    let yPosition = height - 50
    const lineHeight = 25
    const marginBottom = 50
    const startX = 50
    const formatAddress = (input: Address | Address[] | undefined): string | string[] => {
        if (!input) return ""

        const format = (address: Address): string => {
            return [
                address.doorNo,
                address.location,
                address.vtc ? getVillageName(address.district ?? "", address.mmc ?? "", address.vtc) : "",
                address.mmc ? getMandalName(address.district ?? "", address.mmc) : "",
                address.district ? getDistrictName(address.district) : "",
                address.state ? address.state : "Andhra Pradesh",
                `Pin Code: ${address.pinCode}`,
            ]
                .filter(Boolean)
                .join(", ")
        }

        if (Array.isArray(input)) {
            return input.map((addr, index) => `Address ${index + 1}:- ${format(addr)}`).join("\n")
        } else {
            return format(input)
        }
    }
    const formatDate = async (date: string | number | Date): Promise<string> => {
        if (!date) return '';
        // Convert to Date object
        const validDate = new Date(date);

        // Check if the date is valid
        if (isNaN(validDate.getTime())) {
            throw new Error("Invalid date provided to formatDate");
        }

        // Extract day, month, and year
        const day = String(validDate.getDate()).padStart(2, '0'); // Ensures 2-digit day
        const month = String(validDate.getMonth() + 1).padStart(2, '0'); // Month is zero-based
        const year = validDate.getFullYear();

        return `${day}-${month}-${year}`; // Format as DD-MM-YYYY
    };
    // Function to add a new page if needed
    const addNewPage = () => {
        page = pdfDoc.addPage([595, 842])
            ; ({ width, height } = page.getSize())
        yPosition = height - 50
    }

    const refactorObjects = async (address: Address[]): Promise<string> => {
        if (!address || address.length === 0) return '';

        const result = await Promise.all(
            address.map(async (addr, index) => {
                // Note: index starts at 1 for "Godown 1", not 0
                return `Godown Address ${index + 1}: ${formatAddress(addr)}`;
            })
        );
        return result.join('\n');
    };

    const drawText = (text: string, x: number, size = 14, font = regularFont, maxWidth: number = width - 144) => {
        if (yPosition <= marginBottom) addNewPage()

        if (maxWidth) {
            const words = text.split(" ")
            let line = ""
            for (const word of words) {
                const testLine = line + word + " "
                const testWidth = font.widthOfTextAtSize(testLine, size)
                if (testWidth > maxWidth) {
                    page.drawText(line, { x, y: yPosition, size, font })
                    yPosition -= lineHeight
                    line = word + " "
                } else {
                    line = testLine
                }
            }
            if (line.trim().length > 0) {
                page.drawText(line, { x, y: yPosition, size, font })
                yPosition -= lineHeight
            }
        } else {
            page.drawText(text, { x, y: yPosition, size, font })
            yPosition -= lineHeight
        }
    }
    const wrapText = (text: string, maxWidth: number, font: any, fontSize: number): string[] => {
        // Handle empty or invalid input
        if (!text || typeof text !== "string") return [""]

        // Split text by newlines to preserve address lines
        const segments = text.split("\n").filter((segment) => segment.trim().length > 0)
        const lines: string[] = []

        segments.forEach((segment) => {
            // Clean segment by removing carriage returns
            const cleanedSegment = segment.replace(/\r/g, "")
            const words = cleanedSegment.split(" ")
            let currentLine = ""

            words.forEach((word) => {
                const testLine = currentLine ? `${currentLine} ${word}` : word
                const textWidth = font.widthOfTextAtSize(testLine, fontSize)

                if (textWidth < maxWidth) {
                    currentLine = testLine
                } else {
                    if (currentLine) lines.push(currentLine)
                    currentLine = word
                }
            })

            if (currentLine) lines.push(currentLine)
        })

        return lines.length > 0 ? lines : [""]
    }

    const sanitizeText = (text: string, preserveNewlines: boolean = false): string => {
        if (!preserveNewlines) {
            return text.replace(/\n/g, ' '); // Replace newlines with spaces
        }
        return text;
    };

    function drawTable(startY: number, tableData: any[][], regularFont: any, boldFont: any, columnWidths: number[]) {
        let currentY = startY;

        // Separate headers and rows
        const [headers, ...rows] = tableData;

        const calculateRowHeight = (row: any[]) => {
            const maxLines = Math.max(
                ...row.map((cell, colIndex) => {
                    const preserveNewlines = colIndex === 2 && (
                        row[1] === "Name and Education Qualification of the Chemist" ||
                        row[1] === "Name and Designation of the Person responsible"
                    );
                    const cellText = sanitizeText(cell?.toString() || "", preserveNewlines);
                    const fontToUse = colIndex === 1 && row !== headers ? boldFont : regularFont; // Bold for Description in rows
                    const wrappedLines = wrapText(cellText, columnWidths[colIndex] - 10, fontToUse, 12);
                    return wrappedLines.length;
                }),
            );
            return maxLines * lineHeight + 10; // Reduced padding for tighter rows (was +20)
        };

        const headerHeight = calculateRowHeight(headers);
        const rowHeights = rows.map((row) => calculateRowHeight(row));
        const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0);

        // Helper function to draw headers (with horizontal centering)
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
                const wrappedLines = wrapText(sanitizeText(header?.toString(), false), columnWidths[colIndex] - 10, boldFont, 14);
                const cellHeight = headerHeight;
                const totalTextHeight = wrappedLines.length * lineHeight;
                const startTextY = y - (cellHeight - totalTextHeight) / 2 - 12; // Increased shift down (was -5) to reduce space below

                wrappedLines.forEach((line, lineIndex) => {
                    const lineWidth = boldFont.widthOfTextAtSize(line, 14);
                    const centerX = xOffset + (columnWidths[colIndex] - lineWidth) / 2; // Horizontal centering
                    page.drawText(line, {
                        x: centerX, // Centered horizontally
                        y: startTextY - lineIndex * lineHeight,
                        size: 14,
                        font: boldFont,
                        color: rgb(0, 0, 0),
                    });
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
        let rowIndex = 0;
        while (rowIndex < rows.length) {
            const rowHeight = rowHeights[rowIndex];
            if (currentY - rowHeight - 20 < marginBottom) {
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

            // Draw row content (keep left-aligned for rows, with adjusted vertical shift)
            let xOffset = startX;
            rows[rowIndex].forEach((cell, colIndex) => {
                const cellFont = colIndex === 1 ? boldFont : regularFont; // Bold for Description column
                const preserveNewlines = colIndex === 2 && (
                    rows[rowIndex][1] === "Name and Education Qualification of the Chemist" ||
                    rows[rowIndex][1] === "Name and Designation of the Person responsible"
                );
                const cellText = sanitizeText(cell?.toString() || "", preserveNewlines);
                const wrappedLines = wrapText(cellText, columnWidths[colIndex] - 10, cellFont, 12);
                const cellHeight = rowHeight;
                const totalTextHeight = wrappedLines.length * lineHeight;
                const startTextY = currentY - (cellHeight - totalTextHeight) / 2 - 10; // Increased shift down (was -5) to reduce space below

                wrappedLines.forEach((line, lineIndex) => {
                    const textY = startTextY - lineIndex * lineHeight;
                    if (textY >= currentY - cellHeight + 5) { // Ensure text stays within cell
                        page.drawText(line, {
                            x: xOffset + 5, // Left-align with padding (for rows)
                            y: textY - 5,
                            size: 12,
                            font: cellFont,
                            color: rgb(0, 0, 0),
                        });
                    }
                });

                // Draw vertical line (column separator)
                page.drawLine({
                    start: { x: xOffset, y: currentY },
                    end: { x: xOffset, y: currentY - rowHeight },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });

                xOffset += columnWidths[colIndex];
            });

            // Draw the final vertical line for the last column
            page.drawLine({
                start: { x: xOffset, y: currentY },
                end: { x: xOffset, y: currentY - rowHeight },
                thickness: 0.5,
                color: rgb(0, 0, 0),
            });

            // Move Y position for the next row
            currentY -= rowHeight;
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
    }
    const formatString = (value: string) => {
        if (!value) return "N/A";
        return value.replace(/[_-]/g, " ")
    }
    if (!data || !formData) {
        throw new Error('No data found');
    }
    const strings = [
        'Firm Name',
        'License number',
        'Validity',
        'Nature of License',
        'Sale Premises Door number & Full Address',
        'Storage Points door number & Address',
        'Whether Dealer displayed License copy (Form A2)',
        'Is the godown suitable for fertilisers storage',
        'Check stock registers maintained by the dealer',
        'Check all Form "Os" for which the dealer is carrying business of fertilizers are included in the License along with validity',
        'Is the dealer is carrying business of fertilizers out of Notified Authority jurisdiction',
        'Is the dealer issuing invoice in Form "M"',
        'Is the Form "M" contains License Number',
        'Is the dealer maintaining Form N',
        'Are the stocks updated as on date',
        'Are the stocks are maintained gradewise , company wise in the Stock Regsiter',
        'Is the dealer entering source and invoice number in Stock Register',
        'Did the Stock Register certified',
        'Cummulative No. of Act samples drawn during the year',
        'No. of Non standard Samples in the year',
        'Action on rectifiable offences',
        'Action on Non rectifiable offences, (Specify in detail, if Any)',
        'Any Cases pending against the Dealer (6A, FCO)',
        'Remarks recorded in stock register'
    ];
    // const firmName = formData.businessDetails.nameOfConcern


    const proposedName =
        (applicationStatus.application?.renewalData as FertilizersWholesaleRenewalApplication)
            ?.renewalFormData?.praposedData?.businessDetails?.nameOfConcern;

    const originalName =
        (applicationStatus.application?.formData as FertilizersWholesaleFormData)
            ?.businessDetails?.nameOfConcern;

    const firmName = !isRenewal
        ? originalName
        : (proposedName || originalName);

    const premisesAddress = data.address

    const formatBooleanOrString = (value: boolean | string | undefined | null): string => {
        if (typeof value === 'boolean') {
            return value ? 'Yes' : 'No';
        }
        return 'N/A';
    };

    const licenseid = applicationStatus.application?.existingLicenseId
    let licenseNumber
    let validity
    if (licenseid) {
        const license = await findLicenseByID(licenseid)
        licenseNumber = license.licenseNumber
        validity = license.validity
    }

    const reportData = [
        firmName ?? 'N/A',
        licenseNumber ?? "N/A",
        validity ? formattedDate(validity) : "N/A",
        wholesaleData?.wholesaleLicenseType ?? 'N/A',
        formatAddress(wholesaleData.saleAddress) ?? 'N/A',
        // formatAddress(premisesAddress) ?? 'N/A',
        (await refactorObjects(storageAddress)) ?? 'N/A',
        formatBooleanOrString(data.saleInspectionDetails?.isDisplayedLicenseCopy),
        formatBooleanOrString(data.saleInspectionDetails?.isGodownSuitableForFertilizers),
        formatBooleanOrString(data.saleInspectionDetails?.stockRegisterMaintainedDealer),
        formatBooleanOrString(data.saleInspectionDetails?.businessFetilizersLicenseWithValidity),
        formatBooleanOrString(data.saleInspectionDetails?.businessFertilizersNotifiedAuthority),
        formatBooleanOrString(data.saleInspectionDetails?.isDealerInvoiceFormM),
        formatBooleanOrString(data.saleInspectionDetails?.FormMLicenseNumber),
        formatBooleanOrString(data.saleInspectionDetails?.isDealerMaintainingFormN),
        formatBooleanOrString(data.saleInspectionDetails?.isStocksUpdated),
        formatBooleanOrString(data.saleInspectionDetails?.isStocksMaintainedGradeWise),
        formatBooleanOrString(data.saleInspectionDetails?.dealerSourceAndInvoice),
        formatBooleanOrString(data.saleInspectionDetails?.stocksRegisterCertified),
        data.saleInspectionDetails?.cumulativeSamples ?? 'N/A',
        data.saleInspectionDetails?.nonStandardSamples ?? 'N/A',
        data.saleInspectionDetails?.actionOfRectifiableOffences ?? 'N/A',
        data.saleInspectionDetails?.actionOfNonRectifiableOffences ?? 'N/A',
        formatBooleanOrString(data.saleInspectionDetails?.anyPendingCases?.anyPendingCases) === 'Yes' ? `Yes, ${data.saleInspectionDetails?.anyPendingCases?.anyPendingCasesRemarks}` : formatBooleanOrString(data.saleInspectionDetails?.anyPendingCases?.anyPendingCases) ?? "N/A",
        data.saleInspectionDetails?.stockRegisterRemarks ?? 'N/A',
    ]
    const reportsTableData = [
        ['Sl.No', 'Details', 'Remarks'],
        ...strings.map((string, index) => [
            (index + 1).toString(),
            string,
            reportData[index] ? reportData[index] : 'N/A'
        ])
    ]

    const resolveGradeNames = async (gradeIds: string | string[]): Promise<string[]> => {
        const allGrades = await findAllFertilizersGrades(true);
        if (Array.isArray(gradeIds)) {
            return gradeIds.map(id => {
                const grade = allGrades.find(g => g.id === id);
                return grade ? grade.name : id;
            });
        } else {
            const grade = allGrades.find(g => g.id === gradeIds);
            return [grade ? grade.name : gradeIds];
        }
    };

    const samplesData = data.saleInspectionDetails?.samplesInspection
    let samplesTableData;
    if (samplesData) {
        samplesTableData = [
            ['SL.No', 'Category', 'Grade and Composition'],
            ...(await Promise.all(
                samplesData.map(async (sample, index) => {
                    const gradeNames = await resolveGradeNames(sample.gradeAndComposition);
                    return [
                        (index + 1).toString(),
                        formatString(sample.category) ?? 'N/A',
                        gradeNames.length > 0 ? gradeNames.join(', ') : 'N/A',
                    ];
                })
            )),
        ];
    }

    const stocksDetainedSeized = data.saleInspectionDetails?.stocksDetainedSeized
    let stocksFCOTableData
    if (stocksDetainedSeized) {
        stocksFCOTableData = [
            ['SL.No', 'Category', 'Grade and Composition', 'Value'],
            ...(await Promise.all(
                stocksDetainedSeized.map(async (stock, index) => {
                    const gradeNames = await resolveGradeNames(stock.gradeAndComposition);
                    return [
                        (index + 1).toString(),
                        formatString(stock.category) ?? 'N/A',
                        gradeNames.length > 0 ? gradeNames.join(', ') : 'N/A',
                        stock.value ? stock.value : 'N/A',
                    ];
                })
            )),
        ];
    }

    drawText('PROFROMA FOR INSPECTION OF WHOLESALE UNIT', width / 2 - boldFont.widthOfTextAtSize("PROFROMA FOR INSPECTION OF WHOLESALE UNIT", 12) / 2, 12, boldFont)
    yPosition -= 20
    const inspectiondate = await formatDate(data.inspectionReportDate ?? new Date());
    drawText(`Date of Inspection : ${inspectiondate ?? 'N/A'}`, 72)
    yPosition -= 20
    drawTable(yPosition, reportsTableData, regularFont, boldFont, [50, 150, 250])
    yPosition -= 25
    if (samplesTableData) {
        drawText(`Samples drawn during inspection`, 72, 14, boldFont)
        drawTable(yPosition, samplesTableData, regularFont, boldFont, [50, 150, 300])
        yPosition -= 25
    }
    if (stocksFCOTableData) {
        drawText(`Any Stocks detained/ seized due to violation of FCO 1985`, 72, 14, boldFont)
        drawTable(yPosition, stocksFCOTableData, regularFont, boldFont, [50, 150, 220, 80])
        yPosition -= 25
    }
    // drawText('GODOWN INSPECTION REPORT', width / 2 - boldFont.widthOfTextAtSize("GODOWN INSPECTION REPORT", 14) / 2, 14, boldFont)
    // if (godownTables) {

    //     drawTable(yPosition, godownTables, regularFont, boldFont, [50, 150, 200])
    //     yPosition -= 25
    // }
    // drawText(`Certified that the above mentioned godown of M/s. ${firmName} is fit for storing and is recommended to include in their Licence No. ${data.licenseNumber ?? 'N/A'} which is valid up to ${data.validity ?? 'N/A'} and I have verified  the godown lease/ rental/sale agreement which is in order.`, 72)
    yPosition -= 20
    // drawText(`Signature of MAO          Signature of ADA            Signature of DAO `, 72, 14, boldFont);
    drawText(`Remarks by MAO:-`, 72, 14, boldFont);
    yPosition -= 25;
    drawText(`Remarks by ADA:-`, 72, 14, boldFont);
    yPosition -= 30;
    drawText(`Signature of MAO`, 72, 14, boldFont);
    console.log(boldFont.widthOfTextAtSize('Signature of MAO', 14), 'size of the signature')
    yPosition += 25;
    drawText(`Signature of ADA`, 282, 14, boldFont);

    const pdfBytes = await pdfDoc.save();
    const doc = await savePdf(pdfBytes, 'wholesale', applicationStatus.applicationId, 'SALE PREMISES INSPECTION REPORT');
    data.fertilizerInspectionDocs = data.fertilizerInspectionDocs ?? [];
    // data.fertilizerInspectionDocs.push(doc);

    applicationStatus.verificationData = JSON.parse(JSON.stringify(data));
    const docs = applicationStatus.actionTaken.inspectionDocs ?? [];
    const index = docs.findIndex((item) => item.label === doc.label);

    if (index !== -1) {
        docs[index] = doc; // replace
    } else {
        docs.push(doc); // add new
    }

    applicationStatus.actionTaken.inspectionDocs = docs;

    if (stepStatus) {
        applicationStatus.actionTaken.status = stepStatus;
    }

    const updated = await updateApplicationStatusById(applicationStatus.id ?? '', applicationStatus, token)
    console.log('updated', updated);
    // const response = await getInspectionHashXML(buffer, '1', newId, 'manufacturing', applicationStatus.applicationId);
    return { response: updated, isSigned: true };
}
