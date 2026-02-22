// src/actions/pdf-forms/seed/form-C/verifiedFormC.ts
'use server';

import { getSafeFilePath } from '@/actions/documents/uploadedImage';
import { readFile, stat } from 'fs/promises';
import { PDFDocument, PDFPage, StandardFonts } from 'pdf-lib';
import { savePdf } from '@/components/utils/getPdf';
import { preAuthorizeStaff } from '@/actions/staff/authorizeStaff';
import { Document } from '@/sharedinterfaces/document/document.interface';
import {
    findApplicationStatusById,
    updateApplicationStatusById,
} from '@/actions/applicationStatus/applicationStatus';
import {
    FandA2InspectionReportData,
    FertilizerFandA2InspectionReport,
    GodownInspectionReport,
} from '@/sharedinterfaces/fertilizers/reports/fertilizerInspectionReport.interface';
import { getPdfJsLib } from '@/lib/pdfJs';
import { getInspectionHashXML } from '@/actions/utils/eSign/inspection_E_Sign';
import { v4 as uuidv4 } from 'uuid';
import { EquipmentReportKey } from '@/sharedinterfaces/seeds/seedsTypes';
import { Action } from '@/sharedinterfaces/applicationForm/applicationForm.interface';
import {
    Equip2BromoIndole3Carboxaldehyde1ppmLiquidReport,
    EquipAdhatodaVasicaExtract2PercentLiquidReport,
    EquipAdhatodaVassicaPowderReport,
    EquipAscophyllumNodosum15PercentLiquidReport,
    EquipAscophyllumNodosum7PercentLiquidReport,
    EquipBacterialBiomassHydrolysateAminoAcids2LiquidReport,
    EquipBeneficialReport,
    EquipBioFertlizersReport,
    EquipFortifiedReport,
    EquipHumates12Point5PercentLiquidReport,
    EquipHumatesAndFulvates22PercentLiquidReport,
    EquipHumicAcid15PercentGranularReport,
    EquipHumicAcid51PercentGranularReport,
    EquipHumicAcid5PercentPowderReport,
    EquipHumicAcid6PercentLiquidReport,
    EquipHumicAcidAndFulvicAcid2505PercentLiquidReport,
    EquipHumicAcidAndFulvicAcid76PercentPowderReport,
    EquipKappaphycusAlvarezii24PercentLiquidReport,
    EquipKappaphycusAlvarezii7Point2PercentLiquidReport,
    EquipKappaphycusAlvarezii9Point5PercentLiquidReport,
    EquipKappaphycusAlvareziiAndSargassumSwartziiLiquidReport,
    EquipLipaseSaccharomycesCerevisiaePowderReport,
    EquipLipoChitooligosaccharidesEColiLiquidReport,
    EquipMicrobialCellMethylococcusCapsulatusPowderReport,
    EquipMicrobialConsortium107PowderReport,
    EquipMicroNutrientReport,
    EquipMicroNutrientStraightReport,
    EquipMixtureAntioxidantAndVitaminsPowderReport,
    EquipMixtureBotanicalSeaweedExtractLiquidReport,
    EquipMixtureHumicAcidSeaweedExtractGranulesReport,
    EquipMixtureHumicAcidSeaweedExtractLiquidReport,
    EquipMixtureHumicAcidSeaweedExtractPowderReport,
    EquipMixtureHumicAminoVitaminsBioChemicalsPowderReport,
    EquipMixtureSeaweedAndAlgalExtractLiquidReport,
    EquipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport,
    EquipNPKGranulatedReport,
    EquipOrganicFertlizersReport,
    EquipPotassiumHumate49PercentPowderReport,
    EquipPotassiumReport,
    EquipProteinHydrolysate10PlantLiquidReport,
    EquipProteinHydrolysate15PlantGranulesReport,
    EquipProteinHydrolysate169PlantLiquidReport,
    EquipProteinHydrolysate20PlantLiquidReport,
    EquipProteinHydrolysate27PlantPowderReport,
    EquipProteinHydrolysate36AnimalLiquidReport,
    EquipProteinHydrolysate5PlantPowderReport,
    EquipProteinHydrolysate625AnimalLiquidReport,
    EquipProteinHydrolysate62AnimalLiquidReport,
    EquipProteinHydrolysates25PlantLiquidReport,
    EquipSargassumTenerrimum10PercentLiquidReport,
    EquipSargassumTenerrimum2PercentGranularReport,
    EquipSpirulina10PercentLiquidReport,
    EquipSSPReport,
    EquipSulphurReport,
    EquipVinasseResidueGlutamicAcid18LiquidReport,
} from '@/sharedinterfaces/fertilizers/reports/fAndA2EquipmentInspectionReport';
import { Category } from '@prisma/client';
import { getLocationDetailsByCode } from '@/components/utils/helpers';
import fs from "fs/promises"
import { decodeRemarks } from '@/utils/remarksEncoder';
export const signReportsDigitally = async (
    id: string,
    existingDoc: Document,
    remarks: string,
    token: string,
    isVerified?: boolean
) => {
    const decodedRemarks = decodeRemarks(remarks) || "";
    try {
        console.log('id', id);
        console.log('existingDoc', existingDoc);
        console.log('remarks', remarks);
        // console.log('token', token);
        console.log('isVerified', isVerified);
        let fileName = existingDoc.url;
        if (!id || !fileName || !token) {
            return null;
        }

        let staff = await preAuthorizeStaff(token);
        const staffName = staff?.name;
        let staffDesignation = staff?.username?.split('_').filter((part) => ['MAO', 'ADA', 'DAO'].includes(part))[0]; // Extract MAO, ADA, or DAO
        console.log('staff designation efsdjhfshjdvfj', staffDesignation);
        const code = staff?.username?.split('_').pop(); // Get the last part as the code (e.g., 522 or 504)
        const key = extractFileNameKey(existingDoc.url);
        console.log('key in sign report', key);
        if (!staffDesignation || (staffDesignation !== 'DAO' && !isVerified && key !== 'godown')) {
            return { response: null, isSigned: true, updated: null, doc: existingDoc };
        }
        if (!staffDesignation || (staffDesignation === 'MAO' && !isVerified && key === 'godown')) {
            console.log('inside new if MAO');
            return { response: null, isSigned: true, updated: null, doc: existingDoc };
        }

        let applicationStatus = await findApplicationStatusById(id, token);
        const applicationForm = applicationStatus.application?.applicationForm;
        const category = applicationForm?.category;
        let filePath = '';
        try {
            // console.log("Generating verified inspection report:", { id, fileName });
            filePath = await getSafeFilePath(fileName);
            await stat(filePath); // Ensure file exists
        } catch (error) {
            console.error(`File not found or inaccessible: ${filePath}`);
            throw new Error(`File not found: ${fileName}`);
        }

        // Load the existing PDF
        const existingPdfBytes = await readFile(filePath);
        const pdfDoc = await PDFDocument.load(existingPdfBytes);

        // Embed fonts
        const regularFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
        const boldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

        // Get the first page
        let page = pdfDoc.getPage(0);
        let { width, height } = page.getSize();
        const marginBottom = 50;
        let yPosition = height - 50;

        // Harmonized constants
        const lineHeight = 25; // Match equipmentReports
        const fontSize = 12; // For width calcs and drawing
        const labelX = 72; // Fixed X where labels are drawn in generation
        const paddingAfterLabel = 5; // Space between label and remarks/signature start
        const minBesideWidth = 100; // Threshold to attempt "beside"
        const signatureBlockHeight = 5 * lineHeight; // Approx height for 5-line block
        const spaceBelowLabel = lineHeight; // Vertical space below label before content starts
        const tickMark = await fs.readFile('./public/assets/Check-2.png');
        const tickMarkBytes = await pdfDoc.embedPng(tickMark);

        const addTickMarkImage = async (page: PDFPage, containerX: number, containerY: number) => {
            const tickMarkWidth = 45;
            const tickMarkHeight = 45;
            page.drawImage(tickMarkBytes, {
                x: containerX + 15,
                y: (containerY + 60) - tickMarkHeight,
                width: tickMarkWidth,
                height: tickMarkHeight,
                opacity: 0.5,
            });

        }
        // Sanitize text
        const sanitizeText = (text: string) => text.replace(/\n/g, ' ').trim();

        // Add new page if needed
        const addNewPage = () => {
            const isRetailReport = existingDoc.label === 'RETAIL INSPECTION REPORT';
            const pageSize: [number, number] = isRetailReport ? [842, 595] : [595, 842];
            const newPage = pdfDoc.addPage(pageSize);

            const { width, height } = newPage.getSize();
            const yPosition = height - 50;

            return { newPage, yPosition, width, height };
        };
        const formatDate = async (date: string | number | Date): Promise<string> => {
            const d = new Date(date);
            if (isNaN(d.getTime())) throw new Error('Invalid date');
            const day = String(d.getDate()).padStart(2, '0');
            const month = String(d.getMonth() + 1).padStart(2, '0');
            return `${day}-${month}-${d.getFullYear()}`;
        };

        // Updated drawText to support custom y and indent (for fixed positioning)
        const drawText = (
            text: string,
            x: number,
            size: number = fontSize,
            font = regularFont,
            maxWidth?: number,
            customY?: number,
            indent = 0,
            lineHeight = 25,
        ): { linesDrawn: number; finalY: number } => {
            text = text.replace(/\t/g, ' ').trim();

            // Use customY if provided, else current yPosition
            let drawY = customY !== undefined ? customY : yPosition;

            if (drawY <= marginBottom) {
                const lastPageIndex = pdfDoc.getPageCount() - 1;
                const currentPageIndex = pdfDoc.getPages().indexOf(page);

                if (currentPageIndex === lastPageIndex) {
                    let res = addNewPage();
                    page = res.newPage;
                    drawY = customY !== undefined ? customY : res.yPosition;
                } else {
                    page = pdfDoc.getPage(currentPageIndex + 1);
                    ({ width, height } = page.getSize());
                    drawY = customY !== undefined ? customY : height - 50;
                }
            }
            const cleanText = sanitizeText(text);
            let linesDrawn = 0;

            if (maxWidth) {
                const words = cleanText.split(' ');
                let line = '';
                let isFirstLine = true;

                for (const word of words) {
                    const testLine = line + word + ' ';
                    const currentX = isFirstLine ? x + indent : x;
                    const currentMaxWidth = isFirstLine ? maxWidth - indent : maxWidth;
                    const testWidth = font.widthOfTextAtSize(testLine, size);

                    if (testWidth > currentMaxWidth) {
                        page.drawText(line, { x: currentX, y: drawY, size, font });
                        drawY -= lineHeight;
                        linesDrawn += 1;
                        line = word + ' ';
                        isFirstLine = false;
                    } else {
                        line = testLine;
                    }
                }

                if (line.trim()) {
                    const currentX = isFirstLine ? x + indent : x;
                    page.drawText(line, { x: currentX, y: drawY, size, font });
                    drawY -= lineHeight;
                    linesDrawn += 1;
                }
            } else {
                page.drawText(cleanText, { x: x + indent, y: drawY, size, font });
                drawY -= lineHeight;
                linesDrawn += 1;
            }

            // Update yPosition if not custom
            if (customY === undefined) yPosition = drawY;

            return { linesDrawn, finalY: drawY };
        };

        // === TEXT EXTRACTION FOR POSITIONING ===
        const arrayBuffer = existingPdfBytes.buffer.slice(
            existingPdfBytes.byteOffset,
            existingPdfBytes.byteOffset + existingPdfBytes.byteLength
        );


        const res = await getLines(arrayBuffer as ArrayBuffer);
        console.log('lines in signReportsDigitally', res);

        // Generalized remarks placement
        const placeRemarks = async (role: string) => {
            const searchText = `Remarks by ${role}`;
            let result = await getExpectedYposition(res, searchText, lineHeight);
            if (result && result.pageNumber >= 1 && result.pageNumber <= pdfDoc.getPageCount()) {
                console.log(result, `result for remarks ${role}`);
                page = pdfDoc.getPage(result.pageNumber - 1);
                ({ width, height } = page.getSize());

                // Start at exact label baseline for "beside" attempt
                let remarksY = result.yPosition; // Same line for beside

                // Calc label width at generation's size (14), but draw at 12
                const labelText = `${searchText}:-`;
                const labelWidth = boldFont.widthOfTextAtSize(labelText, 14); // Match generation size
                let xStart = labelX + labelWidth + paddingAfterLabel;
                let availableWidth = width - xStart - 50; // Right margin

                let placement = 'beside';
                if (availableWidth <= minBesideWidth) {
                    // Fallback to below
                    placement = 'below';
                    remarksY = result.yPosition - spaceBelowLabel;
                    xStart = labelX; // Full width below
                    availableWidth = width - labelX - 50;
                }

                // Ensure y is on-page
                if (remarksY <= marginBottom) {
                    const lastPageIndex = pdfDoc.getPageCount() - 1;
                    const currentPageIndex = pdfDoc.getPages().indexOf(page);
                    if (currentPageIndex === lastPageIndex) {
                        let resAdd = addNewPage();
                        page = resAdd.newPage;
                        remarksY = height - 50; // Top of new page
                    } else {
                        page = pdfDoc.getPage(currentPageIndex + 1);
                        ({ width, height } = page.getSize());
                        remarksY = height - 50;
                    }
                }

                console.log(
                    `Drawing ${role} remarks ${placement} at x: ${xStart}, y: ${remarksY}, available width: ${availableWidth}`
                );
                drawText(decodedRemarks, xStart, fontSize, regularFont, availableWidth, remarksY);
            } else {
                // Fallback: add to end
                console.log(`${searchText} not found, adding to new page`);
                let resAdd = addNewPage();
                page = resAdd.newPage;
                yPosition = resAdd.yPosition;
                drawText(`${searchText}:`, labelX, fontSize, boldFont);
                drawText(decodedRemarks, labelX, fontSize, regularFont, width - labelX - 50);
            }
        };

        // Call per designation
        if (staffDesignation === 'MAO') await placeRemarks('MAO');
        else if (staffDesignation === 'ADA') await placeRemarks('ADA');
        else if (staffDesignation === 'DAO') await placeRemarks('DAO');

        // Generalized signature block
        const placeSignatureBlock = async (role: string, sigX: number) => {
            const searchText = `Signature of ${role}`;
            let fullDesignation = '';
            let result = await getExpectedYposition(res, searchText, lineHeight);
            if (result && result.pageNumber >= 1 && result.pageNumber <= pdfDoc.getPageCount()) {
                console.log(result, `result for signature ${role}`);
                page = pdfDoc.getPage(result.pageNumber - 1);
                ({ width, height } = page.getSize());

                // Place block right below label
                let sigY = result.yPosition - spaceBelowLabel;

                // Check if fits on page (reserve space for block)
                if (sigY - signatureBlockHeight <= marginBottom) {
                    const lastPageIndex = pdfDoc.getPageCount() - 1;
                    const currentPageIndex = pdfDoc.getPages().indexOf(page);
                    if (currentPageIndex === lastPageIndex) {
                        let resAdd = addNewPage();
                        page = resAdd.newPage;
                        ({ width, height } = page.getSize());
                        sigY = height - 50;
                    } else {
                        page = pdfDoc.getPage(currentPageIndex + 1);
                        ({ width, height } = page.getSize());
                        sigY = height - 50;
                    }
                }

                console.log(`Drawing ${role} signature block at x: ${sigX}, y: ${sigY}`);
                addTickMarkImage(page, sigX, sigY);

                // Draw the block (multi-line)
                let { linesDrawn, finalY } = drawText('Digitally signed By', sigX, fontSize, regularFont, undefined, sigY + 8, 0, 18);
                let blockY = finalY;

                // Draw name and adjust for wrapping
                ({ linesDrawn, finalY } = drawText(`${staffName}`, sigX, fontSize, regularFont, 150, blockY, 0, 18));
                blockY = finalY;

                // Define full designation
                fullDesignation =
                    role === 'MAO'
                        ? 'Mandal Agricultural Officer'
                        : role === 'ADA'
                            ? 'Asst Director of Agriculture'
                            : 'District Agriculture Officer';

                // Draw designation and adjust for wrapping
                ({ linesDrawn, finalY } = drawText(fullDesignation, sigX, fontSize, regularFont, 150, blockY, 0, 18));
                blockY = finalY;

                // Draw location
                ({ linesDrawn, finalY } = drawText(`${ress?.name ?? code}`, sigX, fontSize, regularFont, 150, blockY, 0, 18));
                blockY = finalY;
                // Draw date
                drawText(newDate, sigX, fontSize, regularFont, undefined, blockY);
            } else {
                // Fallback: add to end
                console.log(`${searchText} not found, adding to new page`);
                let resAdd = addNewPage();
                page = resAdd.newPage;
                yPosition = resAdd.yPosition;
                drawText(searchText, labelX, fontSize, boldFont);

                // Draw block at yPosition - spaceBelowLabel
                let sigY = yPosition - spaceBelowLabel;
                addTickMarkImage(page, sigX, sigY);
                let { linesDrawn, finalY } = drawText('Digitally signed By', sigX, fontSize, regularFont, undefined, sigY + 8, 0, 18);
                let blockY = finalY;

                // Draw name and adjust for wrapping
                ({ linesDrawn, finalY } = drawText(`${staffName}`, sigX, fontSize, regularFont, 150, blockY, 0, 18));
                blockY = finalY;

                // Draw designation and adjust for wrapping
                fullDesignation =
                    role === 'MAO'
                        ? 'Mandal Agricultural Officer'
                        : role === 'ADA'
                            ? 'Asst Director of Agriculture'
                            : 'District Agriculture Officer';
                ({ linesDrawn, finalY } = drawText(fullDesignation, sigX, fontSize, regularFont, 150, blockY, 0, 18));
                blockY = finalY;

                // Draw location
                ({ linesDrawn, finalY } = drawText(`${ress?.name ?? code}`, sigX, fontSize, regularFont, 150, blockY, 0, 18));
                blockY = finalY;

                // Draw date
                drawText(newDate, sigX, fontSize, regularFont, undefined, blockY);
            }
        };

        // Draw signature details
        const newDate = await formatDate(new Date());
        const ress = await getLocationDetailsByCode(code);

        // Call based on designation
        if (staffDesignation === 'MAO') {
            await placeSignatureBlock('MAO', 72);
        } else if (staffDesignation === 'ADA') {
            await placeSignatureBlock('ADA', 242);
        } else if (staffDesignation === 'DAO' && !(category === Category.WHOLESALE || category === Category.RETAIL)) {
            await placeSignatureBlock('DAO', 412);
        }

        // Save PDF
        const pdfBytes = await pdfDoc.save();
        const label = await getLabel(key);
        console.log('staff designation', staffDesignation);
        const isDAO = staffDesignation === 'DAO';
        const isADAWithGodown = staffDesignation === 'ADA' && key === 'godown';
        console.log('isADAWithGodownForWholesaleRetail', isDAO, isADAWithGodown);
        if (isDAO === true || isADAWithGodown === true) {
            // if the designation is DAO then we need to send the E-Sign response
            let data: Partial<FertilizerFandA2InspectionReport> = applicationStatus.verificationData
                ? JSON.parse(JSON.stringify(applicationStatus.verificationData))
                : {};
            // Initialize data if it is null or undefined
            if (!data) {
                data = {};
            }

            // Initialize saleInspectionDetails with only id if it is null or undefined
            if (!data.saleInspectionDetails) {
                data.saleInspectionDetails = {
                    id: '',
                } as FandA2InspectionReportData;
            }
            if (!data.godownInspectionDetails) {
                data.godownInspectionDetails = [
                    {
                        id: '',
                    } as GodownInspectionReport,
                ];
            }

            if (!data.equipmentInspectionReport) {
                data.equipmentInspectionReport = {
                    equipMicroNutrientReport: { id: '' } as EquipMicroNutrientReport,
                    equipNPKGranulatedReport: { id: '' } as EquipNPKGranulatedReport,
                    equipBioFertlizersReport: { id: '' } as EquipBioFertlizersReport,
                    equipOrganicFertlizersReport: { id: '' } as EquipOrganicFertlizersReport,
                    equipSSPReport: { id: '' } as EquipSSPReport,
                    equipMicroNutrientsStraightReport: { id: '' } as EquipMicroNutrientStraightReport,
                    equipPotassiuReport: { id: '' } as EquipPotassiumReport,
                    equipNonEdibleReport: { id: '' } as EquipOrganicFertlizersReport,
                    equipWaterSoubleRerport: { id: '' } as EquipPotassiumReport,
                    equipWaterMixtureRerport: { id: '' } as EquipPotassiumReport,
                    equipBeneficialReport: { id: '' } as EquipBeneficialReport,
                    equipNitrogenousReport: { id: '' } as EquipPotassiumReport,
                    equipSulphurReport: { id: '' } as EquipSulphurReport,
                    equipFortifiedReport: { id: '' } as EquipFortifiedReport,
                    equipLiquidReport: { id: '' } as EquipFortifiedReport,
                    equipHumicAcid5PercentPowderReport: { id: '' } as EquipHumicAcid5PercentPowderReport,
                    equipPotassiumHumate49PercentPowderReport: { id: '' } as EquipPotassiumHumate49PercentPowderReport,
                    equipHumatesAndFulvates22PercentLiquidReport: { id: '' } as EquipHumatesAndFulvates22PercentLiquidReport,
                    equipHumates12Point5PercentLiquidReport: { id: '' } as EquipHumates12Point5PercentLiquidReport,
                    equipHumicAcid51PercentGranularReport: { id: '' } as EquipHumicAcid51PercentGranularReport,
                    equipHumicAcid6PercentLiquidReport: { id: '' } as EquipHumicAcid6PercentLiquidReport,
                    equipHumicAcid15PercentGranularReport: { id: '' } as EquipHumicAcid15PercentGranularReport,
                    equipHumicAcidAndFulvicAcid2505PercentLiquidReport: {
                        id: '',
                    } as EquipHumicAcidAndFulvicAcid2505PercentLiquidReport,
                    equipHumicAcidAndFulvicAcid76PercentPowderReport: {
                        id: '',
                    } as EquipHumicAcidAndFulvicAcid76PercentPowderReport,
                    equipAscophyllumNodosum15PercentLiquidReport: { id: '' } as EquipAscophyllumNodosum15PercentLiquidReport,
                    equipSargassumTenerrimum2PercentGranularReport: { id: '' } as EquipSargassumTenerrimum2PercentGranularReport,
                    equipKappaphycusAlvarezii24PercentLiquidReport: { id: '' } as EquipKappaphycusAlvarezii24PercentLiquidReport,
                    equipSargassumTenerrimum10PercentLiquidReport: { id: '' } as EquipSargassumTenerrimum10PercentLiquidReport,
                    equipAscophyllumNodosum7PercentLiquidReport: { id: '' } as EquipAscophyllumNodosum7PercentLiquidReport,
                    equipKappaphycusAlvarezii7Point2PercentLiquidReport: {
                        id: '',
                    } as EquipKappaphycusAlvarezii7Point2PercentLiquidReport,
                    equipKappaphycusAlvarezii9Point5PercentLiquidReport: {
                        id: '',
                    } as EquipKappaphycusAlvarezii9Point5PercentLiquidReport,
                    equipKappaphycusAlvareziiAndSargassumSwartziiLiquidReport: {
                        id: '',
                    } as EquipKappaphycusAlvareziiAndSargassumSwartziiLiquidReport,
                    equipAdhatodaVassicaPowderReport: { id: '' } as EquipAdhatodaVassicaPowderReport,
                    equipSpirulina10PercentLiquidReport: { id: '' } as EquipSpirulina10PercentLiquidReport,
                    equipAdhatodaVasicaExtract2PercentLiquidReport: { id: '' } as EquipAdhatodaVasicaExtract2PercentLiquidReport,
                    equipMixtureHumicAminoVitaminsBioChemicalsPowderReport: {
                        id: '',
                    } as EquipMixtureHumicAminoVitaminsBioChemicalsPowderReport,
                    equipMixtureSeaweedAndAlgalExtractLiquidReport: { id: '' } as EquipMixtureSeaweedAndAlgalExtractLiquidReport,
                    equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport: {
                        id: '',
                    } as EquipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport,
                    equipMixtureAntioxidantAndVitaminsPowderReport: { id: '' } as EquipMixtureAntioxidantAndVitaminsPowderReport,
                    equipMixtureHumicAcidSeaweedExtractLiquidReport: {
                        id: '',
                    } as EquipMixtureHumicAcidSeaweedExtractLiquidReport,
                    equipMixtureHumicAcidSeaweedExtractPowderReport: {
                        id: '',
                    } as EquipMixtureHumicAcidSeaweedExtractPowderReport,
                    equipMixtureHumicAcidSeaweedExtractGranulesReport: {
                        id: '',
                    } as EquipMixtureHumicAcidSeaweedExtractGranulesReport,
                    equipMixtureBotanicalSeaweedExtractLiquidReport: {
                        id: '',
                    } as EquipMixtureBotanicalSeaweedExtractLiquidReport,
                    equipProteinHydrolysate62AnimalLiquidReport: { id: '' } as EquipProteinHydrolysate62AnimalLiquidReport,
                    equipProteinHydrolysate36AnimalLiquidReport: { id: '' } as EquipProteinHydrolysate36AnimalLiquidReport,
                    equipProteinHydrolysates25PlantLiquidReport: { id: '' } as EquipProteinHydrolysates25PlantLiquidReport,
                    equipVinasseResidueGlutamicAcid18LiquidReport: { id: '' } as EquipVinasseResidueGlutamicAcid18LiquidReport,
                    equipProteinHydrolysate169PlantLiquidReport: { id: '' } as EquipProteinHydrolysate169PlantLiquidReport,
                    equipBacterialBiomassHydrolysateAminoAcids2LiquidReport: {
                        id: '',
                    } as EquipBacterialBiomassHydrolysateAminoAcids2LiquidReport,
                    equipProteinHydrolysate15PlantGranulesReport: { id: '' } as EquipProteinHydrolysate15PlantGranulesReport,
                    equipProteinHydrolysate625AnimalLiquidReport: { id: '' } as EquipProteinHydrolysate625AnimalLiquidReport,
                    equipProteinHydrolysate10PlantLiquidReport: { id: '' } as EquipProteinHydrolysate10PlantLiquidReport,
                    equipProteinHydrolysate5PlantPowderReport: { id: '' } as EquipProteinHydrolysate5PlantPowderReport,
                    equipProteinHydrolysate20PlantLiquidReport: { id: '' } as EquipProteinHydrolysate20PlantLiquidReport,
                    equipProteinHydrolysate27PlantPowderReport: { id: '' } as EquipProteinHydrolysate27PlantPowderReport,
                    equipLipoChitooligosaccharidesEColiLiquidReport: {
                        id: '',
                    } as EquipLipoChitooligosaccharidesEColiLiquidReport,
                    equipLipaseSaccharomycesCerevisiaePowderReport: { id: '' } as EquipLipaseSaccharomycesCerevisiaePowderReport,
                    equipMicrobialCellMethylococcusCapsulatusPowderReport: {
                        id: '',
                    } as EquipMicrobialCellMethylococcusCapsulatusPowderReport,
                    equipMicrobialConsortium107PowderReport: { id: '' } as EquipMicrobialConsortium107PowderReport,
                    equip2BromoIndole3Carboxaldehyde1ppmLiquidReport: {
                        id: '',
                    } as Equip2BromoIndole3Carboxaldehyde1ppmLiquidReport,
                };
            }

            const newId = uuidv4();
            console.log('newIdnewId', newId);
            if (key == 'manufacturing' || key == 'wholeSale' || key == 'retail') {
                if (data?.saleInspectionDetails) {
                    console.log('data.saleInspectionDetails', data.saleInspectionDetails);
                    data.saleInspectionDetails.id = newId;
                }
            } else if (key == 'godown') {
                if (data?.godownInspectionDetails) {
                    data.godownInspectionDetails.forEach((item) => (item.id = newId));
                }
            } else {
                if (data?.equipmentInspectionReport && key) {
                    const updatedEquipmentReport = { ...data.equipmentInspectionReport[key as EquipmentReportKey], id: newId };
                    data.equipmentInspectionReport = {
                        ...data.equipmentInspectionReport,
                        [key as EquipmentReportKey]: updatedEquipmentReport,
                    };
                }
            }

            applicationStatus.verificationData = JSON.parse(JSON.stringify(data));
            console.log('applicationStatus.verificationData before updtae', applicationStatus.verificationData);
            const updated: any = await updateApplicationStatusById(applicationStatus.id ?? '', applicationStatus, token);
            console.log('updated in signreports ', updated);
            const buffer = Buffer.from(pdfBytes);
            const response = await getInspectionHashXML(buffer, '1', newId, key ?? '', applicationStatus.application?.id as string);
            return { response, isSigned: false, updated: updated };
        } else {
            const document = await savePdf(pdfBytes, key ?? '', applicationStatus.application?.id as string, label);
            document.actions = Action.APPROVE;
            document.remarks = remarks;
            let existingDocs = applicationStatus.actionTaken.inspectionDocs;
            console.log('existingDocsexistingDocs', existingDocs);
            if (existingDocs) {
                let docs = [
                    ...(existingDocs?.filter((doc) => doc.id !== existingDoc.id) ?? []),
                    document,
                ];
                console.log('docsdocsdocs', docs);
                applicationStatus.actionTaken.inspectionDocs = JSON.parse(JSON.stringify(docs));
                const updated = await updateApplicationStatusById(applicationStatus.id ?? '', applicationStatus, token);
                console.log('updated', updated);
                return { response: null, isSigned: true, updated: updated };
            } else {
                return { response: null, isSigned: true, updated: null };
            }
        }
    } catch (error) {
        console.error('Error generating PDF:', error);
        throw new Error('Failed to generate PDF');
    }
};

// Updated getLines with exact Y
export const getLines = async (arrayBuffer: ArrayBuffer): Promise<{ page: number; lines: { y: number; text: string }[] }[]> => {
    try {
        const typedArray = new Uint8Array(arrayBuffer);
        const pdfjsLib = await getPdfJsLib();
        const pdf = await pdfjsLib.getDocument({
            data: typedArray,
            useWorkerFetch: false,
            isEvalSupported: false,
            useSystemFonts: true,
        }).promise;

        const result: { page: number; lines: { y: number; text: string }[] }[] = [];

        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
            const page = await pdf.getPage(pageNumber);
            const textContent = await page.getTextContent();

            const pageItems: { y: number; text: string }[] = [];

            for (const item of textContent.items) {
                if (!('str' in item)) continue;
                const text = item.str.trim();
                if (!text) continue;
                const y = item.transform[5]; // Exact float Y (baseline)
                pageItems.push({ y, text });
            }

            // Sort by Y descending (top to bottom), group loosely by lineHeight for "lines"
            pageItems.sort((a, b) => b.y - a.y);
            const groupedLines: { y: number; text: string }[] = [];
            let currentGroup: { y: number; text: string }[] = [];
            for (const item of pageItems) {
                if (currentGroup.length === 0 || Math.abs(currentGroup[0].y - item.y) < 12.5) {
                    // lineHeight / 2
                    currentGroup.push(item);
                } else {
                    // Concat texts in group, take avg Y for line
                    const lineText = currentGroup
                        .map((i) => i.text)
                        .join(' ')
                        .trim();
                    if (lineText) {
                        const avgY = currentGroup.reduce((sum, i) => sum + i.y, 0) / currentGroup.length;
                        groupedLines.push({ y: avgY, text: lineText });
                    }
                    currentGroup = [item];
                }
            }
            if (currentGroup.length > 0) {
                const lineText = currentGroup
                    .map((i) => i.text)
                    .join(' ')
                    .trim();
                if (lineText) {
                    const avgY = currentGroup.reduce((sum, i) => sum + i.y, 0) / currentGroup.length;
                    groupedLines.push({ y: avgY, text: lineText });
                }
            }

            result.push({ page: pageNumber, lines: groupedLines });
        }

        return result;
    } catch (error) {
        console.error('PDF text extraction failed:', error);
        return [];
    }
};

// Updated getExpectedYposition
export const getExpectedYposition = async (
    linesPerPage: { page: number; lines: { y: number; text: string }[] }[],
    text: string,
    lineHeight: number
): Promise<{ pageNumber: number; yPosition: number } | null> => {
    const normalizedSearchText = text.replace(/\s/g, '').toLowerCase();

    for (const { page: pageNumber, lines } of linesPerPage) {
        const lineIndex = lines.findIndex((line) => line.text.replace(/\s/g, '').toLowerCase().includes(normalizedSearchText));
        if (lineIndex !== -1) {
            // Use exact y from extraction (baseline)
            console.log(`Found "${text}" on page ${pageNumber} at exact y: ${lines[lineIndex].y}`);
            return { pageNumber, yPosition: lines[lineIndex].y };
        }
    }
    console.log(`"${text}" not found`);
    return null;
};

function extractFileNameKey(key: string): string | null {
    const match = key.match(/_application_(.+)\.pdf$/);
    return match ? match[1] : null;
}

export const getLabel = async (fileNameKey: string | null) => {
    if (!fileNameKey) return '';
    const customLabels: Record<string, string> = {
        equipMicroNutrientReport: 'EQUIPMENT INSPECTION REPORT FOR MICRO NUTRIENT FORMULATIONS',
        equipNPKGranulatedReport: 'EQUIPMENT INSPECTION REPORT FOR NPK GRANULATED MIXTURE FERTILIZERS',
        equipBioFertlizersReport: 'EQUIPMENT INSPECTION REPORT FOR BIO FERTILIZERS',
        equipOrganicFertlizersReport: 'EQUIPMENT INSPECTION REPORT FOR ORGANIC FERTILIZERS',
        equipSSPReport: 'EQUIPMENT INSPECTION REPORT FOR SSP',
        equipMicroNutrientsStraightReport: 'EQUIPMENT INSPECTION REPORT FOR MICRO-NUTRIENTS (STRAIGHT)',
        equipPotassiuReport: 'EQUIPMENT INSPECTION REPORT FOR STRAIGHT POTASSIUM FERTILISERS',
        equipNonEdibleReport: 'EQUIPMENT INSPECTION REPORT FOR NON-EDIBLE DE OILED CAKE FERTILIZERS',
        equipWaterSoubleRerport: 'EQUIPMENT INSPECTION REPORT FOR 100% WATER SOLUBLE COMPLEX',
        equipWaterMixtureRerport: 'EQUIPMENT INSPECTION REPORT FOR MIXURE FERTILIZERS',
        equipBeneficialReport: 'EQUIPMENT INSPECTION REPORT FOR BENEFICIAL ELEMENTS',
        equipNitrogenousReport: 'EQUIPMENT INSPECTION REPORT FOR STRAIGHT NITROGENOUS FERTILIZERS',
        equipSulphurReport: 'EQUIPMENT INSPECTION REPORT FOR STARIGHT SULPHUR FERTILIZERS',
        equipFortifiedReport: 'EQUIPMENT INSPECTION REPORT FOR FORTIFIED FERTILIZERS',
        equipLiquidReport: 'EQUIPMENT INSPECTION REPORT FOR LIQUID FERTILIZERS',
        manufacturing: 'MANUFACTURING INSPECTION REPORT',
        godown: 'GODOWN INSPECTION REPORT',
        retail: 'RETAIL INSPECTION REPORT',
        wholesale: 'SALE PREMISES INSPECTION REPORT',
        equipLipaseSaccharomycesCerevisiaePowderReport: 'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS',
        equipHumicAcid5PercentPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humic Acid - 5% (Powder)',
        equipPotassiumHumate49PercentPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Potassium Humate - 49% (Powder)',
        equipHumatesAndFulvates22PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humates and Fulvates - 22% (Liquid)',
        equipHumates12Point5PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humates - 12.5% (Liquid)',
        equipHumicAcid51PercentGranularReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humic Acid - 51% (Granular)',
        equipHumicAcid6PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humic Acid - 6% (Liquid)',
        equipHumicAcid15PercentGranularReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humic Acid - 1.5% (Granules)',
        equipHumicAcidAndFulvicAcid2505PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humic Acid and Fulvic Acid – 25.05% (Liquid)',
        equipHumicAcidAndFulvicAcid76PercentPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Humic Acid and Fulvic Acid – 76% (Powder)',
        equipAscophyllumNodosum15PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Ascophyllum nodosum – 15% (Liquid)',
        equipSargassumTenerrimum2PercentGranularReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Sargassum tenerrimum – 2% (Granular)',
        equipKappaphycusAlvarezii24PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Kappaphycus alvarezii – 24% (liquid)',
        equipSargassumTenerrimum10PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Sargassum tenerrimum – 10% (Liquid)',
        equipAscophyllumNodosum7PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Ascophyllum nodosum – 7% (Liquid)',
        equipKappaphycusAlvarezii7Point2PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Kappaphycus alvarezii – 7.2% (Liquid)',
        equipKappaphycusAlvarezii9Point5PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Kappaphycus alvarezii – 9.5% (Liquid)',
        equipKappaphycusAlvareziiAndSargassumSwartziiLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Kappaphycus alvarezii and Sargassum swartzii in ratio of 1:1 (Liquid)',
        equipAdhatodaVassicaPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Adhatoda vassica (Powder)',
        equipSpirulina10PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Spirulina 10% (Liquid)',
        equipAdhatodaVasicaExtract2PercentLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Adhatoda vasica extract 2% (Liquid)',
        equipMixtureHumicAminoVitaminsBioChemicalsPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Humic Acid, Amino Acid, Vitamins and Bio-Chemicals (Powder)',
        equipMixtureSeaweedAndAlgalExtractLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of seaweed extract and algal extract (Liquid)',
        equipMixtureSeaweedHumicFulvicAminoVitaminsLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Seaweed extract: Humic and Fulvic acid, Amino acids and Vitamins (Liquid)',
        equipMixtureAntioxidantAndVitaminsPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Antioxidant and Vitamins (Powder)',
        equipMixtureHumicAcidSeaweedExtractLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Humic acid and Seaweed extract (Liquid)',
        equipMixtureHumicAcidSeaweedExtractPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Humic acid and Seaweed extract (Powder)',
        equipMixtureHumicAcidSeaweedExtractGranulesReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Humic acid and Seaweed extract (Granules)',
        equipMixtureBotanicalSeaweedExtractLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Mixture of Botanical extract and Seaweed extract (Liquid)',
        equipProteinHydrolysate62AnimalLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate 62.1% (Animal Source) (Liquid)',
        equipProteinHydrolysate36AnimalLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein Hydrolysates 36.04% (Animal Source) (Liquid)',
        equipProteinHydrolysates25PlantLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein Hydrolysates 25% (Plant Source) (Liquid)',
        equipVinasseResidueGlutamicAcid18LiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Vinasse residue (Glutamic acid 18%) (Liquid)',
        equipProteinHydrolysate169PlantLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate 16.9% (Plant Source) (Liquid)',
        equipBacterialBiomassHydrolysateAminoAcids2LiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Bacterial biomass hydrolysate (Amino acids 2%) (Liquid)',
        equipProteinHydrolysate15PlantGranulesReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate 1.5% (Plant Source) (Granules)',
        equipProteinHydrolysate625AnimalLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate 62.5% (Animal Source) (Liquid)',
        equipProteinHydrolysate10PlantLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate (Amino acids 10%) (Plant Source) (Liquid)',
        equipProteinHydrolysate5PlantPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate (Amino acids 5%) (Plant Source) (Powder)',
        equipProteinHydrolysate20PlantLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate (Amino acids 20%) (Plant Source) (Liquid)',
        equipProteinHydrolysate27PlantPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Protein hydrolysate 27% (Plant Source) (Powder)',
        equipLipoChitooligosaccharidesEColiLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Lipo-chitooligosaccharides from Escherichia coli (Liquid)',
        equipMicrobialCellMethylococcusCapsulatusPowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Microbial cell (Methylococcus capsulatus): 1 x 10⁹ cfu/g (Powder)',
        equipMicrobialConsortium107PowderReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: Microbial Consortium 1 x 10⁷ cfu/g',
        equip2BromoIndole3Carboxaldehyde1ppmLiquidReport:
            'EQUIPMENT INSPECTION REPORT FOR LABORATORY OF BIOSTIMULANTS: 2-Bromo-(1H)-Indole-3 Carboxaldehyde 1ppm (Liquid)',
    };
    return fileNameKey ? customLabels[fileNameKey] || '' : '';
};
