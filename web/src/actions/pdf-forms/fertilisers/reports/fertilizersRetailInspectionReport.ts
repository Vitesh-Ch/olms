
'use server'
import { findApplicationStatusById, updateApplicationStatusById } from "@/actions/applicationStatus/applicationStatus"
import { PDFDocument, rgb, StandardFonts } from "pdf-lib"
import { FertilizerRetailInspectionReport, RetailInspectionReportData } from "@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface"
import { formattedDate, getDistrictName, getMandalName, getVillageName } from "@/components/utils/helpers"
import { Address } from "@/sharedinterfaces/address/address.interface"
import { savePdf } from "@/components/utils/getPdf"
import { FertilizersRetailFormData } from "@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface"
import { PersonResponsibleDetails } from "@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData"
import { ApplicationStatus, StepStatus } from "@/sharedinterfaces/applicationStatus/applicationStatus.interface"
import { preAuthorizeStaff } from "@/actions/staff/authorizeStaff"
import { FertilizersRetailRenewalApplication } from "@/sharedinterfaces/fertilizers/renewal/fertilizersRetailRenewal.interface";
import { findAllFertilizersGrades } from "@/actions/fertilizers/products/fertilizersProducts"
import { findLicenseByID } from "@/actions/license/license"
import { Type } from "@/sharedutilities/enum/type"

export const FertilizersRetailInspectionReport = async (id:string, token: string, stepStatus?: StepStatus) => {
    await preAuthorizeStaff(token);

    let applicationStatusRecord: ApplicationStatus = await findApplicationStatusById(id, token);
    const verficationDataRecord = applicationStatusRecord.verificationData;
    if (verficationDataRecord?.saleInspectionDetails) {
        const fandA2InspectionReportData: RetailInspectionReportData = JSON.parse(
            JSON.stringify(verficationDataRecord?.saleInspectionDetails)
        );
        if (fandA2InspectionReportData && fandA2InspectionReportData.id && fandA2InspectionReportData.isSigned === true) {
            return { response: null, isSigned: true };
        }
    }
    const pdfDoc = await PDFDocument.create()
    let page = pdfDoc.addPage([842, 842]) // A4 size
    let { width, height } = page.getSize()

    // Embed fonts
    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)
    let yPosition = height - 50
    const lineHeight = 25
    const marginBottom = 100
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

    const formatString = (value: string) => {
        if (!value) return 'N/A';
        return value.replace(/[_-]/g, ' ');
    };

    // Function to add a new page if needed
    const addNewPage = () => {
        page = pdfDoc.addPage([842, 595])
            ; ({ width, height } = page.getSize())
        yPosition = height - 50
    }
    const refactorObjects = async (responsiblePersons: PersonResponsibleDetails[]): Promise<string> => {
        if (!responsiblePersons || responsiblePersons.length === 0) return '';

        const result = responsiblePersons.map((person, index) => {
            const details = person.personResponsibleDetails;

            const permanentAddress = formatAddress(person.permanentAddressOfresponsiblePersons);
            const presentAddress = formatAddress(person.presentAddressOfResponsiblePerson);
            console.log("permanentAddress", permanentAddress);
            console.log("presentAddress", presentAddress);

            const personDetails = [
                `Name: ${details.name || "N/A"}`,
                `Age: ${details.age || "N/A"}`,
                `E-mail: ${details.email || "N/A"}`,
                `Mobile Number: ${details.mobileNumber || "N/A"}`,
                `Designation: ${details.designation || "N/A"}`,
                `Qualification: ${details.qualification || "N/A"}`,
                `Permanent Address: ${permanentAddress || "N/A"}`,
                `Present Address: ${presentAddress || "N/A"}`,
            ].filter(Boolean).join("\n  ")
            return `Responsible Person ${index + 1}:\n  ${personDetails}`
        });

        return result.join('\n\n'); // Double new line between persons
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
      };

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
    
        const calculateRowHeight = (row: any[], maxLinesOverride?: number) => {
            const maxLines = Math.max(
                ...row.map((cell, colIndex) => {
                    const preserveNewlines = colIndex === 2 && (
                        row[1] === "Name, Qualification and Designation of the Person Responsible"
                    );
                    const cellText = sanitizeText(cell?.toString() || "", preserveNewlines);
                    const fontToUse = colIndex === 1 && row !== headers ? boldFont : regularFont;
                    const wrappedLines = wrapText(cellText, columnWidths[colIndex] - 10, fontToUse, 12);
                    return maxLinesOverride && colIndex === 2 ? maxLinesOverride : wrappedLines.length;
                }),
            );
            return maxLines * lineHeight + 10;
        };
    
        const headerHeight = calculateRowHeight(headers);
        const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0);
    
        // Helper function to draw headers (with horizontal centering)
        const drawHeaders = (y: number) => {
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
                const startTextY = y - (cellHeight - totalTextHeight) / 2 - 12;
    
                wrappedLines.forEach((line, lineIndex) => {
                    const lineWidth = boldFont.widthOfTextAtSize(line, 14);
                    const centerX = xOffset + (columnWidths[colIndex] - lineWidth) / 2;
                    page.drawText(line, {
                        x: centerX,
                        y: startTextY - lineIndex * lineHeight,
                        size: 14,
                        font: boldFont,
                        color: rgb(0, 0, 0),
                    });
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
    
        // Draw headers for the initial table
        currentY = drawHeaders(currentY);
    
        // Draw table row by row, handling pagination and splitting for Responsible Person row
        let rowIndex = 0;
        while (rowIndex < rows.length) {
            const row = rows[rowIndex];
            const isResponsiblePersonRow = row[1] === "Name, Qualification and Designation of the Person Responsible";
            const cellText = sanitizeText(row[2]?.toString() || "", isResponsiblePersonRow);
            const wrappedLines = isResponsiblePersonRow
                ? wrapText(cellText, columnWidths[2] - 10, regularFont, 12)
                : null;
            let linesToRender = wrappedLines ? wrappedLines.length : 0;
            let linesFitOnPage = 0;
    
            if (isResponsiblePersonRow && wrappedLines) {
                // Calculate how many lines fit on the current page
                const availableHeight = currentY - marginBottom;
                linesFitOnPage = Math.floor(availableHeight / lineHeight);
                if (linesFitOnPage < 1) linesFitOnPage = 1; // Ensure at least one line
                linesToRender = Math.min(linesFitOnPage, wrappedLines.length);
            }
    
            // Calculate row height based on lines to render
            let rowHeight = isResponsiblePersonRow
                ? calculateRowHeight(row, linesToRender)
                : calculateRowHeight(row);
    
            if (currentY - rowHeight - 20 < marginBottom) {
                page.drawLine({
                    start: { x: startX, y: currentY },
                    end: { x: startX + tableWidth, y: currentY },
                    thickness: 0.5,
                    color: rgb(0, 0, 0),
                });
    
                addNewPage();
                currentY = drawHeaders(yPosition);
                if (isResponsiblePersonRow) {
                    // Recalculate lines that fit on the new page
                    const availableHeight = currentY - marginBottom;
                    linesFitOnPage = Math.floor(availableHeight / lineHeight);
                    if (linesFitOnPage < 1) linesFitOnPage = 1;
                    linesToRender = Math.min(linesFitOnPage, wrappedLines!.length);
                    // Recalculate rowHeight for the new page context
                     rowHeight = calculateRowHeight(row, linesToRender);
                }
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
            row.forEach((cell, colIndex) => {
                const cellFont = colIndex === 1 ? boldFont : regularFont;
                const preserveNewlines = colIndex === 2 && isResponsiblePersonRow;
                const cellText = sanitizeText(cell?.toString() || "", preserveNewlines);
                const wrappedLines = wrapText(cellText, columnWidths[colIndex] - 10, cellFont, 12);
                
                let linesToDraw = wrappedLines;
                if (isResponsiblePersonRow && colIndex === 2) {
                    linesToDraw = wrappedLines.slice(0, linesToRender);
                }

                const cellHeight = rowHeight;
                // Use linesToDraw length for proper vertical centering calculation
                const totalTextHeight = linesToDraw.length * lineHeight;
                const startTextY = currentY - (cellHeight - totalTextHeight) / 2 - 10;
    
                linesToDraw.forEach((line, lineIndex) => {
                    const textY = startTextY - lineIndex * lineHeight;
                    if (textY >= currentY - cellHeight + 5) {
                        let textX = xOffset + 5;
                        if (colIndex === 0) {
                            const lineWidth = cellFont.widthOfTextAtSize(line, 12);
                            textX = xOffset + (columnWidths[colIndex] - lineWidth) / 2;
                        }

                        page.drawText(line, {
                            x: textX,
                            y: textY - 5,
                            size: 12,
                            font: cellFont,
                            color: rgb(0, 0, 0),
                        });
                    }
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
    
            // Move Y position for the next row
            currentY -= rowHeight;
    
            if (isResponsiblePersonRow && wrappedLines && linesToRender < wrappedLines.length) {
                // Create a continuation row for the remaining content
                const remainingLines = wrappedLines.slice(linesToRender);
                const continuationRow = [
                    row[0], // Same Sl.No
                    row[1], // Same Description
                    remainingLines.join('\n'), // Remaining content
                ];
                // Insert the continuation row at the current index
                rows.splice(rowIndex, 0, continuationRow);
            } else {
                rowIndex++;
            }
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

    const data = applicationStatusRecord.verificationData as FertilizerRetailInspectionReport
    const formData = applicationStatusRecord?.application?.formData as (FertilizersRetailFormData)
    const renewalData = (applicationStatusRecord.application?.renewalData as FertilizersRetailRenewalApplication);
    const type = applicationStatusRecord.application?.applicationForm?.type;

    if (!data || !formData) {
        throw new Error('No data found');
    }
    const strings = [
        'Firm Name',
        'License number',
        'Validity of the License',
        'Sale Premises Door number & Full Address',
        'Storage Points door number & Address',
        'Whether Dealer displayed License copy (Form A2)',
        'Whether Dealer exhibited price & stock board',
        'Name, Qualification and Designation of the Applicant',
        'Name, Qualification and Designation of the Person Responsible',
        'Is the godown suitable for fertilisers storage',
        'Furnish information regarding Non standard stocks available if any',
        'Is the dealer issuing invoice in Form “M”?',
        'Is the bill book certified?',
        'Are the bills contains purchaser signature?',
        'Is the dealer maintaining stocks in Form N?',
        'Are the stocks updated as on date?',
        'Are the stocks are maintained grade wise, company wise in the Stock Register?',
        'Is the dealer entering source and invoice number in Stock Register?',
        'Did the Stock Register certified?',
        'Cummulative No. of Act samples drawn during the year',
        'No. of Non standard Samples in the year',
        'Check all Form “Os” for which the dealer is carrying business of fertilizers are included in the License along with validity',
        'Action on rectifiable offences',
        'Action on Non rectifiable offences, (Specify in detail, if Any)',
        'Any Cases pending against the Dealer (6A, FCO)',
        'Remarks recorded in stock register'
    ];

    const firmName = renewalData?.renewalFormData?.praposedData?.businessDetails?.nameOfConcern || renewalData?.renewalFormData?.exsistingData?.businessDetails?.nameOfConcern || formData?.businessDetails?.nameOfConcern;
    
    const premisesAddress = data.address
    const saleInspectionDetails = data.saleInspectionDetails

    const formatBooleanOrString = (value: boolean | string | undefined | null): string => {
        if (typeof value === 'boolean') {
          return value ? 'YES' : 'NO';
        }
        return 'N/A'; // Handles strings, undefined, null, or any other type
    };

    const licenseid = applicationStatusRecord.application?.existingLicenseId
    let licenseNumber
    let validity
    if (licenseid) {
        const license = await findLicenseByID(licenseid)
        licenseNumber = license.licenseNumber
        validity = license.validity
    }

    const reportData = [
        firmName ?? 'N/A',
        licenseNumber ?? 'N/A',
        validity ? formattedDate(validity) : "N/A",
        formatAddress(premisesAddress) ?? 'N/A',
        formatAddress(formData.storageAddress) ?? 'N/A',
        saleInspectionDetails?.isDisplayedFAndA2Certificate ? 'YES' : 'NO',
        saleInspectionDetails?.isDealerExhibitedPrice ? 'YES' : 'NO',
        `${formData.applicantDetails.fullName}, ${formData.applicantDetails.designation}`,
        await refactorObjects(type === Type.RENEWAL && renewalData?.renewalFormData?.praposedData?.responsiblePerson ? renewalData?.renewalFormData?.praposedData?.responsiblePerson : formData.responsiblePerson) ?? 'N/A',
        formatBooleanOrString(saleInspectionDetails?.isGodownSuitable),
        formatBooleanOrString(saleInspectionDetails?.isNonStandardStocksAvailable),
        formatBooleanOrString(saleInspectionDetails?.isDealerIssuingFormM),
        formatBooleanOrString(saleInspectionDetails?.isBillBookCertified),
        formatBooleanOrString(saleInspectionDetails?.isBillsPurchaseSigned),
        formatBooleanOrString(saleInspectionDetails?.isDealerMaintainStoksInFormN),
        formatBooleanOrString(saleInspectionDetails?.isStocksUpdated),
        formatBooleanOrString(saleInspectionDetails?.isStocksMaintainedGradeWise),
        formatBooleanOrString(saleInspectionDetails?.isDealerStockRegister),
        formatBooleanOrString(saleInspectionDetails?.isStockRegisterCertified),
        saleInspectionDetails?.numberOfActSamples ?? 'N/A',
        saleInspectionDetails?.numberOfNonStandardSamples ?? 'N/A',
        formatBooleanOrString(saleInspectionDetails?.isDealerLicenseWithValidity) === 'NO' ? `No, ${saleInspectionDetails?.encloseDetails}` : formatBooleanOrString(saleInspectionDetails?.isDealerLicenseWithValidity) ?? "N/A",
        saleInspectionDetails?.actionOfRectifiableOffences ?? 'N/A',
        saleInspectionDetails?.actionOfNonRectifiableOffences ?? 'N/A',
        formatBooleanOrString(saleInspectionDetails?.anyPendingCases?.anyPendingCases) === 'YES' ? `Yes, ${saleInspectionDetails?.anyPendingCases?.anyPendingCasesRemarks}` : formatBooleanOrString(saleInspectionDetails?.anyPendingCases?.anyPendingCases) ?? "N/A",
        saleInspectionDetails?.stockRegisterRemarks ?? 'N/A',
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
    let samplesTableData
    if (Array.isArray(samplesData) && samplesData.length > 0) {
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
        ]
    }
    const stocksDetainedSeized = saleInspectionDetails?.stockSeizedFCO1985
    let stocksFCOTableData;
    if (Array.isArray(stocksDetainedSeized) && stocksDetainedSeized.length > 0) {
        stocksFCOTableData = [
            ['SL.No', 'Category', 'Grade and Composition', 'Value'],
            ...(await Promise.all(
                stocksDetainedSeized.map(async (stock, index) => {
                  const gradeNames = await resolveGradeNames(stock.gradeAndComposition);
                  return [
                    (index + 1).toString(),
                    formatString(stock.category) ?? 'N/A',
                    gradeNames.length > 0 ? gradeNames.join(', ') : 'N/A',
                    stock.value ?? 'N/A',
                  ];
                })
            )),
        ]
    }

    const weightBag = saleInspectionDetails?.weightBag
    let weightBagTableData
    if (Array.isArray(weightBag) && weightBag.length > 0) {
        weightBagTableData = [
            ['SL.No', 'Name of Weight Bag', 'Average Weight'],
            ...weightBag.map((bag, index) => [
                (index + 1).toString(),
                formatString(bag.nameOfWeightBag) ?? 'N/A',
                formatString(bag.avgWeight) ?? 'N/A'
            ])
        ]
    }
    const groundAndEPOsBalance = saleInspectionDetails?.groundAndEPOsBalance
    let groundAndEPOsBalanceTableData
    if (Array.isArray(groundAndEPOsBalance) && groundAndEPOsBalance.length > 0) {
        groundAndEPOsBalanceTableData = [
            ['SL.No', 'Category', 'Grade and Composition', 'Manufacture Company', 'EPOs Balance', 'Book Balance', 'Actual Balance', 'Remarks'],
            ...(await Promise.all(
                groundAndEPOsBalance.map(async (balance, index) => {
                  const gradeNames = await resolveGradeNames(balance.gradeAndComposition);
                  return [
                    (index + 1).toString(),
                    formatString(balance.category) ?? 'N/A',
                    gradeNames.length > 0 ? gradeNames.join(', ') : 'N/A',
                    balance.manufactureCompany ? balance.manufactureCompany : 'N/A',
                    balance.eposBalance ? balance.eposBalance : 'N/A',
                    balance.bookBalance ? balance.bookBalance : 'N/A',
                    balance.actualBalance ? balance.actualBalance : 'N/A',
                    balance.remarks ? balance.remarks : 'N/A',
                  ];
                })
            )),
        ]
    }
    const stockSeizedFCO1985 = saleInspectionDetails?.stockSeizedFCO1985
    let stockSeizedFCOTableData
    if (Array.isArray(stockSeizedFCO1985) && stockSeizedFCO1985.length > 0) {
        stockSeizedFCOTableData = [
            ['SL.No', 'Category', 'Grade and Composition', 'Source', 'Quantity', 'Value'],
            ...(await Promise.all(
                stockSeizedFCO1985.map(async (stock, index) => {
                  const gradeNames = await resolveGradeNames(stock.gradeAndComposition);
                  return [
                    (index + 1).toString(),
                    formatString(stock.category) ?? 'N/A',
                    gradeNames.length > 0 ? gradeNames.join(', ') : 'N/A',
                    stock.source ? stock.source : 'N/A',
                    stock.quantity ? stock.quantity : 'N/A',
                    stock.value ? stock.value : 'N/A',
                  ];
                })
            )),
        ]
    }

    drawText('PROFROMA FOR INSPECTION OF RETAIL FERTILIZER OUTLETS', width / 2 - boldFont.widthOfTextAtSize("PROFROMA FOR INSPECTION OF RETAIL FERTILIZER OUTLETS", 14) / 2, 16, boldFont)
    yPosition -= 20
    const inspectiondate = await formatDate(data.inspectionReportDate ?? new Date());
    drawText(`Date of Inspection : ${inspectiondate ? inspectiondate : 'N/A'}`, 72)
    drawTable(yPosition, reportsTableData, regularFont, boldFont, [60, 280, 402])
    yPosition -= 25
    if (weightBagTableData) {
        if (yPosition < marginBottom + 150) addNewPage()
        drawText('Check under weight bags if any (verify randomly and enter the weight of bags)', 72, 14, boldFont)
        drawTable(yPosition, weightBagTableData, regularFont, boldFont, [50, 200, 250])
        yPosition -= 25
    }

    if (samplesTableData) {
        if (yPosition < marginBottom + 150) addNewPage()
        drawText(`Samples drawn during inspection`, 72, 14, boldFont)
        drawTable(yPosition, samplesTableData, regularFont, boldFont, [50, 150, 200])
        yPosition -= 25
    }
    if (groundAndEPOsBalanceTableData) {
        if (yPosition < marginBottom + 150) addNewPage()
        drawText('Verify the actual stock position with ground balance and ePOS balance', 72, 14, boldFont)
        drawTable(yPosition, groundAndEPOsBalanceTableData, regularFont, boldFont, [50, 150, 150, 90, 80, 80, 70, 100])
        yPosition -= 25
    }
    if (stockSeizedFCOTableData) {
        if (yPosition < marginBottom + 150) addNewPage()
        drawText(`Any Stocks detained/ seized due to violation of FCO 1985`, 72, 14, boldFont)
        drawTable(yPosition, stockSeizedFCOTableData, regularFont, boldFont, [50, 150, 200, 100, 100, 100])
        yPosition -= 25
    }

    // drawText('GODOWN INSPECTION REPORT', width / 2 - boldFont.widthOfTextAtSize("GODOWN INSPECTION REPORT", 14) / 2, 14, boldFont)
    // if (godownTables) {

    //     drawTable(yPosition, godownTables, regularFont, boldFont, [50, 250, 400])
    //     yPosition -= 25
    // }
    // drawText(`Certified that the above mentioned godown of M/s. ${firmName} is fit for storing and is recommended to include in their Licence No. ${data.licenseNumber ?? 'N/A'} which is valid up to ${data.validity ?? 'N/A'} and I have verified  the godown lease/ rental/sale agreement which is in order.`, 72)
    yPosition -= 20
    // drawText(`Signature of MAO          Signature of ADA            Signature of DAO `, 72, 14, boldFont);
    drawText(`Remarks by MAO:-`, 72, 14, boldFont);
    yPosition -= 30;
    drawText(`Remarks by ADA:-`, 72, 14, boldFont);
    yPosition -= 30;
    drawText(`Signature of MAO`, 72, 14, boldFont);
    console.log(boldFont.widthOfTextAtSize('Signature of MAO', 14), 'size of the signature')
    yPosition += 25;
    drawText(`Signature of ADA`, 242, 14, boldFont);

    const pdfBytes = await pdfDoc.save();
    const doc = await savePdf(pdfBytes, 'retail', applicationStatusRecord.applicationId, 'RETAIL INSPECTION REPORT');
    data.fertilizerInspectionDocs = data.fertilizerInspectionDocs ?? [];
    // data.fertilizerInspectionDocs.push(doc);

    applicationStatusRecord.verificationData = JSON.parse(JSON.stringify(data));
    const docs = applicationStatusRecord.actionTaken.inspectionDocs ?? [];
    const index = docs.findIndex((item) => item.label === doc.label);

    if (index !== -1) {
        docs[index] = doc; // replace
    } else {
        docs.push(doc); // add new
    }

    applicationStatusRecord.actionTaken.inspectionDocs = docs;

    if (stepStatus) {
        applicationStatusRecord.actionTaken.status = stepStatus
    }

    // const response = await getInspectionHashXML(buffer, '1', newId, 'manufacturing', applicationStatus.applicationId);
    return { response: applicationStatusRecord, isSigned: true };
}
