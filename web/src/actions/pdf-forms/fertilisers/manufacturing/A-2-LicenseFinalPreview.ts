'use server'
import { findFertilizersA2LicenseApplicationById } from "@/actions/fertilizers/application/manufacturing/manufacturingA2LIcenseApplication"
import { savePdf } from "@/components/utils/getPdf"
import { getVillageName, getMandalName, getDistrictName, getSubDivisionName } from "@/components/utils/helpers"
import { PDFDocument, PDFFont, rgb, StandardFonts } from "pdf-lib"
import * as fs from "fs/promises"
import { FormPdfWithData } from "@/sharedinterfaces/additionalInterfaces/formPdfWithData.interface"
import { findFertilizersRetailApplicationById } from "@/actions/fertilizers/application/retail/fertilizersRetailApplication"
import { findFertilizersWholesaleApplicationById } from "@/actions/fertilizers/application/wholesale/fertilizersWholesaleApplication"
import { FertilizerLicenseType } from '@/shared/utilities/enum/fertilizerLicense';
import { FertilizersManufacturingA2LicenseFormData } from "@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData"
import { Type } from "@/sharedutilities/enum/type"
import { ProductDetails } from "@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData"
import { FertilizersWholesaleFormData } from "@/sharedinterfaces/fertilizers/wholesale/fertilizersWholesaleFormData.interface"
import { FertilizersRetailFormData } from "@/sharedinterfaces/fertilizers/retail/fertilizersRetailFormData.interface"
import { FertilizersWholesaleRenewalFormData } from "@/sharedinterfaces/fertilizers/renewal/fertilizersWholesaleRenewal.interface"
import { FertilizersRetailRenewalFormData } from "@/sharedinterfaces/fertilizers/renewal/fertilizersRetailRenewal.interface"

export const FertilizersA2LicenseFinalPreview = async (id: string, token: string, licenseType: string, type: Type) => {
    let application;
    if (licenseType === FertilizerLicenseType.A2) {
        application = await findFertilizersA2LicenseApplicationById(id, token);
    } else if (licenseType === FertilizerLicenseType.RETAIL) {
        application = await findFertilizersRetailApplicationById(id, token);
    } else if (licenseType === FertilizerLicenseType.WHOLESALE) {
        application = await findFertilizersWholesaleApplicationById(id, token);
    } else {
        throw new Error(`Invalid type ${licenseType}`)
    }
    const formData = application?.formData
    const renewalData = application?.renewalData?.renewalFormData
    const renewalApplicationData = application?.renewalData
    const pdfDoc = await PDFDocument.create()
    const imageBytes = await fs.readFile("./public/assets/ap-logo-new.png")
    const image = await pdfDoc.embedPng(imageBytes)
    let page = pdfDoc.addPage([595, 842]) // A4 size
    let { width, height } = page.getSize()

    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)
    let yPosition = height - 50
    const lineHeight = 20
    const marginBottom = 50
    const startX = 50

    const addNewPage = () => {
        page = pdfDoc.addPage([595, 842])
            ; ({ width, height } = page.getSize())
        yPosition = height - 50
    }

    const drawImage = () => {
        if (yPosition <= marginBottom + 50) addNewPage()
        page.drawImage(image, {
            x: (width - 100) / 2,
            y: height - 160,
            width: 100,
            height: 110,
        })
        yPosition -= 20
    }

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
            const words = chunk.text.split(' ').map((word) => word || '\u00A0');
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
                            wordX += font.widthOfTextAtSize(word, fontSize) + spacePerGap + font.widthOfTextAtSize('\u00A0', fontSize);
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
    const drawJustifiedText = (
        text: string,
        x: number,
        maxWidth: number = width - 144,
        size = 12,
        font = regularFont
    ) => {
        const words = text.split(' ');
        let line = '';
        let lines: string[] = [];
        for (const word of words) {
            const testLine = line ? `${line} ${word}` : word;
            const testWidth = font.widthOfTextAtSize(testLine, size);
            if (testWidth > maxWidth && line) {
                lines.push(line);
                line = word;
            } else {
                line = testLine;
            }
        }
        if (line) lines.push(line);

        const localLineHeight = Math.round(size * 1.2); // Reduced line height

        lines.forEach((lineText, idx) => {
            let drawX = x;
            // Only justify if not the last line and more than one word
            if (idx < lines.length - 1 && lineText.trim().includes(' ')) {
                const wordsInLine = lineText.trim().split(' ');
                const lineWidth = font.widthOfTextAtSize(lineText, size);
                const spaceCount = wordsInLine.length - 1;
                const extraSpace = (maxWidth - lineWidth) / spaceCount;
                let currentX = x;
                wordsInLine.forEach((word, i) => {
                    page.drawText(word, {
                        x: currentX,
                        y: yPosition,
                        size,
                        font,
                        color: rgb(0, 0, 0),
                    });
                    if (i < spaceCount) {
                        currentX += font.widthOfTextAtSize(word + ' ', size) + extraSpace;
                    }
                });
            } else {
                page.drawText(lineText, {
                    x: drawX,
                    y: yPosition,
                    size,
                    font,
                    color: rgb(0, 0, 0),
                });
            }
            yPosition -= localLineHeight;
        });
    };

    const drawText = (
        text: string,
        x: number,
        size = 12,
        font = regularFont,
        maxWidth: number = width - 144
    ) => {
        const localLineHeight = Math.round(size * 1.15);
        if (yPosition <= marginBottom) addNewPage();

        if (maxWidth) {
            const words = text.split(" ");
            let line = "";
            for (const word of words) {
                const testLine = line + word + " ";
                const testWidth = font.widthOfTextAtSize(testLine, size);
                if (testWidth > maxWidth) {
                    page.drawText(line, { x, y: yPosition, size, font });
                    yPosition -= localLineHeight;
                    line = word + " ";
                } else {
                    line = testLine;
                }
            }
            if (line.trim().length > 0) {
                page.drawText(line, { x, y: yPosition, size, font });
                yPosition -= localLineHeight;
            }
        } else {
            page.drawText(text, { x, y: yPosition, size, font });
            yPosition -= localLineHeight;
        }
    }
    const formatDate = async (date: string | number | Date): Promise<string> => {
        if (!date) return '';
        const validDate = new Date(date);
        if (isNaN(validDate.getTime())) {
            throw new Error("Invalid date provided to formatDate");
        }

        const day = String(validDate.getDate()).padStart(2, '0');
        const month = String(validDate.getMonth() + 1).padStart(2, '0');
        const year = validDate.getFullYear();

        return `${day}-${month}-${year}`;
    };

    const formODetails = Array.isArray(formData.formODetails)
        ? (type === Type.NEW ? formData.formODetails : renewalData?.praposedData?.formODetails || [])
        : [];

    const formatCategory = (ProductDetails: ProductDetails[]) => {
        return ProductDetails
            .map(item => item.category.replaceAll('_', ' '))
            .join(', ')
            .trim();
    };

    const formatCompositions = (productDetails: ProductDetails[]) => {
        if (!productDetails) return '';
        return productDetails
            .flatMap(item => item?.gradeAndComposition?.map(gc => gc.replaceAll('_', ' ')))
            .join(', ')
            .trim();
    };

    const formFDetails = Array.isArray(formData.formFDetails)
        ? (type === Type.NEW ? formData.formFDetails : renewalData?.praposedData?.formFDetails || [])
        : [];


    drawImage();

    page.drawText(`APPLICATION NUMBER: ${application.referenceNo}`, {
        x: 50,
        y: height - 40,
        size: 10,
        color: rgb(0, 0, 0),
    });
    const formattedDate = await formatDate(new Date());
    page.drawText(`APPLICATION DATE: ${formattedDate}`, {
        x: width - 200,
        y: height - 40,
        size: 10,
        color: rgb(0, 0, 0),
    });
    yPosition -= 100
    drawText("GOVERNMENT OF ANDHRA PRADESH", width / 2 - boldFont.widthOfTextAtSize("GOVERNMENT OF ANDHRA PRADESH", 14) / 2, 14, boldFont)
    drawText("DEPARTMENT OF AGRICULTURE", width / 2 - boldFont.widthOfTextAtSize("DEPARTMENT OF AGRICULTURE", 14) / 2, 14, boldFont)
    drawText("Agriculture Market Committeee,", width / 2 - boldFont.widthOfTextAtSize("Agriculture Market Committeee,", 14) / 2, 14, boldFont)
    drawText("Chuttugunta, Guntur-522007", width / 2 - boldFont.widthOfTextAtSize("Chuttugunta, Guntur-522007", 14) / 2, 14, boldFont)
    page.drawLine({
        start: { x: 50, y: yPosition },
        end: { x: width - 50, y: yPosition },
        thickness: 2,
        color: rgb(0, 0, 0),
        dashArray: [5, 5], // Creates a dotted line (5 units on, 5 units off)
    });
    yPosition -= 20
    drawText("[FORM A-1]", width / 2 - boldFont.widthOfTextAtSize("[FORM A-1]", 14) / 2, 14, boldFont)
    drawText("Memorandum of Intimation", width / 2 - boldFont.widthOfTextAtSize("Memorandum of Intimation", 14) / 2, 14, boldFont)
    drawText("[See Clause 8(2)]", width / 2 - boldFont.widthOfTextAtSize("[See Clause 8(2)]", 14) / 2, 14, boldFont)


    yPosition -= 20

    const applicantDetails = type === Type.NEW ? formData.applicantDetails : renewalData?.applicantDetails
    const postalAddress = type === Type.NEW ? formData.applicantAddress :
        licenseType === FertilizerLicenseType.A2 && renewalData?.praposedData?.isApplicantAddressChanged ?
            renewalData?.praposedData?.applicantAddress : licenseType !== FertilizerLicenseType.A2 && (renewalData as FertilizersWholesaleRenewalFormData | FertilizersRetailRenewalFormData)?.isApplicantAddressChange ? renewalData?.praposedData?.applicantAddress :
                formData.applicantAddress;
    const postalAddressString = formatAddress(postalAddress);
    console.log('postalAddressStringpostalAddressString', postalAddressString)
    let manufacturingAddress, manufacturingDistrict, manufacturingMandal, manufacturingVillage, manufacturingDivision;
    let nameOfConcern = type === Type.NEW ? formData.businessDetails.nameOfConcern :
        (renewalData?.praposedData?.isNewFirm || renewalData?.praposedData?.isNameOfTheFirmChanged) ?
            renewalData?.praposedData?.businessDetails?.nameOfConcern :
            formData.businessDetails.nameOfConcern
    const a2FormData = formData as FertilizersManufacturingA2LicenseFormData;
    manufacturingAddress =
        (renewalData?.praposedData?.isSaleAddressChanged &&
            renewalData?.praposedData?.saleAddress &&
            Object.keys(renewalData.praposedData.saleAddress).length > 0
            ? renewalData.praposedData.saleAddress
            : null)
        ||
        (licenseType === FertilizerLicenseType.A2
            ? a2FormData.addressOfManufacturingUnit
            : licenseType === FertilizerLicenseType.WHOLESALE ||
                licenseType === FertilizerLicenseType.RETAIL
                ? (formData as FertilizersWholesaleFormData | FertilizersRetailFormData).saleAddress
                : null);
    if (manufacturingAddress) {
        manufacturingAddress = formatAddress(manufacturingAddress, true)
    }

    const paragraphChunk1: TextChunk[] = [
        { text: '(a) Name of the Applicant:', font: boldFont },
        { text: ` ${applicantDetails?.fullName} `, font: regularFont }
    ];
    const paragraphChunk2: TextChunk[] = [
        { text: '(b) Name of the Concern:', font: boldFont },
        { text: ` ${nameOfConcern} `, font: regularFont }
    ];
    // const paragraphChunk3: TextChunk[] = [
    //     { text: '(c) Postal Address:', font: boldFont },
    //     { text: ` ${postalAddressString} `, font: regularFont }
    // ];
    const paragraphChunk4: TextChunk[] = [
        { text: '(d) Mobile Number:', font: boldFont },
        { text: ` ${applicantDetails?.mobileNumber} `, font: regularFont }
    ];

    const storageAddresses = type === Type.NEW ? formData.storageAddress : renewalData?.praposedData?.storageAddress
    drawJustifiedText(`1. Details of the Application`, 72, width - 144, 12, boldFont)
    yPosition -= 10
    drawMixedText(paragraphChunk1, 90, 12, width - 144)
    drawMixedText(paragraphChunk2, 90, 12, width - 144)
    drawJustifiedText(`(c) Postal Address:`, 90, width - 144, 12, boldFont)
    yPosition += 14
    // console.log('maxwithdbcsdjhbshjbfj ', width - 144)
    const x = (boldFont.widthOfTextAtSize("(c) Postal Address:", 12) + 95)
    const maxWidth = width - 239
    console.log('maxwithdbcsdjhbshjbfj ', maxWidth, 'x points', x)
    drawJustifiedText(`${postalAddressString}`, x, maxWidth, 12, regularFont)
    // drawMixedText(paragraphChunk3, 90, 12, width - 144)
    drawMixedText(paragraphChunk4, 90, 12, width - 144)
    // drawJustifiedText(`(b) Name of the Concern: ${nameOfConcern}`, 90, width - 144)
    // drawJustifiedText(`(c) Postal Address: ${postalAddressString}`, 90, width - 144)
    // drawJustifiedText(`(d) Mobile Number: ${applicantDetails?.mobileNumber}`, 90, width - 144)
    yPosition -= 15
    drawJustifiedText(`2. Place of Business(Please give full address)`, 72, width - 144, 12, boldFont)
    yPosition -= 10
    drawJustifiedText(`(i) For Sale:`, 72, width - 144, 12, boldFont)
    yPosition -= 5
    drawJustifiedText(`${manufacturingAddress}`, 90, width - 144)
    yPosition -= 15
    drawJustifiedText(`(ii) For Storage`, 72, width - 144, 12, boldFont)
    yPosition -= 5
    storageAddresses?.forEach((address, index) => {
        drawJustifiedText(` ${index + 1}. ${formatAddress(address)}`, 90, width - 144)
    })
    yPosition -= 15
    const f2ApplicationType = type === Type.NEW ? formData.businessDetails.f2ApplicationType : renewalData?.praposedData?.businessDetails?.f2ApplicationType
    drawJustifiedText(`3. Whether the Application is for:`, 72, width - 144, 12, boldFont)
    yPosition -= 10

    const applicationOptions = [
        'Manufacturer',
        'Importer',
        'Pool handling agency',
        'Wholesale Dealer',
        'Retail Dealer'
    ];


    applicationOptions.forEach((option, index) => {
        const label = String.fromCharCode(97 + index) // 'a', 'b', ...
        const value = f2ApplicationType === option ? option : "N/A"

        // Create TextChunk array for mixed formatting
        const applicationChunk: TextChunk[] = [
            { text: `(${label}) ${option}: `, font: boldFont },
            { text: value, font: regularFont },
        ]

        // Use drawMixedText instead of drawJustifiedText
        drawMixedText(applicationChunk, 90, 12, width - 144) // Added fontSize parameter
    })
    yPosition -= 15
    drawJustifiedText(`4. Details of the Fertilizers and their source in Form-"O"`, 72, width - 144, 12, boldFont)
    if (formODetails) {

        // Initialize table data with headers
        const fertilizerTableData = [
            ['Name of the fertiliser', 'Whether certificate of source in Form "O" is attached']
        ];

        // Check if formODetails is valid and has entries
        const yesCount = Array.isArray(formODetails) && formODetails.length > 0 ? formODetails.length : 0;

        if (yesCount > 0) {
            const romanNumerals = [
                'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x',
                'xi', 'xii', 'xiii', 'xiv', 'xv', 'xvi', 'xvii', 'xviii', 'xix', 'xx',
                'xxi', 'xxii', 'xxiii', 'xxiv', 'xxv', 'xxvi', 'xxvii', 'xxviii', 'xxix', 'xxx',
                'xxxi', 'xxxii', 'xxxiii', 'xxxiv', 'xxxv', 'xxxvi', 'xxxvii', 'xxxviii', 'xxxix', 'xl',
                'xli', 'xlii', 'xliii', 'xliv', 'xlv', 'xlvi', 'xlvii', 'xlviii', 'xlix', 'l',
                'li', 'lii', 'liii', 'liv', 'lv', 'lvi', 'lvii', 'lviii', 'lix', 'lx',
                'lxi', 'lxii', 'lxiii', 'lxiv', 'lxv', 'lxvi', 'lxvii', 'lxviii', 'lxix', 'lxx',
                'lxxi', 'lxxii', 'lxxiii', 'lxxiv', 'lxxv', 'lxxvi', 'lxxvii', 'lxxviii', 'lxxix', 'lxxx',
                'lxxxi', 'lxxxii', 'lxxxiii', 'lxxxiv', 'lxxxv', 'lxxxvi', 'lxxxvii', 'lxxxviii', 'lxxxix', 'xc',
                'xci', 'xcii', 'xciii', 'xciv', 'xcv', 'xcvi', 'xcvii', 'xcviii', 'xcix', 'c'
            ];
            // Add rows for each fertilizer
            fertilizerTableData.push(
                ...Array.from({ length: yesCount }, (_, idx) => [
                    `(${romanNumerals[idx] || (idx + 1)}) Yes`,
                    'Yes'
                ])
            );
        } else {
            // Add a row for "Not Applicable"
            fertilizerTableData.push(['NO', 'NO']);
        }

        let currentY = yPosition;
        const columnWidths = [150, 150];
        const rowHeight = 15;
        fertilizerTableData.forEach((row, rowIndex) => {
            if (currentY - rowHeight < marginBottom) {
                addNewPage();
                currentY = yPosition;
            }
            let xOffset = 55;
            row.forEach((cell, colIndex) => {
                page.drawText(cell, {
                    x: xOffset + 20,
                    y: currentY - 15,
                    size: 12,
                    font: rowIndex === 0 ? boldFont : regularFont,
                    color: rgb(0, 0, 0),
                });
                xOffset += columnWidths[colIndex];
            });
            currentY -= rowHeight;
        });
        yPosition = currentY - 10;
    } else {
        drawText('Not Applicable', 90);
    }
    yPosition -= 10
    drawText('5. Challan Details:', 72, 12, boldFont)

    const challanDetails = type === Type.NEW ? formData.challanDetails : renewalApplicationData?.challanDetails;
    let challanDateFormatted = '';
    if (challanDetails?.challanDate) {
        const challanDateObj = new Date(challanDetails.challanDate);
        if (!isNaN(challanDateObj.getTime())) {
            const month = String(challanDateObj.getMonth() + 1).padStart(2, '0');
            const day = String(challanDateObj.getDate()).padStart(2, '0');
            const year = challanDateObj.getFullYear();
            challanDateFormatted = `${day}.${month}.${year}`;
        } else {
            challanDateFormatted = challanDetails.challanDate.toString();
        }
    }
    console.log('challanDetails', challanDetails);
    // const challanText = `I have deposited the registration fee of Rs. ${challanDetails?.amount} vide challan No. ${challanDetails?.challanNo} dated ${challanDateFormatted} in the Bank/ treasury PAO or enclose Demand Draft No _____________ for Rs. ${challanDetails?.amount} drawn on-in favour of payable at towards registration fees.`
    const challanText = `I have deposited the registration fee of Rs ${challanDetails?.amount} vide Challan No ${challanDetails?.challanNo} Dated ${challanDateFormatted} in the bank / Treasury PAO or enclose Demand Draft No. ___________ for Rs. ______________ drawn on-in favour of payable at towards registration fees.`
    drawJustifiedText(challanText, 72, width - 144);
    yPosition -= 15;

    drawText('6. Whether the intimation is for an authorization letter or a renewal thereof.', 72, 12, boldFont)
    drawJustifiedText(
        '(Note: In case the intimation is for renewal of authorization letter, the acknowledgement in Form A2 should be submitted for necessary endorsement thereon.)',
        72,
        width - 144
    );
    yPosition -= 15
    drawText(`7. Any other relevant Information : `, 72, 12, boldFont)

    const declarationText = `I have read the terms and conditions of eligiblity for submission of Memorandum of Intimation and undertake that the same will be compiled by me and in token of the same. I have signed the same and is enclosed herewith.`;
    drawJustifiedText(declarationText, 72, width - 144, 12, regularFont);
    yPosition -= 20
    const date = await formatDate(new Date());
    const place = await getVillageName(postalAddress?.district ?? '', postalAddress?.mmc ?? '', postalAddress?.vtc ?? '');
    drawText(`Date :  ${date}`, 52, 12, boldFont)
    drawText(`Place : ${place}`, 52, 12, boldFont)
    yPosition += 30
    drawText('Signature of Applicant(s)', 400, 12, boldFont)
    yPosition -= 60
    // drawJustifiedText("* Attach a sepaeate sheet if the number exceeds three.", 72, width - 144, 12, regularFont)
    yPosition -= 10
    const stringsList = [
        'I shall comply with the provisions of the Fertilizer (Control) Order, 1985 and the notification issued thereunder for the time being in force.',
        'I shall from time to time report to the Notified Authority and inform about change in the premises of sale depot and godown attached to sale depot.',
        'I shall also submit in time all the returns as may be prescribed by the State Government.',
        'I shall not sell fertilizers for Industrial use.',
        'I shall file a separate Memorandum of Intimation for, where the storage point is located outside the area jurisdiction of the Notified Authority where the sale depot is located.',
        'I shall file separate Memorandum Of Intimation for each place when the business of selling fertilizers is intended to be carried on at more than one place.',
        'I shall file separate Memorandum Of Intimation if I carryon the business of fertilizers both as retail and wholesale dealer.',
        'I confirm that my previous Certificate of Registration or Authorization is not under suspension or cancellation or debarred from  selling of fertilisers.'
    ];

    drawText(
        "TERMS AND CONDITIONS OF AUTHORIZATION",
        width / 2 - boldFont.widthOfTextAtSize("TERMS AND CONDITIONS OF AUTHORIZATION", 14) / 2,
        14,
        boldFont
    );

    stringsList.forEach((string, index) => {
        drawJustifiedText(`${index + 1}. ${string}`, 72, width - 144, 12, regularFont);
    });
    yPosition -= 15
    drawText("DECLARATION", width / 2 - boldFont.widthOfTextAtSize("DECLARATION", 14) / 2, 14, boldFont)
    drawJustifiedText('I/ We declare that the information given above is true to the best of my/our knowledge and belief and no part thereof is false or no material information has been Concealed', 72, width - 144)
    yPosition -= 20
    drawText(`Date :  ${date}`, 52, 12, boldFont)
    drawText(`Place : ${place}`, 52, 12, boldFont)
    yPosition += 30
    drawText('Signature of Applicant(s)', 400, 12, boldFont)
    const pdfBytes = await pdfDoc.save()
    await savePdf(pdfBytes, 'A-2-license', id, 'Form-A1');
    const base64string = Buffer.from(pdfBytes).toString('base64');
    const formPdfWithData: FormPdfWithData = {
        formName: licenseType === FertilizerLicenseType.A2 ? "Fertilizers Manufacturing A2 License" : licenseType === FertilizerLicenseType.RETAIL ? "Fertilizers Retail License" : "Fertilizers Wholesale License",
        pdf: pdfBytes,
        base64: base64string,
        formData: JSON.parse(JSON.stringify(application.formData))
    };
    return formPdfWithData;
}

const formatAddress = (applicantAddress: any, isSale?: boolean) => {
    if (!applicantAddress) return "";
    return [
        applicantAddress.doorNo,
        applicantAddress.location,
        applicantAddress.vtc && applicantAddress.isOutsideAp === true ? applicantAddress.vtc : applicantAddress.vtc ? ` ${getVillageName(applicantAddress.district, applicantAddress.mmc, applicantAddress.vtc)} (V)` : '',
        applicantAddress.mmc && applicantAddress.isOutsideAp === true ? applicantAddress.mmc : applicantAddress.mmc ? `${getMandalName(applicantAddress.district, applicantAddress.mmc)} (M)` : '',
        applicantAddress.subDivision && applicantAddress.isOutsideAp === true ? applicantAddress.subDivision : applicantAddress.subDivision ? `${getSubDivisionName(applicantAddress.district, applicantAddress.subDivision)?.toLowerCase()} (Division)` : '',
        applicantAddress.district && applicantAddress.isOutsideAp === true ? applicantAddress.district : applicantAddress.district ? `${getDistrictName(applicantAddress.district)} (Dist.)` : '',
        isSale
            ? (applicantAddress.state ? applicantAddress.state : '')
            : (applicantAddress.state ? applicantAddress.state : 'Andhra Pradesh'),
        applicantAddress.pinCode
    ].filter(Boolean).join(", ");
};