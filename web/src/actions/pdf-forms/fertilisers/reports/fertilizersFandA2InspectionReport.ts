'use server'
import { findApplicationStatusById, updateApplicationStatusById } from "@/actions/applicationStatus/applicationStatus"
import { PDFDocument, rgb, StandardFonts } from "pdf-lib"
import type {
  FandA2InspectionReportData,
  FertilizerFandA2InspectionReport,
} from "@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface"
import { getDistrictName, getMandalName, getVillageName, formattedDate } from "@/components/utils/helpers"
import type { Address } from "@/sharedinterfaces/address/address.interface"
import type { FertilizerFormDataType, FertilizersFormDataTypeForManufacturing, FertilizersRenewalDataType, FertillizersRenewalApplicationType } from "@/sharedinterfaces/seeds/seedsTypes"
import type { FertilizersManufacturingA2LicenseFormData } from "@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData"
import { type ApplicationStatus, StepStatus } from "@/sharedinterfaces/applicationStatus/applicationStatus.interface"
import type { Document } from "@/sharedinterfaces/document/document.interface"
import { preAuthorizeStaff } from "@/actions/staff/authorizeStaff"
import { savePdf } from "@/components/utils/getPdf"
import type { FertilizersManufacturingFLicenseFormData } from "@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData"
import { findLicenseByID } from "@/actions/license/license"
import { findAllFertilizersGrades } from "@/actions/fertilizers/products/fertilizersProducts"
import { SubCategory, Type } from "@/sharedutilities/enum/type"
import { FertilizerManufacturingFLicenseRenewalApplication, FertilizerManufacturingFLicenseRenewalFormData } from "@/sharedinterfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface"
import { ManufacturingA2LicenseRenewalApplication, ManufacturingA2RenewalFormData } from "@/sharedinterfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface"

export const FertilizersFandA2InspectionReport = async (applicationStatus: ApplicationStatus, token: string, stepStatus?: StepStatus) => {
  await preAuthorizeStaff(token)
  const applicationStatusRecord = await findApplicationStatusById(applicationStatus.id ?? "", token);
  const verficationDataRecord = applicationStatusRecord.verificationData
  console.log('outside kdjfbvfdjhvkdh ')
  if (verficationDataRecord?.saleInspectionDetails) {
    console.log('inside kfheughkureukgehsrkughrukghrukh')
    const fandA2InspectionReportData: FandA2InspectionReportData = JSON.parse(
      JSON.stringify(verficationDataRecord?.saleInspectionDetails),
    )
    if (fandA2InspectionReportData && fandA2InspectionReportData.id && fandA2InspectionReportData.isSigned === true) {
      console.log('inside 1234456654kjbfjkbfdjkgb')
      return { response: null, isSigned: true }
    }
  }
  const type = applicationStatus.application?.applicationForm?.type;
  console.log('type in fandA2InspectionReport', type)
  // const subCategory = applicationStatus.application?.applicationForm?.subCategory;
  const data = applicationStatus.verificationData as FertilizerFandA2InspectionReport;
  let formData
  if (type === Type.NEW || type === Type.AMMENDMENT) {
    formData = applicationStatus?.application?.formData as FertilizersFormDataTypeForManufacturing
  } else {
    formData = (applicationStatus?.application?.renewalData as unknown as FertillizersRenewalApplicationType).renewalFormData as FertilizerManufacturingFLicenseRenewalFormData | ManufacturingA2RenewalFormData
  }
  if (!formData) {
    return { response: null, isSigned: false }
  }
  console.log('formdata in fandA2InspectionReport', JSON.parse(JSON.stringify(formData)))
  const pdfDoc = await PDFDocument.create()
  let page = pdfDoc.addPage([595, 842]) // A4 size
  let { width, height } = page.getSize()

  // Embed fonts
  const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
  const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)
  let yPosition = height - 50
  const lineHeight = 18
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
    if (!date) return ""
    // Convert to Date object
    const validDate = new Date(date)

    // Check if the date is valid
    if (isNaN(validDate.getTime())) {
      throw new Error("Invalid date provided to formatDate")
    }

    // Extract day, month, and year
    const day = String(validDate.getDate()).padStart(2, "0") // Ensures 2-digit day
    const month = String(validDate.getMonth() + 1).padStart(2, "0") // Month is zero-based
    const year = validDate.getFullYear()

    return `${day}-${month}-${year}` // Format as DD-MM-YYYY
  }
  // Function to add a new page if needed
  const addNewPage = () => {
    page = pdfDoc.addPage([595, 842])
      ; ({ width, height } = page.getSize())
    yPosition = height - 50
  }
  const refactorObjects = async (responsiblePersons: any[]): Promise<string> => {
    if (!responsiblePersons || responsiblePersons.length === 0) return ""

    const result = await Promise.all(responsiblePersons.map(async (person, index) => {
      const details = person.personResponsibleDetails || person.detailsOfChemist

      const permanentAddress = formatAddress(
        person.permanentAddressOfresponsiblePersons || person.permanentChemistAddress,
      )
      const presentAddress = formatAddress(person.presentAddressOfResponsiblePerson || person.presentChemistAddress)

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
      return `Person ${index + 1}:\n  ${personDetails}`
    }))

    return result.join("\n\n") // Double new line between persons
  }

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
              y: textY-5,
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
    throw new Error("No data found")
  }
  const strings = [
    "Manufacturing Firm Name",
    "Manufacturing License number",
    "Validity",
    "Marketing License Number",
    "Marketing License Validity",
    "Manufacturing Premises Door number and Address",
    "Sale Premises Door No & Full Address",
    "Storage Points door number & Address",
    "Name and Designation of the Owner of the Firm",
    "Name and Education Qualification of the Chemist",
    "Name and Designation of the Person responsible",
    'Whether displayed Form "F" "A2" and other certificates',
    "Is the firm manufacturing Fertilizer Grades as per license issued",
    "List of the Products Manufacturing in the Unit",
    "Details of the Raw Materials Purchased and Source",
    "Is the Manufacturer maintaining RawMaterial Regsiter",
    "Is the Manufacturer maintaining Finished Goods Register",
    "Is the Manufacturer maintaining Lab Analysis Register",
    "Is the Manufacturer maintaining Dispatch Register",
    "Is the Manufacturer maintaining Stock Register in Form N",
    "Cumulative No. of Act samples drawn during",
    "No. of Non standard Samples in the year",
    "Action on rectifiable offences",
    "Action on Non rectifiable offences, (Specify in detail, if Any)",
    "Any Cases pending against the Dealer (6A, FCO)",
    "Remarks recorded in stock register",
  ]
  type FormDataType = FertilizersManufacturingFLicenseFormData | FertilizersManufacturingA2LicenseFormData;
  let firmName;
  if (applicationStatus.application?.applicationForm?.subCategory === SubCategory.MANUFACTURING_F_LICENSE) {
    firmName =
      applicationStatus.application?.applicationForm?.type !== Type.RENEWAL
        ? (applicationStatus.application?.formData as FertilizersManufacturingFLicenseFormData)?.firmName
        : (applicationStatus.application?.renewalData as unknown as FertilizerManufacturingFLicenseRenewalApplication)
          ?.renewalFormData?.isManufacturer
          ? (applicationStatus.application?.renewalData as unknown as FertilizerManufacturingFLicenseRenewalApplication)
            .renewalFormData?.praposedData?.manufacturingUnitName
          : (applicationStatus.application?.formData as FertilizersManufacturingFLicenseFormData)?.firmName;
  } else {
    firmName =
      applicationStatus.application?.applicationForm?.type !== Type.RENEWAL
        ? (applicationStatus.application?.formData as FertilizersManufacturingA2LicenseFormData)?.businessDetails
          ?.nameOfConcern
        : (applicationStatus.application?.renewalData as ManufacturingA2LicenseRenewalApplication)?.renewalFormData?.praposedData?.businessDetails
          ?.nameOfConcern || (applicationStatus.application?.formData as FertilizersManufacturingA2LicenseFormData)?.businessDetails?.nameOfConcern;
  }
  // Helper function to check if an object is empty
  const isEmptyObject = (obj: any): boolean => {
    return obj && typeof obj === 'object' && Object.keys(obj).length === 0;
  };
  let premisesAddress =
    "premisesAddress" in formData
      ? formData.premisesAddress
      : (formData as FertilizersManufacturingA2LicenseFormData).addressOfManufacturingUnit
  if (premisesAddress === undefined || isEmptyObject(premisesAddress)) {
    premisesAddress = data.address ?? {};
  }
  console.log('premisesAddress', premisesAddress);
  let storageAddress = data.storageAddress ?? formData.storageAddress ?? [];
  console.log('storage address', storageAddress);
  if (!storageAddress) {
    storageAddress = data.storageAddress ? data.storageAddress : []
    console.log('inside if storage data', storageAddress);
  }
  const licenseid = applicationStatus.application?.existingLicenseId
  let licenseNumber
  let validity
  if (licenseid) {
    const license = await findLicenseByID(licenseid)
    licenseNumber = license.licenseNumber
    validity = license.validity
  }
  // Helper function to format boolean or string values
  const formatBooleanOrString = (value: boolean | string | undefined | null): string => {
    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }
    return 'N/A'; // Handles strings, undefined, null, or any other type
  };
  const reportData = [
    firmName ?? data.manufacturingFirmName ?? "N/A",
    licenseNumber ?? "N/A",
    validity ? formattedDate(validity) : "N/A",
    data.marketingLicenseNumber ?? "N/A",
    formattedDate(data.marketingValidity ?? "") ?? "N/A",
    formatAddress(premisesAddress ?? formatAddress(data.address) ?? "N/A"),
    formatAddress(premisesAddress ?? formatAddress(data.address) ?? "N/A"),
    storageAddress ? formatAddress(storageAddress) : "N/A",
    `${formData.applicantDetails?.fullName ?? "N/A"}, ${formData.applicantDetails?.designation ?? "N/A"}`,
    (await refactorObjects(formData.chemistDetails)) ?? "N/A",
    (await refactorObjects(formData.responsiblePerson)) ?? "N/A",
    formatBooleanOrString(data.saleInspectionDetails?.isDisplayedFAndA2Certificate),
    formatBooleanOrString(data.saleInspectionDetails?.isFirmGrades),
    formatBooleanOrString(data.saleInspectionDetails?.isListOfProducts),
    formatBooleanOrString(data.saleInspectionDetails?.isDetailsRawMaterial),
    formatBooleanOrString(data.saleInspectionDetails?.isRawMaterialRegister),
    formatBooleanOrString(data.saleInspectionDetails?.isManufacturerGoodsRegister),
    formatBooleanOrString(data.saleInspectionDetails?.isManufacturerLabAnalysisRegister),
    formatBooleanOrString(data.saleInspectionDetails?.isManufacturerDispatchRegister),
    formatBooleanOrString(data.saleInspectionDetails?.isManufacturerStockRegister),
    data.saleInspectionDetails?.numberOfActSamples ?? "N/A",
    data.saleInspectionDetails?.numberOfNonStandardSamples ?? "N/A",
    data.saleInspectionDetails?.actionOfRectifiableOffences ?? "N/A",
    data.saleInspectionDetails?.actionOfNonRectifiableOffences ?? "N/A",
    formatBooleanOrString(data.saleInspectionDetails?.anyPendingCases?.anyPendingCases) === 'Yes' ? `Yes, ${data.saleInspectionDetails?.anyPendingCases?.anyPendingCasesRemarks}` : formatBooleanOrString(data.saleInspectionDetails?.anyPendingCases?.anyPendingCases) ?? "N/A",
    data.saleInspectionDetails?.stockRegisterRemarks ?? "N/A",
  ]
  const reportsTableData = [
    ["Sl.No", "Description", "Remarks"],
    ...strings.map((string, index) => [(index + 1).toString(), string, reportData[index] ? reportData[index] : "N/A"]),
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

  const samplesData = data.saleInspectionDetails?.samplesInspection;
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
            gradeNames.join(', ') ?? 'N/A',
          ];
        })
      )),
    ];
  }

  const stocksFCO = data.saleInspectionDetails?.stocksFCO;
  let stocksFCOTableData;
  if (stocksFCO) {
    stocksFCOTableData = [
      ['SL.No', 'Category', 'Grade and Composition', 'Value'],
      ...(await Promise.all(
        stocksFCO.map(async (stock, index) => {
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

  drawText(
    "PROFROMA FOR INSPECTION OF MANUFACTURING UNIT",
    width / 2 - boldFont.widthOfTextAtSize("PROFROMA FOR INSPECTION OF MANUFACTURING UNIT", 12) / 2,
    12,
    boldFont,
  )
  yPosition -= 20
  const inspectiondate = await formatDate(new Date())
  drawText(`Date of Inspection : ${inspectiondate ?? "N/A"}`, 50)
  drawTable(yPosition, reportsTableData, regularFont, boldFont, [50, 170, 275])
  yPosition -= 25
  if (samplesTableData) {
    drawText(`Samples drawn during inspection`, 72, 14, boldFont)
    drawTable(yPosition, samplesTableData, regularFont, boldFont, [50, 190, 253])
    yPosition -= 25
  }
  if (stocksFCO && stocksFCO.length > 0 && stocksFCOTableData) {
    drawText(`Any Stocks detained/ seized due to violation of FCO 1985`, 72, 14, boldFont)
    drawTable(yPosition, stocksFCOTableData, regularFont, boldFont, [50, 120, 223, 100])
    yPosition -= 25
  }
  drawText(`Remarks by MAO:-`, 72, 14, boldFont)
  yPosition -= 25
  drawText(`Remarks by ADA:-`, 72, 14, boldFont)
  yPosition -= 25
  drawText(`Remarks by DAO:-`, 72, 14, boldFont)
  yPosition -= 30
  drawText(`Signature of MAO`, 72, 14, boldFont)
  console.log(boldFont.widthOfTextAtSize("Signature of MAO", 14), "size of the signature")
  yPosition += 18
  drawText(`Signature of ADA`, 242, 14, boldFont)
  yPosition += 18
  drawText(`Signature of DAO`, 412, 14, boldFont)
  const pdfBytes = await pdfDoc.save()
  const doc = await savePdf(
    pdfBytes,
    "manufacturing",
    applicationStatus.applicationId,
    "MANUFACTURING INSPECTION REPORT",
  )
  // data.fertilizerInspectionDocs = data.fertilizerInspectionDocs ?? []
  // data.fertilizerInspectionDocs.push(doc);

  applicationStatus.verificationData = JSON.parse(JSON.stringify(data))
  const docs = applicationStatus.actionTaken.inspectionDocs ?? []
  const index = docs.findIndex((item) => item.name === 'manufacturing')

  if (index !== -1) {
    docs[index] = doc // replace
  } else {
    docs.push(doc) // add new
  }

  applicationStatus.actionTaken.inspectionDocs = docs;

  if(stepStatus){
    applicationStatus.actionTaken.status = stepStatus
  }

  const updated = await updateApplicationStatusById(applicationStatus.id ?? "", applicationStatus, token)
  console.log("updated", updated)
  // const response = await getInspectionHashXML(buffer, '1', newId, 'manufacturing', applicationStatus.applicationId);
  return { response: updated, isSigned: true }
}
export const setPdfInInspectionReportForFertilizers = async (
  applicationStatus: ApplicationStatus,
  document: Document,
  token: string,
  isFertilizerSigned?: boolean,
) => {
  if (applicationStatus.verificationData) {
    applicationStatus.verificationData.inspectionReportDoc = document
    if (isFertilizerSigned === true) {
      applicationStatus.actionTaken.status = StepStatus.INSPECTION_COMPLETED
    }
  }

  // saving the changes
  await updateApplicationStatusById(applicationStatus.id ?? "", applicationStatus, token)
}
