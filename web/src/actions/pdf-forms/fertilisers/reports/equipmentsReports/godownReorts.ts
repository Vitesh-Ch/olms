'use server';
import { findApplicationStatusById, updateApplicationStatusById } from '@/actions/applicationStatus/applicationStatus';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import {
    FertilizerFandA2InspectionReport,
    GodownInspectionReport,
} from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { getDistrictName, getMandalName, getVillageName } from '@/components/utils/helpers';
import { Address } from '@/sharedinterfaces/address/address.interface';
import { ApplicationStatus, StepStatus } from '@/sharedinterfaces/applicationStatus/applicationStatus.interface';
import { v4 as uuidv4 } from 'uuid';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { savePdf } from '@/components/utils/getPdf';
import { findLicenseByID } from '@/actions/license/license';
import { FertilizersManufacturingFLicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/fertilizerManufacturingFLicenseFormData';
import { SubCategory, Type } from '@/sharedutilities/enum/type';
import { FertilizerManufacturingFLicenseRenewalApplication } from '@/sharedinterfaces/fertilizers/renewal/manufacturingFLicenseRenewal.interface';
import { FertilizersManufacturingA2LicenseFormData } from '@/sharedinterfaces/fertilizers/manufacturing/FertilizersManufacturingA2LicenseFormData';
import { ManufacturingA2LicenseRenewalApplication } from '@/sharedinterfaces/fertilizers/renewal/manufacturingA2LicenseRenewal.interface';

export const godownReports = async (id: string, token: string, godowns: GodownInspectionReport[]) => {
    await preAuthorizeStaff(token);
    const applicationStatus: ApplicationStatus = await findApplicationStatusById(id, token);
    const data = applicationStatus.verificationData as FertilizerFandA2InspectionReport;
    if (data.godownInspectionDetails?.some((item) => item.isSigned === true)) {
        return { response: null, isSigned: true };
    }
    const licenseid = applicationStatus.application?.existingLicenseId;
    let licenseNumber;
    let validity;
    if (licenseid) {
        const license = await findLicenseByID(licenseid);
        licenseNumber = license.licenseNumber;
        validity = license.validity;
    }
    const pdfDoc = await PDFDocument.create();
    let page = pdfDoc.addPage([595, 842]);
    let { width, height } = page.getSize();

    const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
    const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
    let yPosition = height - 50;
    const lineHeight = 18;
    const marginBottom = 50;
    const startX = 50;

    const formatAddress = (input: Address | Address[]): string | string[] => {
        if (!input) return '';
        const format = (address: Address): string =>
            [
                address.doorNo,
                address.location,
                address.district && address.mmc && address.vtc
                    ? `${getVillageName(address.district, address.mmc, address.vtc)} (V)`
                    : '',
                address.district && address.mmc ? `${getMandalName(address.district, address.mmc)} (M)` : '',
                address.district ? `${getDistrictName(address.district)} (D)` : '',
                address.state ? address.state : 'Andhra Pradesh',
                `Pin Code: ${address.pinCode}`,
            ]
                .filter(Boolean)
                .join(', ');
        return Array.isArray(input) ? input.map(format) : format(input);
    };

            const formatDate = (date: string | number | Date) => {
            if (!date) return '';
            // Convert to Date object
            const validDate = new Date(date);

            // Check if the date is valid
            if (isNaN(validDate.getTime())) {
                throw new Error('Invalid date provided to formatDate');
            }

            // Extract day, month, and year
            const day = String(validDate.getDate()).padStart(2, '0'); // Ensures 2-digit day
            const month = String(validDate.getMonth() + 1).padStart(2, '0'); // Month is zero-based
            const year = validDate.getFullYear();

            return `${day}-${month}-${year}`; // Format as DD-MM-YYYY
        };

    const addNewPage = () => {
        page = pdfDoc.addPage([595, 842]);
        ({ width, height } = page.getSize());
        yPosition = height - 50;
    };
    const sanitizeText = (text: string) => {
        if (!text) return '';

        // 1. Replace newlines with a single space
        let cleaned = text.replace(/\n/g, ' ');

        // 2. Normalize Unicode text (NFC form helps with combining characters)
        cleaned = cleaned.normalize('NFC');

        // 3. Replace common superscripts/subscripts with normal digits/letters
        const replacements: Record<string, string> = {
            '⁰': '0',
            '¹': '1',
            '²': '2',
            '³': '3',
            '⁴': '4',
            '⁵': '5',
            '⁶': '6',
            '⁷': '7',
            '⁸': '8',
            '⁹': '9',
            '₀': '0',
            '₁': '1',
            '₂': '2',
            '₃': '3',
            '₄': '4',
            '₅': '5',
            '₆': '6',
            '₇': '7',
            '₈': '8',
            '₉': '9',
        };
        cleaned = cleaned.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]/g, (match) => replacements[match] || match);

        // 4. Remove/replace invisible control characters with a space
        cleaned = cleaned.replace(/[-\u001F\u007F]/g, ' ');

        // 5. Trim only leading/trailing spaces, preserve internal multiple spaces
        cleaned = cleaned;

        return cleaned;
    };
    const drawText = (text: string, x: number, size = 14, font = regularFont, maxWidth: number = width - 144) => {
        const reducedLineHeight = 18; // Reduced from 25 to 18
        if (yPosition <= marginBottom) addNewPage();
        const words = text.split(' ');
        let line: string[] = [];
        let isLastLine = false;

        for (let i = 0; i < words.length; i++) {
            const word = words[i];
            const testLine = line.join(' ') + (line.length ? ' ' : '') + word;
            let cleanedText = sanitizeText(testLine);
            const testWidth = font.widthOfTextAtSize(cleanedText, size);

            if (testWidth > maxWidth && line.length > 0) {
                // Draw justified line (except if it's the last line of text)
                const isFinalLine = i === words.length - 1 && !word.trim();
                if (!isFinalLine) {
                    const lineText = line.join(' ');
                    const lineWidth = font.widthOfTextAtSize(lineText, size);
                    const wordCount = line.length;
                    let currentX = x;

                    if (wordCount > 1 && lineWidth < maxWidth) {
                        // Justify: distribute extra space between words
                        const extraSpace = (maxWidth - lineWidth) / (wordCount - 1);
                        line.forEach((w, idx) => {
                            page.drawText(w, { x: currentX, y: yPosition, size, font });
                            currentX += font.widthOfTextAtSize(w + ' ', size) + extraSpace;
                        });
                    } else {
                        // Single word or no need to justify (e.g., line too wide)
                        page.drawText(lineText, { x, y: yPosition, size, font });
                    }
                } else {
                    // Last line: left-align
                    page.drawText(line.join(' '), { x, y: yPosition, size, font });
                }

                yPosition -= reducedLineHeight;
                if (yPosition <= marginBottom) addNewPage();
                line = [word];
            } else {
                line.push(word);
            }

            // Check if this is the last line
            if (i === words.length - 1 && line.length > 0) {
                // Draw the last line left-aligned
                page.drawText(line.join(' '), { x, y: yPosition, size, font });
                yPosition -= reducedLineHeight;
            }
        }
    };

    const godownStrings = [
        'Date of Inspection',
        'Godown address and Door No.',
        'Plinth area of the godown',
        'At the time of inspection of godown is there any other fertilizers',
        'Whether the godown is suitable for storage',
        'Whether any other fertilizer pertains to other units/dealer stock in Godown',
        'Recommendation of the A.O/ADA',
    ];
    let updatedGodowns: any = [];
    const newId = uuidv4();
    godowns?.forEach((godown, godownIndex) => {
        drawText(
            `GODOWN INSPECTION REPORT${godowns.length > 1 ? ` - ${godownIndex + 1}` : ''}`,
            width / 2 - boldFont.widthOfTextAtSize('GODOWN INSPECTION REPORT', 16) / 2,
            16,
            boldFont
        );
        yPosition -= 10;

        // Format current date as dd.mm.yyyy
        const formatDate = (date: Date) => {
            const d = date.getDate().toString().padStart(2, '0');
            const m = (date.getMonth() + 1).toString().padStart(2, '0');
            const y = date.getFullYear();
            return `${d}.${m}.${y}`;
        };
        const godownData = [
            formatDate(new Date()),
            formatAddress(godown.address) ?? 'N/A',
            godown?.plinthArea ?? 'N/A',
            godown.isOtherFertilizers ? 'Yes' : 'No',
            godown?.isSuitabletoStore ? 'Yes' : 'No',
            godown?.isFertilizerPertains ? 'Yes' : 'No',
            godown?.additionalInfo ?? 'N/A',
        ];

        godownStrings.forEach((label, idx) => {
            drawText(`${idx + 1}. ${label}:`, startX, 12, boldFont);
            drawText(`${godownData[idx]}`, startX + 20, 12, regularFont);
            yPosition -= 5;
        });

        // yPosition -= 15;
        godown.id = newId;
        updatedGodowns.push(godown);
    });
    yPosition -= 25;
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
            applicationStatus.application?.applicationForm?.type != Type.RENEWAL
                ? (applicationStatus.application?.formData as FertilizersManufacturingA2LicenseFormData)?.businessDetails?.nameOfConcern
                : ((applicationStatus.application?.renewalData as unknown as ManufacturingA2LicenseRenewalApplication)?.renewalFormData?.praposedData?.businessDetails?.nameOfConcern ||
                    (applicationStatus.application?.formData as FertilizersManufacturingA2LicenseFormData)?.businessDetails?.nameOfConcern) || ''
    }
    drawText(
        `Certified that the above mentioned godown of M/s.${firmName?.toLocaleUpperCase()} is fit for storing and is recommended to include in their Licence No.${licenseNumber ? licenseNumber.toLocaleUpperCase() : 'N/A'} which is valid up to ${validity ? `${formatDate(validity)}` : 'N/A'} and I have verified the godown lease/ rental/sale agreement which is in order. `,
        72,
        12,
        regularFont
    );
    yPosition -= 25;
    drawText(`Remarks by MAO:-`, 72, 14, boldFont);
    yPosition -= 25;
    drawText(`Remarks by ADA:-`, 72, 14, boldFont);
    yPosition -= 30;
    drawText(`Signature of MAO`, 72, 14, boldFont);
    console.log(boldFont.widthOfTextAtSize('Signature of MAO', 14), 'size of the signature');
    yPosition += 18;
    drawText(`Signature of ADA`, 242, 14, boldFont);
    const pdfBytes = await pdfDoc.save();
    // godown label
    const godownLabel = `GODOWN INSPECTION REPORT${godowns.length > 0 && godowns[0].address ? ` - ${getMandalName(godowns[0].address.district || '', godowns[0].address.mmc || '')}` : ''}`;
    const doc = await savePdf(pdfBytes, 'godown', applicationStatus.applicationId, godownLabel);
    // const buffer = Buffer.from(pdfBytes);
    const verificationdata: FertilizerFandA2InspectionReport = JSON.parse(JSON.stringify(applicationStatus.verificationData));
    verificationdata.godownInspectionDetails = updatedGodowns;
    // verificationdata.fertilizerInspectionDocs?.push(doc);

    applicationStatus.verificationData = JSON.parse(JSON.stringify(verificationdata));
    // if (!applicationStatus.actionTaken.inspectionDocs) {
    //     applicationStatus.actionTaken.inspectionDocs = [];
    // }
    // applicationStatus.actionTaken.inspectionDocs?.push(doc);

    const docs = applicationStatus.actionTaken.inspectionDocs ?? []
    const index = docs.findIndex((item) => item.label === godownLabel)

    if (index !== -1) {
        docs[index] = doc // replace
    } else {
        docs.push(doc) // add new
    }

    applicationStatus.actionTaken.inspectionDocs = docs;
    applicationStatus.actionTaken.status = StepStatus.INSPECTION_COMPLETED

    await updateApplicationStatusById(applicationStatus.id ?? '', applicationStatus, token);

    return { response: null, isSigned: true };
};
